// ============================================================
// Payment Gateway In-Memory Database
// Similar to ecommerceDb
// ============================================================

const pgDb = {

  // ── Users ────────────────────────────────────────────────
  users: [
    {
      id:       'U001',
      name:     'Admin User',
      email:    'admin@pg.com',
      password: 'Admin@123',
      role:     'admin',
      createdAt: new Date().toISOString(),
    },
    {
      id:       'U002',
      name:     'Test User',
      email:    'user@pg.com',
      password: 'User@123',
      role:     'customer',
      createdAt: new Date().toISOString(),
    },
  ],

  // ── Sessions ─────────────────────────────────────────────
  sessions: {},

  // ── Cards ────────────────────────────────────────────────
  cards: [
    {
      id:        'CARD001',
      userId:    'U002',
      number:    '4111 1111 1111 1234',
      name:      'Test User',
      limit:     50000,
      used:      10000,
      status:    'active',
      createdAt: new Date().toISOString(),
    }
  ],

  // ── Transactions ─────────────────────────────────────────
  transactions: [],

  // ── Refunds ──────────────────────────────────────────────
  refunds: [],

  // ── Helpers ──────────────────────────────────────────────
  nextCardId: function() {
    return 'CARD' + String(this.cards.length + 1).padStart(3, '0');
  },

  nextTxnId: function() {
    return 'TXN' + String(this.transactions.length + 1).padStart(3, '0');
  },

  nextRefundId: function() {
    return 'RFND' + String(this.refunds.length + 1).padStart(3, '0');
  },

};

module.exports = pgDb;