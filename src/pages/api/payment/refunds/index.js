// ============================================================
// GET  /api/payment/refunds — list refunds
// POST /api/payment/refunds — request a refund
// BUG: refund amount > original allowed — intentional
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidRefundAmount } = require('../../../../lib/pgValidators');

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

function enrichRefund(refund) {
  const txn      = pgDb.transactions.find(t => t.id === refund.transactionId);
  const merchant = pgDb.users.find(u => u.id === refund.merchantId);
  return {
    ...refund,
    transactionAmount: txn ? txn.amount        : 0,
    orderId:           txn ? txn.orderId        : 'Unknown',
    customerName:      txn ? txn.customerName   : 'Unknown',
    paymentMethod:     txn ? txn.method         : 'Unknown',
    merchantName:      merchant ? merchant.businessName : 'Unknown',
  };
}

export default function handler(req, res) {
  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  // ── GET — list refunds ─────────────────────────────────
  if (req.method === 'GET') {
    const {
      status,
      merchantId,
      search,
      dateFrom,
      dateTo,
      page  = 1,
      limit = 15,
    } = req.query;

    let refunds = [...pgDb.refunds];

    // Merchant sees only their own
    if (session.role === 'merchant') {
      refunds = refunds.filter(r => r.merchantId === session.userId);
    }

    // Admin filter by merchant
    if (session.role === 'admin' && merchantId) {
      refunds = refunds.filter(r => r.merchantId === merchantId);
    }

    // Filter by status
    if (status && status !== 'all') {
      refunds = refunds.filter(r => r.status === status);
    }

    // Filter by date range
    if (dateFrom) {
      refunds = refunds.filter(
        r => new Date(r.createdAt) >= new Date(dateFrom)
      );
    }
    if (dateTo) {
      refunds = refunds.filter(
        r => new Date(r.createdAt) <= new Date(dateTo + 'T23:59:59.999Z')
      );
    }

    // Search
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      refunds = refunds.filter(r => {
        const txn = pgDb.transactions.find(t => t.id === r.transactionId);
        return (
          r.id.toLowerCase().includes(q)               ||
          r.transactionId.toLowerCase().includes(q)    ||
          (txn && txn.orderId.toLowerCase().includes(q))
        );
      });
    }

    // Sort newest first
    refunds.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Pagination
    const pageNum    = parseInt(page);
    const limitNum   = parseInt(limit);
    const total      = refunds.length;
    const totalPages = Math.ceil(total / limitNum);
    const startIdx   = (pageNum - 1) * limitNum;
    const paginated  = refunds
      .slice(startIdx, startIdx + limitNum)
      .map(enrichRefund);

    // Summary
    const summary = {
      total,
      totalAmount:    refunds.reduce((s, r) => s + r.amount, 0),
      pendingCount:   refunds.filter(r => r.status === 'pending').length,
      approvedCount:  refunds.filter(r => r.status === 'approved').length,
      rejectedCount:  refunds.filter(r => r.status === 'rejected').length,
    };

    return success(res, {
      refunds: paginated,
      summary,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages,
        hasNext:    pageNum < totalPages,
        hasPrev:    pageNum > 1,
      },
    }, 'Refunds retrieved.');
  }

  // ── POST — request a refund ────────────────────────────
  if (req.method === 'POST') {
    const {
      transactionId,
      amount,
      type   = 'full',
      reason,
    } = req.body;

    const errors = [];

    if (isBlank(transactionId)) {
      errors.push({ field: 'transactionId', message: 'Transaction ID is required.' });
    }
    if (isBlank(amount)) {
      errors.push({ field: 'amount', message: 'Refund amount is required.' });
    }
    if (isBlank(reason)) {
      errors.push({ field: 'reason', message: 'Refund reason is required.' });
    } else if (reason.trim().length < 10) {
      errors.push({ field: 'reason', message: 'Please provide a detailed reason (min 10 characters).' });
    }

    if (errors.length > 0) {
      return error(res, 'Please fill in all required fields.', errors, 400);
    }

    // Find transaction
    const txn = pgDb.transactions.find(
      t => t.id === transactionId.toUpperCase()
    );

    if (!txn) {
      return error(res, 'Transaction not found.', [
        { field: 'transactionId', message: `Transaction ${transactionId} does not exist.` },
      ], 404);
    }

    // Ownership check
    if (session.role === 'merchant' && txn.merchantId !== session.userId) {
      return error(res, 'Access denied.', [
        { field: 'transactionId', message: 'You can only refund your own transactions.' },
      ], 403);
    }

    // Must be successful
    if (txn.status !== 'success') {
      return error(res, 'Refund not allowed.', [
        { field: 'transactionId', message: `Cannot refund a ${txn.status} transaction.` },
      ], 400);
    }

    // Check already fully refunded
    if (txn.refundStatus === 'refunded') {
      return error(res, 'Already refunded.', [
        { field: 'transactionId', message: 'This transaction has already been fully refunded.' },
      ], 400);
    }

    // Check pending refund exists
    const pendingRefund = pgDb.refunds.find(
      r => r.transactionId === txn.id && r.status === 'pending'
    );
    if (pendingRefund) {
      return error(res, 'Pending refund exists.', [
        { field: 'transactionId', message: `A refund request (${pendingRefund.id}) is already pending for this transaction.` },
      ], 409);
    }

    const refundAmount = parseFloat(amount);

    // BUG: refund > original amount allowed — intentional
    // Real: if (!isValidRefundAmount(amount, txn.amount)) ...
    if (isNaN(refundAmount) || refundAmount <= 0) {
      return error(res, 'Invalid refund amount.', [
        { field: 'amount', message: 'Refund amount must be a positive number.' },
      ], 400);
    }

    // Validate refund type
    const validTypes = ['full', 'partial'];
    if (!validTypes.includes(type)) {
      return error(res, 'Invalid refund type.', [
        { field: 'type', message: 'Refund type must be full or partial.' },
      ], 400);
    }

    if (type === 'partial' && refundAmount >= txn.amount) {
      return error(res, 'Invalid partial refund.', [
        { field: 'amount', message: 'Partial refund amount must be less than the original transaction amount.' },
      ], 400);
    }

    if (refundAmount > txn.amount) {
      // BUG: this warning is shown but refund is still allowed
      // Real: return error(...)
    }

    const now = new Date().toISOString();
    const newRefundId = pgDb.nextRefundId();

    const newRefund = {
      id:              newRefundId,
      transactionId:   txn.id,
      merchantId:      txn.merchantId,
      amount:          refundAmount,
      type,
      reason:          reason.trim(),
      status:          'pending',
      processedBy:     null,
      processedAt:     null,
      adminRemarks:    '',
      gatewayRefundRef:null,
      createdAt:       now,
      updatedAt:       now,
    };

    pgDb.refunds.push(newRefund);

    return success(res, {
      refundId:      newRefundId,
      transactionId: txn.id,
      amount:        refundAmount,
      type,
      status:        'pending',
      warning:       refundAmount > txn.amount
        ? `⚠ Bug: Refund amount (₹${refundAmount}) exceeds original transaction (₹${txn.amount}).`
        : null,
    }, `Refund request ${newRefundId} submitted. Awaiting admin approval.`, 201);
  }

  return methodNotAllowed(res);
}