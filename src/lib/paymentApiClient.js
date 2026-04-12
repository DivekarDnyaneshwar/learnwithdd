// ============================================================
// Payment Gateway API Client
// Used by frontend pages to call Payment APIs
// Do NOT use inside API routes
// ============================================================

const BASE = '/api/payments';

// ── Get token safely (browser only) ─────────────────────────
function getToken() {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem('pg_token') || '';
  } catch {
    return '';
  }
}

// ── Handle 401 — clear session and redirect ──────────────────
function handleUnauthorized() {
  try {
    sessionStorage.removeItem('pg_token');
    sessionStorage.removeItem('pg_user');
    if (typeof window !== 'undefined') {
      window.location.href = '/payments/login';
    }
  } catch {
    // silent
  }
}

// ── Base request handler ────────────────────────────────────
async function request(method, path, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': getToken()
    },
    signal: AbortSignal.timeout(10000) // FIX: 10s timeout
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(BASE + path, options);

    // FIX: auto-handle expired/invalid session
    if (res.status === 401) {
      handleUnauthorized();
      return {
        ok: false,
        status: 401,
        data: {
          success: false,
          message: 'Session expired. Please log in again.'
        }
      };
    }

    const contentType = res.headers.get('content-type') || '';
    let data;

    if (contentType.includes('application/json')) {
      data = await res.json();
    } else {
      // FIX: no internal details logged in production
      console.error('Non-JSON response received');

      return {
        ok: false,
        status: res.status,
        data: {
          success: false,
          message: 'Invalid server response'
        }
      };
    }

    return {
      ok: res.ok,
      status: res.status,
      data
    };

  } catch (err) {
    const isTimeout = err.name === 'TimeoutError' || err.name === 'AbortError';

    console.error('API error', err.name);

    return {
      ok: false,
      status: 500,
      data: {
        success: false,
        message: isTimeout
          ? 'Request timed out. Please try again.'
          : 'Network error. Please try again.'
      }
    };
  }
}

// ── API Methods ─────────────────────────────────────────────
export const paymentApi = {

  // ── AUTH ──────────────────────────────────────────────────
  login: function(body) {
    return request('POST', '/auth/login', body);
  },

  // FIX: logout clears session client-side only (no server route exists)
  logout: function() {
    try {
      sessionStorage.removeItem('pg_token');
      sessionStorage.removeItem('pg_user');
    } catch {
      // silent
    }
    return Promise.resolve({ ok: true, status: 200, data: { success: true } });
  },

  verifySession: function() {
    return request('POST', '/auth/verify');
  },

  // ── CARDS ─────────────────────────────────────────────────
  getCards: function() {
    return request('GET', '/cards');
  },

  createCard: function(body) {
    return request('POST', '/cards', body);
  },

  // FIX: was POST /cards/:id/block — corrected to DELETE /cards/:id
  blockCard: function(cardId) {
    return request('DELETE', '/cards/' + cardId);
  },

  // ── TRANSACTIONS ──────────────────────────────────────────
  getTransactions: function(query) {
    return request(
      'GET',
      '/transactions' + (query ? '?' + query : '')
    );
  },

  makePayment: function(body) {
    return request('POST', '/transactions', body);
  },

  // FIX: removed getTransactionById — no such route exists in the API

  // ── REFUNDS ───────────────────────────────────────────────
  refund: function(body) {
    return request('POST', '/refund', body);
  },

  getRefunds: function() {
    return request('GET', '/refund');
  }
};