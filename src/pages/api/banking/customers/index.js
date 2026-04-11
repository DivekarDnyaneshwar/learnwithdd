import db from '../../../../lib/db';
import { success, error, methodNotAllowed } from '../../../../lib/response';
import {
  isBlank, isValidEmail, isValidMobile, isValidPin,
  isValidDate, isFutureDate, isAdult, isValidPassword,
  formatDate,
} from '../../../../lib/validators';

export default function handler(req, res) {

  // GET — list all customers
  if (req.method === 'GET') {
    const customers = db.customers.map(c => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`,
      email: c.email,
      mobile: c.mobile,
      city: c.city,
      createdAt: formatDate(c.createdAt),
    }));
    return success(res, { customers, total: customers.length }, 'Customers retrieved.');
  }

  // POST — register new customer
  if (req.method === 'POST') {
    const {
      customerId, firstName, lastName, dob, address,
      city, pin, mobile, gender, email, password,
    } = req.body;

    const errors = [];

    // Required field validation
    if (isBlank(customerId))  errors.push({ field: 'customerId',  message: 'Customer ID is required.' });
    if (isBlank(firstName))   errors.push({ field: 'firstName',   message: 'First name is required.' });
    if (isBlank(lastName))    errors.push({ field: 'lastName',    message: 'Last name is required.' });
    if (isBlank(dob))         errors.push({ field: 'dob',         message: 'Date of birth is required.' });
    if (isBlank(address))     errors.push({ field: 'address',     message: 'Address is required.' });
    if (isBlank(mobile))      errors.push({ field: 'mobile',      message: 'Mobile number is required.' });
    if (isBlank(gender))      errors.push({ field: 'gender',      message: 'Gender is required.' });
    if (isBlank(email))       errors.push({ field: 'email',       message: 'Email is required.' });
    if (isBlank(password))    errors.push({ field: 'password',    message: 'Password is required.' });

    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    // Format validation
    if (!isValidEmail(email))         errors.push({ field: 'email',      message: 'Invalid email format.' });
    if (!isValidMobile(mobile))       errors.push({ field: 'mobile',     message: 'Mobile must be 10 digits starting with 6-9.' });
    if (pin && !isValidPin(pin))      errors.push({ field: 'pin',        message: 'PIN must be exactly 6 digits.' });
    if (!isValidDate(dob))            errors.push({ field: 'dob',        message: 'Invalid date of birth.' });
    if (isFutureDate(dob))            errors.push({ field: 'dob',        message: 'Date of birth cannot be a future date.' });
    if (!isAdult(dob))                errors.push({ field: 'dob',        message: 'Customer must be at least 18 years old.' });
    if (!isValidPassword(password))   errors.push({ field: 'password',   message: 'Password must be at least 8 characters.' });

    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    // Duplicate checks
    const idExists = db.customers.find(c => c.id === customerId.trim().toUpperCase());
    if (idExists) return error(res, 'Duplicate Customer ID.', [{ field: 'customerId', message: `Customer ID ${customerId} already exists.` }], 409);

    const emailExists = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());
    if (emailExists) return error(res, 'Duplicate email.', [{ field: 'email', message: 'This email is already registered.' }], 409);

    const mobileExists = db.customers.find(c => c.mobile === mobile);
    if (mobileExists) return error(res, 'Duplicate mobile.', [{ field: 'mobile', message: 'This mobile number is already registered.' }], 409);

    // Create customer
    const newCustomer = {
      id: customerId.trim().toUpperCase(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      dob,
      address: address.trim(),
      city: city ? city.trim() : '',
      pin: pin ? pin.trim() : '',
      mobile: mobile.trim(),
      gender,
      email: email.toLowerCase().trim(),
      password, // In production this would be hashed
      createdAt: new Date().toISOString().split('T')[0],
    };

    db.customers.push(newCustomer);

    return success(res, {
      customerId: newCustomer.id,
      name: `${newCustomer.firstName} ${newCustomer.lastName}`,
      email: newCustomer.email,
    }, `Customer ${newCustomer.id} registered successfully.`, 201);
  }

  return methodNotAllowed(res);
}