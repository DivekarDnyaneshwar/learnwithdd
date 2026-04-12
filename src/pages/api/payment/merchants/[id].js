// ============================================================
// GET /api/payment/merchants/[id] — admin: merchant detail
// PUT /api/payment/merchants/[id] — admin: update status/kyc
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const { isBlank } = require('../../../../lib/pgValidators');

function getSession(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return null;
  const session = pgDb.sessions[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    delete pgDb.sessions[token];
    return null;
  }
  return session;
}

export default function handler(req, res) {
  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  if (session.role !== 'admin') {
    return error(res, 'Access denied.', [], 403);
  }

  const { id } = req.query;

  const merchantIdx = pgDb.users.findIndex(
    u => u.id === id.toUpperCase() && u.role === 'merchant'
  );

  if (merchantIdx === -1) {
    return notFound(res, `Merchant ${id} not found.`);
  }

  const merchant = pgDb.users[merchantIdx];

  // ── GET ────────────────────────────────────────────────
  if (req.method === 'GET') {
    const txns        = pgDb.transactions.filter(
      t => t.merchantId === merchant.id
    );
    const refunds     = pgDb.refunds.filter(
      r => r.merchantId === merchant.id
    );
    const settlements = pgDb.settlements.filter(
      s => s.merchantId === merchant.id
    );
    const apiKeys     = pgDb.apiKeys.filter(
      k => k.merchantId === merchant.id
    );
    const fraudAlerts = pgDb.fraudAlerts.filter(
      f => f.merchantId === merchant.id
    );

    const successTxns  = txns.filter(t => t.status === 'success');
    const totalRevenue = successTxns.reduce((s, t) => s + t.amount, 0);

    return success(res, {
      id:              merchant.id,
      fullName:        merchant.fullName,
      email:           merchant.email,
      mobile:          merchant.mobile,
      businessName:    merchant.businessName,
      businessType:    merchant.businessType,
      businessEmail:   merchant.businessEmail,
      gstNumber:       merchant.gstNumber,
      panNumber:       merchant.panNumber,
      bankAccount:     merchant.bankAccount,
      ifscCode:        merchant.ifscCode,
      kycStatus:       merchant.kycStatus,
      status:          merchant.status,
      createdAt:       merchant.createdAt,
      lastLogin:       merchant.lastLogin,
      stats: {
        totalTransactions:    txns.length,
        successTransactions:  successTxns.length,
        failedTransactions:   txns.filter(t => t.status === 'failed').length,
        totalRevenue,
        totalRefunds:         refunds.length,
        pendingRefunds:       refunds.filter(r => r.status === 'pending').length,
        totalSettlements:     settlements.length,
        pendingSettlements:   settlements.filter(s => s.status === 'pending').length,
        activeApiKeys:        apiKeys.filter(k => k.status === 'active').length,
        openFraudAlerts:      fraudAlerts.filter(f => f.status === 'open').length,
      },
    }, 'Merchant retrieved.');
  }

  // ── PUT — update status / KYC ──────────────────────────
  if (req.method === 'PUT') {
    const { status, kycStatus, adminNote } = req.body;

    const errors = [];

    if (status !== undefined) {
      const validStatuses = ['active', 'suspended', 'inactive'];
      if (!validStatuses.includes(status)) {
        errors.push({
          field:   'status',
          message: `Status must be one of: ${validStatuses.join(', ')}.`,
        });
      }
    }

    if (kycStatus !== undefined) {
      const validKyc = ['pending', 'verified', 'rejected'];
      if (!validKyc.includes(kycStatus)) {
        errors.push({
          field:   'kycStatus',
          message: `KYC status must be one of: ${validKyc.join(', ')}.`,
        });
      }
    }

    if (errors.length > 0) {
      return error(res, 'Please fix the errors below.', errors, 400);
    }

    if (status    !== undefined) pgDb.users[merchantIdx].status    = status;
    if (kycStatus !== undefined) pgDb.users[merchantIdx].kycStatus = kycStatus;

    return success(res, {
      merchantId: merchant.id,
      status:     pgDb.users[merchantIdx].status,
      kycStatus:  pgDb.users[merchantIdx].kycStatus,
    }, `Merchant ${merchant.businessName} updated successfully.`);
  }

  return methodNotAllowed(res);
}