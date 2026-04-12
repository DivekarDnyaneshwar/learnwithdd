// ============================================================
// POST /api/ecommerce/auth/register
// Creates new customer account
// Validates all fields with industry-standard rules
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank,
  isValidEmail,
  isValidMobile,
  isValidPassword,
  passwordErrors,
  isValidFullName,
  isValidDate,
  isPastDate,
} = require('../../../../lib/ecValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const {
    fullName,
    email,
    password,
    confirmPassword,
    mobile,
    gender,
    dob,
  } = req.body;

  const errors = [];

  // ── Required field checks ──────────────────────────────

  if (isBlank(fullName)) {
    errors.push({
      field:   'fullName',
      message: 'Full name is required.',
    });
  }

  if (isBlank(email)) {
    errors.push({
      field:   'email',
      message: 'Email address is required.',
    });
  }

  if (isBlank(password)) {
    errors.push({
      field:   'password',
      message: 'Password is required.',
    });
  }

  if (isBlank(confirmPassword)) {
    errors.push({
      field:   'confirmPassword',
      message: 'Please confirm your password.',
    });
  }

  if (isBlank(mobile)) {
    errors.push({
      field:   'mobile',
      message: 'Mobile number is required.',
    });
  }

  if (isBlank(gender)) {
    errors.push({
      field:   'gender',
      message: 'Gender is required.',
    });
  }

  if (isBlank(dob)) {
    errors.push({
      field:   'dob',
      message: 'Date of birth is required.',
    });
  }

  if (errors.length > 0) {
    return error(
      res,
      'Please fill in all required fields.',
      errors,
      400
    );
  }

  // ── Format validation ──────────────────────────────────

  if (!isValidFullName(fullName)) {
    errors.push({
      field:   'fullName',
      message: 'Name must be 3-100 characters. Only letters and spaces allowed.',
    });
  }

  if (!isValidEmail(email)) {
    errors.push({
      field:   'email',
      message: 'Please enter a valid email address (e.g. name@example.com).',
    });
  }

  if (!isValidMobile(mobile)) {
    errors.push({
      field:   'mobile',
      message: 'Mobile must be 10 digits and start with 6, 7, 8, or 9.',
    });
  }

  if (!isValidDate(dob)) {
    errors.push({
      field:   'dob',
      message: 'Please enter a valid date of birth.',
    });
  } else if (!isPastDate(dob)) {
    errors.push({
      field:   'dob',
      message: 'Date of birth must be in the past.',
    });
  }

  const validGenders = ['M', 'F', 'O'];
  if (!validGenders.includes(gender)) {
    errors.push({
      field:   'gender',
      message: 'Please select a valid gender.',
    });
  }

  // ── Password validation ────────────────────────────────

  if (!isValidPassword(password)) {
    const pwdErrs = passwordErrors(password);
    errors.push({
      field:   'password',
      message: pwdErrs[0],
    });
  } else if (password !== confirmPassword) {
    errors.push({
      field:   'confirmPassword',
      message: 'Passwords do not match. Please re-enter.',
    });
  }

  if (errors.length > 0) {
    return error(
      res,
      'Please fix the errors below.',
      errors,
      400
    );
  }

  // ── Duplicate email check ──────────────────────────────
  // BUG: case-sensitive check — intentional
  // user@email.com and User@email.com treated as different
  const emailExists = ecDb.users.find(
    u => u.email === email.trim()
  );

  if (emailExists) {
    return error(res, 'Registration failed.', [
      {
        field:   'email',
        message: 'An account with this email already exists. Please log in instead.',
      },
    ], 409);
  }

  // ── Duplicate mobile check ─────────────────────────────
  const mobileExists = ecDb.users.find(
    u => u.mobile === mobile.trim()
  );

  if (mobileExists) {
    return error(res, 'Registration failed.', [
      {
        field:   'mobile',
        message: 'This mobile number is already registered.',
      },
    ], 409);
  }

  // ── Create new user ────────────────────────────────────
  const newUserId = ecDb.nextUserId();

  const newUser = {
    id:            newUserId,
    fullName:      fullName.trim(),
    email:         email.trim(), // BUG: not lowercased — case-sensitive bug
    password,
    mobile:        mobile.trim(),
    role:          'customer',   // self-registration always creates customer
    gender,
    dob,
    status:        'active',
    emailVerified: false,
    createdAt:     new Date().toISOString(),
    lastLogin:     null,
    addresses:     [],
  };

  ecDb.users.push(newUser);

  // ── Create empty cart for new user ────────────────────
  ecDb.carts[newUserId] = {
    userId:         newUserId,
    items:          [],
    couponCode:     null,
    couponDiscount: 0,
    updatedAt:      new Date().toISOString(),
  };

  return success(
    res,
    {
      userId: newUserId,
      name:   newUser.fullName,
      email:  newUser.email,
      role:   'customer',
    },
    'Account created successfully! Please log in.',
    201
  );
}