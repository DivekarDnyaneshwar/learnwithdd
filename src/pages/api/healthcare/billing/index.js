const hcDb = require('../../../../lib/healthcareDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidAmount } = require('../../../../lib/hcValidators');

function getSession(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return null;
  const session = hcDb.sessions[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) { delete hcDb.sessions[token]; return null; }
  return session;
}

export default function handler(req, res) {
  const session = getSession(req);
  if (!session) return error(res, 'Unauthorized. Please log in.', [], 401);

  if (req.method === 'GET') {

    if (!['superadmin','admin','patient'].includes(session.role) && session.role !== 'doctor')
      return error(res, 'Access denied.', [], 403);

    const { patientId } = req.query;
    let bills = hcDb.bills;

    if (session.role === 'patient') {
      const user = hcDb.users.find(u => u.id === session.userId);
      const patient = user ? hcDb.patients.find(p => p.userId === user.id) : null;
      bills = patient ? bills.filter(b => b.patientId === patient.id) : [];
    } else if (patientId) {
      bills = bills.filter(b => b.patientId === patientId.toUpperCase());
    }

    const enriched = bills.map(b => {
      const patient = hcDb.patients.find(p => p.id === b.patientId);
      const doctor  = hcDb.doctors.find(d => d.id === b.doctorId);
      return {
        ...b,
        patientName: patient ? patient.fullName : 'Unknown',
        doctorName:  doctor  ? doctor.name      : 'Unknown',
      };
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    return success(res, { bills: enriched, total: enriched.length }, 'Bills retrieved.');
  }

  if (req.method === 'POST') {

    if (!['superadmin','admin'].includes(session.role))
      return error(res, 'Access denied.', [
        { field: 'role', message: 'Only admin users can generate bills.' }
      ], 403);

    const {
      appointmentId, patientId, doctorId,
      items, discount, discountReason, paymentMode,
    } = req.body;

    const errors = [];

    if (isBlank(appointmentId))  errors.push({ field: 'appointmentId', message: 'Appointment is required.' });
    if (isBlank(patientId))      errors.push({ field: 'patientId',     message: 'Patient is required.' });
    if (isBlank(doctorId))       errors.push({ field: 'doctorId',      message: 'Doctor is required.' });
    if (isBlank(paymentMode))    errors.push({ field: 'paymentMode',   message: 'Payment mode is required.' });

    if (!items || !Array.isArray(items) || items.length === 0)
      errors.push({ field: 'items', message: 'At least one billing item is required.' });

    if (errors.length > 0)
      return error(res, 'Please fill in all required fields.', errors, 400);

    // Validate billing items
    const itemErrors = [];
    items.forEach((item, idx) => {
      if (!item.description || item.description.trim() === '')
        itemErrors.push({ field: `item_${idx}_description`, message: `Item ${idx + 1}: Description is required.` });

      if (!isValidAmount(item.amount))
        itemErrors.push({ field: `item_${idx}_amount`, message: `Item ${idx + 1}: Amount must be a positive number up to ₹10,00,000.` });
    });

    if (itemErrors.length > 0)
      return error(res, 'Please fix billing item details.', itemErrors, 400);

    // Payment mode validation
    const validModes = ['cash','card','upi','netbanking','cheque','insurance'];
    if (!validModes.includes(paymentMode))
      return error(res, 'Invalid payment mode.', [
        { field: 'paymentMode', message: `Payment mode must be one of: ${validModes.join(', ')}.` }
      ], 400);

    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    const discountAmt = parseFloat(discount) || 0;

    // BUG: discount > subtotal accepted — intentional
    // Real app: if (discountAmt > subtotal) return error(...)

    if (discountAmt < 0)
      return error(res, 'Invalid discount.', [
        { field: 'discount', message: 'Discount cannot be negative.' }
      ], 400);

    const afterDiscount = subtotal - discountAmt;
    const gst = parseFloat((afterDiscount * 0.18).toFixed(2));
    const totalAmount = parseFloat((afterDiscount + gst).toFixed(2));

    // Appointment must exist
    const appt = hcDb.appointments.find(a => a.id === appointmentId.toUpperCase());
    if (!appt)
      return error(res, 'Appointment not found.', [
        { field: 'appointmentId', message: `Appointment ${appointmentId} does not exist.` }
      ], 404);

    const newBill = {
      id:            hcDb.nextBillId(),
      appointmentId: appt.id,
      patientId:     patientId.toUpperCase(),
      doctorId:      doctorId.toUpperCase(),
      date:          new Date().toISOString().split('T')[0],
      items:         items.map(i => ({ description: i.description.trim(), amount: parseFloat(i.amount) })),
      subtotal:      parseFloat(subtotal.toFixed(2)),
      discount:      discountAmt,
      discountReason: discountReason ? discountReason.trim() : '',
      gst,
      totalAmount,
      paidAmount:    totalAmount,
      paymentMode,
      status:        'paid',
      createdBy:     session.userId,
      createdAt:     new Date().toISOString(),
    };

    hcDb.bills.push(newBill);

    return success(res, {
      billId:      newBill.id,
      totalAmount: newBill.totalAmount,
      status:      'paid',
    }, `Bill ${newBill.id} generated successfully.`, 201);
  }

  return methodNotAllowed(res);
}