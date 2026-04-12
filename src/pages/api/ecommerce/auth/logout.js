// ============================================================
// POST /api/ecommerce/auth/logout
// Destroys session token from server-side store
// Always returns success even if token not found
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { token } = req.body;

  // ── Destroy session if it exists ───────────────────────
  if (token && ecDb.sessions[token]) {
    delete ecDb.sessions[token];
  }

  return success(res, null, 'Logged out successfully.');
}