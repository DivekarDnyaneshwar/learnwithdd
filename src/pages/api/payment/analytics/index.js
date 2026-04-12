// ============================================================
// GET /api/payment/analytics — dashboard analytics data
// Returns charts, trends, method breakdown, revenue stats
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { calculateGatewayFee } = require('../../../../lib/pgPermissions');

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
  if (req.method !== 'GET') return methodNotAllowed(res);

  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const { period = '30d', merchantId } = req.query;

  // Determine date range
  const now      = new Date();
  let   fromDate = new Date();

  switch (period) {
    case '7d':  fromDate.setDate(now.getDate() - 7);   break;
    case '30d': fromDate.setDate(now.getDate() - 30);  break;
    case '90d': fromDate.setDate(now.getDate() - 90);  break;
    case '1y':  fromDate.setFullYear(now.getFullYear() - 1); break;
    default:    fromDate.setDate(now.getDate() - 30);
  }

  // Get transactions for this merchant or all
  let transactions = pgDb.transactions.filter(
    t => new Date(t.createdAt) >= fromDate
  );

  if (session.role === 'merchant') {
    transactions = transactions.filter(
      t => t.merchantId === session.userId
    );
  } else if (session.role === 'admin' && merchantId) {
    transactions = transactions.filter(
      t => t.merchantId === merchantId
    );
  }

  const successTxns = transactions.filter(t => t.status === 'success');
  const failedTxns  = transactions.filter(t => t.status === 'failed');
  const pendingTxns = transactions.filter(t => t.status === 'pending');

  // ── Revenue summary ─────────────────────────────────────
  const totalRevenue = successTxns.reduce((s, t) => s + t.amount, 0);
  const totalFees    = successTxns.reduce((s, t) => {
    const { netFee } = calculateGatewayFee(t.amount, t.method);
    return s + netFee;
  }, 0);
  const netRevenue   = parseFloat((totalRevenue - totalFees).toFixed(2));

  // ── Success rate ────────────────────────────────────────
  const successRate = transactions.length > 0
    ? parseFloat(
        ((successTxns.length / transactions.length) * 100).toFixed(1)
      )
    : 0;

  // ── Average transaction value ────────────────────────────
  const avgTxnValue = successTxns.length > 0
    ? parseFloat(
        (totalRevenue / successTxns.length).toFixed(2)
      )
    : 0;

  // ── Payment method breakdown ─────────────────────────────
  const methodBreakdown = successTxns.reduce((acc, t) => {
    if (!acc[t.method]) {
      acc[t.method] = { count: 0, amount: 0 };
    }
    acc[t.method].count++;
    acc[t.method].amount += t.amount;
    return acc;
  }, {});

  const methodData = Object.entries(methodBreakdown).map(
    ([method, data]) => ({
      method,
      count:      data.count,
      amount:     data.amount,
      percentage: parseFloat(
        ((data.amount / totalRevenue) * 100).toFixed(1)
      ),
    })
  ).sort((a, b) => b.amount - a.amount);

  // ── Device breakdown ────────────────────────────────────
  const deviceBreakdown = transactions.reduce((acc, t) => {
    acc[t.deviceType] = (acc[t.deviceType] || 0) + 1;
    return acc;
  }, {});

  // ── Daily revenue for chart ──────────────────────────────
  const dailyMap = {};
  successTxns.forEach(t => {
    const day = t.createdAt.split('T')[0];
    if (!dailyMap[day]) {
      dailyMap[day] = { date: day, amount: 0, count: 0 };
    }
    dailyMap[day].amount += t.amount;
    dailyMap[day].count++;
  });

  // Fill missing days with 0
  const dailyRevenue = [];
  const cursor       = new Date(fromDate);
  while (cursor <= now) {
    const day = cursor.toISOString().split('T')[0];
    dailyRevenue.push(
      dailyMap[day] || { date: day, amount: 0, count: 0 }
    );
    cursor.setDate(cursor.getDate() + 1);
  }

  // ── Top customers ────────────────────────────────────────
  const customerMap = {};
  successTxns.forEach(t => {
    const key = t.customerEmail;
    if (!customerMap[key]) {
      customerMap[key] = {
        email:        t.customerEmail,
        name:         t.customerName,
        totalSpent:   0,
        txnCount:     0,
      };
    }
    customerMap[key].totalSpent += t.amount;
    customerMap[key].txnCount++;
  });

  const topCustomers = Object.values(customerMap)
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5);

  // ── Fraud summary ────────────────────────────────────────
  const flaggedTxns   = transactions.filter(t => t.flagged);
  const avgFraudScore = transactions.length > 0
    ? parseFloat(
        (
          transactions.reduce((s, t) => s + t.fraudScore, 0) /
          transactions.length
        ).toFixed(1)
      )
    : 0;

  // ── Refund summary ───────────────────────────────────────
  const refunds = pgDb.refunds.filter(r => {
    if (session.role === 'merchant') {
      return r.merchantId === session.userId;
    }
    return true;
  });

  const totalRefunded = refunds
    .filter(r => r.status === 'approved')
    .reduce((s, r) => s + r.amount, 0);

  const refundRate = totalRevenue > 0
    ? parseFloat(((totalRefunded / totalRevenue) * 100).toFixed(2))
    : 0;

  // ── Settlement summary ───────────────────────────────────
  const settlements = pgDb.settlements.filter(s => {
    if (session.role === 'merchant') {
      return s.merchantId === session.userId;
    }
    return true;
  });

  const pendingSettlement = settlements
    .filter(s => s.status === 'pending')
    .reduce((sum, s) => sum + s.netAmount, 0);

  // ── Admin: merchant leaderboard ──────────────────────────
  let merchantLeaderboard = null;
  if (session.role === 'admin') {
    const merchantMap = {};
    successTxns.forEach(t => {
      if (!merchantMap[t.merchantId]) {
        const merchant = pgDb.users.find(u => u.id === t.merchantId);
        merchantMap[t.merchantId] = {
          id:           t.merchantId,
          name:         merchant ? merchant.businessName : 'Unknown',
          totalRevenue: 0,
          txnCount:     0,
        };
      }
      merchantMap[t.merchantId].totalRevenue += t.amount;
      merchantMap[t.merchantId].txnCount++;
    });

    merchantLeaderboard = Object.values(merchantMap)
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);
  }

  return success(res, {
    period,
    summary: {
      totalTransactions: transactions.length,
      successCount:      successTxns.length,
      failedCount:       failedTxns.length,
      pendingCount:      pendingTxns.length,
      totalRevenue,
      totalFees:         parseFloat(totalFees.toFixed(2)),
      netRevenue,
      successRate,
      avgTxnValue,
      flaggedCount:      flaggedTxns.length,
      avgFraudScore,
      totalRefunded:     parseFloat(totalRefunded.toFixed(2)),
      refundRate,
      pendingSettlement: parseFloat(pendingSettlement.toFixed(2)),
    },
    dailyRevenue,
    methodBreakdown:    methodData,
    deviceBreakdown,
    topCustomers,
    merchantLeaderboard,
  }, 'Analytics retrieved.');
}