// ============================================================
// POST /api/ecommerce/auth/forgot-password
// Step 1 of password reset flow
// Validates email exists, generates OTP, returns OTP for demo
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidEmail, generateOtp } = require('../../../../lib/ecValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email } = req.body;

  // ── Validate email ─────────────────────────────────────
  if (isBlank(email)) {
    return error(res, 'Email is required.', [
      {
        field:   'email',
        message: 'Please enter your registered email address.',
      },
    ], 400);
  }

  if (!isValidEmail(email)) {
    return error(res, 'Invalid email.', [
      {
        field:   'email',
        message: 'Please enter a valid email address.',
      },
    ], 400);
  }

  // ── Check if email exists ──────────────────────────────
  const user = ecDb.users.find(
    u => u.email.toLowerCase() === email.toLowerCase().trim()
  );

  if (!user) {
    return error(res, 'Email not found.', [
      {
        field:   'email',
        message: 'No account found with this email address.',
      },
    ], 404);
  }

  if (user.status !== 'active') {
    return error(res, 'Account not active.', [
      {
        field:   'email',
        message: 'This account is not active. Please contact support.',
      },
    ], 403);
  }

  // ── Generate OTP ───────────────────────────────────────
  const otp       = generateOtp();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  const key = email.toLowerCase().trim();

  ecDb.otpStore[key] = {
    otp,
    expiresAt,
    userId: user.id,
    used:   false,
    resetToken: null,
  };

  // In production this would send an email
  // For demo we return the OTP directly in the response
  return success(res, {
    email:            user.email,
    otp,              // Demo only — NEVER return OTP in production
    expiresInMinutes: 10,
  }, `OTP generated. Valid for 10 minutes.`);
}