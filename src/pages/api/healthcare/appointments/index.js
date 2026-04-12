const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank, isValidDate, isWithin90Days,
  isSunday, isValidTimeSlot,
} = require('../../../../lib/hcValidators');

function getSession(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return null;
  const session = hcDb.sessions[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) { delete hcDb.sessions[token]; return null; }
  return session;
}

export default function handler(req, res) {
  const session = getSession(req);
  if (!session) return error(res, 'Unauthorized. Please log in.', [], 401);

  if (req.method === 'GET') {
    let appointments = hcDb.appointments;

    // Patient sees only their own
    if (session.role === 'patient') {
      const user = hcDb.users.find(u => u.id === session.userId);
      const patient = user ? hcDb.patients.find(p => p.userId === user.id) : null;
      if (patient) {
        appointments = appointments.filter(a => a.patientId === patient.id);
      } else {
        appointments = [];
      }
    }

    // Doctor sees their own appointments
    if (session.role === 'doctor') {
      const doctor = hcDb.doctors.find(d => d.userId === session.userId);
      if (doctor) {
        appointments = appointments.filter(a => a.doctorId === doctor.id);
      }
    }

    const enriched = appointments.map(a => {
      const patient = hcDb.patients.find(p => p.id === a.patientId);
      const doctor  = hcDb.doctors.find(d => d.id === a.doctorId);
      return {
        ...a,
        patientName: patient ? patient.fullName : 'Unknown',
        patientMobile: patient ? patient.mobile : '',
        doctorName: doctor ? doctor.name : 'Unknown',
        doctorSpecialisation: doctor ? doctor.specialisation : '',
      };
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    return success(res, { appointments: enriched, total: enriched.length }, 'Appointments retrieved.');
  }

  if (req.method === 'POST') {

    if (!['superadmin','admin','receptionist','patient'].includes(session.role)) {
      return error(res, 'Access denied.', [
        { field: 'role', message: 'You do not have permission to book appointments.' }
      ], 403);
    }

    const { patientId, doctorId, date, timeSlot, type, notes } = req.body;
    const errors = [];

    if (isBlank(patientId)) errors.push({ field: 'patientId', message: 'Patient selection is required.' });
    if (isBlank(doctorId))  errors.push({ field: 'doctorId',  message: 'Doctor selection is required.' });
    if (isBlank(date))      errors.push({ field: 'date',      message: 'Appointment date is required.' });
    if (isBlank(timeSlot))  errors.push({ field: 'timeSlot',  message: 'Time slot is required.' });
    if (isBlank(type))      errors.push({ field: 'type',      message: 'Appointment type is required.' });

    if (errors.length > 0)
      return error(res, 'Please fill in all required fields.', errors, 400);

    // Date validation
    if (!isValidDate(date))
      errors.push({ field: 'date', message: 'Please enter a valid date.' });
    else {
      // BUG: past date accepted — intentional
      // Real app: if (!isFutureDate(date)) errors.push(...)

      if (isSunday(date))
        errors.push({ field: 'date', message: 'Appointments cannot be booked on Sundays.' });

      if (!isWithin90Days(date))
        errors.push({ field: 'date', message: 'Appointments can only be booked up to 90 days in advance.' });
    }

    // Time slot validation
    if (!isValidTimeSlot(timeSlot))
      errors.push({ field: 'timeSlot', message: 'Time slot must be between 09:00 and 17:00.' });

    // Type validation
    const validTypes = ['consultation','follow-up','emergency','routine-checkup'];
    if (!validTypes.includes(type))
      errors.push({ field: 'type', message: 'Please select a valid appointment type.' });

    if (notes && notes.length > 500)
      errors.push({ field: 'notes', message: 'Notes cannot exceed 500 characters.' });

    if (errors.length > 0)
      return error(res, 'Please fix the errors below.', errors, 400);

    // Patient must exist
    const patient = hcDb.patients.find(p => p.id === patientId.toUpperCase());
    if (!patient)
      return error(res, 'Patient not found.', [
        { field: 'patientId', message: `Patient ${patientId} does not exist.` }
      ], 404);

    if (patient.status !== 'active')
      return error(res, 'Patient account inactive.', [
        { field: 'patientId', message: 'This patient account is not active.' }
      ], 400);

    // Doctor must exist and be available
    const doctor = hcDb.doctors.find(d => d.id === doctorId.toUpperCase());
    if (!doctor)
      return error(res, 'Doctor not found.', [
        { field: 'doctorId', message: `Doctor ${doctorId} does not exist.` }
      ], 404);

    if (doctor.status !== 'active')
      return error(res, 'Doctor not available.', [
        { field: 'doctorId', message: 'This doctor is currently not available.' }
      ], 400);

    // Check day availability
    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
    if (!doctor.availableDays.includes(dayName))
      return error(res, 'Doctor not available on this day.', [
        { field: 'date', message: `Dr. ${doctor.name} is not available on ${dayName}s. Available: ${doctor.availableDays.join(', ')}.` }
      ], 400);

    // Check for existing booking at same slot
    const conflict = hcDb.appointments.find(
      a => a.doctorId === doctor.id && a.date === date && a.timeSlot === timeSlot && a.status !== 'cancelled'
    );
    if (conflict)
      return error(res, 'Time slot not available.', [
        { field: 'timeSlot', message: `This time slot is already booked for Dr. ${doctor.name}. Please choose another time.` }
      ], 409);

    const newAppt = {
      id:         hcDb.nextAppointmentId(),
      patientId:  patient.id,
      doctorId:   doctor.id,
      date,
      timeSlot,
      type,
      status:     'scheduled',
      notes:      notes ? notes.trim() : '',
      createdBy:  session.userId,
      createdAt:  new Date().toISOString().split('T')[0],
    };

    hcDb.appointments.push(newAppt);

    return success(res, {
      appointmentId: newAppt.id,
      patient:       patient.fullName,
      doctor:        doctor.name,
      date,
      timeSlot,
      type,
      status:        'scheduled',
    }, `Appointment ${newAppt.id} booked successfully.`, 201);
  }

  return methodNotAllowed(res);
}