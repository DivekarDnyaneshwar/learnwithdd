import db from '../../../../lib/db';
import { success, error, methodNotAllowed } from '../../../../lib/response';
import { isBlank } from '../../../../lib/validators';

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { username, password } = req.body;
  const errors = [];

  // Validation
  if (isBlank(username)) errors.push({ field: 'username', message: 'Username is required.' });
  if (isBlank(password)) errors.push({ field: 'password', message: 'Password is required.' });

  if (errors.length > 0) {
    return error(res, 'Validation failed.', errors, 400);
  }

  // Check credentials
  if (username !== 'admin') {
    return error(res, 'Authentication failed.', [{ field: 'username', message: 'Username not found in system.' }], 401);
  }

  if (password !== 'admin123') {
    return error(res, 'Authentication failed.', [{ field: 'password', message: 'Incorrect password.' }], 401);
  }

  const session = db.sessions[username];

  return success(res, {
    token: 'demo-jwt-token-' + Date.now(),
    user: {
      id: session.userId,
      name: session.name,
      role: session.role,
    },
  }, 'Login successful.');
}