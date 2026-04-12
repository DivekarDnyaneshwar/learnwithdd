const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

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
    const doctors = hcDb.doctors.map(d => ({
      id:             d.id,
      name:           d.name,
      specialisation: d.specialisation,
      qualification:  d.qualification,
      experience:     d.experience,
      consultationFee:d.consultationFee,
      availableDays:  d.availableDays,
      workingHours:   d.workingHours,
      status:         d.status,
    }));
    return success(res, { doctors, total: doctors.length }, 'Doctors retrieved.');
  }

  return methodNotAllowed(res);
}