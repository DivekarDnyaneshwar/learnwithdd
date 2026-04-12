// ============================================================
// GET  /api/payments/cards   — get user cards
// POST /api/payments/cards   — create new virtual card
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

// ── Build card response ────────────────────────────────────
function buildCardResponse(cards) {
  return cards.map(c => ({
    id:        c.id,
    number:    c.number,
    name:      c.name,
    limit:     c.limit,
    used:      c.used,
    available: c.limit - c.used,
    status:    c.status,
    createdAt: c.createdAt,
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
  // GET — fetch cards
  // ==========================================================
  if (req.method === 'GET') {

    const userCards = pgDb.cards.filter(
      c => c.userId === userId
    );

    return success(
      res,
      buildCardResponse(userCards),
      'Cards fetched successfully.'
    );
  }

  // ==========================================================
  // POST — create card
  // ==========================================================
  if (req.method === 'POST') {

    const { name, limit } = req.body;
    const errors = [];

    // ── Validation ─────────────────────────────────────────
    if (isBlank(name)) {
      errors.push({
        field: 'name',
        message: 'Card holder name is required.',
      });
    }

    if (isBlank(limit)) {
      errors.push({
        field: 'limit',
        message: 'Credit limit is required.',
      });
    }

    if (errors.length > 0) {
      return error(res, 'Validation failed.', errors, 400);
    }

    if (!isValidLimit(limit)) {
      return error(res, 'Invalid limit.', [
        {
          field: 'limit',
          message: 'Limit must be a valid number.',
        },
      ], 400);
    }

    // BUG: no min/max limit validation

    // ── Create card ───────────────────────────────────────
    const newCard = {
      id:        pgDb.nextCardId(),
      userId:    userId,
      number:    '4111 1111 1111 ' + Math.floor(1000 + Math.random() * 9000),
      name:      name,
      limit:     Number(limit),
      used:      0,
      status:    'active',
      createdAt: new Date().toISOString(),
    };

    pgDb.cards.push(newCard);

    return success(
      res,
      newCard,
      'Card created successfully.',
      201
    );
  }

  // ==========================================================
  // Method not allowed
  // ==========================================================
  return methodNotAllowed(res);
}