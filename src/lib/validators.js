// Shared validation functions used across all API routes

function isBlank(val) {
  return !val || String(val).trim() === '';
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidMobile(mobile) {
  return /^[6-9]\d{9}$/.test(mobile);
}

function isValidPin(pin) {
  return /^\d{6}$/.test(pin);
}

function isValidDate(dateStr) {
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
}

function isFutureDate(dateStr) {
  return new Date(dateStr) > new Date();
}

function isPastDate(dateStr) {
  return new Date(dateStr) < new Date();
}

function isAdult(dob) {
  const today = new Date();
  const birth = new Date(dob);
  const age = today.getFullYear() - birth.getFullYear();
  return age >= 18;
}

function isPositiveNumber(val) {
  return !isNaN(val) && parseFloat(val) > 0;
}

function isValidAmount(val) {
  return !isNaN(val) && parseFloat(val) > 0 && parseFloat(val) <= 10000000;
}

function isValidPassword(pass) {
  return String(pass).length >= 8;
}

function isValidCustomerId(id) {
  return /^CUST\d{3,}$/.test(id);
}

function isValidAccountId(id) {
  return /^ACC\d{4,}$/.test(id);
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatAmount(amount) {
  return parseFloat(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

module.exports = {
  isBlank,
  isValidEmail,
  isValidMobile,
  isValidPin,
  isValidDate,
  isFutureDate,
  isPastDate,
  isAdult,
  isPositiveNumber,
  isValidAmount,
  isValidPassword,
  isValidCustomerId,
  isValidAccountId,
  formatDate,
  formatAmount,
};