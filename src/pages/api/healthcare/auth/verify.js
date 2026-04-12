const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { token } = req.body;

  if (!token)
    return error(res, 'No token provided.', [], 401);

  const session = hcDb.sessions[token];

  if (!session)
    return error(res, 'Invalid session. Please log in again.', [], 401);

  if (Date.now() > session.expiresAt) {
    delete hcDb.sessions[token];
    return error(res, 'Session expired. Please log in again.', [], 401);
  }

  return success(res, {
    userId: session.userId,
    name:   session.name,
    email:  session.email,
    role:   session.role,
  }, 'Session valid.');
}