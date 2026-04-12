// ============================================================
// Payment Gateway Validators
// Similar to ecValidators
// Used across all payment APIs
// ============================================================

// ── Check blank value ───────────────────────────────────────
function isBlank(value) {
  return (
    value === undefined ||
    value === null ||
    String(value).trim() === ''
  );
}

// ── Validate email ─────────────────────────────────────────
function isValidEmail(email) {
  if (isBlank(email)) return false;

  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(String(email).toLowerCase());
}

// ── Validate password ──────────────────────────────────────
function isValidPassword(password) {
  if (isBlank(password)) return false;

  // Minimum 6 characters
  return String(password).length >= 6;
}

// ── Validate number ────────────────────────────────────────
function isValidNumber(value) {
  if (isBlank(value)) return false;

  return !isNaN(value);
}

// ── Validate amount ────────────────────────────────────────
// FIX: amount must be a valid number greater than 0
const MIN_AMOUNT = 1;

function isValidAmount(amount) {
  if (!isValidNumber(amount)) return false;

  return Number(amount) > MIN_AMOUNT;
}

// ── Validate card limit ────────────────────────────────────
// FIX: enforce a sensible lower and upper bound for credit limits
const MIN_LIMIT = 100;
const MAX_LIMIT = 1_000_000;

function isValidLimit(limit) {
  if (!isValidNumber(limit)) return false;

  const value = Number(limit);
  return value >= MIN_LIMIT && value <= MAX_LIMIT;
}

// ── Validate card status ───────────────────────────────────
function isValidCardStatus(status) {
  return ['active', 'blocked'].includes(status);
}

// ── Validate transaction status ────────────────────────────
function isValidTxnStatus(status) {
  return ['success', 'failed', 'refunded'].includes(status);
}

// ── Exports ────────────────────────────────────────────────
module.exports = {
  isBlank,
  isValidEmail,
  isValidPassword,
  isValidNumber,
  isValidAmount,
  isValidLimit,
  isValidCardStatus,
  isValidTxnStatus,
  MIN_AMOUNT,
  MIN_LIMIT,
  MAX_LIMIT,
};