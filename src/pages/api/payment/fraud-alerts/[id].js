// ============================================================
// GET /api/payment/fraud-alerts/[id] — single fraud alert
// PUT /api/payment/fraud-alerts/[id] — admin: resolve/dismiss
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, getFraudRisk } = require('../../../../lib/pgValidators');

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
    return error(res, 'Access denied.', [
      {
        field:   'role',
        message: 'Only admins can manage fraud alerts.',
      },
    ], 403);
  }

  const { id } = req.query;

  const alertIdx = pgDb.fraudAlerts.findIndex(
    a => a.id === id.toUpperCase()
  );

  if (alertIdx === -1) {
    return notFound(res, `Fraud alert ${id} not found.`);
  }

  const alert = pgDb.fraudAlerts[alertIdx];

  // ── GET ────────────────────────────────────────────────
  if (req.method === 'GET') {
    const txn      = pgDb.transactions.find(
      t => t.id === alert.transactionId
    );
    const merchant = pgDb.users.find(u => u.id === alert.merchantId);
    const reviewer = alert.reviewedBy
      ? pgDb.users.find(u => u.id === alert.reviewedBy)
      : null;

    // Get other alerts for same merchant
    const merchantAlerts = pgDb.fraudAlerts
      .filter(
        a => a.merchantId === alert.merchantId &&
             a.id         !== alert.id
      )
      .slice(0, 5)
      .map(a => ({
        id:        a.id,
        alertType: a.alertType,
        severity:  a.severity,
        status:    a.status,
        createdAt: a.createdAt,
      }));

    return success(res, {
      ...alert,
      fraudRisk:         getFraudRisk(alert.fraudScore),
      transactionAmount: txn      ? txn.amount                  : 0,
      orderId:           txn      ? txn.orderId                  : 'Unknown',
      customerName:      txn      ? txn.customerName             : 'Unknown',
      customerEmail:     txn      ? txn.customerEmail            : 'Unknown',
      customerPhone:     txn      ? txn.customerPhone            : 'Unknown',
      paymentMethod:     txn      ? txn.method                   : 'Unknown',
      transactionStatus: txn      ? txn.status                   : 'Unknown',
      deviceType:        txn      ? txn.deviceType               : 'Unknown',
      ipAddress:         txn      ? txn.ipAddress                : 'Unknown',
      merchantName:      merchant ? merchant.businessName         : 'Unknown',
      merchantEmail:     merchant ? merchant.email                : 'Unknown',
      reviewedByName:    reviewer ? reviewer.fullName             : null,
      merchantAlerts,
    }, 'Fraud alert retrieved.');
  }

  // ── PUT — resolve or dismiss ────────────────────────────
  if (req.method === 'PUT') {
    const { status, resolution } = req.body;

    if (isBlank(status)) {
      return error(res, 'Status is required.', [
        {
          field:   'status',
          message: 'Please provide a status: resolved or dismissed.',
        },
      ], 400);
    }

    const validStatuses = ['resolved', 'dismissed'];
    if (!validStatuses.includes(status)) {
      return error(res, 'Invalid status.', [
        {
          field:   'status',
          message: 'Status must be resolved or dismissed.',
        },
      ], 400);
    }

    if (alert.status !== 'open') {
      return error(res, 'Alert already handled.', [
        {
          field:   'status',
          message: `This alert has already been ${alert.status}.`,
        },
      ], 400);
    }

    if (isBlank(resolution)) {
      return error(res, 'Resolution note required.', [
        {
          field:   'resolution',
          message: 'Please provide a resolution note.',
        },
      ], 400);
    }

    if (resolution.trim().length < 10) {
      return error(res, 'Resolution too short.', [
        {
          field:   'resolution',
          message: 'Resolution must be at least 10 characters.',
        },
      ], 400);
    }

    const now = new Date().toISOString();

    pgDb.fraudAlerts[alertIdx].status     = status;
    pgDb.fraudAlerts[alertIdx].resolution = resolution.trim();
    pgDb.fraudAlerts[alertIdx].reviewedBy = session.userId;
    pgDb.fraudAlerts[alertIdx].reviewedAt = now;

    // If resolved — release the on-hold transaction
    if (status === 'resolved') {
      const txnIdx = pgDb.transactions.findIndex(
        t => t.id === alert.transactionId
      );
      if (txnIdx !== -1) {
        const txn = pgDb.transactions[txnIdx];
        if (txn.settlementStatus === 'on_hold') {
          pgDb.transactions[txnIdx].settlementStatus = 'awaiting_settlement';
          pgDb.transactions[txnIdx].flagged          = false;
          pgDb.transactions[txnIdx].updatedAt        = now;
        }
      }
    }

    return success(res, {
      alertId:    alert.id,
      status,
      resolution: resolution.trim(),
      reviewedAt: now,
    }, `Fraud alert ${alert.id} marked as ${status}.`);
  }

  return methodNotAllowed(res);
}