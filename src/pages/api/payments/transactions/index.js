// ============================================================
// GET  /api/payments/transactions   — get user transactions
// POST /api/payments/transactions   — make payment
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidAmount } = require('../../../../lib/pgValidators');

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
function buildTxnResponse(txns) {
  return txns.map(t => ({
    id:        t.id,
    cardId:    t.cardId,
    amount:    t.amount,
    status:    t.status,
    createdAt: t.createdAt,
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
  // GET — fetch transactions
  // ==========================================================
  if (req.method === 'GET') {

    const userCards = pgDb.cards
      .filter(c => c.userId === userId)
      .map(c => c.id);

    const userTxns = pgDb.transactions.filter(
      t => userCards.includes(t.cardId)
    );

    return success(
      res,
      buildTxnResponse(userTxns),
      'Transactions fetched successfully.'
    );
  }

  // ==========================================================
  // POST — make payment
  // ==========================================================
  if (req.method === 'POST') {

    const { cardId, amount } = req.body;
    const errors = [];

    // ── Validation ─────────────────────────────────────────
    if (isBlank(cardId)) {
      errors.push({
        field: 'cardId',
        message: 'Card ID is required.',
      });
    }

    if (isBlank(amount)) {
      errors.push({
        field: 'amount',
        message: 'Amount is required.',
      });
    }

    if (errors.length > 0) {
      return error(res, 'Validation failed.', errors, 400);
    }

    // FIX: reject zero and negative amounts
    if (!isValidAmount(amount)) {
      return error(res, 'Invalid amount.', [
        {
          field: 'amount',
          message: 'Amount must be a number greater than 0.',
        },
      ], 400);
    }

    // ── Find card ─────────────────────────────────────────
    const card = pgDb.cards.find(c => c.id === cardId);

    if (!card) {
      return error(res, 'Card not found.', [], 404);
    }

    // FIX: ownership validation
    if (card.userId !== userId) {
      return error(res, 'Forbidden. You do not have access to this card.', [], 403);
    }

    // FIX: blocked card cannot be used for payments
    if (card.status === 'blocked') {
      return error(res, 'Payment failed.', [
        {
          field: 'cardId',
          message: 'This card is blocked and cannot be used.',
        },
      ], 400);
    }

    // ── Credit limit check ────────────────────────────────
    if (card.used + Number(amount) > card.limit) {
      return error(res, 'Payment failed.', [
        {
          field: 'amount',
          message: 'Credit limit exceeded.',
        },
      ], 400);
    }

    // ── Create transaction ───────────────────────────────
    const txn = {
      id:        pgDb.nextTxnId(),
      cardId:    card.id,
      amount:    Number(amount),
      status:    Math.random() > 0.3 ? 'success' : 'failed',
      createdAt: new Date().toISOString(),
    };

    // FIX: only deduct from card usage if transaction succeeded
    if (txn.status === 'success') {
      card.used += Number(amount);
    }

    pgDb.transactions.push(txn);

    return success(
      res,
      txn,
      'Transaction processed.',
      201
    );
  }

  // ==========================================================
  // Method not allowed
  // ==========================================================
  return methodNotAllowed(res);
}