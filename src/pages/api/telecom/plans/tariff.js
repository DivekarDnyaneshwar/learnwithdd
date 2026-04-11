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
    const tariffs = telecomDb.tariffs.map(t => {
      const plan = telecomDb.plans.find(p => p.id === t.planId);
      return { ...t, planName: plan ? plan.name : 'Unknown' };
    });
    return success(res, { tariffs }, 'Tariffs retrieved.');
  }

  if (req.method === 'PUT') {
    const { tariffId, dataRate, callRate, smsRate, discountPct, validFrom, validTo } = req.body;
    const errors = [];

    if (!tariffId) errors.push({ field: 'tariffId', message: 'Tariff ID is required.' });
    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    const idx = telecomDb.tariffs.findIndex(t => t.id === tariffId);
    if (idx === -1) return error(res, 'Tariff not found.', [], 404);

    // BUG: negative discount accepted — intentional
    // Real app: if (discountPct < 0) return error(...)

    if (dataRate !== undefined && dataRate !== '') {
      const v = parseFloat(dataRate);
      if (isNaN(v) || v < 0) {
        return error(res, 'Validation failed.', [{ field: 'dataRate', message: 'Data rate must be a positive number.' }], 400);
      }
      telecomDb.tariffs[idx].dataRate = v;
    }
    if (callRate !== undefined && callRate !== '') {
      const v = parseFloat(callRate);
      if (isNaN(v) || v < 0) {
        return error(res, 'Validation failed.', [{ field: 'callRate', message: 'Call rate must be a positive number.' }], 400);
      }
      telecomDb.tariffs[idx].callRate = v;
    }
    if (smsRate !== undefined && smsRate !== '') {
      const v = parseFloat(smsRate);
      if (isNaN(v) || v < 0) {
        return error(res, 'Validation failed.', [{ field: 'smsRate', message: 'SMS rate must be a positive number.' }], 400);
      }
      telecomDb.tariffs[idx].smsRate = v;
    }
    if (discountPct !== undefined && discountPct !== '') {
      telecomDb.tariffs[idx].discountPct = parseFloat(discountPct);
      // BUG: negative discount is silently accepted above
    }
    if (validFrom) telecomDb.tariffs[idx].validFrom = validFrom;
    if (validTo)   telecomDb.tariffs[idx].validTo   = validTo;

    return success(res, { tariff: telecomDb.tariffs[idx] }, 'Tariff updated successfully.');
  }

  return methodNotAllowed(res);
}