const telecomDb = require('../../../../lib/telecomDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');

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

  const { id } = req.query;
  const idx = telecomDb.customers.findIndex(c => c.id === id.toUpperCase());
  if (idx === -1) return notFound(res, `Customer ${id} not found.`);

  const customer = telecomDb.customers[idx];
  const plan = telecomDb.plans.find(p => p.id === customer.planId);

  if (req.method === 'GET') {
    return success(res, {
      ...customer,
      planName: plan ? plan.name : 'None',
      planType: plan ? plan.type : '',
      monthlyRent: plan ? plan.monthlyRent : 0,
    }, 'Customer retrieved.');
  }

  // PUT — update plan
  if (req.method === 'PUT') {
    const { planId } = req.body;
    if (!planId) return error(res, 'Plan ID is required.', [], 400);

    const newPlan = telecomDb.plans.find(p => p.id === planId);
    if (!newPlan) return error(res, 'Plan not found.', [{ field: 'planId', message: `Plan ${planId} does not exist.` }], 404);
    if (newPlan.status !== 'active') return error(res, 'Plan not available.', [], 400);

    const currentPlan = telecomDb.plans.find(p => p.id === customer.planId);

    // BUG: plan downgrade without confirmation — intentional
    // Real app would warn if new plan has lower benefits

    telecomDb.customers[idx].planId = planId;
    return success(res, {
      customerId: customer.id,
      previousPlan: currentPlan ? currentPlan.name : 'None',
      newPlan: newPlan.name,
    }, `Plan updated to ${newPlan.name} successfully.`);
  }

  return methodNotAllowed(res);
}