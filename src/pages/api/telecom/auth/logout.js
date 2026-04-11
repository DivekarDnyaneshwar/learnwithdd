const telecomDb = require('../../../../lib/telecomDb');
const { success, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);
  const { token } = req.body;
  if (token && telecomDb.sessions[token]) {
    delete telecomDb.sessions[token];
  }
  return success(res, null, 'Logged out successfully.');
}