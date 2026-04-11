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
    const customers = telecomDb.customers.map(c => {
      const plan = telecomDb.plans.find(p => p.id === c.planId);
      return {
        id: c.id,
        name: `${c.firstName} ${c.lastName}`,
        mobile: c.mobile,
        email: c.email,
        city: c.city,
        plan: plan ? plan.name : 'None',
        planType: plan ? plan.type : '',
        status: c.status,
        balance: c.balance,
        joinDate: c.joinDate,
      };
    });
    return success(res, { customers, total: customers.length }, 'Customers retrieved.');
  }

  if (req.method === 'POST') {
    const { customerId, firstName, lastName, mobile, email, address, city, pin, idProof, idNumber, planId } = req.body;
    const errors = [];

    if (!customerId?.trim())  errors.push({ field: 'customerId', message: 'Customer ID is required.' });
    if (!firstName?.trim())   errors.push({ field: 'firstName',  message: 'First name is required.' });
    if (!lastName?.trim())    errors.push({ field: 'lastName',   message: 'Last name is required.' });
    if (!mobile?.trim())      errors.push({ field: 'mobile',     message: 'Mobile number is required.' });
    if (!email?.trim())       errors.push({ field: 'email',      message: 'Email is required.' });
    if (!address?.trim())     errors.push({ field: 'address',    message: 'Address is required.' });
    if (!idProof?.trim())     errors.push({ field: 'idProof',    message: 'ID proof type is required.' });
    if (!idNumber?.trim())    errors.push({ field: 'idNumber',   message: 'ID number is required.' });
    if (!planId?.trim())      errors.push({ field: 'planId',     message: 'Plan selection is required.' });

    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    // Format validation
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      errors.push({ field: 'mobile', message: 'Mobile must be 10 digits starting with 6-9.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({ field: 'email', message: 'Invalid email format.' });
    }
    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    // BUG: duplicate ID not validated — intentional
    // In real app: check for existing customerId, mobile, email

    // Plan must exist
    const plan = telecomDb.plans.find(p => p.id === planId);
    if (!plan) return error(res, 'Invalid plan.', [{ field: 'planId', message: `Plan ${planId} does not exist.` }], 400);
    if (plan.status !== 'active') return error(res, 'Plan not available.', [{ field: 'planId', message: `Plan ${plan.name} is not currently available.` }], 400);

    const newCustomer = {
      id: customerId.trim().toUpperCase(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      mobile: mobile.trim(),
      email: email.toLowerCase().trim(),
      address: address.trim(),
      city: city ? city.trim() : '',
      pin: pin ? pin.trim() : '',
      idProof: idProof.trim(),
      idNumber: idNumber.trim(),
      planId,
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      balance: 0,
    };

    telecomDb.customers.push(newCustomer);

    return success(res, {
      customerId: newCustomer.id,
      name: `${newCustomer.firstName} ${newCustomer.lastName}`,
      plan: plan.name,
    }, `Customer ${newCustomer.id} registered successfully.`, 201);
  }

  return methodNotAllowed(res);
}