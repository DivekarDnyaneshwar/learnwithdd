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
    const { customerId } = req.query;
    let bills = telecomDb.bills;
    if (customerId) bills = bills.filter(b => b.customerId === customerId.toUpperCase());

    const enriched = bills.map(b => {
      const customer = telecomDb.customers.find(c => c.id === b.customerId);
      const plan = telecomDb.plans.find(p => p.id === b.planId);
      return {
        ...b,
        customerName: customer ? `${customer.firstName} ${customer.lastName}` : 'Unknown',
        planName: plan ? plan.name : 'Unknown',
      };
    });
    return success(res, { bills: enriched, total: enriched.length }, 'Bills retrieved.');
  }

  if (req.method === 'POST') {
    const { customerId, billingPeriod } = req.body;
    const errors = [];

    if (!customerId?.trim())  errors.push({ field: 'customerId',    message: 'Customer ID is required.' });
    if (!billingPeriod?.trim()) errors.push({ field: 'billingPeriod', message: 'Billing period is required.' });
    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    const customer = telecomDb.customers.find(c => c.id === customerId.trim().toUpperCase());
    if (!customer) return error(res, 'Customer not found.', [{ field: 'customerId', message: `Customer ${customerId} does not exist.` }], 404);

    // BUG: bill generated for inactive account — intentional
    // Real app: if (customer.status !== 'active') return error(...)

    const plan = telecomDb.plans.find(p => p.id === customer.planId);
    if (!plan) return error(res, 'No plan found for customer.', [], 400);

    const tariff = telecomDb.tariffs.find(t => t.planId === plan.id && t.status === 'active');

    // Get usage for billing period
    const usage = telecomDb.usageRecords.filter(u => u.customerId === customer.id);
    const totalData = usage.reduce((s, u) => s + u.dataUsed, 0);
    const totalCalls = usage.reduce((s, u) => s + u.callMinutes, 0);
    const totalSms = usage.reduce((s, u) => s + u.smsCount, 0);

    // Calculate excess charges
    const excessData  = Math.max(0, totalData  - plan.dataLimit)   * (tariff ? tariff.dataRate * 10 : 1);
    const excessCalls = Math.max(0, totalCalls - plan.callMinutes) * (tariff ? tariff.callRate / 100 : 0.01);
    const excessSms   = Math.max(0, totalSms   - plan.smsLimit)   * (tariff ? tariff.smsRate : 0.05);

    const baseCharge  = plan.monthlyRent;
    const dataCharge  = parseFloat(excessData.toFixed(2));
    const callCharge  = parseFloat(excessCalls.toFixed(2));
    const smsCharge   = parseFloat(excessSms.toFixed(2));
    const subtotal    = baseCharge + dataCharge + callCharge + smsCharge;
    const discountAmt = tariff ? parseFloat((subtotal * tariff.discountPct / 100).toFixed(2)) : 0;
    const afterDisc   = subtotal - discountAmt;
    const taxes       = parseFloat((afterDisc * 0.18).toFixed(2));
    const totalAmount = parseFloat((afterDisc + taxes).toFixed(2));

    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setDate(dueDate.getDate() + 14);

    const newBill = {
      id: telecomDb.nextBillId(),
      customerId: customer.id,
      planId: plan.id,
      billDate: today.toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      billingPeriod,
      dataUsed: parseFloat(totalData.toFixed(2)),
      callMinutesUsed: totalCalls,
      smsUsed: totalSms,
      baseCharge,
      dataCharge,
      callCharge,
      smsCharge,
      discount: discountAmt,
      taxes,
      totalAmount,
      paidAmount: 0,
      status: 'unpaid',
    };

    telecomDb.bills.push(newBill);

    return success(res, {
      billId: newBill.id,
      customerId: customer.id,
      customerName: `${customer.firstName} ${customer.lastName}`,
      plan: plan.name,
      billingPeriod,
      totalAmount,
      dueDate: newBill.dueDate,
      note: customer.status === 'inactive' ? '⚠ Warning: Bill generated for inactive account.' : '',
    }, `Bill ${newBill.id} generated successfully.`, 201);
  }

  return methodNotAllowed(res);
}