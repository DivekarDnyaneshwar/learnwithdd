// ============================================================
// POST /api/ecommerce/auth/reset-password
// Step 3 of password reset flow
// Validates reset token, updates password
// Enforces password rules and no-reuse policy
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank,
  isValidPassword,
  passwordErrors,
} = require('../../../../lib/ecValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const {
    email,
    resetToken,
    newPassword,
    confirmPassword,
  } = req.body;

  const errors = [];

  // ── Required field checks ──────────────────────────────
  if (isBlank(email)) {
    errors.push({
      field:   'email',
      message: 'Email is required.',
    });
  }

  if (isBlank(resetToken)) {
    errors.push({
      field:   'resetToken',
      message: 'Reset token is missing. Please start the reset process again.',
    });
  }

  if (isBlank(newPassword)) {
    errors.push({
      field:   'newPassword',
      message: 'New password is required.',
    });
  }

  if (isBlank(confirmPassword)) {
    errors.push({
      field:   'confirmPassword',
      message: 'Please confirm your new password.',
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

  // ── Password strength validation ───────────────────────
  if (!isValidPassword(newPassword)) {
    const pwdErrs = passwordErrors(newPassword);
    return error(res, 'Password does not meet requirements.', [
      {
        field:   'newPassword',
        message: pwdErrs[0],
      },
    ], 400);
  }

  // ── Password match check ───────────────────────────────
  if (newPassword !== confirmPassword) {
    return error(res, 'Passwords do not match.', [
      {
        field:   'confirmPassword',
        message: 'New passwords do not match. Please re-enter.',
      },
    ], 400);
  }

  // ── Validate reset token ───────────────────────────────
  const key    = email.toLowerCase().trim();
  const stored = ecDb.otpStore[key];

  if (!stored || stored.resetToken !== resetToken) {
    return error(res, 'Invalid reset request.', [
      {
        field:   'resetToken',
        message: 'Invalid or expired reset token. Please start the process again.',
      },
    ], 400);
  }

  // ── Find user ──────────────────────────────────────────
  const userIdx = ecDb.users.findIndex(
    u => u.email.toLowerCase() === key
  );

  if (userIdx === -1) {
    return error(res, 'User not found.', [], 404);
  }

  const user = ecDb.users[userIdx];

  // ── No password reuse check ────────────────────────────
  if (user.password === newPassword) {
    return error(res, 'Password reuse not allowed.', [
      {
        field:   'newPassword',
        message: 'New password cannot be the same as your current password.',
      },
    ], 400);
  }

  // ── Update password ────────────────────────────────────
  ecDb.users[userIdx].password = newPassword;

  // ── Clean up OTP store ─────────────────────────────────
  delete ecDb.otpStore[key];

  // ── Invalidate all existing sessions for this user ─────
  Object.keys(ecDb.sessions).forEach(token => {
    if (ecDb.sessions[token].userId === user.id) {
      delete ecDb.sessions[token];
    }
  });

  return success(
    res,
    { email: key },
    'Password reset successfully. Please log in with your new password.'
  );
}