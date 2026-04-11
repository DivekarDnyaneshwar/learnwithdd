// Telecom in-memory database
// Resets on server restart
// Replace with real DB later

const telecomDb = {

  customers: [
    {
      id: 'TEL001',
      firstName: 'Arjun',
      lastName: 'Verma',
      mobile: '9876543210',
      email: 'arjun.verma@email.com',
      address: '12 Nehru Nagar, Delhi',
      city: 'Delhi',
      pin: '110001',
      idProof: 'AADHAR',
      idNumber: 'XXXX-XXXX-1234',
      planId: 'PLAN002',
      status: 'active',
      joinDate: '2024-01-15',
      balance: 250.00,
    },
    {
      id: 'TEL002',
      firstName: 'Meena',
      lastName: 'Pillai',
      mobile: '9765432109',
      email: 'meena.pillai@email.com',
      address: '45 Anna Salai, Chennai',
      city: 'Chennai',
      pin: '600002',
      idProof: 'PAN',
      idNumber: 'ABCDE1234F',
      planId: 'PLAN001',
      status: 'active',
      joinDate: '2024-03-10',
      balance: 0.00,
    },
    {
      id: 'TEL003',
      firstName: 'Ravi',
      lastName: 'Shankar',
      mobile: '9654321098',
      email: 'ravi.shankar@email.com',
      address: '78 MG Road, Bangalore',
      city: 'Bangalore',
      pin: '560001',
      idProof: 'AADHAR',
      idNumber: 'XXXX-XXXX-5678',
      planId: 'PLAN003',
      status: 'inactive',
      joinDate: '2023-11-20',
      balance: -150.00,
    },
  ],

  plans: [
    {
      id: 'PLAN001',
      name: 'Basic',
      type: 'prepaid',
      monthlyRent: 199,
      dataLimit: 1,        // GB
      callMinutes: 100,
      smsLimit: 100,
      validity: 28,        // days
      speed: '2G',
      status: 'active',
      description: 'Entry-level plan for light users',
    },
    {
      id: 'PLAN002',
      name: 'Standard',
      type: 'prepaid',
      monthlyRent: 399,
      dataLimit: 2,
      callMinutes: 300,
      smsLimit: 300,
      validity: 28,
      speed: '4G',
      status: 'active',
      description: 'Best value for regular users',
    },
    {
      id: 'PLAN003',
      name: 'Premium',
      type: 'postpaid',
      monthlyRent: 799,
      dataLimit: 5,
      callMinutes: 1000,
      smsLimit: 1000,
      validity: 30,
      speed: '5G',
      status: 'active',
      description: 'Unlimited experience for power users',
    },
    {
      id: 'PLAN004',
      name: 'Enterprise',
      type: 'postpaid',
      monthlyRent: 1499,
      dataLimit: 20,
      callMinutes: 9999,
      smsLimit: 9999,
      validity: 30,
      speed: '5G',
      status: 'active',
      description: 'For business and enterprise customers',
    },
  ],

  tariffs: [
    { id: 'TARIFF001', planId: 'PLAN001', dataRate: 0.50, callRate: 0.50, smsRate: 0.10, discountPct: 0,  validFrom: '2024-01-01', validTo: '2026-12-31', status: 'active' },
    { id: 'TARIFF002', planId: 'PLAN002', dataRate: 0.30, callRate: 0.40, smsRate: 0.05, discountPct: 5,  validFrom: '2024-01-01', validTo: '2026-12-31', status: 'active' },
    { id: 'TARIFF003', planId: 'PLAN003', dataRate: 0.20, callRate: 0.30, smsRate: 0.02, discountPct: 10, validFrom: '2024-01-01', validTo: '2026-12-31', status: 'active' },
    { id: 'TARIFF004', planId: 'PLAN004', dataRate: 0.10, callRate: 0.20, smsRate: 0.01, discountPct: 15, validFrom: '2024-01-01', validTo: '2026-12-31', status: 'active' },
  ],

  bills: [
    {
      id: 'BILL001',
      customerId: 'TEL001',
      planId: 'PLAN002',
      billDate: '2026-03-01',
      dueDate: '2026-03-15',
      billingPeriod: 'Feb 2026',
      dataUsed: 1.8,
      callMinutesUsed: 240,
      smsUsed: 80,
      baseCharge: 399,
      dataCharge: 0,
      callCharge: 0,
      smsCharge: 0,
      taxes: 71.82,
      discount: 19.95,
      totalAmount: 450.87,
      paidAmount: 450.87,
      status: 'paid',
    },
    {
      id: 'BILL002',
      customerId: 'TEL001',
      planId: 'PLAN002',
      billDate: '2026-04-01',
      dueDate: '2026-04-15',
      billingPeriod: 'Mar 2026',
      dataUsed: 2.3,
      callMinutesUsed: 310,
      smsUsed: 120,
      baseCharge: 399,
      dataCharge: 9.00,
      callCharge: 4.00,
      smsCharge: 1.00,
      taxes: 73.98,
      discount: 20.65,
      totalAmount: 466.33,
      paidAmount: 0,
      status: 'unpaid',
    },
    {
      id: 'BILL003',
      customerId: 'TEL002',
      planId: 'PLAN001',
      billDate: '2026-04-01',
      dueDate: '2026-04-15',
      billingPeriod: 'Mar 2026',
      dataUsed: 0.9,
      callMinutesUsed: 88,
      smsUsed: 60,
      baseCharge: 199,
      dataCharge: 0,
      callCharge: 0,
      smsCharge: 0,
      taxes: 35.82,
      discount: 0,
      totalAmount: 234.82,
      paidAmount: 0,
      status: 'unpaid',
    },
  ],

  usageRecords: [
    { id: 'USG001', customerId: 'TEL001', date: '2026-04-11', dataUsed: 0.25, callMinutes: 32, smsCount: 8,  type: '4G' },
    { id: 'USG002', customerId: 'TEL001', date: '2026-04-10', dataUsed: 0.18, callMinutes: 15, smsCount: 3,  type: '4G' },
    { id: 'USG003', customerId: 'TEL001', date: '2026-04-09', dataUsed: 0.40, callMinutes: 45, smsCount: 12, type: '4G' },
    { id: 'USG004', customerId: 'TEL001', date: '2026-04-08', dataUsed: 0.10, callMinutes: 8,  smsCount: 2,  type: '4G' },
    { id: 'USG005', customerId: 'TEL002', date: '2026-04-11', dataUsed: 0.05, callMinutes: 10, smsCount: 5,  type: '2G' },
    { id: 'USG006', customerId: 'TEL002', date: '2026-04-10', dataUsed: 0.08, callMinutes: 20, smsCount: 10, type: '2G' },
  ],

  sessions: {},

  _counters: {
    customer: 4,
    bill: 4,
    usage: 7,
    tariff: 5,
  },
};

// ID generators
telecomDb.nextCustomerId = () => {
  const id = `TEL${String(telecomDb._counters.customer).padStart(3, '0')}`;
  telecomDb._counters.customer++;
  return id;
};

telecomDb.nextBillId = () => {
  const id = `BILL${String(telecomDb._counters.bill).padStart(3, '0')}`;
  telecomDb._counters.bill++;
  return id;
};

telecomDb.nextTariffId = () => {
  const id = `TARIFF${String(telecomDb._counters.tariff).padStart(3, '0')}`;
  telecomDb._counters.tariff++;
  return id;
};

module.exports = telecomDb;