// ============================================================
// POST /api/payment/auth/forgot-password
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidEmail, generateOtp } = require('../../../../lib/pgValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email } = req.body;

  if (isBlank(email)) {
    return error(res, 'Email is required.', [
      { field: 'email', message: 'Please enter your registered email address.' },
    ], 400);
  }

  if (!isValidEmail(email)) {
    return error(res, 'Invalid email.', [
      { field: 'email', message: 'Please enter a valid email address.' },
    ], 400);
  }

  const user = pgDb.users.find(
    u => u.email.toLowerCase() === email.toLowerCase().trim()
  );

  if (!user) {
    return error(res, 'Email not found.', [
      { field: 'email', message: 'No account found with this email address.' },
    ], 404);
  }

  if (user.status !== 'active') {
    return error(res, 'Account not active.', [
      { field: 'email', message: 'This account is not active. Please contact support.' },
    ], 403);
  }

  const otp       = generateOtp();
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const key       = email.toLowerCase().trim();

  pgDb.otpStore[key] = {
    otp,
    expiresAt,
    userId:     user.id,
    used:       false,
    resetToken: null,
  };

  return success(res, {
    email:            user.email,
    otp,
    expiresInMinutes: 10,
  }, 'OTP generated. Valid for 10 minutes.');
}