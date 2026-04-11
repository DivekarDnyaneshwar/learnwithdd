const telecomDb = require('../../../../lib/telecomDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

function authCheck(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return false;
  const session = telecomDb.sessions[token];
  if (!session) return false;
  if (Date.now() > session.expiresAt) { delete telecomDb.sessions[token]; return false; }
  return true;
}

export default function handler(req, res) {
  if (!authCheck(req)) return error(res, 'Unauthorized. Please log in.', [], 401);

  if (req.method === 'GET') {
    const plans = telecomDb.plans.map(p => {
      const tariff = telecomDb.tariffs.find(t => t.planId === p.id && t.status === 'active');
      const activeCustomers = telecomDb.customers.filter(c => c.planId === p.id && c.status === 'active').length;
      return {
        ...p,
        tariff: tariff || null,
        activeCustomers,
      };
    });
    return success(res, { plans, total: plans.length }, 'Plans retrieved.');
  }

  return methodNotAllowed(res);
}