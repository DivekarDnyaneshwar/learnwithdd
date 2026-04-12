const hcDb = require('../../../../lib/healthcareDb');
const { success, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { token } = req.body;

  if (token && hcDb.sessions[token]) {
    delete hcDb.sessions[token];
  }

  return success(res, null, 'Logged out successfully.');
}