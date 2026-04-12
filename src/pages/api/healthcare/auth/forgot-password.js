const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidEmail, generateOtp } = require('../../../../lib/hcValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email } = req.body;

  if (isBlank(email))
    return error(res, 'Email is required.', [{ field: 'email', message: 'Please enter your registered email address.' }], 400);

  if (!isValidEmail(email))
    return error(res, 'Invalid email.', [{ field: 'email', message: 'Please enter a valid email address.' }], 400);

  // Check if email exists
  const user = hcDb.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());

  if (!user) {
    return error(res, 'Email not found.', [
      { field: 'email', message: 'No account found with this email address.' }
    ], 404);
  }

  if (user.status !== 'active') {
    return error(res, 'Account not active.', [
      { field: 'email', message: 'This account is not active. Please contact the administrator.' }
    ], 403);
  }

  // Generate OTP
  const otp = generateOtp();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  hcDb.otpStore[email.toLowerCase().trim()] = {
    otp,
    expiresAt,
    userId: user.id,
    used: false,
  };

  // In production this would send email
  // For demo we return OTP in response
  return success(res, {
    email: user.email,
    otp,   // Demo only — never return OTP in production
    expiresInMinutes: 10,
    message: `OTP sent to ${user.email}. Valid for 10 minutes.`,
  }, 'OTP generated successfully.');
}