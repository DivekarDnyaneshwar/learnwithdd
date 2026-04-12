// ============================================================
// PUT    /api/payments/cards/{cardId}      — update card
// DELETE /api/payments/cards/{cardId}      — block (soft delete)
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidLimit } = require('../../../../lib/pgValidators');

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

// ============================================================
// Main handler
// ============================================================
export default function handler(req, res) {

  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const { cardId } = req.query;

  // ── Find card ────────────────────────────────────────────
  const card = pgDb.cards.find(c => c.id === cardId);

  if (!card) {
    return error(res, 'Card not found.', [], 404);
  }

  // FIX: ownership validation — only the card owner can modify it
  if (card.userId !== session.userId) {
    return error(res, 'Forbidden. You do not have access to this card.', [], 403);
  }

  // ==========================================================
  // PUT — update card
  // ==========================================================
  if (req.method === 'PUT') {

    const { name, limit } = req.body;
    const errors = [];

    // ── Name update ────────────────────────────────────────
    if (!isBlank(name)) {
      card.name = name;
    }

    // ── Limit update ───────────────────────────────────────
    if (!isBlank(limit)) {
      if (!isValidLimit(limit)) {
        errors.push({
          field: 'limit',
          message: 'Limit must be a valid number.',
        });
      } else if (Number(limit) < card.used) {
        // FIX: prevent reducing limit below already used amount
        errors.push({
          field: 'limit',
          message: `Limit cannot be less than the amount already used (${card.used}).`,
        });
      } else {
        card.limit = Number(limit);
      }
    }

    if (errors.length > 0) {
      return error(res, 'Validation failed.', errors, 400);
    }

    return success(
      res,
      card,
      'Card updated successfully.'
    );
  }

  // ==========================================================
  // DELETE — block card
  // ==========================================================
  if (req.method === 'DELETE') {

    // Soft delete → mark as blocked
    card.status = 'blocked';

    return success(
      res,
      card,
      'Card blocked successfully.'
    );
  }

  // ==========================================================
  // Method not allowed
  // ==========================================================
  return methodNotAllowed(res);
}