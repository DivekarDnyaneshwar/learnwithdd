// ============================================================
// Healthcare Validation Helpers
// Every rule used across all API routes
// ============================================================

// ── BASIC CHECKS ───────────────────────────────────────────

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

// ── PASSWORD RULES ─────────────────────────────────────────
// Min 8 chars, 1 uppercase, 1 number, 1 special character

function isValidPassword(password) {
  if (!password || password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false;
  return true;
}

function passwordErrors(password) {
  const errs = [];
  if (!password || password.length < 8) errs.push('At least 8 characters required.');
  if (!/[A-Z]/.test(password))          errs.push('At least 1 uppercase letter required.');
  if (!/[0-9]/.test(password))          errs.push('At least 1 number required.');
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) errs.push('At least 1 special character required.');
  return errs;
}

// ── NAME RULES ─────────────────────────────────────────────

function isValidFullName(name) {
  return /^[a-zA-Z\s.]{3,100}$/.test(String(name).trim());
}

// ── DATE RULES ─────────────────────────────────────────────

function isValidDate(dateStr) {
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
}

function isPastDate(dateStr) {
  return new Date(dateStr) < new Date();
}

function isFutureDate(dateStr) {
  return new Date(dateStr) > new Date();
}

function isValidAge(dob) {
  if (!isValidDate(dob)) return false;
  const today = new Date();
  const birth = new Date(dob);
  const age = today.getFullYear() - birth.getFullYear();
  return age >= 0 && age <= 120;
}

function isSunday(dateStr) {
  return new Date(dateStr).getDay() === 0;
}

function isWithin90Days(dateStr) {
  const diff = new Date(dateStr) - new Date();
  return diff <= 90 * 24 * 60 * 60 * 1000;
}

// ── MEDICAL RULES ──────────────────────────────────────────

function isValidBP(bp) {
  // Format: XXX/XX or XX/XX
  if (!/^\d{2,3}\/\d{2,3}$/.test(bp)) return false;
  const [sys, dia] = bp.split('/').map(Number);
  // BUG: upper limit not enforced properly
  // Real validation: sys 60-180, dia 40-120
  return sys >= 60 && dia >= 40;
}

function isValidTemperature(temp) {
  const t = parseFloat(temp);
  return !isNaN(t) && t >= 95 && t <= 107;
}

function isValidWeight(weight) {
  const w = parseFloat(weight);
  return !isNaN(w) && w >= 1 && w <= 300;
}

function isValidPulse(pulse) {
  const p = parseInt(pulse);
  return !isNaN(p) && p >= 30 && p <= 250;
}

// ── BILLING RULES ──────────────────────────────────────────

function isValidAmount(amount) {
  const a = parseFloat(amount);
  return !isNaN(a) && a > 0 && a <= 1000000;
}

function isValidDiscount(discount, subtotal) {
  const d = parseFloat(discount);
  // BUG: discount > subtotal not caught — intentional
  return !isNaN(d) && d >= 0;
}

// ── BLOOD GROUP ────────────────────────────────────────────

const VALID_BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

function isValidBloodGroup(bg) {
  return VALID_BLOOD_GROUPS.includes(bg);
}

// ── ROLES ──────────────────────────────────────────────────

const VALID_ROLES = ['superadmin','admin','doctor','receptionist','patient'];

function isValidRole(role) {
  return VALID_ROLES.includes(role);
}

// ── TIME SLOT ──────────────────────────────────────────────

function isValidTimeSlot(time) {
  // Format HH:MM, between 09:00 and 17:00
  if (!/^\d{2}:\d{2}$/.test(time)) return false;
  const [h, m] = time.split(':').map(Number);
  const totalMins = h * 60 + m;
  return totalMins >= 9 * 60 && totalMins <= 17 * 60;
}

// ── OTP ────────────────────────────────────────────────────

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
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
  isFutureDate,
  isValidAge,
  isSunday,
  isWithin90Days,
  isValidBP,
  isValidTemperature,
  isValidWeight,
  isValidPulse,
  isValidAmount,
  isValidDiscount,
  isValidBloodGroup,
  isValidRole,
  isValidTimeSlot,
  generateOtp,
  VALID_BLOOD_GROUPS,
  VALID_ROLES,
};