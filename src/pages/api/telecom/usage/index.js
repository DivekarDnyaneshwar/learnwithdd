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
    const { customerId, from, to } = req.query;
    if (!customerId) return error(res, 'Customer ID is required.', [], 400);

    const customer = telecomDb.customers.find(c => c.id === customerId.toUpperCase());
    if (!customer) return error(res, 'Customer not found.', [], 404);

    let records = telecomDb.usageRecords.filter(u => u.customerId === customerId.toUpperCase());

    // BUG: date range end before start accepted — intentional
    // Real app: if (from > to) return error(...)

    if (from && to) {
      records = records.filter(u => u.date >= from && u.date <= to);
    }

    records = records.sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalData   = records.reduce((s, r) => s + r.dataUsed, 0);
    const totalCalls  = records.reduce((s, r) => s + r.callMinutes, 0);
    const totalSms    = records.reduce((s, r) => s + r.smsCount, 0);

    const plan = telecomDb.plans.find(p => p.id === customer.planId);

    return success(res, {
      customer: {
        id: customer.id,
        name: `${customer.firstName} ${customer.lastName}`,
        mobile: customer.mobile,
        plan: plan ? plan.name : 'None',
        dataLimit: plan ? plan.dataLimit : 0,
        callLimit: plan ? plan.callMinutes : 0,
        smsLimit: plan ? plan.smsLimit : 0,
      },
      summary: {
        totalData: parseFloat(totalData.toFixed(2)),
        totalCalls,
        totalSms,
        dataUsagePct: plan ? Math.min(100, Math.round((totalData / plan.dataLimit) * 100)) : 0,
        callUsagePct: plan ? Math.min(100, Math.round((totalCalls / plan.callMinutes) * 100)) : 0,
      },
      records,
    }, 'Usage data retrieved.');
  }

  return methodNotAllowed(res);
}