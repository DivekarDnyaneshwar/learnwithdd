// ============================================================
// GET /api/payment/transactions/[id] — single transaction
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const { getFraudRisk, calculateGatewayFee } = require('../../../../lib/pgValidators');
const { calculateGatewayFee: calcFee }      = require('../../../../lib/pgPermissions');

function getSession(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return null;
  const session = pgDb.sessions[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    delete pgDb.sessions[token];
    return null;
  }
  return session;
}

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);

  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const { id } = req.query;

  const txn = pgDb.transactions.find(
    t => t.id === id.toUpperCase()
  );

  if (!txn) return notFound(res, `Transaction ${id} not found.`);

  // Merchant can only see own transactions
  if (session.role === 'merchant' && txn.merchantId !== session.userId) {
    return error(res, 'Access denied.', [
      { field: 'transactionId', message: 'You do not have access to this transaction.' },
    ], 403);
  }

  const merchant   = pgDb.users.find(u => u.id === txn.merchantId);
  const refunds    = pgDb.refunds.filter(r => r.transactionId === txn.id);
  const settlement = txn.settlementId
    ? pgDb.settlements.find(s => s.id === txn.settlementId)
    : null;
  const fraudAlert = pgDb.fraudAlerts.find(
    f => f.transactionId === txn.id
  );

  const { fee, gst, netFee } = calcFee(txn.amount, txn.method);

  // Build timeline
  const timeline = [
    {
      event:     'Transaction Initiated',
      timestamp: txn.createdAt,
      status:    'done',
      note:      `Payment of ₹${txn.amount.toLocaleString('en-IN')} via ${txn.method}`,
    },
    {
      event:     txn.status === 'success'
        ? 'Payment Successful'
        : txn.status === 'failed'
          ? 'Payment Failed'
          : 'Payment Pending',
      timestamp: txn.updatedAt,
      status:    txn.status === 'success'
        ? 'success'
        : txn.status === 'failed'
          ? 'failed'
          : 'pending',
      note:      txn.status === 'failed'
        ? txn.failureReason || 'Payment declined'
        : txn.status === 'success'
          ? `Gateway Reference: ${txn.gatewayRef}`
          : 'Awaiting bank confirmation',
    },
  ];

  if (txn.flagged) {
    timeline.push({
      event:     'Fraud Alert Raised',
      timestamp: txn.updatedAt,
      status:    'warning',
      note:      txn.flagReason,
    });
  }

  if (txn.settlementId && settlement) {
    timeline.push({
      event:     settlement.status === 'settled'
        ? 'Amount Settled'
        : 'Settlement Pending',
      timestamp: settlement.settledAt || settlement.createdAt,
      status:    settlement.status === 'settled' ? 'done' : 'pending',
      note:      settlement.status === 'settled'
        ? `UTR: ${settlement.utrNumber} | Net: ₹${settlement.netAmount.toLocaleString('en-IN')}`
        : 'Settlement in progress',
    });
  }

  refunds.forEach(r => {
    timeline.push({
      event:     `Refund ${r.status === 'approved' ? 'Processed' : r.status === 'pending' ? 'Requested' : 'Rejected'}`,
      timestamp: r.updatedAt || r.createdAt,
      status:    r.status === 'approved' ? 'done' : r.status === 'pending' ? 'pending' : 'failed',
      note:      `₹${r.amount.toLocaleString('en-IN')} — ${r.type} refund`,
    });
  });

  return success(res, {
    ...txn,
    merchantName:      merchant ? merchant.businessName : 'Unknown',
    merchantEmail:     merchant ? merchant.email        : 'Unknown',
    fraudRisk:         getFraudRisk(txn.fraudScore),
    fraudAlert:        fraudAlert || null,
    refunds,
    settlement,
    feeBreakdown: {
      grossAmount:  txn.amount,
      gatewayFee:   fee,
      gstOnFee:     gst,
      totalDeducted:netFee,
      netAmount:    parseFloat((txn.amount - netFee).toFixed(2)),
    },
    timeline: timeline.sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    ),
    canRefund:
      txn.status === 'success' &&
      txn.refundStatus !== 'refunded' &&
      !refunds.find(r => r.status === 'pending'),
  }, 'Transaction retrieved.');
}