// ============================================================
// E-Commerce Validation Helpers
// Used across all API routes and frontend forms
// Industry-standard validation rules
// ============================================================

// ── BASIC ──────────────────────────────────────────────────

function isBlank(val) {
  return !val || String(val).trim() === '';
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

function isValidMobile(mobile) {
  return /^[6-9]\d{9}$/.test(String(mobile).trim());
}

function isValidPin(pin) {
  return /^\d{6}$/.test(String(pin).trim());
}

// ── PASSWORD ───────────────────────────────────────────────
// Min 8 chars, 1 uppercase, 1 number, 1 special character

function isValidPassword(password) {
  if (!password || password.length < 8)                         return false;
  if (!/[A-Z]/.test(password))                                  return false;
  if (!/[0-9]/.test(password))                                  return false;
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false;
  return true;
}

function passwordErrors(password) {
  const errs = [];
  if (!password || password.length < 8)
    errs.push('At least 8 characters required.');
  if (!/[A-Z]/.test(password))
    errs.push('At least 1 uppercase letter (A-Z) required.');
  if (!/[0-9]/.test(password))
    errs.push('At least 1 number (0-9) required.');
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password))
    errs.push('At least 1 special character (!@#$...) required.');
  return errs;
}

// ── NAME ───────────────────────────────────────────────────

function isValidFullName(name) {
  return /^[a-zA-Z\s.]{3,100}$/.test(String(name).trim());
}

// ── DATE ───────────────────────────────────────────────────

function isValidDate(dateStr) {
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
}

function isPastDate(dateStr) {
  return new Date(dateStr) < new Date();
}

// ── PRODUCT ────────────────────────────────────────────────

function isValidPrice(price) {
  const p = parseFloat(price);
  return !isNaN(p) && p > 0 && p <= 1000000;
}

function isValidStock(stock) {
  const s = parseInt(stock);
  return !isNaN(s) && s >= 0 && s <= 10000;
}

function isValidQuantity(qty) {
  const q = parseInt(qty);
  return !isNaN(q) && q >= 1 && q <= 10;
}

function isValidSku(sku) {
  return /^[A-Z0-9\-]{3,30}$/.test(String(sku).trim());
}

// ── ADDRESS ────────────────────────────────────────────────

function isValidAddress(line1) {
  return String(line1).trim().length >= 10;
}

// ── REVIEW ─────────────────────────────────────────────────

function isValidRating(rating) {
  const r = parseInt(rating);
  // BUG: 0 is allowed — intentional
  // Real app: return !isNaN(r) && r >= 1 && r <= 5;
  return !isNaN(r) && r >= 0 && r <= 5;
}

// ── COUPON ─────────────────────────────────────────────────

function isCouponExpired(validTo) {
  // BUG: expiry check skipped in UI — intentional
  // This function is correct but the checkout page ignores it
  return new Date(validTo) < new Date();
}

// ── AMOUNT ─────────────────────────────────────────────────

function isPositiveAmount(amount) {
  const a = parseFloat(amount);
  return !isNaN(a) && a > 0;
}

// ── OTP ────────────────────────────────────────────────────

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function isValidOtp(otp) {
  return /^\d{6}$/.test(String(otp).trim());
}

// ── EXPORT ─────────────────────────────────────────────────

module.exports = {
  isBlank,
  isValidEmail,
  isValidMobile,
  isValidPin,
  isValidPassword,
  passwordErrors,
  isValidFullName,
  isValidDate,
  isPastDate,
  isValidPrice,
  isValidStock,
  isValidQuantity,
  isValidSku,
  isValidAddress,
  isValidRating,
  isCouponExpired,
  isPositiveAmount,
  generateOtp,
  isValidOtp,
};