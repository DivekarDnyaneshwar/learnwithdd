// ============================================================
// POST /api/payment/auth/register
// Merchant self-registration
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank, isValidEmail, isValidMobile,
  isValidPassword, passwordErrors,
  isValidFullName, isValidBusinessType,
  isValidGst, isValidPan,
  isValidBankAccount, isValidIfsc,
} = require('../../../../lib/pgValidators');

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const {
    fullName, email, password, confirmPassword,
    mobile, businessName, businessType,
    businessEmail, gstNumber, panNumber,
    bankAccount, ifscCode,
  } = req.body;

  const errors = [];

  // ── Required checks ────────────────────────────────────
  if (isBlank(fullName))      errors.push({ field: 'fullName',     message: 'Full name is required.'       });
  if (isBlank(email))         errors.push({ field: 'email',        message: 'Email is required.'           });
  if (isBlank(password))      errors.push({ field: 'password',     message: 'Password is required.'        });
  if (isBlank(confirmPassword))errors.push({ field: 'confirmPassword', message: 'Please confirm password.' });
  if (isBlank(mobile))        errors.push({ field: 'mobile',       message: 'Mobile is required.'          });
  if (isBlank(businessName))  errors.push({ field: 'businessName', message: 'Business name is required.'   });
  if (isBlank(businessType))  errors.push({ field: 'businessType', message: 'Business type is required.'   });
  if (isBlank(panNumber))     errors.push({ field: 'panNumber',    message: 'PAN number is required.'      });
  if (isBlank(bankAccount))   errors.push({ field: 'bankAccount',  message: 'Bank account is required.'    });
  if (isBlank(ifscCode))      errors.push({ field: 'ifscCode',     message: 'IFSC code is required.'       });

  if (errors.length > 0) {
    return error(res, 'Please fill in all required fields.', errors, 400);
  }

  // ── Format validation ───────────────────────────────────
  if (!isValidFullName(fullName)) {
    errors.push({ field: 'fullName', message: 'Name must be 3-100 characters. Letters and spaces only.' });
  }

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (!isValidMobile(mobile)) {
    errors.push({ field: 'mobile', message: 'Mobile must be 10 digits starting with 6-9.' });
  }

  if (!isValidBusinessType(businessType)) {
    errors.push({ field: 'businessType', message: 'Please select a valid business type.' });
  }

  if (!isValidPan(panNumber)) {
    errors.push({ field: 'panNumber', message: 'PAN must be in format: ABCDE1234F' });
  }

  if (gstNumber && !isValidGst(gstNumber)) {
    errors.push({ field: 'gstNumber', message: 'Invalid GST number format.' });
  }

  if (!isValidBankAccount(bankAccount)) {
    errors.push({ field: 'bankAccount', message: 'Bank account must be 9-18 digits.' });
  }

  if (!isValidIfsc(ifscCode)) {
    errors.push({ field: 'ifscCode', message: 'IFSC must be in format: ABCD0123456' });
  }

  if (!isValidPassword(password)) {
    const pwdErrs = passwordErrors(password);
    errors.push({ field: 'password', message: pwdErrs[0] });
  } else if (password !== confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' });
  }

  if (errors.length > 0) {
    return error(res, 'Please fix the errors below.', errors, 400);
  }

  // ── Duplicate checks ────────────────────────────────────
  // BUG: case-sensitive email — intentional
  const emailExists = pgDb.users.find(u => u.email === email.trim());
  if (emailExists) {
    return error(res, 'Registration failed.', [
      { field: 'email', message: 'An account with this email already exists.' },
    ], 409);
  }

  const panExists = pgDb.users.find(
    u => u.panNumber && u.panNumber.toUpperCase() === panNumber.trim().toUpperCase()
  );
  if (panExists) {
    return error(res, 'Registration failed.', [
      { field: 'panNumber', message: 'This PAN is already registered.' },
    ], 409);
  }

  // ── Create user ─────────────────────────────────────────
  const newUserId = pgDb.nextUserId();

  const newUser = {
    id:            newUserId,
    fullName:      fullName.trim(),
    email:         email.trim(),
    password,
    mobile:        mobile.trim(),
    role:          'merchant',
    status:        'active',
    businessName:  businessName.trim(),
    businessType,
    businessEmail: businessEmail ? businessEmail.trim() : email.trim(),
    gstNumber:     gstNumber ? gstNumber.trim().toUpperCase() : null,
    panNumber:     panNumber.trim().toUpperCase(),
    bankAccount:   bankAccount.trim(),
    ifscCode:      ifscCode.trim().toUpperCase(),
    kycStatus:     'pending',
    createdAt:     new Date().toISOString(),
    lastLogin:     null,
  };

  pgDb.users.push(newUser);

  // ── Auto-generate API keys ──────────────────────────────
  const livePublicKey  = pgDb.generateApiKey('pk_live', newUserId.toLowerCase());
  const liveSecretKey  = pgDb.generateApiKey('sk_live', newUserId.toLowerCase());
  const testPublicKey  = pgDb.generateApiKey('pk_test', newUserId.toLowerCase());
  const testSecretKey  = pgDb.generateApiKey('sk_test', newUserId.toLowerCase());

  pgDb.apiKeys.push({
    id:          pgDb.nextApiKeyId(),
    merchantId:  newUserId,
    name:        'Production Key',
    keyType:     'live',
    publicKey:   livePublicKey,
    secretKey:   liveSecretKey,
    status:      'active',
    lastUsed:    null,
    createdAt:   new Date().toISOString(),
    permissions: ['payment.create', 'payment.read', 'refund.create'],
  });

  pgDb.apiKeys.push({
    id:          pgDb.nextApiKeyId(),
    merchantId:  newUserId,
    name:        'Test Key',
    keyType:     'test',
    publicKey:   testPublicKey,
    secretKey:   testSecretKey,
    status:      'active',
    lastUsed:    null,
    createdAt:   new Date().toISOString(),
    permissions: ['payment.create', 'payment.read', 'refund.create'],
  });

  return success(res, {
    userId:       newUserId,
    name:         newUser.fullName,
    email:        newUser.email,
    businessName: newUser.businessName,
    kycStatus:    'pending',
  }, 'Merchant account created successfully! Please log in.', 201);
}