// ============================================================
// Payment Gateway Transactions Page
// Full list with search, filter, sort, fraud indicators
// Merchant: create new transaction
// Admin: view all transactions across merchants
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

// ── Reusable badges ────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    success: { bg: 'var(--green-lt)', color: 'var(--green)', label: 'Success' },
    failed:  { bg: 'var(--red-lt)',   color: 'var(--red)',   label: 'Failed'  },
    pending: { bg: '#fef9c3',         color: '#854d0e',      label: 'Pending' },
  };
  const s = map[status] || { bg: 'var(--bg)', color: 'var(--text3)', label: status };
  return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   600,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   s.bg,
      color:        s.color,
      whiteSpace:   'nowrap',
    }}>
      {s.label}
    </span>
  );
}

function MethodBadge({ method }) {
  const map = {
    upi:        { bg: '#f0fdfa', color: TEAL,      icon: '📱' },
    card:       { bg: '#eef2ff', color: '#4f46e5', icon: '💳' },
    netbanking: { bg: '#fef9c3', color: '#854d0e', icon: '🏦' },
    wallet:     { bg: '#fce7f3', color: '#9d174d', icon: '👛' },
    emi:        { bg: '#f0fdf4', color: '#166534', icon: '📅' },
    paylater:   { bg: '#fff7ed', color: '#9a3412', icon: '⏰' },
  };
  const s = map[method] || { bg: 'var(--bg)', color: 'var(--text3)', icon: '💰' };
  return (
    <span style={{
      display:      'inline-flex',
      alignItems:   'center',
      gap:          '3px',
      fontSize:     '0.7rem',
      fontWeight:   600,
      padding:      '2px 7px',
      borderRadius: '20px',
      background:   s.bg,
      color:        s.color,
      whiteSpace:   'nowrap',
    }}>
      {s.icon} {method.toUpperCase()}
    </span>
  );
}

function FraudScore({ score }) {
  const color =
    score >= 80 ? '#7f1d1d' :
    score >= 60 ? 'var(--red)' :
    score >= 40 ? '#f59e0b'   :
    'var(--green)';
  const bg =
    score >= 80 ? '#fce7f3' :
    score >= 60 ? 'var(--red-lt)' :
    score >= 40 ? '#fef9c3' :
    'var(--green-lt)';
  return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   700,
      padding:      '2px 7px',
      borderRadius: '20px',
      background:   bg,
      color,
    }}>
      {score}
    </span>
  );
}

