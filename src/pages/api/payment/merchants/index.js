// ============================================================
// GET /api/payment/merchants — admin: list all merchants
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

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);

  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  if (session.role !== 'admin') {
    return error(res, 'Access denied.', [
      {
        field:   'role',
        message: 'Only admins can view merchant list.',
      },
    ], 403);
  }

  const merchants = pgDb.users
    .filter(u => u.role === 'merchant')
    .map(m => {
      const txns = pgDb.transactions.filter(
        t => t.merchantId === m.id
      );
      const successTxns = txns.filter(t => t.status === 'success');
      const totalRevenue = successTxns.reduce(
        (s, t) => s + t.amount, 0
      );
      const keys = pgDb.apiKeys.filter(
        k => k.merchantId === m.id && k.status === 'active'
      );

      return {
        id:              m.id,
        fullName:        m.fullName,
        email:           m.email,
        mobile:          m.mobile,
        businessName:    m.businessName,
        businessType:    m.businessType,
        kycStatus:       m.kycStatus,
        status:          m.status,
        totalTransactions: txns.length,
        successTransactions: successTxns.length,
        totalRevenue,
        activeKeys:      keys.length,
        createdAt:       m.createdAt,
        lastLogin:       m.lastLogin,
      };
    });

  return success(res, {
    merchants,
    total: merchants.length,
  }, 'Merchants retrieved.');
}