// ============================================================
// E-Commerce API Client
// All frontend pages use these functions to call the API
// Never import this in API routes — only in page components
// ============================================================

const BASE = '/api/ecommerce';

// ── Get token safely (browser only) ────────────────────────
function getToken() {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem('learnwithdd_ec_token') || '';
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
        message: 'Network error. Please check your connection and try again.',
        errors:  [],
      },
    };
  }
}

// ── API methods ────────────────────────────────────────────
export const ecApi = {

  // ── AUTH ──────────────────────────────────────────────────
  login:          (body) => request('POST', '/auth/login',           body),
  register:       (body) => request('POST', '/auth/register',        body),
  forgotPassword: (body) => request('POST', '/auth/forgot-password', body),
  verifyOtp:      (body) => request('POST', '/auth/verify-otp',      body),
  resetPassword:  (body) => request('POST', '/auth/reset-password',  body),
  verifySession:  (body) => request('POST', '/auth/verify',          body),
  logout:         (body) => request('POST', '/auth/logout',          body),

  // ── PRODUCTS ──────────────────────────────────────────────
  getProducts: (query) =>
    request('GET', `/products${query ? `?${query}` : ''}`),

  getProduct: (id) =>
    request('GET', `/products/${id}`),

  createProduct: (body) =>
    request('POST', '/products', body),

  updateProduct: (id, body) =>
    request('PUT', `/products/${id}`, body),

  deleteProduct: (id) =>
    request('DELETE', `/products/${id}`),

  // ── CART ──────────────────────────────────────────────────
  getCart: () =>
    request('GET', '/cart'),

  addToCart: (body) =>
    request('POST', '/cart', body),

  updateCartItem: (itemId, body) =>
    request('PUT', `/cart/${itemId}`, body),

  removeCartItem: (itemId) =>
    request('DELETE', `/cart/${itemId}`),

  clearCart: () =>
    request('DELETE', '/cart'),

  applyCoupon: (body) =>
    request('POST', '/cart/coupon', body),

  removeCoupon: () =>
    request('DELETE', '/cart/coupon'),

  // ── ORDERS ────────────────────────────────────────────────
  placeOrder: (body) =>
    request('POST', '/orders', body),

  getOrders: (query) =>
    request('GET', `/orders${query ? `?${query}` : ''}`),

  getOrder: (id) =>
    request('GET', `/orders/${id}`),

  updateOrderStatus: (id, body) =>
    request('PUT', `/orders/${id}`, body),

  cancelOrder: (id, body) =>
    request('POST', `/orders/${id}/cancel`, body),

  // ── RETURNS ───────────────────────────────────────────────
  getReturns: (query) =>
    request('GET', `/returns${query ? `?${query}` : ''}`),

  requestReturn: (body) =>
    request('POST', '/returns', body),

  updateReturn: (id, body) =>
    request('PUT', `/returns/${id}`, body),

  // ── INVENTORY (admin) ─────────────────────────────────────
  getInventory: () =>
    request('GET', '/inventory'),

  updateStock: (id, body) =>
    request('PUT', `/inventory/${id}`, body),

  // ── REVIEWS ───────────────────────────────────────────────
  addReview: (body) =>
    request('POST', '/reviews', body),

  getReviews: (productId) =>
    request('GET', `/reviews?productId=${productId}`),

  // ── CATEGORIES ────────────────────────────────────────────
  getCategories: () =>
    request('GET', '/categories'),
};