// ============================================================
// GET /api/payment/refunds/[id] — get single refund
// PUT /api/payment/refunds/[id] — admin: approve or reject
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const { isBlank } = require('../../../../lib/pgValidators');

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
  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const { id } = req.query;

  const refundIdx = pgDb.refunds.findIndex(
    r => r.id === id.toUpperCase()
  );

  if (refundIdx === -1) {
    return notFound(res, `Refund ${id} not found.`);
  }

  const refund = pgDb.refunds[refundIdx];

  // Ownership check for merchants
  if (session.role === 'merchant' && refund.merchantId !== session.userId) {
    return error(res, 'Access denied.', [], 403);
  }

  // ── GET ────────────────────────────────────────────────
  if (req.method === 'GET') {
    const txn      = pgDb.transactions.find(t => t.id === refund.transactionId);
    const merchant = pgDb.users.find(u => u.id === refund.merchantId);
    const processor= refund.processedBy
      ? pgDb.users.find(u => u.id === refund.processedBy)
      : null;

    return success(res, {
      ...refund,
      transactionAmount: txn ? txn.amount            : 0,
      orderId:           txn ? txn.orderId            : 'Unknown',
      customerName:      txn ? txn.customerName       : 'Unknown',
      customerEmail:     txn ? txn.customerEmail      : 'Unknown',
      paymentMethod:     txn ? txn.method             : 'Unknown',
      merchantName:      merchant   ? merchant.businessName : 'Unknown',
      processedByName:   processor  ? processor.fullName    : null,
    }, 'Refund retrieved.');
  }

  // ── PUT — admin: approve or reject ─────────────────────
  if (req.method === 'PUT') {
    if (session.role !== 'admin') {
      return error(res, 'Access denied.', [
        { field: 'role', message: 'Only admins can process refunds.' },
      ], 403);
    }

    const { status, adminRemarks } = req.body;

    if (isBlank(status)) {
      return error(res, 'Status is required.', [
        { field: 'status', message: 'Please provide a status: approved or rejected.' },
      ], 400);
    }

    const validStatuses = ['approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return error(res, 'Invalid status.', [
        { field: 'status', message: 'Status must be approved or rejected.' },
      ], 400);
    }

    if (refund.status !== 'pending') {
      return error(res, 'Refund already processed.', [
        { field: 'status', message: `This refund has already been ${refund.status}.` },
      ], 400);
    }

    if (status === 'rejected' && isBlank(adminRemarks)) {
      return error(res, 'Remarks required.', [
        { field: 'adminRemarks', message: 'Please provide a reason for rejection.' },
      ], 400);
    }

    const now = new Date().toISOString();

    pgDb.refunds[refundIdx].status       = status;
    pgDb.refunds[refundIdx].processedBy  = session.userId;
    pgDb.refunds[refundIdx].processedAt  = now;
    pgDb.refunds[refundIdx].adminRemarks = adminRemarks ? adminRemarks.trim() : '';
    pgDb.refunds[refundIdx].updatedAt    = now;

    if (status === 'approved') {
      pgDb.refunds[refundIdx].gatewayRefundRef =
        'RFG' + Date.now().toString().slice(-6) + Math.random().toString(36).slice(2, 6).toUpperCase();

      // Update transaction refund status
      const txnIdx = pgDb.transactions.findIndex(
        t => t.id === refund.transactionId
      );
      if (txnIdx !== -1) {
        const txn         = pgDb.transactions[txnIdx];
        const totalRefunded = pgDb.refunds
          .filter(r => r.transactionId === txn.id && r.status === 'approved')
          .reduce((s, r) => s + r.amount, 0);

        pgDb.transactions[txnIdx].refundStatus =
          totalRefunded >= txn.amount ? 'refunded' : 'partial_refund';
        pgDb.transactions[txnIdx].refundAmount = totalRefunded;
        pgDb.transactions[txnIdx].updatedAt    = now;
      }
    }

    return success(res, {
      refundId:     refund.id,
      status,
      adminRemarks: adminRemarks || '',
      processedAt:  now,
    }, `Refund ${refund.id} has been ${status}.`);
  }

  return methodNotAllowed(res);
}