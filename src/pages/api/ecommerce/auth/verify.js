// ============================================================
// POST /api/ecommerce/auth/verify
// Verifies session token is valid and not expired
// Called by useEcommerceAuth hook on every protected page load
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { token } = req.body;

  // ── Token presence check ───────────────────────────────
  if (!token) {
    return error(
      res,
      'No token provided.',
      [],
      401
    );
  }

  // ── Look up session ────────────────────────────────────
  const session = ecDb.sessions[token];

  if (!session) {
    return error(
      res,
      'Invalid session. Please log in again.',
      [],
      401
    );
  }

  // ── Check expiry ───────────────────────────────────────
  if (Date.now() > session.expiresAt) {
    delete ecDb.sessions[token];
    return error(
      res,
      'Session expired. Please log in again.',
      [],
      401
    );
  }

  // ── Extend session by 8 hours on every verify call ─────
  // This keeps active users logged in
  ecDb.sessions[token].expiresAt = Date.now() + 8 * 60 * 60 * 1000;

  return success(res, {
    userId: session.userId,
    name:   session.name,
    email:  session.email,
    role:   session.role,
  }, 'Session valid.');
}