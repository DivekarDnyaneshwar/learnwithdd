const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank, isValidEmail, isValidMobile,
  isValidPassword, passwordErrors,
  isValidFullName, isValidDate,
  isPastDate, isValidAge,
} = require('../../../../lib/hcValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const {
    fullName, email, password, confirmPassword,
    mobile, gender, dob,
  } = req.body;

  const errors = [];

  // ── Required field checks ──────────────────────────────────
  if (isBlank(fullName))
    errors.push({ field: 'fullName', message: 'Full name is required.' });

  if (isBlank(email))
    errors.push({ field: 'email', message: 'Email address is required.' });

  if (isBlank(password))
    errors.push({ field: 'password', message: 'Password is required.' });

  if (isBlank(confirmPassword))
    errors.push({ field: 'confirmPassword', message: 'Please confirm your password.' });

  if (isBlank(mobile))
    errors.push({ field: 'mobile', message: 'Mobile number is required.' });

  if (isBlank(gender))
    errors.push({ field: 'gender', message: 'Gender is required.' });

  if (isBlank(dob))
    errors.push({ field: 'dob', message: 'Date of birth is required.' });

  if (errors.length > 0)
    return error(res, 'Please fill in all required fields.', errors, 400);

  // ── Format validation ──────────────────────────────────────
  if (!isValidFullName(fullName))
    errors.push({ field: 'fullName', message: 'Name must be 3-100 characters. Only letters and spaces allowed.' });

  if (!isValidEmail(email))
    errors.push({ field: 'email', message: 'Please enter a valid email address (e.g. name@example.com).' });

  if (!isValidMobile(mobile))
    errors.push({ field: 'mobile', message: 'Mobile must be 10 digits and start with 6, 7, 8, or 9.' });

  if (!isValidDate(dob))
    errors.push({ field: 'dob', message: 'Please enter a valid date of birth.' });
  else if (!isPastDate(dob))
    errors.push({ field: 'dob', message: 'Date of birth must be in the past.' });
  else if (!isValidAge(dob))
    errors.push({ field: 'dob', message: 'Age must be between 0 and 120 years.' });

  // ── Password validation ────────────────────────────────────
  if (!isValidPassword(password)) {
    const pwdErrors = passwordErrors(password);
    errors.push({ field: 'password', message: pwdErrors[0] });
  } else if (password !== confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match. Please re-enter.' });
  }

  if (errors.length > 0)
    return error(res, 'Please fix the errors below.', errors, 400);

  // ── Duplicate email check ──────────────────────────────────
  // BUG: case-sensitive check — intentional bug
  // Bug: user@email.com and User@email.com treated as different
  const emailExists = hcDb.users.find(u => u.email === email.trim());
  if (emailExists) {
    return error(res, 'Registration failed.', [
      { field: 'email', message: 'An account with this email already exists. Please log in instead.' }
    ], 409);
  }

  // ── Mobile duplicate check ─────────────────────────────────
  const mobileExists = hcDb.users.find(u => u.mobile === mobile.trim());
  if (mobileExists) {
    return error(res, 'Registration failed.', [
      { field: 'mobile', message: 'This mobile number is already registered.' }
    ], 409);
  }

  // ── Create user ────────────────────────────────────────────
  const newUserId = hcDb.nextUserId();
  const newUser = {
    id:        newUserId,
    fullName:  fullName.trim(),
    email:     email.trim(), // BUG: not lowercased — case-sensitive bug
    password,
    mobile:    mobile.trim(),
    role:      'patient', // Self-registration always creates patient
    gender,
    dob,
    status:    'active',
    createdAt: new Date().toISOString().split('T')[0],
    lastLogin: null,
  };

  hcDb.users.push(newUser);

  // ── Auto-create patient profile ────────────────────────────
  const newPatientId = hcDb.nextPatientId();
  const newPatient = {
    id:                  newPatientId,
    userId:              newUserId,
    fullName:            fullName.trim(),
    dob,
    gender,
    mobile:              mobile.trim(),
    email:               email.trim(),
    address:             '',
    city:                '',
    pin:                 '',
    bloodGroup:          '',
    emergencyContact:    '',
    emergencyName:       '',
    emergencyRelation:   '',
    allergies:           'None',
    status:              'active',
    registeredAt:        new Date().toISOString().split('T')[0],
  };

  hcDb.patients.push(newPatient);

  return success(res, {
    userId:    newUserId,
    patientId: newPatientId,
    name:      newUser.fullName,
    email:     newUser.email,
    role:      'patient',
  }, 'Account created successfully! Please log in.', 201);
}