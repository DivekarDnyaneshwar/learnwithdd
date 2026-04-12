const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank, isValidBP, isValidTemperature,
  isValidWeight, isValidPulse,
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
    const { patientId } = req.query;

    // Receptionist cannot view medical records
    if (session.role === 'receptionist')
      return error(res, 'Access denied.', [
        { field: 'role', message: 'Receptionists do not have access to medical records.' }
      ], 403);

    let records = hcDb.medicalRecords;

    // Patient sees only their own
    if (session.role === 'patient') {
      const user = hcDb.users.find(u => u.id === session.userId);
      const patient = user ? hcDb.patients.find(p => p.userId === user.id) : null;
      records = patient ? records.filter(r => r.patientId === patient.id) : [];
    } else if (patientId) {
      records = records.filter(r => r.patientId === patientId.toUpperCase());
    }

    // Doctor sees all their patients' records
    if (session.role === 'doctor') {
      const doctor = hcDb.doctors.find(d => d.userId === session.userId);
      if (doctor) records = records.filter(r => r.doctorId === doctor.id);
    }

    const enriched = records.map(r => {
      const patient = hcDb.patients.find(p => p.id === r.patientId);
      const doctor  = hcDb.doctors.find(d => d.id === r.doctorId);
      const appt    = hcDb.appointments.find(a => a.id === r.appointmentId);
      return {
        ...r,
        patientName: patient ? patient.fullName : 'Unknown',
        doctorName:  doctor  ? doctor.name      : 'Unknown',
        appointmentType: appt ? appt.type       : '',
      };
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    return success(res, { records: enriched, total: enriched.length }, 'Records retrieved.');
  }

  if (req.method === 'POST') {

    // Only doctor, admin, superadmin can create records
    if (!['superadmin','admin','doctor'].includes(session.role))
      return error(res, 'Access denied.', [
        { field: 'role', message: 'Only doctors can create medical records.' }
      ], 403);

    const {
      appointmentId, patientId, doctorId,
      symptoms, diagnosis, bp, temperature, weight, pulse, notes,
    } = req.body;

    const errors = [];

    if (isBlank(appointmentId)) errors.push({ field: 'appointmentId', message: 'Appointment is required.' });
    if (isBlank(patientId))     errors.push({ field: 'patientId',     message: 'Patient is required.' });
    if (isBlank(doctorId))      errors.push({ field: 'doctorId',      message: 'Doctor is required.' });
    if (isBlank(diagnosis))     errors.push({ field: 'diagnosis',     message: 'Diagnosis is required.' });

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0)
      errors.push({ field: 'symptoms', message: 'At least one symptom is required.' });

    if (errors.length > 0)
      return error(res, 'Please fill in all required fields.', errors, 400);

    if (diagnosis.trim().length < 10)
      errors.push({ field: 'diagnosis', message: 'Diagnosis must be at least 10 characters.' });

    if (diagnosis.trim().length > 500)
      errors.push({ field: 'diagnosis', message: 'Diagnosis cannot exceed 500 characters.' });

    // Vital signs validation
    if (bp && !isValidBP(bp))
      errors.push({ field: 'bp', message: 'BP format must be XXX/XX (e.g. 120/80). Systolic 60-200, Diastolic 40-120.' });

    if (temperature && !isValidTemperature(temperature))
      errors.push({ field: 'temperature', message: 'Temperature must be between 95°F and 107°F.' });

    if (weight && !isValidWeight(weight))
      errors.push({ field: 'weight', message: 'Weight must be between 1kg and 300kg.' });

    if (pulse && !isValidPulse(pulse))
      errors.push({ field: 'pulse', message: 'Pulse must be between 30 and 250 bpm.' });

    if (notes && notes.length > 1000)
      errors.push({ field: 'notes', message: 'Notes cannot exceed 1000 characters.' });

    if (errors.length > 0)
      return error(res, 'Please fix the errors below.', errors, 400);

    // Appointment must exist and be completed
    const appt = hcDb.appointments.find(a => a.id === appointmentId.toUpperCase());
    if (!appt)
      return error(res, 'Appointment not found.', [
        { field: 'appointmentId', message: `Appointment ${appointmentId} does not exist.` }
      ], 404);

    if (!['completed','scheduled'].includes(appt.status))
      return error(res, 'Invalid appointment status.', [
        { field: 'appointmentId', message: 'Medical records can only be added for scheduled or completed appointments.' }
      ], 400);

    // Mark appointment as completed
    const apptIdx = hcDb.appointments.findIndex(a => a.id === appt.id);
    if (apptIdx !== -1) hcDb.appointments[apptIdx].status = 'completed';

    const newRecord = {
      id:            hcDb.nextRecordId(),
      appointmentId: appt.id,
      patientId:     patientId.toUpperCase(),
      doctorId:      doctorId.toUpperCase(),
      date:          new Date().toISOString().split('T')[0],
      symptoms,
      diagnosis:     diagnosis.trim(),
      bp:            bp || '',
      temperature:   temperature ? parseFloat(temperature) : null,
      weight:        weight ? parseFloat(weight) : null,
      pulse:         pulse ? parseInt(pulse) : null,
      notes:         notes ? notes.trim() : '',
      createdBy:     session.userId,
      createdAt:     new Date().toISOString(),
    };

    hcDb.medicalRecords.push(newRecord);

    return success(res, {
      recordId:      newRecord.id,
      appointmentId: newRecord.appointmentId,
      patientId:     newRecord.patientId,
    }, `Medical record ${newRecord.id} created successfully.`, 201);
  }

  return methodNotAllowed(res);
}