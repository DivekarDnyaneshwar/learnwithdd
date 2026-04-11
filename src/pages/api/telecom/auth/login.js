const telecomDb = require('../../../../lib/telecomDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

const VALID_AGENTS = {
  agent: { password: 'agent123', name: 'Telecom Agent', role: 'agent' },
  admin: { password: 'admin123', name: 'Admin',         role: 'admin' },
};

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { username, password } = req.body;
  const errors = [];

  // BUG: blank username is accepted — intentional
  if (!password || password.trim() === '') {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

  const agent = VALID_AGENTS[username];

  if (!agent) {
    return error(res, 'Authentication failed.', [{ field: 'username', message: 'Username not found.' }], 401);
  }

  if (agent.password !== password) {
    return error(res, 'Authentication failed.', [{ field: 'password', message: 'Incorrect password.' }], 401);
  }

  const token = 'tel_tok_' + Date.now() + '_' + Math.random().toString(36).slice(2);
  telecomDb.sessions[token] = {
    username,
    name: agent.name,
    role: agent.role,
    createdAt: Date.now(),
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  };

  return success(res, {
    token,
    user: { username, name: agent.name, role: agent.role },
  }, 'Login successful.');
}