const hcDb = require('../../../../lib/healthcareDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');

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

  const { id } = req.query;
  const patient = hcDb.patients.find(p => p.id === id.toUpperCase());
  if (!patient) return notFound(res, `Patient ${id} not found.`);

  // Patient role can only access their own data
  if (session.role === 'patient') {
    const user = hcDb.users.find(u => u.id === session.userId);
    if (!user || patient.userId !== user.id) {
      return error(res, 'Access denied.', [], 403);
    }
  }

  if (req.method === 'GET') {
    const appointments = hcDb.appointments.filter(a => a.patientId === patient.id);
    const records = hcDb.medicalRecords.filter(r => r.patientId === patient.id);
    return success(res, {
      ...patient,
      totalAppointments: appointments.length,
      totalRecords:      records.length,
    }, 'Patient retrieved.');
  }

  return methodNotAllowed(res);
}