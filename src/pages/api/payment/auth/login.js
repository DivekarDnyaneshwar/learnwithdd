// ============================================================
// POST /api/payment/auth/login
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidEmail }            = require('../../../../lib/pgValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email, password } = req.body;
  const errors = [];

  if (isBlank(email)) {
    errors.push({ field: 'email', message: 'Email address is required.' });
  } else if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (isBlank(password)) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  if (errors.length > 0) {
    return error(res, 'Please fix the errors below.', errors, 400);
  }

  // Find user — case insensitive email
  const user = pgDb.users.find(
    u => u.email.toLowerCase() === email.toLowerCase().trim()
  );

  // BUG: reveals email vs password mismatch — intentional
  if (!user) {
    return error(res, 'Login failed.', [
      { field: 'email', message: 'No account found with this email address.' },
    ], 401);
  }

  if (user.password !== password) {
    return error(res, 'Login failed.', [
      { field: 'password', message: 'Incorrect password. Please try again.' },
    ], 401);
  }

  if (user.status === 'suspended') {
    return error(res, 'Account suspended.', [
      { field: 'email', message: 'Your account has been suspended. Contact support.' },
    ], 403);
  }

  if (user.status !== 'active') {
    return error(res, 'Account inactive.', [
      { field: 'email', message: 'Your account is not active. Contact support.' },
    ], 403);
  }

  // Create session
  const token = 'pg_tok_' + Date.now() + '_' + Math.random().toString(36).slice(2);

  pgDb.sessions[token] = {
    userId:    user.id,
    email:     user.email,
    name:      user.fullName,
    role:      user.role,
    business:  user.businessName,
    createdAt: Date.now(),
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  };

  // Update last login
  const idx = pgDb.users.findIndex(u => u.id === user.id);
  if (idx !== -1) pgDb.users[idx].lastLogin = new Date().toISOString();

  return success(res, {
    token,
    user: {
      id:           user.id,
      name:         user.fullName,
      email:        user.email,
      role:         user.role,
      businessName: user.businessName,
      kycStatus:    user.kycStatus,
    },
  }, `Welcome back, ${user.fullName}!`);
}