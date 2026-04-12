const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank } = require('../../../../lib/hcValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email, otp } = req.body;
  const errors = [];

  if (isBlank(email)) errors.push({ field: 'email',   message: 'Email is required.' });
  if (isBlank(otp))   errors.push({ field: 'otp',     message: 'OTP is required.' });

  if (errors.length > 0)
    return error(res, 'Please fill in all fields.', errors, 400);

  if (!/^\d{6}$/.test(otp))
    return error(res, 'Invalid OTP format.', [
      { field: 'otp', message: 'OTP must be exactly 6 digits.' }
    ], 400);

  const key     = email.toLowerCase().trim();
  const stored  = hcDb.otpStore[key];

  // BUG: OTP never expires in UI — intentional
  // Real app: if (Date.now() > stored.expiresAt) { return error expired }
  if (!stored) {
    return error(res, 'OTP not found.', [
      { field: 'otp', message: 'No OTP request found for this email. Please request a new OTP.' }
    ], 400);
  }

  if (stored.used) {
    return error(res, 'OTP already used.', [
      { field: 'otp', message: 'This OTP has already been used. Please request a new one.' }
    ], 400);
  }

  if (stored.otp !== otp) {
    return error(res, 'Invalid OTP.', [
      { field: 'otp', message: 'Incorrect OTP. Please check and try again.' }
    ], 400);
  }

  // Mark OTP as used
  hcDb.otpStore[key].used = true;

  // Generate reset token
  const resetToken = 'hc_reset_' + Date.now() + '_' + Math.random().toString(36).slice(2);
  hcDb.otpStore[key].resetToken = resetToken;

  return success(res, {
    resetToken,
    email: key,
  }, 'OTP verified successfully. You may now reset your password.');
}