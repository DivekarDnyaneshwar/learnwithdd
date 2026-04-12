// ============================================================
// POST /api/payment/auth/verify
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { token } = req.body;

  if (!token) {
    return error(res, 'No token provided.', [], 401);
  }

  const session = pgDb.sessions[token];

  if (!session) {
    return error(res, 'Invalid session. Please log in again.', [], 401);
  }

  if (Date.now() > session.expiresAt) {
    delete pgDb.sessions[token];
    return error(res, 'Session expired. Please log in again.', [], 401);
  }

  // Extend session
  pgDb.sessions[token].expiresAt = Date.now() + 8 * 60 * 60 * 1000;

  return success(res, {
    userId:   session.userId,
    name:     session.name,
    email:    session.email,
    role:     session.role,
    business: session.business,
  }, 'Session valid.');
}