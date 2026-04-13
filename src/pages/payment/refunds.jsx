// ============================================================
// Payment Gateway Refunds Page
// Merchant: request refunds for own transactions
// Admin: approve or reject pending refunds
// BUG: refund amount > original transaction allowed
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

// ── Status badge ───────────────────────────────────────────
function RefundStatusBadge({ status }) {
  const map = {
    pending:  { bg: '#fef9c3',         color: '#854d0e',      label: 'Pending'  },
    approved: { bg: 'var(--green-lt)', color: 'var(--green)', label: 'Approved' },
    rejected: { bg: 'var(--red-lt)',   color: 'var(--red)',   label: 'Rejected' },
  };
  const s = map[status] || {
    bg:    'var(--bg)',
    color: 'var(--text3)',
    label: status,
  };
  return (
    <span style={{
      fontSize:      '0.7rem',
      fontWeight:    600,
      padding:       '3px 10px',
      borderRadius:  '20px',
      background:    s.bg,
      color:         s.color,
      whiteSpace:    'nowrap',
      textTransform: 'capitalize',
    }}>
      {s.label}
    </span>
  );
}

// ── Request Refund Modal ───────────────────────────────────
function RequestRefundModal({ onSuccess, onClose }) {
  const [transactions, setTransactions] = useState([]);
  const [f, setF] = useState({
    transactionId: '',
    amount:        '',
    type:          'full',
    reason:        '',
  });
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [errors,      setErrors]      = useState({});
  const [loading,     setLoading]     = useState(false);
  const [alert,       setAlert]       = useState('');

  useEffect(() => {
    loadRefundableTransactions();
  }, []);

  async function loadRefundableTransactions() {
    const { ok, data } = await pgApi.getTransactions(
      'status=success&limit=50'
    );
    if (ok) {
      const txns = (data.data.transactions || []).filter(
        t => t.canRefund
      );
      setTransactions(txns);
    }
  }

  function handleTxnSelect(txnId) {
    setF({ ...f, transactionId: txnId, amount: '' });
    const txn = transactions.find(t => t.id === txnId);
    setSelectedTxn(txn || null);
    if (errors.transactionId) {
      setErrors({ ...errors, transactionId: '' });
    }
    setAlert('');
  }

  function handleTypeChange(type) {
    setF(prev => ({
      ...prev,
      type,
      amount: type === 'full' && selectedTxn
        ? String(selectedTxn.amount)
        : '',
    }));
  }

  useEffect(() => {
    if (f.type === 'full' && selectedTxn) {
      setF(prev => ({
        ...prev,
        amount: String(selectedTxn.amount),
      }));
    }
  }, [selectedTxn, f.type]);

  function validate() {
    const e = {};
    if (!f.transactionId) {
      e.transactionId = 'Please select a transaction.';
    }
    if (!f.amount) {
      e.amount = 'Refund amount is required.';
    } else if (parseFloat(f.amount) <= 0) {
      e.amount = 'Refund amount must be positive.';
    }
    if (!f.reason.trim()) {
      e.reason = 'Refund reason is required.';
    } else if (f.reason.trim().length < 10) {
      e.reason = 'Please provide a detailed reason (min 10 characters).';
    }
    return e;
  }

  async function submit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await pgApi.requestRefund({
      transactionId: f.transactionId,
      amount:        parseFloat(f.amount),
      type:          f.type,
      reason:        f.reason.trim(),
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
    <div style={{
      fontSize:  '0.72rem',
      color:     'var(--red)',
      marginTop: '3px',
    }}>
      ⚠ {errors[field]}
    </div>
  ) : null;

  const remainingBalance = selectedTxn
    ? selectedTxn.amount - (selectedTxn.refundAmount || 0)
    : 0;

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
            Request Refund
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
          {' '}Refund amount greater than the original transaction
          is accepted without error.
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

        {/* Transaction select */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Transaction{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <select
            data-testid="select-transaction"
            value={f.transactionId}
            onChange={e => handleTxnSelect(e.target.value)}
            style={{ ...inp('transactionId'), cursor: 'pointer' }}
          >
            <option value="">Select a transaction</option>
            {transactions.map(t => (
              <option key={t.id} value={t.id}>
                {t.id} — {t.customerName} — ₹{t.amount?.toLocaleString('en-IN')}
              </option>
            ))}
          </select>
          <FE field="transactionId" />
          {transactions.length === 0 && (
            <div style={{
              fontSize:  '0.72rem',
              color:     'var(--text3)',
              marginTop: '3px',
            }}>
              No refundable transactions found.
            </div>
          )}
        </div>

        {/* Selected transaction info */}
        {selectedTxn && (
          <div style={{
            padding:      '12px 14px',
            background:   '#f0fdfa',
            border:       '1px solid #ccfbf1',
            borderRadius: '8px',
            marginBottom: '14px',
            fontSize:     '0.82rem',
          }}>
            <div style={{
              display:        'flex',
              justifyContent: 'space-between',
              marginBottom:   '4px',
            }}>
              <span style={{ color: 'var(--text3)' }}>
                Original Amount
              </span>
              <span style={{ fontWeight: 700, color: 'var(--text)' }}>
                ₹{selectedTxn.amount?.toLocaleString('en-IN')}
              </span>
            </div>
            {selectedTxn.refundAmount > 0 && (
              <div style={{
                display:        'flex',
                justifyContent: 'space-between',
                marginBottom:   '4px',
              }}>
                <span style={{ color: 'var(--text3)' }}>
                  Already Refunded
                </span>
                <span style={{ fontWeight: 600, color: 'var(--red)' }}>
                  -₹{selectedTxn.refundAmount?.toLocaleString('en-IN')}
                </span>
              </div>
            )}
            <div style={{
              display:        'flex',
              justifyContent: 'space-between',
              borderTop:      '1px solid #ccfbf1',
              paddingTop:     '6px',
            }}>
              <span style={{ color: TEAL, fontWeight: 600 }}>
                Refundable Balance
              </span>
              <span style={{ fontWeight: 700, color: TEAL }}>
                ₹{remainingBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}

        {/* Refund type */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '8px',
          }}>
            Refund Type
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { id: 'full',    label: '💯 Full Refund'    },
              { id: 'partial', label: '✂ Partial Refund' },
            ].map(type => (
              <button
                key={type.id}
                data-testid={`type-${type.id}`}
                onClick={() => handleTypeChange(type.id)}
                style={{
                  flex:         1,
                  padding:      '9px 8px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.82rem',
                  fontWeight:   600,
                  background:   f.type === type.id
                    ? TEAL
                    : 'var(--white)',
                  color:        f.type === type.id
                    ? '#fff'
                    : 'var(--text2)',
                  border:       `1.5px solid ${
                    f.type === type.id
                      ? TEAL
                      : 'var(--border2)'
                  }`,
                  borderRadius: '8px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Amount */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Refund Amount (₹){' '}
            <span style={{ color: 'var(--red)' }}>*</span>
            <span style={{
              display:      'inline-flex',
              fontSize:     '0.62rem',
              fontWeight:   600,
              padding:      '1px 5px',
              borderRadius: '4px',
              background:   '#fef9c3',
              color:        '#854d0e',
              border:       '1px solid #fde047',
              marginLeft:   '6px',
            }}>
              ⚠ Bug
            </span>
          </label>
          <input
            data-testid="input-amount"
            type="number"
            min="0"
            placeholder="Enter refund amount"
            value={f.amount}
            onChange={e => {
              setF({ ...f, amount: e.target.value });
              if (errors.amount) setErrors({ ...errors, amount: '' });
              setAlert('');
            }}
            disabled={f.type === 'full'}
            style={{
              ...inp('amount'),
              background: f.type === 'full' ? 'var(--bg)' : 'var(--white)',
              cursor:     f.type === 'full' ? 'not-allowed' : 'text',
            }}
          />
          <FE field="amount" />

          {/* Over-refund warning */}
          {f.amount && selectedTxn &&
           parseFloat(f.amount) > remainingBalance && (
            <div style={{
              fontSize:   '0.75rem',
              color:      'var(--red)',
              marginTop:  '4px',
              fontWeight: 600,
            }}>
              ⚠ Bug: Refund amount (₹{parseFloat(f.amount).toLocaleString('en-IN')})
              exceeds refundable balance (₹{remainingBalance.toLocaleString('en-IN')}).
              This will be accepted!
            </div>
          )}
        </div>

        {/* Reason */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Reason for Refund{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <textarea
            data-testid="input-reason"
            placeholder="Describe the reason for this refund (min 10 characters)"
            value={f.reason}
            onChange={e => {
              setF({ ...f, reason: e.target.value });
              if (errors.reason) setErrors({ ...errors, reason: '' });
            }}
            rows={4}
            style={{
              ...inp('reason'),
              resize: 'vertical',
            }}
          />
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
            marginTop:      '3px',
          }}>
            <FE field="reason" />
            <span style={{
              fontSize: '0.72rem',
              color:    f.reason.length > 450
                ? 'var(--red)'
                : 'var(--text3)',
            }}>
              {f.reason.length}/500
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-submit-refund"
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
            {loading ? 'Submitting...' : 'Submit Refund Request'}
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

// ── Admin Process Modal ────────────────────────────────────
function ProcessRefundModal({ refund, onSuccess, onClose }) {
  const [status,   setStatus]   = useState('');
  const [remarks,  setRemarks]  = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function submit() {
    setError('');
    if (!status) { setError('Please select a decision.'); return; }
    if (status === 'rejected' && !remarks.trim()) {
      setError('Remarks are required when rejecting a refund.');
      return;
    }
    setLoading(true);
    const { ok, data } = await pgApi.processRefund(refund.id, {
      status,
      adminRemarks: remarks.trim(),
    });
    setLoading(false);
    if (!ok) {
      setError(data.errors?.[0]?.message || data.message);
      return;
    }
    onSuccess(data.data);
  }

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
        maxWidth:     '480px',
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
            Process Refund Request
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

        {/* Refund summary */}
        <div style={{
          background:   'var(--bg)',
          border:       '1px solid var(--border)',
          borderRadius: '8px',
          padding:      '14px',
          marginBottom: '16px',
          fontSize:     '0.82rem',
        }}>
          {[
            ['Refund ID',    refund.id],
            ['Transaction',  refund.transactionId],
            ['Customer',     refund.customerName],
            ['Merchant',     refund.merchantName],
            ['Amount',       `₹${refund.amount?.toLocaleString('en-IN')}`],
            ['Type',         refund.type],
          ].map(([k, v]) => (
            <div key={k} style={{
              display:        'flex',
              justifyContent: 'space-between',
              padding:        '4px 0',
              borderBottom:   '1px solid var(--border)',
            }}>
              <span style={{ color: 'var(--text3)' }}>{k}</span>
              <span style={{
                fontWeight:    k === 'Amount' ? 700 : 500,
                color:         k === 'Amount' ? TEAL : 'var(--text2)',
                fontFamily:    k === 'Refund ID' || k === 'Transaction'
                  ? "'JetBrains Mono', monospace"
                  : 'inherit',
                fontSize:      k === 'Refund ID' || k === 'Transaction'
                  ? '0.75rem'
                  : '0.82rem',
                textTransform: 'capitalize',
              }}>
                {v}
              </span>
            </div>
          ))}
        </div>

        {/* Reason */}
        <div style={{
          padding:      '10px 12px',
          background:   '#fef9c3',
          border:       '1px solid #fde047',
          borderRadius: '7px',
          fontSize:     '0.78rem',
          color:        '#854d0e',
          marginBottom: '16px',
          lineHeight:   1.6,
        }}>
          <strong>Merchant reason:</strong> {refund.reason}
        </div>

        {error && (
          <div style={{
            padding:      '8px 12px',
            borderRadius: '7px',
            background:   'var(--red-lt)',
            color:        'var(--red)',
            border:       '1px solid #fecaca',
            fontSize:     '0.78rem',
            marginBottom: '12px',
          }}>
            ⚠ {error}
          </div>
        )}

        {/* Decision */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '8px',
          }}>
            Decision <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              {
                id:     'approved',
                label:  '✓ Approve',
                selBg:  'var(--green)',
                selClr: '#fff',
                defBg:  'var(--white)',
                defClr: 'var(--green)',
                bdr:    'var(--green)',
              },
              {
                id:     'rejected',
                label:  '✕ Reject',
                selBg:  'var(--red)',
                selClr: '#fff',
                defBg:  'var(--white)',
                defClr: 'var(--red)',
                bdr:    'var(--red)',
              },
            ].map(opt => (
              <button
                key={opt.id}
                data-testid={`decision-${opt.id}`}
                onClick={() => setStatus(opt.id)}
                style={{
                  flex:         1,
                  padding:      '9px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.875rem',
                  fontWeight:   600,
                  background:   status === opt.id
                    ? opt.selBg
                    : opt.defBg,
                  color:        status === opt.id
                    ? opt.selClr
                    : opt.defClr,
                  border:       `1.5px solid ${opt.bdr}`,
                  borderRadius: '8px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Remarks */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Admin Remarks
            {status === 'rejected' && (
              <span style={{ color: 'var(--red)' }}> *</span>
            )}
          </label>
          <textarea
            data-testid="input-remarks"
            placeholder={
              status === 'rejected'
                ? 'Required: Reason for rejection'
                : 'Optional: Add notes'
            }
            value={remarks}
            onChange={e => {
              setRemarks(e.target.value);
              setError('');
            }}
            rows={3}
            style={{
              width:        '100%',
              padding:      '8px 10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.855rem',
              border:       '1.5px solid var(--border2)',
              borderRadius: '7px',
              background:   'var(--white)',
              outline:      'none',
              resize:       'vertical',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-submit-decision"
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
            {loading ? 'Processing...' : 'Submit Decision'}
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
export default function PaymentRefunds() {
  const [refunds,       setRefunds]       = useState([]);
  const [summary,       setSummary]       = useState(null);
  const [pagination,    setPagination]    = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [user,          setUser]          = useState(null);
  const [statusFilter,  setStatusFilter]  = useState('all');
  const [page,          setPage]          = useState(1);
  const [showRequest,   setShowRequest]   = useState(false);
  const [processRefund, setProcessRefund] = useState(null);
  const [alert,         setAlert]         = useState('');
  const [alertType,     setAlertType]     = useState('success');

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_pg_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    loadRefunds();
  }, [statusFilter, page]);

  async function loadRefunds() {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    params.set('page',  String(page));
    params.set('limit', '15');

    const { ok, data } = await pgApi.getRefunds(params.toString());
    if (ok) {
      setRefunds(data.data.refunds || []);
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
    { id: 'all',      label: 'All'      },
    { id: 'pending',  label: 'Pending'  },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
  ];

  return (
    <>
      <Head><title>LearnWithDD — Refunds</title></Head>
      <PaymentLayout
        requiredPage="refunds"
        currentPage="Refunds"
        title="Refunds"
        subtitle={isAdmin
          ? 'Review and process merchant refund requests'
          : 'Manage refund requests for your transactions'}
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap:                 '12px',
            marginBottom:        '20px',
          }}>
            {[
              {
                label: 'Total',
                value: summary.total,
                color: 'var(--text)',
              },
              {
                label: 'Pending',
                value: summary.pendingCount,
                color: '#f59e0b',
              },
              {
                label: 'Approved',
                value: summary.approvedCount,
                color: 'var(--green)',
              },
              {
                label: 'Rejected',
                value: summary.rejectedCount,
                color: 'var(--red)',
              },
              {
                label: 'Total Amount',
                value: `₹${(summary.totalAmount / 1000).toFixed(1)}K`,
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
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          marginBottom:   '16px',
          flexWrap:       'wrap',
          gap:            '12px',
        }}>
          {/* Status filters */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {STATUS_FILTERS.map(f => (
              <button
                key={f.id}
                data-testid={`filter-${f.id}`}
                onClick={() => { setStatusFilter(f.id); setPage(1); }}
                style={{
                  padding:      '6px 14px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.78rem',
                  fontWeight:   600,
                  background:   statusFilter === f.id
                    ? TEAL
                    : 'var(--white)',
                  color:        statusFilter === f.id
                    ? '#fff'
                    : 'var(--text2)',
                  border:       `1.5px solid ${
                    statusFilter === f.id
                      ? TEAL
                      : 'var(--border2)'
                  }`,
                  borderRadius: '20px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {f.label}
                {f.id === 'pending' && summary?.pendingCount > 0 && (
                  <span style={{
                    marginLeft:     '4px',
                    display:        'inline-flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                    width:          '18px',
                    height:         '18px',
                    borderRadius:   '50%',
                    background:     statusFilter === f.id
                      ? 'rgba(255,255,255,0.3)'
                      : '#fef9c3',
                    color:          statusFilter === f.id
                      ? '#fff'
                      : '#854d0e',
                    fontSize:       '0.65rem',
                    fontWeight:     700,
                  }}>
                    {summary.pendingCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Request refund — merchant only */}
          {!isAdmin && (
            <button
              data-testid="btn-request-refund"
              onClick={() => setShowRequest(true)}
              style={{
                padding:      '8px 18px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.855rem',
                fontWeight:   600,
                background:   TEAL,
                color:        '#fff',
                border:       'none',
                borderRadius: '8px',
                cursor:       'pointer',
                whiteSpace:   'nowrap',
              }}
            >
              + Request Refund
            </button>
          )}
        </div>

        {/* Refunds table */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '12px',
          overflow:     'hidden',
        }}>
          {loading ? (
            <div style={{
              padding:   '48px',
              textAlign: 'center',
              color:     'var(--text3)',
            }}>
              Loading refunds...
            </div>
          ) : refunds.length === 0 ? (
            <div style={{
              padding:   '60px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize:     '2.5rem',
                marginBottom: '12px',
              }}>
                ↩
              </div>
              <div style={{
                fontSize:     '1rem',
                fontWeight:   700,
                color:        'var(--text)',
                marginBottom: '8px',
              }}>
                No refunds found
              </div>
              <div style={{
                fontSize: '0.875rem',
                color:    'var(--text3)',
              }}>
                {statusFilter !== 'all'
                  ? `No ${statusFilter} refunds found.`
                  : 'No refund requests yet.'}
              </div>
            </div>
          ) : (
            <>
              <table
                data-testid="refunds-table"
                style={{ width: '100%', borderCollapse: 'collapse' }}
              >
                <thead>
                  <tr>
                    {[
                      'Refund ID',
                      'Transaction',
                      'Customer',
                      isAdmin ? 'Merchant' : null,
                      'Amount',
                      'Type',
                      'Reason',
                      'Date',
                      'Status',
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
                  {refunds.map((r, i) => (
                    <tr key={r.id}>
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <span style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize:  '0.75rem',
                          fontWeight:600,
                          color:     TEAL,
                        }}>
                          {r.id}
                        </span>
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <span style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize:   '0.75rem',
                          color:      'var(--text2)',
                        }}>
                          {r.transactionId}
                        </span>
                        <div style={{
                          fontSize: '0.72rem',
                          color:    'var(--text3)',
                        }}>
                          {r.orderId}
                        </div>
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.855rem',
                        color:       'var(--text2)',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <div style={{ fontWeight: 600 }}>
                          {r.customerName}
                        </div>
                        <div style={{
                          fontSize:  '0.72rem',
                          color:     'var(--text3)',
                        }}>
                          {r.paymentMethod?.toUpperCase()}
                        </div>
                      </td>

                      {isAdmin && (
                        <td style={{
                          padding:     '12px 16px',
                          fontSize:    '0.82rem',
                          color:       'var(--text2)',
                          borderBottom:i < refunds.length - 1
                            ? '1px solid var(--border)'
                            : 'none',
                        }}>
                          {r.merchantName}
                        </td>
                      )}

                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        <div style={{
                          fontSize:   '0.9rem',
                          fontWeight: 700,
                          color:      r.amount > r.transactionAmount
                            ? 'var(--red)'
                            : 'var(--text)',
                        }}>
                          ₹{r.amount?.toLocaleString('en-IN')}
                        </div>
                        {r.amount > r.transactionAmount && (
                          <div style={{
                            fontSize:  '0.65rem',
                            color:     'var(--red)',
                            fontWeight:600,
                          }}>
                            ⚠ Over original
                          </div>
                        )}
                        <div style={{
                          fontSize:  '0.68rem',
                          color:     'var(--text3)',
                          marginTop: '1px',
                        }}>
                          Original: ₹{r.transactionAmount?.toLocaleString('en-IN')}
                        </div>
                      </td>

                      <td style={{
                        padding:       '12px 16px',
                        fontSize:      '0.78rem',
                        color:         'var(--text2)',
                        borderBottom:  i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        textTransform: 'capitalize',
                      }}>
                        {r.type}
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.78rem',
                        color:       'var(--text3)',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        maxWidth:    '180px',
                      }}>
                        <div style={{
                          overflow:     'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace:   'nowrap',
                        }}>
                          {r.reason}
                        </div>
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.78rem',
                        color:       'var(--text3)',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        {new Date(r.createdAt).toLocaleDateString(
                          'en-IN',
                          {
                            day:   'numeric',
                            month: 'short',
                            year:  'numeric',
                          }
                        )}
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <RefundStatusBadge status={r.status} />
                        {r.adminRemarks && (
                          <div style={{
                            fontSize:  '0.68rem',
                            color:     'var(--text3)',
                            marginTop: '3px',
                            maxWidth:  '120px',
                            overflow:  'hidden',
                            textOverflow:'ellipsis',
                            whiteSpace:'nowrap',
                          }}>
                            {r.adminRemarks}
                          </div>
                        )}
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < refunds.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        {isAdmin && r.status === 'pending' && (
                          <button
                            data-testid={`btn-process-${r.id}`}
                            onClick={() => setProcessRefund(r)}
                            style={{
                              padding:      '5px 10px',
                              fontFamily:   "'Inter', sans-serif",
                              fontSize:     '0.75rem',
                              fontWeight:   600,
                              background:   '#f0fdfa',
                              color:        TEAL,
                              border:       '1px solid #ccfbf1',
                              borderRadius: '6px',
                              cursor:       'pointer',
                              whiteSpace:   'nowrap',
                            }}
                          >
                            Process →
                          </button>
                        )}
                        {(!isAdmin || r.status !== 'pending') && (
                          <span style={{
                            fontSize: '0.75rem',
                            color:    'var(--text3)',
                          }}>
                            {r.status !== 'pending' ? '—' : 'Pending review'}
                          </span>
                        )}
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

        {/* Request refund modal */}
        {showRequest && (
          <RequestRefundModal
            onSuccess={data => {
              setShowRequest(false);
              showAlert(
                `Refund ${data.refundId} submitted for ₹${data.amount?.toLocaleString('en-IN')}. Awaiting admin approval.${data.warning ? ` ${data.warning}` : ''}`,
                data.warning ? 'error' : 'success'
              );
              loadRefunds();
            }}
            onClose={() => setShowRequest(false)}
          />
        )}

        {/* Admin process modal */}
        {processRefund && (
          <ProcessRefundModal
            refund={processRefund}
            onSuccess={data => {
              setProcessRefund(null);
              showAlert(
                `Refund ${data.refundId} has been ${data.status}.`,
                data.status === 'approved' ? 'success' : 'error'
              );
              loadRefunds();
            }}
            onClose={() => setProcessRefund(null)}
          />
        )}

      </PaymentLayout>
    </>
  );
}