// ============================================================
// POST /api/ecommerce/auth/login
// Validates credentials, creates session, returns token
// ============================================================

const ecDb      = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidEmail }            = require('../../../../lib/ecValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email, password } = req.body;
  const errors = [];

  // ── Field level validation ─────────────────────────────
  if (isBlank(email)) {
    errors.push({
      field:   'email',
      message: 'Email address is required.',
    });
  } else if (!isValidEmail(email)) {
    errors.push({
      field:   'email',
      message: 'Please enter a valid email address.',
    });
  }

  if (isBlank(password)) {
    errors.push({
      field:   'password',
      message: 'Password is required.',
    });
  }

  if (errors.length > 0) {
    return error(res, 'Please fix the errors below.', errors, 400);
  }

  // ── Find user by email ─────────────────────────────────
  const user = ecDb.users.find(
    u => u.email.toLowerCase() === email.toLowerCase().trim()
  );

  // BUG: reveals whether email or password is wrong
  // Real app should always say "Invalid credentials"
  if (!user) {
    return error(res, 'Login failed.', [
      {
        field:   'email',
        message: 'No account found with this email address.',
      },
    ], 401);
  }

  if (user.password !== password) {
    return error(res, 'Login failed.', [
      {
        field:   'password',
        message: 'Incorrect password. Please try again.',
      },
    ], 401);
  }

  // ── Account status checks ──────────────────────────────
  if (user.status === 'suspended') {
    return error(res, 'Account suspended.', [
      {
        field:   'email',
        message: 'Your account has been suspended. Please contact support.',
      },
    ], 403);
  }

  if (user.status === 'inactive') {
    return error(res, 'Account inactive.', [
      {
        field:   'email',
        message: 'Your account is inactive. Please contact support.',
      },
    ], 403);
  }

  if (user.status !== 'active') {
    return error(res, 'Account not active.', [
      {
        field:   'email',
        message: 'Your account is not active. Please contact support.',
      },
    ], 403);
  }

  // ── Create session token ───────────────────────────────
  const token = 'ec_tok_' +
    Date.now() + '_' +
    Math.random().toString(36).slice(2);

  ecDb.sessions[token] = {
    userId:    user.id,
    email:     user.email,
    name:      user.fullName,
    role:      user.role,
    createdAt: Date.now(),
    expiresAt: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
  };

  // ── Update last login timestamp ────────────────────────
  const userIdx = ecDb.users.findIndex(u => u.id === user.id);
  if (userIdx !== -1) {
    ecDb.users[userIdx].lastLogin = new Date().toISOString();
  }

  return success(res, {
    token,
    user: {
      id:       user.id,
      name:     user.fullName,
      email:    user.email,
      role:     user.role,
      mobile:   user.mobile,
    },
  }, `Welcome back, ${user.fullName}!`);
}