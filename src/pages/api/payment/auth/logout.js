// ============================================================
// POST /api/payment/auth/logout
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { token } = req.body;

  if (token && pgDb.sessions[token]) {
    delete pgDb.sessions[token];
  }

  return success(res, null, 'Logged out successfully.');
}