// In-memory database — resets on server restart
// Replace with real DB (Neon PostgreSQL) later

const db = {
  customers: [
    {
      id: 'CUST001',
      firstName: 'Amit',
      lastName: 'Sharma',
      dob: '1990-05-15',
      address: '12 MG Road',
      city: 'Mumbai',
      pin: '400001',
      mobile: '9876543210',
      gender: 'M',
      email: 'amit.sharma@email.com',
      password: 'hashed_pass_1',
      createdAt: '2024-01-10',
    },
    {
      id: 'CUST002',
      firstName: 'Priya',
      lastName: 'Nair',
      dob: '1985-08-22',
      address: '45 Park Street',
      city: 'Chennai',
      pin: '600001',
      mobile: '9765432109',
      gender: 'F',
      email: 'priya.nair@email.com',
      password: 'hashed_pass_2',
      createdAt: '2024-02-14',
    },
  ],

  accounts: [
    {
      id: 'ACC10021',
      customerId: 'CUST001',
      type: 'savings',
      balance: 24500,
      branchCode: 'BR001',
      openDate: '2024-01-10',
      status: 'active',
      nominee: 'Rahul Sharma',
      relation: 'spouse',
    },
    {
      id: 'ACC10022',
      customerId: 'CUST002',
      type: 'current',
      balance: 85000,
      branchCode: 'BR002',
      openDate: '2024-02-14',
      status: 'active',
      nominee: 'Meena Nair',
      relation: 'parent',
    },
  ],

  transactions: [
    { id: 'TXN10021', accountId: 'ACC10021', type: 'credit', amount: 5000,  description: 'Cash Deposit',      date: '2026-04-11', balanceAfter: 24500,  mode: 'cash',   status: 'success' },
    { id: 'TXN10019', accountId: 'ACC10021', type: 'debit',  amount: 10000, description: 'Fund Transfer Out', date: '2026-04-10', balanceAfter: 19500,  mode: 'neft',   status: 'success' },
    { id: 'TXN10015', accountId: 'ACC10021', type: 'debit',  amount: 2000,  description: 'ATM Withdrawal',    date: '2026-04-09', balanceAfter: 29500,  mode: 'atm',    status: 'success' },
    { id: 'TXN10012', accountId: 'ACC10021', type: 'credit', amount: 45000, description: 'Salary Credit',     date: '2026-04-08', balanceAfter: 31500,  mode: 'neft',   status: 'success' },
    { id: 'TXN10008', accountId: 'ACC10021', type: 'debit',  amount: 1200,  description: 'Bill Payment',      date: '2026-04-07', balanceAfter: 1200,   mode: 'online', status: 'success' },
    { id: 'TXN10020', accountId: 'ACC10022', type: 'debit',  amount: 2000,  description: 'Withdrawal',        date: '2026-04-11', balanceAfter: 85000,  mode: 'cash',   status: 'success' },
  ],

  sessions: {
    'admin': { userId: 'admin', name: 'Admin', role: 'admin' },
  },

  // counters for auto-generating IDs
  _counters: {
    customer: 3,
    account: 10023,
    transaction: 10022,
  },
};

// Helper: generate next ID
db.nextCustomerId = () => {
  const id = `CUST${String(db._counters.customer).padStart(3, '0')}`;
  db._counters.customer++;
  return id;
};

db.nextAccountId = () => {
  const id = `ACC${db._counters.account}`;
  db._counters.account++;
  return id;
};

db.nextTransactionId = () => {
  const id = `TXN${db._counters.transaction}`;
  db._counters.transaction++;
  return id;
};

module.exports = db;