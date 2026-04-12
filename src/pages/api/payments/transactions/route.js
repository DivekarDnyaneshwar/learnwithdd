// ============================================================
// POST /api/payments/transactions
// GET  /api/payments/transactions
//
// Handles payment processing and transaction history
// Validates card, limit, and processes payment
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidNumber } = require('../../../../lib/pgValidators');

// ============================================================
// GET - Fetch all transactions
// ============================================================
export default function handler(req, res) {
  if (req.method === 'GET') {
    return success(res, pgDb.transactions, 'Transactions fetched successfully.');
  }

  if (req.method === 'POST') {
    const { cardId, amount } = req.body;
    const errors = [];

    // ── Required field validation ─────────────────────────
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
      return error(res, 'Please fix the errors below.', errors, 400);
    }

    // ── Amount validation ─────────────────────────────────
    if (!isValidNumber(amount)) {
      errors.push({
        field: 'amount',
        message: 'Amount must be a valid number.',
      });
    }

    // BUG: allows zero and negative values
    // No check for amount > 0

    if (errors.length > 0) {
      return error(res, 'Invalid amount.', errors, 400);
    }

    // ── Find card ─────────────────────────────────────────
    const card = pgDb.cards.find(c => c.id === cardId);

    if (!card) {
      return error(res, 'Card not found.', [
        {
          field: 'cardId',
          message: 'Invalid card selected.',
        },
      ], 404);
    }

    // BUG: blocked card still allowed
    // Missing: if (card.status === 'blocked') validation

    // ── Credit limit validation ───────────────────────────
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
      id: 'TXN' + (pgDb.transactions.length + 1),
      cardId: card.id,
      amount: Number(amount),
      status: Math.random() > 0.3 ? 'success' : 'failed',
      createdAt: new Date().toISOString(),
    };

    // BUG: sometimes failed txn still updates used amount
    if (txn.status === 'success' || Math.random() > 0.5) {
      card.used += Number(amount);
    }

    pgDb.transactions.push(txn);

    return success(res, txn, 'Transaction processed.');
  }

  return methodNotAllowed(res);
}