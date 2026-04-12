const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank, isValidEmail, isValidMobile, isValidPin,
  isValidDate, isPastDate, isValidAge,
  isValidBloodGroup, isValidFullName,
} = require('../../../../lib/hcValidators');

function getSession(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return null;
  const session = hcDb.sessions[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    delete hcDb.sessions[token];
    return null;
  }
  return session;
}

export default function handler(req, res) {
  const session = getSession(req);
  if (!session)
    return error(res, 'Unauthorized. Please log in.', [], 401);

  // GET — list patients
  if (req.method === 'GET') {

    // Patient role can only see their own record
    if (session.role === 'patient') {
      const patient = hcDb.patients.find(p => {
        const user = hcDb.users.find(u => u.id === session.userId);
        return user && p.userId === user.id;
      });
      return success(res, {
        patients: patient ? [patient] : [],
        total: patient ? 1 : 0,
      }, 'Patients retrieved.');
    }

    // All other roles see all patients
    const patients = hcDb.patients.map(p => {
      const appointments = hcDb.appointments.filter(a => a.patientId === p.id);
      return {
        ...p,
        totalAppointments: appointments.length,
        lastVisit: appointments.length > 0
          ? appointments.sort((a, b) => new Date(b.date) - new Date(a.date))[0].date
          : null,
      };
    });

    return success(res, { patients, total: patients.length }, 'Patients retrieved.');
  }

  // POST — register patient
  if (req.method === 'POST') {

    // Only admin, superadmin, receptionist can register patients
    if (!['superadmin','admin','receptionist'].includes(session.role)) {
      return error(res, 'Access denied.', [
        { field: 'role', message: 'You do not have permission to register patients.' }
      ], 403);
    }

    const {
      fullName, dob, gender, mobile, email, address, city, pin,
      bloodGroup, emergencyContact, emergencyName,
      emergencyRelation, allergies,
    } = req.body;

    const errors = [];

    // Required fields
    if (isBlank(fullName))          errors.push({ field: 'fullName',          message: 'Patient full name is required.' });
    if (isBlank(dob))               errors.push({ field: 'dob',               message: 'Date of birth is required.' });
    if (isBlank(gender))            errors.push({ field: 'gender',            message: 'Gender is required.' });
    if (isBlank(mobile))            errors.push({ field: 'mobile',            message: 'Mobile number is required.' });
    if (isBlank(email))             errors.push({ field: 'email',             message: 'Email address is required.' });
    if (isBlank(address))           errors.push({ field: 'address',           message: 'Address is required.' });
    if (isBlank(bloodGroup))        errors.push({ field: 'bloodGroup',        message: 'Blood group is required.' });
    if (isBlank(emergencyContact))  errors.push({ field: 'emergencyContact',  message: 'Emergency contact number is required.' });
    if (isBlank(emergencyName))     errors.push({ field: 'emergencyName',     message: 'Emergency contact name is required.' });
    if (isBlank(emergencyRelation)) errors.push({ field: 'emergencyRelation', message: 'Emergency contact relation is required.' });

    if (errors.length > 0)
      return error(res, 'Please fill in all required fields.', errors, 400);

    // Format validation
    if (!isValidFullName(fullName))
      errors.push({ field: 'fullName', message: 'Name must be 3-100 characters. Only letters and spaces allowed.' });

    if (!isValidEmail(email))
      errors.push({ field: 'email', message: 'Please enter a valid email address.' });

    if (!isValidMobile(mobile))
      errors.push({ field: 'mobile', message: 'Mobile must be 10 digits and start with 6, 7, 8, or 9.' });

    if (!isValidMobile(emergencyContact))
      errors.push({ field: 'emergencyContact', message: 'Emergency contact must be a valid 10-digit mobile number.' });

    if (pin && !isValidPin(pin))
      errors.push({ field: 'pin', message: 'PIN code must be exactly 6 digits.' });

    if (!isValidDate(dob))
      errors.push({ field: 'dob', message: 'Please enter a valid date of birth.' });
    else if (!isPastDate(dob))
      errors.push({ field: 'dob', message: 'Date of birth must be in the past.' });
    else if (!isValidAge(dob))
      errors.push({ field: 'dob', message: 'Patient age must be between 0 and 120 years.' });

    if (!isValidBloodGroup(bloodGroup))
      errors.push({ field: 'bloodGroup', message: 'Please select a valid blood group (A+, A-, B+, B-, AB+, AB-, O+, O-).' });

    if (address && address.trim().length < 10)
      errors.push({ field: 'address', message: 'Please enter a complete address (minimum 10 characters).' });

    if (errors.length > 0)
      return error(res, 'Please fix the errors below.', errors, 400);

    // BUG: emergency contact same as own mobile is accepted — intentional
    // Real app: if (emergencyContact === mobile) { return error }

    // Check duplicate mobile
    const mobileExists = hcDb.patients.find(p => p.mobile === mobile.trim());
    if (mobileExists)
      return error(res, 'Duplicate mobile.', [
        { field: 'mobile', message: 'A patient with this mobile number is already registered.' }
      ], 409);

    const newPatient = {
      id:                  hcDb.nextPatientId(),
      userId:              null,
      fullName:            fullName.trim(),
      dob,
      gender,
      mobile:              mobile.trim(),
      email:               email.trim().toLowerCase(),
      address:             address.trim(),
      city:                city ? city.trim() : '',
      pin:                 pin ? pin.trim() : '',
      bloodGroup,
      emergencyContact:    emergencyContact.trim(),
      emergencyName:       emergencyName.trim(),
      emergencyRelation:   emergencyRelation.trim(),
      allergies:           allergies ? allergies.trim() : 'None',
      status:              'active',
      registeredAt:        new Date().toISOString().split('T')[0],
    };

    hcDb.patients.push(newPatient);

    return success(res, {
      patientId: newPatient.id,
      name:      newPatient.fullName,
      mobile:    newPatient.mobile,
    }, `Patient ${newPatient.id} registered successfully.`, 201);
  }

  return methodNotAllowed(res);
}