// ============================================================
// Payment Gateway - Fraud Alerts Page
// Protected page (Admin)
// Features:
// - View flagged transactions
// - Filter by status
// - Review / Approve / Block transactions
// ============================================================

import { useEffect, useState } from 'react';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

export default function FraudAlertsPage() {

  const [alerts, setAlerts]   = useState([]);
  const [filter, setFilter]   = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  // ── Load alerts ─────────────────────────────────────────
  useEffect(() => {
    loadAlerts();
  }, []);

  async function loadAlerts() {
    setLoading(true);

    try {
      const { ok, data } = await pgApi.getTransactions();

      if (ok) {
        // ✅ SAFE handling for different API response shapes
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.data?.transactions)
          ? data.data.transactions
          : [];

        const flagged = list.map(t => ({
          ...t,
          risk: t.amount > 20000 ? 'high' : 'low',
          status: 'pending'
        }));

        setAlerts(flagged);
      } else {
        setError('Failed to load fraud alerts');
      }

    } catch {
      setError('Something went wrong');
    }

    setLoading(false);
  }

  // ── Actions ─────────────────────────────────────────────
  function markReviewed(id) {
    setAlerts(prev =>
      prev.map(a =>
        a.id === id ? { ...a, status: 'reviewed' } : a
      )
    );
  }

  function approveTxn(id) {
    setAlerts(prev =>
      prev.map(a =>
        a.id === id ? { ...a, status: 'approved' } : a
      )
    );
  }

  function blockTxn(id) {
    setAlerts(prev =>
      prev.map(a =>
        a.id === id ? { ...a, status: 'blocked' } : a
      )
    );
  }

  // ── Filter ──────────────────────────────────────────────
  const filteredAlerts = alerts.filter(a => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  if (loading) {
    return (
      <PaymentLayout>
        <div>Loading fraud alerts...</div>
      </PaymentLayout>
    );
  }

  return (
    <PaymentLayout>

      <h1>Fraud Alerts</h1>

      {/* Filter */}
      <div style={boxStyle}>
        <label>Status Filter:</label>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={inputStyle}
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="approved">Approved</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div style={{ color: 'red' }}>
          {error}
        </div>
      )}

      {/* List */}
      <div style={{ marginTop: 20 }}>
        <h3>Flagged Transactions</h3>

        {filteredAlerts.length === 0 && (
          <p>No fraud alerts found</p>
        )}

        {filteredAlerts.map(a => (
          <div key={a.id} style={cardStyle}>

            <div><b>{a.id}</b></div>
            <div>Amount: {a.amount}</div>
            <div>Risk: {a.risk}</div>
            <div>Status: {a.status}</div>

            <div style={{ marginTop: 10 }}>
              <button onClick={() => markReviewed(a.id)}>
                Review
              </button>

              <button onClick={() => approveTxn(a.id)}>
                Approve
              </button>

              <button onClick={() => blockTxn(a.id)}>
                Block
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* QA Bug */}
      <div style={bugStyle}>
        BUG: No backend sync, status resets on reload, weak fraud logic
      </div>

    </PaymentLayout>
  );
}

// ── Styles ─────────────────────────────────────────────────
const boxStyle = {
  background: '#fff',
  padding: 20,
  border: '1px solid #e5e7eb',
  borderRadius: 10,
  maxWidth: 400
};

const inputStyle = {
  width: '100%',
  padding: 10,
  marginTop: 10,
  border: '1px solid #ddd',
  borderRadius: 6
};

const cardStyle = {
  padding: 15,
  marginTop: 10,
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: 8
};

const bugStyle = {
  marginTop: 20,
  padding: 10,
  background: '#fef9c3',
  border: '1px solid #fde047'
};