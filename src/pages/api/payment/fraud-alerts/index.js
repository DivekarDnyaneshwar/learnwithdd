// ============================================================
// GET /api/payment/fraud-alerts — list fraud alerts
// Admin only
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { getFraudRisk } = require('../../../../lib/pgValidators');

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

function enrichAlert(alert) {
  const txn      = pgDb.transactions.find(
    t => t.id === alert.transactionId
  );
  const merchant = pgDb.users.find(u => u.id === alert.merchantId);
  const reviewer = alert.reviewedBy
    ? pgDb.users.find(u => u.id === alert.reviewedBy)
    : null;

  return {
    ...alert,
    fraudRisk:        getFraudRisk(alert.fraudScore),
    transactionAmount:txn ? txn.amount         : 0,
    orderId:          txn ? txn.orderId         : 'Unknown',
    customerName:     txn ? txn.customerName    : 'Unknown',
    customerEmail:    txn ? txn.customerEmail   : 'Unknown',
    paymentMethod:    txn ? txn.method          : 'Unknown',
    merchantName:     merchant  ? merchant.businessName : 'Unknown',
    reviewedByName:   reviewer  ? reviewer.fullName     : null,
  };
}

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);

  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  // Only admin can view fraud alerts
  if (session.role !== 'admin') {
    return error(res, 'Access denied.', [
      {
        field:   'role',
        message: 'Only admins can view fraud alerts.',
      },
    ], 403);
  }

  const {
    status,
    severity,
    merchantId,
    alertType,
    dateFrom,
    dateTo,
    page  = 1,
    limit = 15,
  } = req.query;

  let alerts = [...pgDb.fraudAlerts];

  // Filter by status
  if (status && status !== 'all') {
    alerts = alerts.filter(a => a.status === status);
  }

  // Filter by severity
  if (severity && severity !== 'all') {
    alerts = alerts.filter(a => a.severity === severity);
  }

  // Filter by merchant
  if (merchantId) {
    alerts = alerts.filter(a => a.merchantId === merchantId);
  }

  // Filter by alert type
  if (alertType && alertType !== 'all') {
    alerts = alerts.filter(a => a.alertType === alertType);
  }

  // Filter by date range
  if (dateFrom) {
    alerts = alerts.filter(
      a => new Date(a.createdAt) >= new Date(dateFrom)
    );
  }
  if (dateTo) {
    alerts = alerts.filter(
      a => new Date(a.createdAt) <= new Date(dateTo + 'T23:59:59.999Z')
    );
  }

  // Sort by severity then newest
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  alerts.sort((a, b) => {
    const diff = (severityOrder[a.severity] || 3) -
                 (severityOrder[b.severity] || 3);
    if (diff !== 0) return diff;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  // Pagination
  const pageNum    = parseInt(page);
  const limitNum   = parseInt(limit);
  const total      = alerts.length;
  const totalPages = Math.ceil(total / limitNum);
  const startIdx   = (pageNum - 1) * limitNum;
  const paginated  = alerts
    .slice(startIdx, startIdx + limitNum)
    .map(enrichAlert);

  // Summary
  const summary = {
    total,
    openCount:     alerts.filter(a => a.status === 'open').length,
    resolvedCount: alerts.filter(a => a.status === 'resolved').length,
    dismissedCount:alerts.filter(a => a.status === 'dismissed').length,
    criticalCount: alerts.filter(a => a.severity === 'critical').length,
    highCount:     alerts.filter(a => a.severity === 'high').length,
    mediumCount:   alerts.filter(a => a.severity === 'medium').length,
    totalAtRisk:   alerts
      .filter(a => a.status === 'open')
      .reduce((s, a) => {
        const txn = pgDb.transactions.find(
          t => t.id === a.transactionId
        );
        return s + (txn ? txn.amount : 0);
      }, 0),
  };

  return success(res, {
    alerts: paginated,
    summary,
    pagination: {
      total,
      page:       pageNum,
      limit:      limitNum,
      totalPages,
      hasNext:    pageNum < totalPages,
      hasPrev:    pageNum > 1,
    },
  }, 'Fraud alerts retrieved.');
}