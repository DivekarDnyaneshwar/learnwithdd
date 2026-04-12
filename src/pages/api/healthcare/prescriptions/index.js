const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank } = require('../../../../lib/hcValidators');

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

    if (session.role === 'receptionist')
      return error(res, 'Access denied.', [
        { field: 'role', message: 'Receptionists do not have access to prescriptions.' }
      ], 403);

    let prescriptions = hcDb.prescriptions;

    if (session.role === 'patient') {
      const user = hcDb.users.find(u => u.id === session.userId);
      const patient = user ? hcDb.patients.find(p => p.userId === user.id) : null;
      prescriptions = patient ? prescriptions.filter(p => p.patientId === patient.id) : [];
    } else if (patientId) {
      prescriptions = prescriptions.filter(p => p.patientId === patientId.toUpperCase());
    }

    if (session.role === 'doctor') {
      const doctor = hcDb.doctors.find(d => d.userId === session.userId);
      if (doctor) prescriptions = prescriptions.filter(p => p.doctorId === doctor.id);
    }

    const enriched = prescriptions.map(p => {
      const patient = hcDb.patients.find(pt => pt.id === p.patientId);
      const doctor  = hcDb.doctors.find(d => d.id === p.doctorId);
      return {
        ...p,
        patientName: patient ? patient.fullName : 'Unknown',
        doctorName:  doctor  ? doctor.name      : 'Unknown',
      };
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    return success(res, { prescriptions: enriched, total: enriched.length }, 'Prescriptions retrieved.');
  }

  if (req.method === 'POST') {

    if (!['superadmin','admin','doctor'].includes(session.role))
      return error(res, 'Access denied.', [
        { field: 'role', message: 'Only doctors can create prescriptions.' }
      ], 403);

    const { appointmentId, patientId, doctorId, medicines, notes } = req.body;
    const errors = [];

    if (isBlank(appointmentId)) errors.push({ field: 'appointmentId', message: 'Appointment is required.' });
    if (isBlank(patientId))     errors.push({ field: 'patientId',     message: 'Patient is required.' });
    if (isBlank(doctorId))      errors.push({ field: 'doctorId',      message: 'Doctor is required.' });

    if (!medicines || !Array.isArray(medicines) || medicines.length === 0)
      errors.push({ field: 'medicines', message: 'At least one medicine is required.' });

    if (errors.length > 0)
      return error(res, 'Please fill in all required fields.', errors, 400);

    // Validate each medicine
    const medicineErrors = [];
    const validFrequencies = ['Once daily','Twice daily','Thrice daily','Four times daily','Every 6 hours','Every 8 hours','As needed'];

    medicines.forEach((m, idx) => {
      if (!m.name || m.name.trim().length < 3)
        medicineErrors.push({ field: `medicine_${idx}_name`, message: `Medicine ${idx + 1}: Name must be at least 3 characters.` });

      if (!m.dosage || m.dosage.trim() === '')
        medicineErrors.push({ field: `medicine_${idx}_dosage`, message: `Medicine ${idx + 1}: Dosage is required (e.g. 500mg).` });

      if (!m.frequency || !validFrequencies.includes(m.frequency))
        medicineErrors.push({ field: `medicine_${idx}_frequency`, message: `Medicine ${idx + 1}: Please select a valid frequency.` });

      if (!m.duration || parseInt(m.duration) < 1 || parseInt(m.duration) > 365)
        medicineErrors.push({ field: `medicine_${idx}_duration`, message: `Medicine ${idx + 1}: Duration must be between 1 and 365 days.` });

      if (m.instructions && m.instructions.length > 200)
        medicineErrors.push({ field: `medicine_${idx}_instructions`, message: `Medicine ${idx + 1}: Instructions cannot exceed 200 characters.` });
    });

    // BUG: duplicate medicine name not checked — intentional
    // Real app: check if same medicine added twice

    if (medicineErrors.length > 0)
      return error(res, 'Please fix medicine details.', medicineErrors, 400);

    if (notes && notes.length > 500)
      return error(res, 'Notes too long.', [
        { field: 'notes', message: 'Notes cannot exceed 500 characters.' }
      ], 400);

    // Appointment must exist
    const appt = hcDb.appointments.find(a => a.id === appointmentId.toUpperCase());
    if (!appt)
      return error(res, 'Appointment not found.', [
        { field: 'appointmentId', message: `Appointment ${appointmentId} does not exist.` }
      ], 404);

    const newPrescription = {
      id:            hcDb.nextPrescriptionId(),
      appointmentId: appt.id,
      patientId:     patientId.toUpperCase(),
      doctorId:      doctorId.toUpperCase(),
      date:          new Date().toISOString().split('T')[0],
      medicines:     medicines.map(m => ({
        name:         m.name.trim(),
        dosage:       m.dosage.trim(),
        frequency:    m.frequency,
        duration:     parseInt(m.duration),
        instructions: m.instructions ? m.instructions.trim() : '',
      })),
      notes:         notes ? notes.trim() : '',
      createdBy:     session.userId,
      createdAt:     new Date().toISOString(),
    };

    hcDb.prescriptions.push(newPrescription);

    return success(res, {
      prescriptionId: newPrescription.id,
      patientId:      newPrescription.patientId,
      medicineCount:  medicines.length,
    }, `Prescription ${newPrescription.id} created successfully.`, 201);
  }

  return methodNotAllowed(res);
}