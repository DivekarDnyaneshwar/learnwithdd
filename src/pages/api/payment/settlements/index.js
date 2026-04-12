// ============================================================
// GET /api/payment/settlements — list settlement batches
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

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

function enrichSettlement(stl) {
  const merchant     = pgDb.users.find(u => u.id === stl.merchantId);
  const transactions = pgDb.transactions.filter(
    t => t.settlementId === stl.id
  );
  return {
    ...stl,
    merchantName:     merchant ? merchant.businessName : 'Unknown',
    merchantEmail:    merchant ? merchant.email        : 'Unknown',
    transactionCount: transactions.length,
    methodBreakdown:  transactions.reduce((acc, t) => {
      acc[t.method] = (acc[t.method] || 0) + t.amount;
      return acc;
    }, {}),
  };
}

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);

  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const {
    status,
    merchantId,
    dateFrom,
    dateTo,
    page  = 1,
    limit = 15,
  } = req.query;

  let settlements = [...pgDb.settlements];

  // Merchant sees only their own
  if (session.role === 'merchant') {
    settlements = settlements.filter(
      s => s.merchantId === session.userId
    );
  }

  // Admin filter by merchant
  if (session.role === 'admin' && merchantId) {
    settlements = settlements.filter(
      s => s.merchantId === merchantId
    );
  }

  // Filter by status
  if (status && status !== 'all') {
    settlements = settlements.filter(s => s.status === status);
  }

  // Filter by date range
  if (dateFrom) {
    settlements = settlements.filter(
      s => new Date(s.batchDate) >= new Date(dateFrom)
    );
  }
  if (dateTo) {
    settlements = settlements.filter(
      s => new Date(s.batchDate) <= new Date(dateTo)
    );
  }

  // Sort newest first
  settlements.sort(
    (a, b) => new Date(b.batchDate) - new Date(a.batchDate)
  );

  // Pagination
  const pageNum    = parseInt(page);
  const limitNum   = parseInt(limit);
  const total      = settlements.length;
  const totalPages = Math.ceil(total / limitNum);
  const startIdx   = (pageNum - 1) * limitNum;
  const paginated  = settlements
    .slice(startIdx, startIdx + limitNum)
    .map(enrichSettlement);

  // Summary
  const summary = {
    total,
    totalGross:    settlements.reduce((s, stl) => s + stl.grossAmount,  0),
    totalFees:     settlements.reduce((s, stl) => s + stl.gatewayFee + stl.gstOnFee, 0),
    totalNet:      settlements.reduce((s, stl) => s + stl.netAmount,    0),
    settledCount:  settlements.filter(s => s.status === 'settled').length,
    pendingCount:  settlements.filter(s => s.status === 'pending').length,
  };

  return success(res, {
    settlements: paginated,
    summary,
    pagination: {
      total,
      page:       pageNum,
      limit:      limitNum,
      totalPages,
      hasNext:    pageNum < totalPages,
      hasPrev:    pageNum > 1,
    },
  }, 'Settlements retrieved.');
}