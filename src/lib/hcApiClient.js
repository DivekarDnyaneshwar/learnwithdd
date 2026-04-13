// ============================================================
// Healthcare API Client
// All frontend pages use these functions to call the API
// ============================================================

// const BASE = '/api/healthcare';

// function getToken() {
//   if (typeof window === 'undefined') return '';
//   return sessionStorage.getItem('learnwithdd_hc_token') || '';
// }

const BASE = '/api/healthcare';

function getToken() {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem('learnwithdd_hc_token') || '';
  } catch {
    return '';
  }
}

async function request(method, path, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': getToken(),
    },
  };
  if (body) options.body = JSON.stringify(body);

  try {
    const res = await fetch(`${BASE}${path}`, options);
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error('API request failed:', err);
    return { ok: false, status: 500, data: { success: false, message: 'Network error. Please try again.' } };
  }
}

export const hcApi = {
  // ── AUTH ──────────────────────────────────────────────────
  login:         (body) => request('POST', '/auth/login',          body),
  register:      (body) => request('POST', '/auth/register',       body),
  forgotPassword:(body) => request('POST', '/auth/forgot-password',body),
  verifyOtp:     (body) => request('POST', '/auth/verify-otp',     body),
  resetPassword: (body) => request('POST', '/auth/reset-password', body),
  verifySession: (body) => request('POST', '/auth/verify',         body),
  logout:        (body) => request('POST', '/auth/logout',         body),

  // ── PATIENTS ──────────────────────────────────────────────
  getPatients:    ()     => request('GET',    '/patients'),
  getPatient:     (id)   => request('GET',    `/patients/${id}`),
  registerPatient:(body) => request('POST',   '/patients',    body),
  updatePatient:  (id, body) => request('PUT',`/patients/${id}`,body),

  // ── APPOINTMENTS ──────────────────────────────────────────
  getAppointments:  (query) => request('GET', `/appointments${query || ''}`),
  getAppointment:   (id)    => request('GET', `/appointments/${id}`),
  bookAppointment:  (body)  => request('POST','/appointments', body),
  updateAppointment:(id, body) => request('PUT', `/appointments/${id}`, body),

  // ── MEDICAL RECORDS ───────────────────────────────────────
  getRecords:   (patientId) => request('GET', `/records?patientId=${patientId}`),
  getRecord:    (id)        => request('GET', `/records/${id}`),
  createRecord: (body)      => request('POST','/records', body),

  // ── PRESCRIPTIONS ─────────────────────────────────────────
  getPrescriptions:(patientId) => request('GET', `/prescriptions?patientId=${patientId}`),
  getPrescription: (id)        => request('GET', `/prescriptions/${id}`),
  createPrescription:(body)    => request('POST','/prescriptions', body),

  // ── BILLING ───────────────────────────────────────────────
  getBills:    (patientId) => request('GET', `/billing${patientId ? `?patientId=${patientId}` : ''}`),
  getBill:     (id)        => request('GET', `/billing/${id}`),
  createBill:  (body)      => request('POST','/billing', body),

  // ── DOCTORS ───────────────────────────────────────────────
  getDoctors: () => request('GET', '/doctors'),
};