// ============================================================
// POST /api/ecommerce/auth/verify-otp
// Step 2 of password reset flow
// Validates OTP, returns reset token for step 3
// BUG: OTP expiry not enforced in UI — intentional
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidOtp } = require('../../../../lib/ecValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email, otp } = req.body;
  const errors = [];

  // ── Required field checks ──────────────────────────────
  if (isBlank(email)) {
    errors.push({
      field:   'email',
      message: 'Email is required.',
    });
  }

  if (isBlank(otp)) {
    errors.push({
      field:   'otp',
      message: 'OTP is required.',
    });
  }

  if (errors.length > 0) {
    return error(
      res,
      'Please fill in all fields.',
      errors,
      400
    );
  }

  // ── OTP format validation ──────────────────────────────
  if (!isValidOtp(otp)) {
    return error(res, 'Invalid OTP format.', [
      {
        field:   'otp',
        message: 'OTP must be exactly 6 digits.',
      },
    ], 400);
  }

  // ── Look up OTP in store ───────────────────────────────
  const key    = email.toLowerCase().trim();
  const stored = ecDb.otpStore[key];

  if (!stored) {
    return error(res, 'OTP not found.', [
      {
        field:   'otp',
        message: 'No OTP request found for this email. Please request a new OTP.',
      },
    ], 400);
  }

  // ── Check if already used ──────────────────────────────
  if (stored.used) {
    return error(res, 'OTP already used.', [
      {
        field:   'otp',
        message: 'This OTP has already been used. Please request a new one.',
      },
    ], 400);
  }

  // ── Check expiry ───────────────────────────────────────
  // BUG: this check is correct on the API side
  // but the frontend does not warn user when OTP expires
  // so expired OTPs still get submitted
  if (Date.now() > stored.expiresAt) {
    delete ecDb.otpStore[key];
    return error(res, 'OTP expired.', [
      {
        field:   'otp',
        message: 'This OTP has expired. Please request a new one.',
      },
    ], 400);
  }

  // ── Validate OTP value ─────────────────────────────────
  if (stored.otp !== String(otp).trim()) {
    return error(res, 'Invalid OTP.', [
      {
        field:   'otp',
        message: 'Incorrect OTP. Please check and try again.',
      },
    ], 400);
  }

  // ── Mark OTP as used ──────────────────────────────────
  ecDb.otpStore[key].used = true;

  // ── Generate reset token ───────────────────────────────
  const resetToken = 'ec_reset_' +
    Date.now() + '_' +
    Math.random().toString(36).slice(2);

  ecDb.otpStore[key].resetToken = resetToken;

  return success(res, {
    resetToken,
    email: key,
  }, 'OTP verified successfully. You may now reset your password.');
}