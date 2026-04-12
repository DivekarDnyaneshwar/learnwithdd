// ============================================================
// Payment Gateway Validation Helpers
// Used across all API routes and frontend forms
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

// ── PASSWORD ───────────────────────────────────────────────

function isValidPassword(password) {
  if (!password || password.length < 8)                          return false;
  if (!/[A-Z]/.test(password))                                   return false;
  if (!/[0-9]/.test(password))                                   return false;
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password))  return false;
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

// ── BUSINESS ───────────────────────────────────────────────

function isValidGst(gst) {
  // GST format: 2 digits + 10 chars PAN + 1 digit + Z + 1 char
  return /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/.test(
    String(gst).trim().toUpperCase()
  );
}

function isValidPan(pan) {
  return /^[A-Z]{5}\d{4}[A-Z]{1}$/.test(
    String(pan).trim().toUpperCase()
  );
}

function isValidIfsc(ifsc) {
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(
    String(ifsc).trim().toUpperCase()
  );
}

function isValidBankAccount(account) {
  return /^\d{9,18}$/.test(String(account).trim());
}

// ── PAYMENT ────────────────────────────────────────────────

function isValidAmount(amount) {
  const a = parseFloat(amount);
  // BUG: allows 0 amount — intentional
  // Real: return !isNaN(a) && a > 0 && a <= 10000000;
  return !isNaN(a) && a >= 0 && a <= 10000000;
}

function isValidCurrency(currency) {
  const supported = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];
  return supported.includes(String(currency).trim().toUpperCase());
}

function isValidPaymentMethod(method) {
  const methods = ['card', 'upi', 'netbanking', 'wallet', 'emi', 'paylater'];
  return methods.includes(String(method).trim().toLowerCase());
}

// ── FRAUD SCORE ────────────────────────────────────────────

function getFraudRisk(score) {
  if (score >= 80)  return { level: 'critical', label: 'Critical Risk',  color: '#7f1d1d' };
  if (score >= 60)  return { level: 'high',     label: 'High Risk',      color: '#dc2626' };
  if (score >= 40)  return { level: 'medium',   label: 'Medium Risk',    color: '#f59e0b' };
  if (score >= 20)  return { level: 'low',      label: 'Low Risk',       color: '#16a34a' };
  return              { level: 'minimal',   label: 'Minimal Risk',   color: '#6b7280' };
}

// ── DATE ───────────────────────────────────────────────────

function isValidDate(dateStr) {
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
}

function isPastDate(dateStr) {
  return new Date(dateStr) < new Date();
}

// ── REFUND ─────────────────────────────────────────────────

function isValidRefundAmount(refundAmount, originalAmount) {
  const r = parseFloat(refundAmount);
  const o = parseFloat(originalAmount);
  // BUG: refund > original allowed — intentional
  // Real: return !isNaN(r) && r > 0 && r <= o;
  return !isNaN(r) && r > 0;
}

// ── OTP ────────────────────────────────────────────────────

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function isValidOtp(otp) {
  return /^\d{6}$/.test(String(otp).trim());
}

// ── BUSINESS TYPE ──────────────────────────────────────────

const BUSINESS_TYPES = [
  'ecommerce',
  'retail',
  'food',
  'travel',
  'education',
  'healthcare',
  'financial',
  'gaming',
  'saas',
  'other',
];

function isValidBusinessType(type) {
  return BUSINESS_TYPES.includes(type);
}

// ── EXPORT ─────────────────────────────────────────────────

module.exports = {
  isBlank,
  isValidEmail,
  isValidMobile,
  isValidPassword,
  passwordErrors,
  isValidFullName,
  isValidGst,
  isValidPan,
  isValidIfsc,
  isValidBankAccount,
  isValidAmount,
  isValidCurrency,
  isValidPaymentMethod,
  getFraudRisk,
  isValidDate,
  isPastDate,
  isValidRefundAmount,
  generateOtp,
  isValidOtp,
  isValidBusinessType,
  BUSINESS_TYPES,
};