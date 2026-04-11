const telecomDb = require('../../../../lib/telecomDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { token } = req.body;
  if (!token) return error(res, 'No token provided.', [], 401);

  const session = telecomDb.sessions[token];
  if (!session) return error(res, 'Invalid or expired session.', [], 401);

  if (Date.now() > session.expiresAt) {
    delete telecomDb.sessions[token];
    return error(res, 'Session expired. Please log in again.', [], 401);
  }

  return success(res, { username: session.username, name: session.name, role: session.role }, 'Session valid.');
}