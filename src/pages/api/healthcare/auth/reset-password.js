const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank, isValidPassword, passwordErrors
} = require('../../../../lib/hcValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email, resetToken, newPassword, confirmPassword } = req.body;
  const errors = [];

  if (isBlank(email))        errors.push({ field: 'email',       message: 'Email is required.' });
  if (isBlank(resetToken))   errors.push({ field: 'resetToken',  message: 'Reset token is required.' });
  if (isBlank(newPassword))  errors.push({ field: 'newPassword', message: 'New password is required.' });
  if (isBlank(confirmPassword)) errors.push({ field: 'confirmPassword', message: 'Please confirm your new password.' });

  if (errors.length > 0)
    return error(res, 'Please fill in all fields.', errors, 400);

  // Validate new password rules
  if (!isValidPassword(newPassword)) {
    const pwdErrs = passwordErrors(newPassword);
    return error(res, 'Password does not meet requirements.', [
      { field: 'newPassword', message: pwdErrs[0] }
    ], 400);
  }

  if (newPassword !== confirmPassword) {
    return error(res, 'Passwords do not match.', [
      { field: 'confirmPassword', message: 'New passwords do not match. Please re-enter.' }
    ], 400);
  }

  const key = email.toLowerCase().trim();
  const stored = hcDb.otpStore[key];

  if (!stored || stored.resetToken !== resetToken) {
    return error(res, 'Invalid reset request.', [
      { field: 'resetToken', message: 'Invalid or expired reset token. Please start over.' }
    ], 400);
  }

  // Find user
  const userIdx = hcDb.users.findIndex(u => u.email.toLowerCase() === key);
  if (userIdx === -1) {
    return error(res, 'User not found.', [], 404);
  }

  const user = hcDb.users[userIdx];

  // Cannot reuse current password
  if (user.password === newPassword) {
    return error(res, 'Password reuse not allowed.', [
      { field: 'newPassword', message: 'New password cannot be the same as your current password.' }
    ], 400);
  }

  // Update password
  hcDb.users[userIdx].password = newPassword;

  // Clean up OTP store
  delete hcDb.otpStore[key];

  return success(res, { email: key }, 'Password reset successfully. Please log in with your new password.');
}