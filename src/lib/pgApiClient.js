// ============================================================
// Payment Gateway API Client
// All frontend pages use these functions to call the API
// Never import this in API routes — only in page components
// ============================================================

const BASE = '/api/payment';

// ── Get token safely (browser only) ────────────────────────
function getToken() {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem('learnwithdd_pg_token') || '';
  } catch {
    return '';
  }
}

// ── Base request function ───────────────────────────────────
async function request(method, path, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token':  getToken(),
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res  = await fetch(`${BASE}${path}`, options);
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error(`API error [${method} ${path}]:`, err);
    return {
      ok:     false,
      status: 500,
      data:   {
        success: false,
        message: 'Network error. Please check your connection.',
        errors:  [],
      },
    };
  }
}

// ── API methods ────────────────────────────────────────────
export const pgApi = {

  // ── AUTH ──────────────────────────────────────────────────
  login:          (body) => request('POST', '/auth/login',           body),
  register:       (body) => request('POST', '/auth/register',        body),
  forgotPassword: (body) => request('POST', '/auth/forgot-password', body),
  verifyOtp:      (body) => request('POST', '/auth/verify-otp',      body),
  resetPassword:  (body) => request('POST', '/auth/reset-password',  body),
  verifySession:  (body) => request('POST', '/auth/verify',          body),
  logout:         (body) => request('POST', '/auth/logout',          body),

  // ── TRANSACTIONS ──────────────────────────────────────────
  getTransactions: (query) =>
    request('GET', `/transactions${query ? `?${query}` : ''}`),

  getTransaction: (id) =>
    request('GET', `/transactions/${id}`),

  createTransaction: (body) =>
    request('POST', '/transactions', body),

  // ── REFUNDS ───────────────────────────────────────────────
  getRefunds: (query) =>
    request('GET', `/refunds${query ? `?${query}` : ''}`),

  getRefund: (id) =>
    request('GET', `/refunds/${id}`),

  requestRefund: (body) =>
    request('POST', '/refunds', body),

  processRefund: (id, body) =>
    request('PUT', `/refunds/${id}`, body),

  // ── SETTLEMENTS ───────────────────────────────────────────
  getSettlements: (query) =>
    request('GET', `/settlements${query ? `?${query}` : ''}`),

  getSettlement: (id) =>
    request('GET', `/settlements/${id}`),

  // ── FRAUD ALERTS ──────────────────────────────────────────
  getFraudAlerts: (query) =>
    request('GET', `/fraud-alerts${query ? `?${query}` : ''}`),

  getFraudAlert: (id) =>
    request('GET', `/fraud-alerts/${id}`),

  resolveFraudAlert: (id, body) =>
    request('PUT', `/fraud-alerts/${id}`, body),

  // ── API KEYS ──────────────────────────────────────────────
  getApiKeys: () =>
    request('GET', '/api-keys'),

  generateApiKey: (body) =>
    request('POST', '/api-keys', body),

  revokeApiKey: (id) =>
    request('DELETE', `/api-keys/${id}`),

  // ── ANALYTICS ─────────────────────────────────────────────
  getAnalytics: (query) =>
    request('GET', `/analytics${query ? `?${query}` : ''}`),

  // ── MERCHANTS (admin) ─────────────────────────────────────
  getMerchants: () =>
    request('GET', '/merchants'),

  getMerchant: (id) =>
    request('GET', `/merchants/${id}`),

  updateMerchantStatus: (id, body) =>
    request('PUT', `/merchants/${id}`, body),
};