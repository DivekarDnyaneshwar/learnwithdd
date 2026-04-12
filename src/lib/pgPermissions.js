// ============================================================
// Payment Gateway Role-Based Access Control
// Defines what each role can see and do
// ============================================================

const PG_PERMISSIONS = {

  admin: {
    pages: [
      'dashboard',
      'transactions',
      'transaction-detail',
      'refunds',
      'settlements',
      'fraud-alerts',
      'api-keys',
    ],
    canViewAllMerchants:    true,
    canViewAllTransactions: true,
    canProcessRefund:       true,
    canApproveRefund:       true,
    canRejectRefund:        true,
    canViewFraudAlerts:     true,
    canResolveFraudAlert:   true,
    canViewAllSettlements:  true,
    canManageApiKeys:       false,
    canCreateTransaction:   false,
    canViewAnalytics:       true,
    canExportData:          true,
    canManageMerchants:     true,
  },

  merchant: {
    pages: [
      'dashboard',
      'transactions',
      'transaction-detail',
      'refunds',
      'settlements',
      'api-keys',
    ],
    canViewAllMerchants:    false,
    canViewAllTransactions: false,
    canProcessRefund:       true,
    canApproveRefund:       false,
    canRejectRefund:        false,
    canViewFraudAlerts:     false,
    canResolveFraudAlert:   false,
    canViewAllSettlements:  false,
    canManageApiKeys:       true,
    canCreateTransaction:   true,
    canViewAnalytics:       true,
    canExportData:          true,
    canManageMerchants:     false,
  },
};

// ── Public pages — no login required ───────────────────────
const PG_PUBLIC_PAGES = [
  'login',
  'register',
  'forgot-password',
];

// ── Check if role can access a page ────────────────────────
function pgCanAccess(role, page) {
  if (PG_PUBLIC_PAGES.includes(page)) return true;
  if (!PG_PERMISSIONS[role])          return false;
  return PG_PERMISSIONS[role].pages.includes(page);
}

// ── Check if role has a specific permission ─────────────────
function pgHasPermission(role, permission) {
  if (!PG_PERMISSIONS[role]) return false;
  return PG_PERMISSIONS[role][permission] === true;
}

// ── Get redirect path after login based on role ────────────
function pgGetHomeRoute(role) {
  return '/payment/dashboard';
}

// ── Gateway fee calculation ────────────────────────────────
function calculateGatewayFee(amount, method) {
  const rates = {
    upi:        0.005,   // 0.5%
    card:       0.025,   // 2.5%
    netbanking: 0.015,   // 1.5%
    wallet:     0.015,   // 1.5%
    emi:        0.03,    // 3.0%
    paylater:   0.025,   // 2.5%
  };
  const rate    = rates[method] || 0.02;
  const fee     = parseFloat((amount * rate).toFixed(2));
  const gst     = parseFloat((fee * 0.18).toFixed(2));
  const netFee  = parseFloat((fee + gst).toFixed(2));
  return { fee, gst, netFee, rate };
}

module.exports = {
  PG_PERMISSIONS,
  PG_PUBLIC_PAGES,
  pgCanAccess,
  pgHasPermission,
  pgGetHomeRoute,
  calculateGatewayFee,
};