// ============================================================
// GET  /api/payments/refund   — get user refunds
// POST /api/payments/refund   — process refund
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank } = require('../../../../lib/pgValidators');

// ── Auth helper ────────────────────────────────────────────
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

// ── Build response ─────────────────────────────────────────
function buildRefundResponse(refunds) {
  return refunds.map(r => ({
    id:        r.id,
    txnId:     r.txnId,
    amount:    r.amount,
    status:    r.status,
    createdAt: r.createdAt,
  }));
}

// ============================================================
// Main handler
// ============================================================
export default function handler(req, res) {

  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const userId = session.userId;

  // ==========================================================
  // GET — fetch refunds
  // ==========================================================
  if (req.method === 'GET') {

    const userCards = pgDb.cards
      .filter(c => c.userId === userId)
      .map(c => c.id);

    const userTxns = pgDb.transactions
      .filter(t => userCards.includes(t.cardId))
      .map(t => t.id);

    const userRefunds = pgDb.refunds.filter(
      r => userTxns.includes(r.txnId)
    );

    return success(
      res,
      buildRefundResponse(userRefunds),
      'Refunds fetched successfully.'
    );
  }

  // ==========================================================
  // POST — process refund
  // ==========================================================
  if (req.method === 'POST') {

    const { txnId } = req.body;
    const errors = [];

    // ── Validation ─────────────────────────────────────────
    if (isBlank(txnId)) {
      errors.push({
        field: 'txnId',
        message: 'Transaction ID is required.',
      });
    }

    if (errors.length > 0) {
      return error(res, 'Validation failed.', errors, 400);
    }

    // ── Find transaction ───────────────────────────────────
    const txn = pgDb.transactions.find(t => t.id === txnId);

    if (!txn) {
      return error(res, 'Transaction not found.', [], 404);
    }

    // FIX: ownership validation — txn must belong to a card owned by session user
    const card = pgDb.cards.find(c => c.id === txn.cardId);

    if (!card || card.userId !== userId) {
      return error(res, 'Forbidden. You do not have access to this transaction.', [], 403);
    }

    // FIX: only allow refund on successful transactions
    if (txn.status !== 'success') {
      return error(res, 'Refund failed.', [
        {
          field: 'txnId',
          message: 'Only successful transactions can be refunded.',
        },
      ], 400);
    }

    // FIX: prevent duplicate refunds
    const existing = pgDb.refunds.find(r => r.txnId === txnId);

    if (existing) {
      return error(res, 'Refund failed.', [
        {
          field: 'txnId',
          message: 'A refund has already been processed for this transaction.',
        },
      ], 400);
    }

    // ── Create refund ──────────────────────────────────────
    const refund = {
      id:        pgDb.nextRefundId(),
      txnId:     txn.id,
      amount:    txn.amount,
      status:    'processed',
      createdAt: new Date().toISOString(),
    };

    pgDb.refunds.push(refund);

    // FIX: ensure card.used never goes below 0
    card.used = Math.max(0, card.used - txn.amount);

    // FIX: mark transaction as refunded
    txn.status = 'refunded';

    return success(
      res,
      refund,
      'Refund processed successfully.',
      201
    );
  }

  // ==========================================================
  // Method not allowed
  // ==========================================================
  return methodNotAllowed(res);
}