// ── Create Transaction Modal ───────────────────────────────
function CreateTransactionModal({ onSuccess, onClose }) {
  const [f, setF] = useState({
    orderId:       '',
    amount:        '',
    currency:      'INR',
    method:        '',
    customerName:  '',
    customerEmail: '',
    customerPhone: '',
    description:   '',
  });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const [alert,   setAlert]   = useState('');

  const set = k => e => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setAlert('');
  };

  function validate() {
    const e = {};
    if (!f.orderId.trim())       e.orderId       = 'Order ID is required.';
    if (!f.amount)               e.amount        = 'Amount is required.';
    else if (parseFloat(f.amount) < 0) e.amount  = 'Amount cannot be negative.';
    if (!f.method)               e.method        = 'Payment method is required.';
    if (!f.customerName.trim())  e.customerName  = 'Customer name is required.';
    if (!f.customerEmail.trim()) e.customerEmail = 'Customer email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.customerEmail))
      e.customerEmail = 'Please enter a valid email.';
    if (!f.description.trim())   e.description   = 'Description is required.';
    return e;
  }

  async function submit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await pgApi.createTransaction({
      orderId:       f.orderId.trim(),
      amount:        parseFloat(f.amount),
      currency:      f.currency,
      method:        f.method,
      customerName:  f.customerName.trim(),
      customerEmail: f.customerEmail.trim(),
      customerPhone: f.customerPhone.trim(),
      description:   f.description.trim(),
    });
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
      } else {
        setAlert(data.message);
      }
      return;
    }

    onSuccess(data.data);
  }

  const inp = field => ({
    width:        '100%',
    padding:      '8px 10px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.855rem',
    color:        'var(--text)',
    border:       `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '7px',
    background:   'var(--white)',
    outline:      'none',
  });

  const FE = ({ field }) => errors[field] ? (
    <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '3px' }}>
      ⚠ {errors[field]}
    </div>
  ) : null;

  return (
    <div style={{
      position:       'fixed',
      inset:          0,
      background:     'rgba(0,0,0,0.5)',
      zIndex:         1000,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      padding:        '20px',
    }}>
      <div style={{
        background:   'var(--white)',
        borderRadius: '14px',
        padding:      '28px',
        width:        '100%',
        maxWidth:     '520px',
        maxHeight:    '90vh',
        overflow:     'auto',
      }}>
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          marginBottom:   '20px',
        }}>
          <h2 style={{
            fontSize:  '1.05rem',
            fontWeight:700,
            color:     'var(--text)',
          }}>
            Create New Transaction
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border:     'none',
              fontSize:   '1.2rem',
              cursor:     'pointer',
              color:      'var(--text3)',
            }}
          >
            ✕
          </button>
        </div>

        {/* Bug note */}
        <div style={{
          padding:      '8px 12px',
          background:   '#fef9c3',
          border:       '1px solid #fde047',
          borderRadius: '7px',
          fontSize:     '0.75rem',
          color:        '#854d0e',
          marginBottom: '16px',
        }}>
          <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
          {' '}Amount of ₹0 is accepted without validation.
        </div>

        {alert && (
          <div style={{
            padding:      '8px 12px',
            borderRadius: '7px',
            background:   'var(--red-lt)',
            color:        'var(--red)',
            border:       '1px solid #fecaca',
            fontSize:     '0.82rem',
            marginBottom: '14px',
          }}>
            ⚠ {alert}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Order ID <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <input
              data-testid="input-order-id"
              type="text"
              placeholder="ORD-2026-XXX"
              value={f.orderId}
              onChange={set('orderId')}
              style={inp('orderId')}
            />
            <FE field="orderId" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Amount (₹) <span style={{ color: 'var(--red)' }}>*</span>
              <span style={{ display: 'inline-flex', fontSize: '0.62rem', fontWeight: 600, padding: '1px 5px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '6px' }}>⚠ Bug</span>
            </label>
            <input
              data-testid="input-amount"
              type="number"
              min="0"
              placeholder="0"
              value={f.amount}
              onChange={set('amount')}
              style={inp('amount')}
            />
            <FE field="amount" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Payment Method <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <select
              data-testid="select-method"
              value={f.method}
              onChange={set('method')}
              style={{ ...inp('method'), cursor: 'pointer' }}
            >
              <option value="">Select method</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="netbanking">Net Banking</option>
              <option value="wallet">Wallet</option>
              <option value="emi">EMI</option>
              <option value="paylater">Pay Later</option>
            </select>
            <FE field="method" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Currency
            </label>
            <select
              value={f.currency}
              onChange={set('currency')}
              style={{ ...inp('currency'), cursor: 'pointer' }}
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
            Customer Name <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <input
            data-testid="input-customer-name"
            type="text"
            placeholder="Customer full name"
            value={f.customerName}
            onChange={set('customerName')}
            style={inp('customerName')}
          />
          <FE field="customerName" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Customer Email <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <input
              data-testid="input-customer-email"
              type="email"
              placeholder="customer@email.com"
              value={f.customerEmail}
              onChange={set('customerEmail')}
              style={inp('customerEmail')}
            />
            <FE field="customerEmail" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Customer Phone
            </label>
            <input
              data-testid="input-customer-phone"
              type="tel"
              placeholder="10-digit mobile"
              value={f.customerPhone}
              onChange={set('customerPhone')}
              style={inp('customerPhone')}
            />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
            Description <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <input
            data-testid="input-description"
            type="text"
            placeholder="e.g. Online purchase - Electronics"
            value={f.description}
            onChange={set('description')}
            style={inp('description')}
          />
          <FE field="description" />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-create-txn"
            onClick={submit}
            disabled={loading}
            style={{
              flex:         1,
              padding:      '10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   loading ? '#5eead4' : TEAL,
              color:        '#fff',
              border:       'none',
              borderRadius: '8px',
              cursor:       loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Processing...' : 'Create Transaction'}
          </button>
          <button
            onClick={onClose}
            style={{
              flex:         1,
              padding:      '10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   'var(--bg)',
              color:        'var(--text2)',
              border:       '1.5px solid var(--border2)',
              borderRadius: '8px',
              cursor:       'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────
export default function PaymentTransactions() {
  const router = useRouter();

  const [transactions,  setTransactions]  = useState([]);
  const [summary,       setSummary]       = useState(null);
  const [pagination,    setPagination]    = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [user,          setUser]          = useState(null);
  const [showCreate,    setShowCreate]    = useState(false);
  const [alert,         setAlert]         = useState('');
  const [alertType,     setAlertType]     = useState('success');
  const [selectedTxn,   setSelectedTxn]   = useState(null);

  // Filters
  const [search,    setSearch]    = useState('');
  const [status,    setStatus]    = useState('all');
  const [method,    setMethod]    = useState('all');
  const [flagged,   setFlagged]   = useState(false);
  const [sort,      setSort]      = useState('newest');
  const [page,      setPage]      = useState(1);

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_pg_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [search, status, method, flagged, sort, page]);

  async function loadTransactions() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search)           params.set('search',  search);
    if (status !== 'all') params.set('status',  status);
    if (method !== 'all') params.set('method',  method);
    if (flagged)          params.set('flagged', 'true');
    params.set('sort',  sort);
    params.set('page',  String(page));
    params.set('limit', '15');

    const { ok, data } = await pgApi.getTransactions(params.toString());
    if (ok) {
      setTransactions(data.data.transactions || []);
      setSummary(data.data.summary);
      setPagination(data.data.pagination);
    }
    setLoading(false);
  }

  function showAlert(msg, type = 'success') {
    setAlert(msg);
    setAlertType(type);
    setTimeout(() => setAlert(''), 4000);
  }

  const isAdmin = user?.role === 'admin';

  const STATUS_FILTERS = [
    { id: 'all',     label: 'All'     },
    { id: 'success', label: 'Success' },
    { id: 'failed',  label: 'Failed'  },
    { id: 'pending', label: 'Pending' },
  ];

  // ── Transaction detail side panel ──────────────────────
  const DetailPanel = ({ txn, onClose }) => {
    if (!txn) return null;
    return (
      <div style={{
        position:      'fixed',
        right:         0,
        top:           0,
        bottom:        0,
        width:         '420px',
        background:    'var(--white)',
        borderLeft:    '1px solid var(--border)',
        zIndex:        500,
        overflow:      'auto',
        padding:       '24px',
        boxShadow:     '-4px 0 20px rgba(0,0,0,0.1)',
      }}>
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'flex-start',
          marginBottom:   '20px',
        }}>
          <div>
            <div style={{
              fontFamily:   "'JetBrains Mono', monospace",
              fontSize:     '0.78rem',
              color:        'var(--text3)',
              marginBottom: '4px',
            }}>
              {txn.id}
            </div>
            <div style={{
              fontSize:  '1rem',
              fontWeight:700,
              color:     'var(--text)',
            }}>
              {txn.customerName}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text3)' }}>
              {txn.customerEmail}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background:   'none',
              border:       'none',
              fontSize:     '1.2rem',
              cursor:       'pointer',
              color:        'var(--text3)',
              padding:      '4px',
            }}
          >
            ✕
          </button>
        </div>

        {/* Amount */}
        <div style={{
          background:   '#f0fdfa',
          border:       '1px solid #ccfbf1',
          borderRadius: '10px',
          padding:      '16px',
          marginBottom: '16px',
          textAlign:    'center',
        }}>
          <div style={{
            fontSize:   '0.72rem',
            color:      TEAL,
            fontWeight: 600,
            marginBottom:'4px',
            textTransform:'uppercase',
          }}>
            Transaction Amount
          </div>
          <div style={{
            fontSize:      '2rem',
            fontWeight:    700,
            color:         TEAL,
            letterSpacing: '-0.5px',
          }}>
            ₹{txn.amount?.toLocaleString('en-IN')}
          </div>
          <div style={{
            display:    'flex',
            justifyContent:'center',
            gap:        '8px',
            marginTop:  '8px',
          }}>
            <StatusBadge status={txn.status} />
            <MethodBadge method={txn.method} />
          </div>
        </div>

        {/* Details */}
        {[
          ['Order ID',    txn.orderId],
          ['Gateway Ref', txn.gatewayRef],
          ['Currency',    txn.currency],
          ['Device',      txn.deviceType],
          ['IP Address',  txn.ipAddress],
          ['Description', txn.description],
        ].map(([k, v]) => (
          <div key={k} style={{
            display:        'flex',
            justifyContent: 'space-between',
            padding:        '7px 0',
            borderBottom:   '1px solid var(--border)',
            fontSize:       '0.82rem',
          }}>
            <span style={{ color: 'var(--text3)' }}>{k}</span>
            <span style={{
              fontWeight:    k === 'Gateway Ref' || k === 'Order ID' ? 600 : 400,
              color:         'var(--text2)',
              fontFamily:    k === 'Gateway Ref' || k === 'Order ID'
                ? "'JetBrains Mono', monospace"
                : 'inherit',
              fontSize:      k === 'Gateway Ref' || k === 'Order ID'
                ? '0.75rem'
                : '0.82rem',
            }}>
              {v}
            </span>
          </div>
        ))}

        {/* Fraud */}
        <div style={{
          marginTop:    '14px',
          padding:      '12px',
          background:   txn.fraudScore >= 70
            ? 'var(--red-lt)'
            : txn.fraudScore >= 40
              ? '#fef9c3'
              : 'var(--green-lt)',
          borderRadius: '8px',
        }}>
          <div style={{
            fontSize:     '0.75rem',
            fontWeight:   700,
            color:        txn.fraudScore >= 70
              ? 'var(--red)'
              : txn.fraudScore >= 40
                ? '#854d0e'
                : 'var(--green)',
            marginBottom: '4px',
          }}>
            Fraud Score: {txn.fraudScore} / 100
          </div>
          {txn.flagged && (
            <div style={{
              fontSize:   '0.75rem',
              color:      'var(--red)',
              fontWeight: 500,
            }}>
              🚨 {txn.flagReason}
            </div>
          )}
          <div style={{
            height:       '6px',
            background:   'rgba(255,255,255,0.5)',
            borderRadius: '10px',
            marginTop:    '6px',
            overflow:     'hidden',
          }}>
            <div style={{
              height:     '100%',
              width:      `${txn.fraudScore}%`,
              background: txn.fraudScore >= 70
                ? 'var(--red)'
                : txn.fraudScore >= 40
                  ? '#f59e0b'
                  : 'var(--green)',
              borderRadius:'10px',
              transition: 'width 0.5s',
            }} />
          </div>
        </div>

        {/* Refund info */}
        {txn.refundStatus && (
          <div style={{
            marginTop:    '14px',
            padding:      '10px 12px',
            background:   '#eef2ff',
            borderRadius: '8px',
            fontSize:     '0.82rem',
          }}>
            <div style={{
              fontWeight:   700,
              color:        '#4f46e5',
              marginBottom: '2px',
            }}>
              Refund Status: {txn.refundStatus.replace('_', ' ')}
            </div>
            <div style={{ color: 'var(--text2)' }}>
              Refunded: ₹{txn.refundAmount?.toLocaleString('en-IN')}
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ marginTop: '20px', display: 'flex', gap: '8px' }}>
          <button
            onClick={() => router.push(`/payment/transaction-detail?id=${txn.id}`)}
            style={{
              flex:         1,
              padding:      '9px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.82rem',
              fontWeight:   600,
              background:   TEAL,
              color:        '#fff',
              border:       'none',
              borderRadius: '7px',
              cursor:       'pointer',
            }}
          >
            Full Detail →
          </button>
          {txn.canRefund && user?.role === 'merchant' && (
            <button
              onClick={() => router.push('/payment/refunds')}
              style={{
                flex:         1,
                padding:      '9px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.82rem',
                fontWeight:   600,
                background:   'var(--white)',
                color:        '#4f46e5',
                border:       '1.5px solid #4f46e5',
                borderRadius: '7px',
                cursor:       'pointer',
              }}
            >
              ↩ Refund
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <Head>
        <title>LearnWithDD — Transactions</title>
      </Head>
      <PaymentLayout
        requiredPage="transactions"
        currentPage="Transactions"
        title="Transactions"
        subtitle={isAdmin
          ? 'All payment transactions across merchants'
          : 'Your payment transactions'}
      >

        {/* Alert */}
        {alert && (
          <div style={{
            padding:      '10px 16px',
            borderRadius: '8px',
            fontSize:     '0.855rem',
            fontWeight:   500,
            marginBottom: '16px',
            background:   alertType === 'success'
              ? 'var(--green-lt)'
              : 'var(--red-lt)',
            color:        alertType === 'success'
              ? 'var(--green)'
              : 'var(--red)',
            border:       alertType === 'success'
              ? '1px solid #bbf7d0'
              : '1px solid #fecaca',
          }}>
            {alertType === 'success' ? '✓' : '⚠'} {alert}
          </div>
        )}

        {/* Summary strip */}
        {summary && (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap:                 '10px',
            marginBottom:        '20px',
          }}>
            {[
              { label: 'Total',    value: summary.total,        color: 'var(--text)' },
              { label: 'Success',  value: summary.successCount, color: 'var(--green)' },
              { label: 'Failed',   value: summary.failedCount,  color: 'var(--red)'   },
              { label: 'Pending',  value: summary.pendingCount, color: '#f59e0b'       },
              { label: 'Flagged',  value: summary.flaggedCount, color: 'var(--red)'    },
              {
                label: 'Volume',
                value: `₹${(summary.totalAmount / 1000).toFixed(0)}K`,
                color: TEAL,
              },
            ].map(s => (
              <div key={s.label} style={{
                background:   'var(--white)',
                border:       '1.5px solid var(--border)',
                borderRadius: '8px',
                padding:      '12px 14px',
              }}>
                <div style={{
                  fontSize:      '0.68rem',
                  color:         'var(--text3)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                  fontWeight:    600,
                  marginBottom:  '4px',
                }}>
                  {s.label}
                </div>
                <div style={{
                  fontSize:   '1.25rem',
                  fontWeight: 700,
                  color:      s.color,
                }}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Toolbar */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '10px',
          padding:      '14px 18px',
          marginBottom: '16px',
        }}>
          <div style={{
            display:     'flex',
            gap:         '10px',
            flexWrap:    'wrap',
            alignItems:  'center',
            marginBottom:'12px',
          }}>
            {/* Search */}
            <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
              <span style={{
                position:  'absolute',
                left:      '10px',
                top:       '50%',
                transform: 'translateY(-50%)',
                fontSize:  '0.85rem',
                color:     'var(--text3)',
              }}>
                🔍
              </span>
              <input
                data-testid="input-search"
                type="text"
                placeholder="Search by TXN ID, order, customer, gateway ref..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                style={{
                  width:        '100%',
                  padding:      '8px 12px 8px 32px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.855rem',
                  color:        'var(--text)',
                  border:       '1.5px solid var(--border2)',
                  borderRadius: '7px',
                  background:   'var(--white)',
                  outline:      'none',
                }}
              />
            </div>

            {/* Method filter */}
            <select
              data-testid="select-method"
              value={method}
              onChange={e => { setMethod(e.target.value); setPage(1); }}
              style={{
                padding:      '8px 12px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.855rem',
                color:        'var(--text)',
                border:       '1.5px solid var(--border2)',
                borderRadius: '7px',
                background:   'var(--white)',
                outline:      'none',
                cursor:       'pointer',
              }}
            >
              <option value="all">All Methods</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="netbanking">Net Banking</option>
              <option value="wallet">Wallet</option>
              <option value="emi">EMI</option>
              <option value="paylater">Pay Later</option>
            </select>

            {/* Sort */}
            <select
              data-testid="select-sort"
              value={sort}
              onChange={e => { setSort(e.target.value); setPage(1); }}
              style={{
                padding:      '8px 12px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.855rem',
                color:        'var(--text)',
                border:       '1.5px solid var(--border2)',
                borderRadius: '7px',
                background:   'var(--white)',
                outline:      'none',
                cursor:       'pointer',
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount_high">Amount: High to Low</option>
              <option value="amount_low">Amount: Low to High</option>
              <option value="fraud_high">Fraud Score: High</option>
            </select>

            {/* Flagged filter */}
            <label style={{
              display:    'flex',
              alignItems: 'center',
              gap:        '6px',
              fontSize:   '0.82rem',
              fontWeight: 500,
              color:      flagged ? 'var(--red)' : 'var(--text2)',
              cursor:     'pointer',
              whiteSpace: 'nowrap',
              padding:    '7px 10px',
              border:     `1.5px solid ${flagged ? 'var(--red)' : 'var(--border2)'}`,
              borderRadius:'7px',
              background: flagged ? 'var(--red-lt)' : 'var(--white)',
            }}>
              <input
                type="checkbox"
                checked={flagged}
                onChange={e => { setFlagged(e.target.checked); setPage(1); }}
                style={{ cursor: 'pointer' }}
              />
              🚨 Flagged only
            </label>

            {/* Create transaction — merchant only */}
            {!isAdmin && (
              <button
                data-testid="btn-create-transaction"
                onClick={() => setShowCreate(true)}
                style={{
                  padding:      '8px 16px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.855rem',
                  fontWeight:   600,
                  background:   TEAL,
                  color:        '#fff',
                  border:       'none',
                  borderRadius: '7px',
                  cursor:       'pointer',
                  whiteSpace:   'nowrap',
                }}
              >
                + New Transaction
              </button>
            )}
          </div>

          {/* Status filter tabs */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {STATUS_FILTERS.map(f => (
              <button
                key={f.id}
                data-testid={`filter-${f.id}`}
                onClick={() => { setStatus(f.id); setPage(1); }}
                style={{
                  padding:      '5px 12px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.75rem',
                  fontWeight:   600,
                  background:   status === f.id ? TEAL : 'var(--bg)',
                  color:        status === f.id ? '#fff' : 'var(--text2)',
                  border:       `1.5px solid ${status === f.id ? TEAL : 'var(--border2)'}`,
                  borderRadius: '20px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {f.label}
                {f.id !== 'all' && summary && (
                  <span style={{ marginLeft: '4px', opacity: 0.7 }}>
                    ({
                      f.id === 'success' ? summary.successCount :
                      f.id === 'failed'  ? summary.failedCount  :
                      f.id === 'pending' ? summary.pendingCount : 0
                    })
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        {pagination && (
          <div style={{
            fontSize:     '0.82rem',
            color:        'var(--text3)',
            marginBottom: '14px',
          }}>
            Showing <strong style={{ color: 'var(--text)' }}>
              {transactions.length}
            </strong> of <strong style={{ color: 'var(--text)' }}>
              {pagination.total}
            </strong> transactions
          </div>
        )}

        {/* Transactions table */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '12px',
          overflow:     'hidden',
          marginRight:  selectedTxn ? '430px' : 0,
          transition:   'margin-right 0.3s',
        }}>
          {loading ? (
            <div style={{
              padding:   '48px',
              textAlign: 'center',
              color:     'var(--text3)',
            }}>
              Loading transactions...
            </div>
          ) : transactions.length === 0 ? (
            <div style={{
              padding:   '60px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>
                💳
              </div>
              <div style={{
                fontSize:  '1rem',
                fontWeight:700,
                color:     'var(--text)',
                marginBottom:'8px',
              }}>
                No transactions found
              </div>
              <div style={{
                fontSize: '0.875rem',
                color:    'var(--text3)',
              }}>
                Try adjusting your search or filters
              </div>
            </div>
          ) : (
            <>
              <table
                data-testid="transactions-table"
                style={{ width: '100%', borderCollapse: 'collapse' }}
              >
                <thead>
                  <tr>
                    {[
                      'Transaction',
                      isAdmin ? 'Merchant' : null,
                      'Customer',
                      'Amount',
                      'Method',
                      'Status',
                      'Fraud',
                      'Date',
                      'Action',
                    ].filter(Boolean).map(h => (
                      <th key={h} style={{
                        padding:       '11px 16px',
                        textAlign:     'left',
                        fontSize:      '0.7rem',
                        fontWeight:    600,
                        color:         'var(--text3)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                        borderBottom:  '1px solid var(--border)',
                        background:    'var(--bg)',
                        whiteSpace:    'nowrap',
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((txn, i) => (
                    <tr
                      key={txn.id}
                      style={{
                        background: txn.flagged
                          ? '#fff5f5'
                          : selectedTxn?.id === txn.id
                            ? '#f0fdfa'
                            : 'var(--white)',
                        cursor: 'pointer',
                      }}
                    >
                      {/* Transaction ID */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <div style={{
                          fontFamily:   "'JetBrains Mono', monospace",
                          fontSize:     '0.75rem',
                          fontWeight:   600,
                          color:        TEAL,
                          marginBottom: '2px',
                        }}>
                          {txn.id}
                        </div>
                        <div style={{
                          fontSize:   '0.7rem',
                          color:      'var(--text3)',
                        }}>
                          {txn.orderId}
                        </div>
                        {txn.flagged && (
                          <span style={{
                            fontSize:     '0.62rem',
                            fontWeight:   700,
                            padding:      '1px 5px',
                            borderRadius: '4px',
                            background:   'var(--red-lt)',
                            color:        'var(--red)',
                            display:      'inline-block',
                            marginTop:    '2px',
                          }}>
                            🚨 FLAGGED
                          </span>
                        )}
                      </td>

                      {/* Admin: Merchant */}
                      {isAdmin && (
                        <td style={{
                          padding:     '12px 16px',
                          fontSize:    '0.82rem',
                          color:       'var(--text2)',
                          borderBottom:i < transactions.length - 1
                            ? '1px solid var(--border)'
                            : 'none',
                        }}>
                          <div style={{ fontWeight: 600 }}>
                            {txn.merchantName}
                          </div>
                        </td>
                      )}

                      {/* Customer */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <div style={{
                          fontSize:   '0.855rem',
                          fontWeight: 600,
                          color:      'var(--text)',
                        }}>
                          {txn.customerName}
                        </div>
                        <div style={{
                          fontSize: '0.72rem',
                          color:    'var(--text3)',
                        }}>
                          {txn.customerEmail}
                        </div>
                      </td>

                      {/* Amount */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        <div style={{
                          fontSize:   '0.9rem',
                          fontWeight: 700,
                          color:      'var(--text)',
                        }}>
                          ₹{txn.amount?.toLocaleString('en-IN')}
                        </div>
                        <div style={{
                          fontSize: '0.7rem',
                          color:    'var(--text3)',
                        }}>
                          {txn.currency}
                        </div>
                      </td>

                      {/* Method */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <MethodBadge method={txn.method} />
                      </td>

                      {/* Status */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <StatusBadge status={txn.status} />
                        {txn.refundStatus && (
                          <div style={{
                            fontSize:  '0.68rem',
                            color:     '#4f46e5',
                            marginTop: '3px',
                            fontWeight:500,
                          }}>
                            ↩ {txn.refundStatus.replace('_', ' ')}
                          </div>
                        )}
                      </td>

                      {/* Fraud Score */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <FraudScore score={txn.fraudScore} />
                      </td>

                      {/* Date */}
                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.78rem',
                        color:       'var(--text3)',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        {new Date(txn.createdAt).toLocaleDateString(
                          'en-IN',
                          { day: 'numeric', month: 'short', year: 'numeric' }
                        )}
                        <div style={{ fontSize: '0.7rem' }}>
                          {new Date(txn.createdAt).toLocaleTimeString(
                            'en-IN',
                            { hour: '2-digit', minute: '2-digit' }
                          )}
                        </div>
                      </td>

                      {/* Action */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < transactions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <button
                          data-testid={`btn-view-${txn.id}`}
                          onClick={() => setSelectedTxn(
                            selectedTxn?.id === txn.id ? null : txn
                          )}
                          style={{
                            padding:      '4px 10px',
                            fontFamily:   "'Inter', sans-serif",
                            fontSize:     '0.75rem',
                            fontWeight:   600,
                            background:   selectedTxn?.id === txn.id
                              ? TEAL
                              : '#f0fdfa',
                            color:        selectedTxn?.id === txn.id
                              ? '#fff'
                              : TEAL,
                            border:       '1px solid #ccfbf1',
                            borderRadius: '6px',
                            cursor:       'pointer',
                            whiteSpace:   'nowrap',
                          }}
                        >
                          {selectedTxn?.id === txn.id ? 'Close' : 'View'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div style={{
                  display:        'flex',
                  justifyContent: 'center',
                  alignItems:     'center',
                  gap:            '8px',
                  padding:        '14px',
                  borderTop:      '1px solid var(--border)',
                }}>
                  <button
                    onClick={() => setPage(p => p - 1)}
                    disabled={!pagination.hasPrev}
                    style={{
                      padding:      '6px 12px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.78rem',
                      fontWeight:   600,
                      background:   pagination.hasPrev
                        ? 'var(--white)'
                        : 'var(--bg)',
                      color:        pagination.hasPrev
                        ? 'var(--text)'
                        : 'var(--text3)',
                      border:       '1.5px solid var(--border2)',
                      borderRadius: '6px',
                      cursor:       pagination.hasPrev
                        ? 'pointer'
                        : 'not-allowed',
                    }}
                  >
                    ← Prev
                  </button>
                  <span style={{
                    fontSize: '0.78rem',
                    color:    'var(--text2)',
                  }}>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={!pagination.hasNext}
                    style={{
                      padding:      '6px 12px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.78rem',
                      fontWeight:   600,
                      background:   pagination.hasNext
                        ? 'var(--white)'
                        : 'var(--bg)',
                      color:        pagination.hasNext
                        ? 'var(--text)'
                        : 'var(--text3)',
                      border:       '1.5px solid var(--border2)',
                      borderRadius: '6px',
                      cursor:       pagination.hasNext
                        ? 'pointer'
                        : 'not-allowed',
                    }}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Side panel */}
        {selectedTxn && (
          <DetailPanel
            txn={selectedTxn}
            onClose={() => setSelectedTxn(null)}
          />
        )}

        {/* Create transaction modal */}
        {showCreate && (
          <CreateTransactionModal
            onSuccess={data => {
              setShowCreate(false);
              showAlert(
                `Transaction ${data.transactionId} created — Status: ${data.status}${data.flagged ? ' ⚠ Flagged for fraud review' : ''}`,
                data.status === 'failed' ? 'error' : 'success'
              );
              loadTransactions();
            }}
            onClose={() => setShowCreate(false)}
          />
        )}

      </PaymentLayout>
    </>
  );
}