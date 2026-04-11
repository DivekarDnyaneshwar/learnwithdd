import db from '../../../../lib/db';
import { success, error, notFound, methodNotAllowed } from '../../../../lib/response';
import { isBlank, isValidEmail, isValidMobile } from '../../../../lib/validators';

export default function handler(req, res) {
  const { id } = req.query;

  const customerIndex = db.customers.findIndex(c => c.id === id.toUpperCase());
  const customer = db.customers[customerIndex];

  if (!customer) return notFound(res, `Customer ${id} not found.`);

  // GET — get single customer
  if (req.method === 'GET') {
    const accounts = db.accounts.filter(a => a.customerId === customer.id);
    return success(res, {
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      dob: customer.dob,
      address: customer.address,
      city: customer.city,
      pin: customer.pin,
      mobile: customer.mobile,
      gender: customer.gender,
      email: customer.email,
      createdAt: customer.createdAt,
      accountCount: accounts.length,
      accounts: accounts.map(a => ({ id: a.id, type: a.type, balance: a.balance, status: a.status })),
    }, 'Customer retrieved.');
  }

  // PUT — update customer
  if (req.method === 'PUT') {
    const { address, city, pin, mobile, email } = req.body;
    const errors = [];

    if (!isBlank(email) && !isValidEmail(email))   errors.push({ field: 'email',  message: 'Invalid email format.' });
    if (!isBlank(mobile) && !isValidMobile(mobile)) errors.push({ field: 'mobile', message: 'Mobile must be 10 digits starting with 6-9.' });

    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    if (address) db.customers[customerIndex].address = address.trim();
    if (city)    db.customers[customerIndex].city    = city.trim();
    if (pin)     db.customers[customerIndex].pin     = pin.trim();
    if (mobile)  db.customers[customerIndex].mobile  = mobile.trim();
    if (email)   db.customers[customerIndex].email   = email.toLowerCase().trim();

    return success(res, { id: customer.id }, 'Customer updated successfully.');
  }

  // DELETE — delete customer
  if (req.method === 'DELETE') {
    const activeAccounts = db.accounts.filter(a => a.customerId === customer.id && a.status === 'active');
    if (activeAccounts.length > 0) {
      return error(res, 'Cannot delete customer.', [{ field: 'customerId', message: 'Customer has active accounts. Close all accounts before deleting.' }], 400);
    }
    db.customers.splice(customerIndex, 1);
    return success(res, { id }, 'Customer deleted successfully.');
  }

  return methodNotAllowed(res);
}