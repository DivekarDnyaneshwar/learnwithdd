// ============================================================
// POST /api/payment/auth/verify-otp
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidOtp } = require('../../../../lib/pgValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email, otp } = req.body;
  const errors = [];

  if (isBlank(email)) errors.push({ field: 'email', message: 'Email is required.' });
  if (isBlank(otp))   errors.push({ field: 'otp',   message: 'OTP is required.'   });

  if (errors.length > 0) {
    return error(res, 'Please fill in all fields.', errors, 400);
  }

  if (!isValidOtp(otp)) {
    return error(res, 'Invalid OTP format.', [
      { field: 'otp', message: 'OTP must be exactly 6 digits.' },
    ], 400);
  }

  const key    = email.toLowerCase().trim();
  const stored = pgDb.otpStore[key];

  if (!stored) {
    return error(res, 'OTP not found.', [
      { field: 'otp', message: 'No OTP request found. Please request a new OTP.' },
    ], 400);
  }

  if (stored.used) {
    return error(res, 'OTP already used.', [
      { field: 'otp', message: 'This OTP has already been used. Request a new one.' },
    ], 400);
  }

  if (Date.now() > stored.expiresAt) {
    delete pgDb.otpStore[key];
    return error(res, 'OTP expired.', [
      { field: 'otp', message: 'This OTP has expired. Please request a new one.' },
    ], 400);
  }

  if (stored.otp !== String(otp).trim()) {
    return error(res, 'Invalid OTP.', [
      { field: 'otp', message: 'Incorrect OTP. Please check and try again.' },
    ], 400);
  }

  pgDb.otpStore[key].used = true;

  const resetToken = 'pg_reset_' + Date.now() + '_' + Math.random().toString(36).slice(2);
  pgDb.otpStore[key].resetToken = resetToken;

  return success(res, {
    resetToken,
    email: key,
  }, 'OTP verified successfully.');
}