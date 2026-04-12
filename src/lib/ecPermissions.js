// ============================================================
// E-Commerce Role-Based Access Control
// Defines what each role can see and do
// ============================================================

const EC_PERMISSIONS = {

  admin: {
    pages: [
      'dashboard',
      'products',
      'product-detail',
      'order-history',
      'returns',
      'admin-inventory',
    ],
    canManageProducts:   true,
    canManageOrders:     true,
    canManageInventory:  true,
    canManageReturns:    true,
    canViewAllOrders:    true,
    canViewAllReturns:   true,
    canApplyCoupon:      false,
    canPlaceOrder:       false,
    canAddToCart:        false,
    canWriteReview:      false,
  },

  customer: {
    pages: [
      'products',
      'product-detail',
      'cart',
      'checkout',
      'order-confirmation',
      'order-history',
      'returns',
    ],
    canManageProducts:   false,
    canManageOrders:     false,
    canManageInventory:  false,
    canManageReturns:    false,
    canViewAllOrders:    false,
    canViewAllReturns:   false,
    canApplyCoupon:      true,
    canPlaceOrder:       true,
    canAddToCart:        true,
    canWriteReview:      true,
  },
};

// ── PUBLIC PAGES (no login required) ───────────────────────
const EC_PUBLIC_PAGES = [
  'login',
  'register',
  'forgot-password',
];

// ── Check if role can access a page ────────────────────────
function ecCanAccess(role, page) {
  if (EC_PUBLIC_PAGES.includes(page)) return true;
  if (!EC_PERMISSIONS[role])          return false;
  return EC_PERMISSIONS[role].pages.includes(page);
}

// ── Check if role has a specific permission ─────────────────
function ecHasPermission(role, permission) {
  if (!EC_PERMISSIONS[role]) return false;
  return EC_PERMISSIONS[role][permission] === true;
}

// ── Get all pages a role can access ────────────────────────
function ecGetAllowedPages(role) {
  if (!EC_PERMISSIONS[role]) return [];
  return EC_PERMISSIONS[role].pages;
}

// ── Get redirect path after login based on role ────────────
function ecGetHomeRoute(role) {
  if (role === 'admin') return '/ecommerce/dashboard';
  return '/ecommerce/products';
}

module.exports = {
  EC_PERMISSIONS,
  EC_PUBLIC_PAGES,
  ecCanAccess,
  ecHasPermission,
  ecGetAllowedPages,
  ecGetHomeRoute,
};