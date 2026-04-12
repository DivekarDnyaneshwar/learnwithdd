// ============================================================
// GET /api/payment/settlements/[id] — single settlement detail
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const { getFraudRisk } = require('../../../../lib/pgValidators');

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

  const settlement = pgDb.settlements.find(
    s => s.id === id.toUpperCase()
  );

  if (!settlement) {
    return notFound(res, `Settlement ${id} not found.`);
  }

  // Merchant can only see own settlements
  if (
    session.role === 'merchant' &&
    settlement.merchantId !== session.userId
  ) {
    return error(res, 'Access denied.', [], 403);
  }

  const merchant     = pgDb.users.find(u => u.id === settlement.merchantId);
  const transactions = pgDb.transactions.filter(
    t => t.settlementId === settlement.id
  );

  // Method breakdown
  const methodBreakdown = transactions.reduce((acc, t) => {
    if (!acc[t.method]) {
      acc[t.method] = { count: 0, amount: 0 };
    }
    acc[t.method].count++;
    acc[t.method].amount += t.amount;
    return acc;
  }, {});

  // Enriched transactions
  const enrichedTxns = transactions.map(t => ({
    id:           t.id,
    orderId:      t.orderId,
    amount:       t.amount,
    method:       t.method,
    status:       t.status,
    customerName: t.customerName,
    fraudScore:   t.fraudScore,
    fraudRisk:    getFraudRisk(t.fraudScore),
    createdAt:    t.createdAt,
  }));

  return success(res, {
    ...settlement,
    merchantName:     merchant ? merchant.businessName : 'Unknown',
    merchantEmail:    merchant ? merchant.email        : 'Unknown',
    bankAccount:      merchant ? merchant.bankAccount  : 'Unknown',
    ifscCode:         merchant ? merchant.ifscCode     : 'Unknown',
    transactions:     enrichedTxns,
    methodBreakdown,
    feeBreakdown: {
      grossAmount:   settlement.grossAmount,
      gatewayFee:    settlement.gatewayFee,
      gstOnFee:      settlement.gstOnFee,
      totalDeducted: parseFloat(
        (settlement.gatewayFee + settlement.gstOnFee).toFixed(2)
      ),
      netAmount:     settlement.netAmount,
      feePercentage: parseFloat(
        ((settlement.gatewayFee / settlement.grossAmount) * 100).toFixed(2)
      ),
    },
  }, 'Settlement retrieved.');
}