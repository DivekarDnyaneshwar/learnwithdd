// ============================================================
// POST /api/payment/auth/reset-password
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidPassword, passwordErrors } = require('../../../../lib/pgValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { email, resetToken, newPassword, confirmPassword } = req.body;
  const errors = [];

  if (isBlank(email))           errors.push({ field: 'email',           message: 'Email is required.'          });
  if (isBlank(resetToken))      errors.push({ field: 'resetToken',      message: 'Reset token is missing.'     });
  if (isBlank(newPassword))     errors.push({ field: 'newPassword',     message: 'New password is required.'   });
  if (isBlank(confirmPassword)) errors.push({ field: 'confirmPassword', message: 'Please confirm your password.' });

  if (errors.length > 0) {
    return error(res, 'Please fill in all fields.', errors, 400);
  }

  if (!isValidPassword(newPassword)) {
    const pwdErrs = passwordErrors(newPassword);
    return error(res, 'Password does not meet requirements.', [
      { field: 'newPassword', message: pwdErrs[0] },
    ], 400);
  }

  if (newPassword !== confirmPassword) {
    return error(res, 'Passwords do not match.', [
      { field: 'confirmPassword', message: 'Passwords do not match. Please re-enter.' },
    ], 400);
  }

  const key    = email.toLowerCase().trim();
  const stored = pgDb.otpStore[key];

  if (!stored || stored.resetToken !== resetToken) {
    return error(res, 'Invalid reset request.', [
      { field: 'resetToken', message: 'Invalid or expired reset token. Please start over.' },
    ], 400);
  }

  const userIdx = pgDb.users.findIndex(u => u.email.toLowerCase() === key);
  if (userIdx === -1) {
    return error(res, 'User not found.', [], 404);
  }

  const user = pgDb.users[userIdx];

  if (user.password === newPassword) {
    return error(res, 'Password reuse not allowed.', [
      { field: 'newPassword', message: 'New password cannot be the same as your current password.' },
    ], 400);
  }

  pgDb.users[userIdx].password = newPassword;
  delete pgDb.otpStore[key];

  // Invalidate all sessions
  Object.keys(pgDb.sessions).forEach(token => {
    if (pgDb.sessions[token].userId === user.id) {
      delete pgDb.sessions[token];
    }
  });

  return success(res, { email: key }, 'Password reset successfully. Please log in.');
}