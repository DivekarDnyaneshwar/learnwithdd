// ============================================================
// E-Commerce Returns Page
// Customer: request return for delivered orders
// Admin: approve or reject return requests
// BUG: return after 7-day window accepted in UI — intentional
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

// ── Return status badge ────────────────────────────────────
function ReturnStatusBadge({ status }) {
  const map = {
    requested:        { bg: '#fef9c3',         color: '#854d0e',      label: 'Requested'        },
    approved:         { bg: 'var(--green-lt)', color: 'var(--green)', label: 'Approved'         },
    rejected:         { bg: 'var(--red-lt)',   color: 'var(--red)',   label: 'Rejected'         },
    refund_initiated: { bg: '#dbeafe',         color: '#1e40af',      label: 'Refund Initiated' },
    refunded:         { bg: 'var(--green-lt)', color: 'var(--green)', label: 'Refunded'         },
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
    }}>
      {s.label}
    </span>
  );
}

// ── Request Return Modal ───────────────────────────────────
function RequestReturnModal({ orders, onSubmit, onClose }) {
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedOrder,   setSelectedOrder]   = useState(null);
  const [selectedItems,   setSelectedItems]   = useState([]);
  const [reason,          setReason]          = useState('');
  const [returnType,      setReturnType]       = useState('refund');
  const [errors,          setErrors]          = useState({});
  const [loading,         setLoading]         = useState(false);
  const [alert,           setAlert]           = useState('');

  // ── Delivered orders only ──────────────────────────────
  const deliveredOrders = orders.filter(
    o => o.status === 'delivered' || o.status === 'completed'
  );

  async function loadOrderDetail(orderId) {
    const { ok, data } = await ecApi.getOrder(orderId);
    if (ok) {
      setSelectedOrder(data.data);
      setSelectedItems(
        data.data.items.map(i => ({
          productId: i.productId,
          quantity:  i.quantity,
          selected:  true,
        }))
      );
    }
  }

  function toggleItem(productId) {
    setSelectedItems(prev =>
      prev.map(i =>
        i.productId === productId
          ? { ...i, selected: !i.selected }
          : i
      )
    );
    if (errors.items) setErrors(e => ({ ...e, items: '' }));
  }

  async function submit() {
    setErrors({});
    setAlert('');

    const e = {};
    if (!selectedOrderId) {
      e.orderId = 'Please select an order.';
    }

    const chosenItems = selectedItems.filter(i => i.selected);
    if (chosenItems.length === 0) {
      e.items = 'Please select at least one item to return.';
    }

    if (!reason.trim()) {
      e.reason = 'Return reason is required.';
    } else if (reason.trim().length < 20) {
      e.reason = 'Please provide a detailed reason (min 20 characters).';
    }

    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    setLoading(true);
    const { ok, data } = await ecApi.requestReturn({
      orderId:    selectedOrderId,
      items:      chosenItems.map(i => ({
        productId: i.productId,
        quantity:  i.quantity,
      })),
      reason:     reason.trim(),
      returnType,
    });
    setLoading(false);

    if (!ok) {
      const msg = data.errors?.[0]?.message || data.message;
      setAlert(msg);
      return;
    }

    onSubmit(data.data);
  }

  const inp = field => ({
    width:        '100%',
    padding:      '8px 10px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.855rem',
    color:        'var(--text)',
    border:       `1.5px solid ${
      errors[field] ? 'var(--red)' : 'var(--border2)'
    }`,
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
        maxWidth:     '540px',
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
            fontSize:  '1.1rem',
            fontWeight:700,
            color:     'var(--text)',
          }}>
            Request a Return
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
          {' '}Return requests after the 7-day window are accepted
          in the UI without warning.
        </div>

        {alert && (
          <div style={{
            padding:      '10px 12px',
            borderRadius: '8px',
            background:   'var(--red-lt)',
            color:        'var(--red)',
            border:       '1px solid #fecaca',
            fontSize:     '0.82rem',
            marginBottom: '14px',
          }}>
            ⚠ {alert}
          </div>
        )}

        {/* Order select */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Select Order{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <select
            data-testid="select-order"
            value={selectedOrderId}
            onChange={e => {
              setSelectedOrderId(e.target.value);
              setSelectedItems([]);
              setSelectedOrder(null);
              if (e.target.value) loadOrderDetail(e.target.value);
              if (errors.orderId) setErrors(er => ({
                ...er,
                orderId: '',
              }));
            }}
            style={{ ...inp('orderId'), cursor: 'pointer' }}
          >
            <option value="">Select a delivered order</option>
            {deliveredOrders.map(o => (
              <option key={o.id} value={o.id}>
                {o.orderNumber} — ₹{o.totalAmount?.toLocaleString(
                  'en-IN'
                )} ({o.status})
              </option>
            ))}
          </select>
          <FE field="orderId" />
          {deliveredOrders.length === 0 && (
            <div style={{
              fontSize:  '0.72rem',
              color:     'var(--text3)',
              marginTop: '4px',
            }}>
              No delivered orders found eligible for return.
            </div>
          )}
        </div>

        {/* Items to return */}
        {selectedOrder && (
          <div style={{ marginBottom: '14px' }}>
            <label style={{
              display:      'block',
              fontSize:     '0.82rem',
              fontWeight:   600,
              color:        'var(--text)',
              marginBottom: '8px',
            }}>
              Select Items to Return{' '}
              <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <div style={{
              border:       '1.5px solid var(--border2)',
              borderRadius: '8px',
              overflow:     'hidden',
            }}>
              {selectedOrder.items.map((item, i) => {
                const si = selectedItems.find(
                  s => s.productId === item.productId
                );
                return (
                  <div
                    key={item.productId}
                    onClick={() => toggleItem(item.productId)}
                    style={{
                      display:     'flex',
                      gap:         '10px',
                      alignItems:  'center',
                      padding:     '10px 12px',
                      borderBottom:i < selectedOrder.items.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                      cursor:      'pointer',
                      background:  si?.selected
                        ? '#eef2ff'
                        : 'var(--white)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={si?.selected || false}
                      onChange={() => toggleItem(item.productId)}
                      style={{ cursor: 'pointer', flexShrink: 0 }}
                    />
                    <div style={{
                      width:          '36px',
                      height:         '36px',
                      background:     'var(--bg)',
                      borderRadius:   '6px',
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      fontSize:       '1.1rem',
                      flexShrink:     0,
                    }}>
                      {item.image || '📦'}
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{
                        fontSize:     '0.82rem',
                        fontWeight:   600,
                        color:        'var(--text)',
                        overflow:     'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace:   'nowrap',
                      }}>
                        {item.productName}
                      </div>
                      <div style={{
                        fontSize: '0.72rem',
                        color:    'var(--text3)',
                      }}>
                        Qty: {item.quantity} ·
                        ₹{item.price.toLocaleString('en-IN')} each
                      </div>
                    </div>
                    <div style={{
                      fontSize:   '0.82rem',
                      fontWeight: 600,
                      color:      si?.selected
                        ? INDIGO
                        : 'var(--text3)',
                    }}>
                      ₹{item.subtotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                );
              })}
            </div>
            <FE field="items" />
          </div>
        )}

        {/* Return type */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '8px',
          }}>
            Return Type
          </label>
          <div style={{
            display: 'flex',
            gap:     '8px',
          }}>
            {[
              { id: 'refund',       label: '💰 Refund'        },
              { id: 'exchange',     label: '🔄 Exchange'      },
              { id: 'store_credit', label: '🏷 Store Credit'  },
            ].map(type => (
              <button
                key={type.id}
                data-testid={`return-type-${type.id}`}
                onClick={() => setReturnType(type.id)}
                style={{
                  flex:         1,
                  padding:      '8px 6px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.75rem',
                  fontWeight:   600,
                  background:   returnType === type.id
                    ? INDIGO
                    : 'var(--white)',
                  color:        returnType === type.id
                    ? '#fff'
                    : 'var(--text2)',
                  border:       `1.5px solid ${
                    returnType === type.id
                      ? INDIGO
                      : 'var(--border2)'
                  }`,
                  borderRadius: '7px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {type.label}
              </button>
            ))}
          </div>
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
            Reason for Return{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <textarea
            data-testid="input-reason"
            placeholder="Please describe the reason for return in detail (min 20 characters)"
            value={reason}
            onChange={e => {
              setReason(e.target.value);
              if (errors.reason) setErrors(er => ({
                ...er,
                reason: '',
              }));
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
              color:    reason.length > 460
                ? 'var(--red)'
                : 'var(--text3)',
            }}>
              {reason.length}/500
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-submit-return"
            onClick={submit}
            disabled={loading}
            style={{
              flex:         1,
              padding:      '10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   loading ? '#a5b4fc' : INDIGO,
              color:        '#fff',
              border:       'none',
              borderRadius: '8px',
              cursor:       loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Submitting...' : 'Submit Return Request'}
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

// ── Admin review modal ─────────────────────────────────────
function AdminReviewModal({ returnReq, onSubmit, onClose }) {
  const [status,   setStatus]   = useState('');
  const [remarks,  setRemarks]  = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function submit() {
    setError('');
    if (!status) {
      setError('Please select a decision.');
      return;
    }
    if (status === 'rejected' && !remarks.trim()) {
      setError('Remarks are required when rejecting a return.');
      return;
    }

    setLoading(true);
    const { ok, data } = await ecApi.updateReturn(returnReq.id, {
      status,
      adminRemarks: remarks.trim(),
    });
    setLoading(false);

    if (!ok) {
      setError(data.errors?.[0]?.message || data.message);
      return;
    }

    onSubmit(data.data);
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
        maxWidth:     '500px',
      }}>
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          marginBottom:   '20px',
        }}>
          <h2 style={{
            fontSize:  '1.1rem',
            fontWeight:700,
            color:     'var(--text)',
          }}>
            Review Return Request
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

        {/* Return summary */}
        <div style={{
          background:   'var(--bg)',
          border:       '1px solid var(--border)',
          borderRadius: '8px',
          padding:      '14px',
          marginBottom: '16px',
          fontSize:     '0.82rem',
        }}>
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
            marginBottom:   '6px',
          }}>
            <span style={{ color: 'var(--text3)' }}>Return ID</span>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              color:      'var(--text)',
            }}>
              {returnReq.id}
            </span>
          </div>
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
            marginBottom:   '6px',
          }}>
            <span style={{ color: 'var(--text3)' }}>Order</span>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              color:      'var(--text)',
            }}>
              {returnReq.orderNumber}
            </span>
          </div>
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
            marginBottom:   '6px',
          }}>
            <span style={{ color: 'var(--text3)' }}>Customer</span>
            <span style={{ fontWeight: 600, color: 'var(--text)' }}>
              {returnReq.customerName}
            </span>
          </div>
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
            marginBottom:   '6px',
          }}>
            <span style={{ color: 'var(--text3)' }}>Refund Amount</span>
            <span style={{
              fontWeight: 700,
              color:      INDIGO,
            }}>
              ₹{returnReq.refundAmount?.toLocaleString('en-IN')}
            </span>
          </div>
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
          }}>
            <span style={{ color: 'var(--text3)' }}>Type</span>
            <span style={{
              fontWeight:    600,
              color:         'var(--text)',
              textTransform: 'capitalize',
            }}>
              {returnReq.returnType?.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Reason */}
        <div style={{
          padding:      '10px 12px',
          background:   '#fef9c3',
          border:       '1px solid #fde047',
          borderRadius: '7px',
          fontSize:     '0.82rem',
          color:        '#854d0e',
          marginBottom: '16px',
          lineHeight:   1.6,
        }}>
          <strong>Customer reason:</strong> {returnReq.reason}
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
            Decision{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              {
                id:    'approved',
                label: '✓ Approve',
                bg:    status === 'approved'
                  ? 'var(--green)'
                  : 'var(--white)',
                color: status === 'approved'
                  ? '#fff'
                  : 'var(--green)',
                border:`1.5px solid ${
                  status === 'approved'
                    ? 'var(--green)'
                    : '#bbf7d0'
                }`,
              },
              {
                id:    'rejected',
                label: '✕ Reject',
                bg:    status === 'rejected'
                  ? 'var(--red)'
                  : 'var(--white)',
                color: status === 'rejected'
                  ? '#fff'
                  : 'var(--red)',
                border:`1.5px solid ${
                  status === 'rejected'
                    ? 'var(--red)'
                    : '#fecaca'
                }`,
              },
              {
                id:    'refund_initiated',
                label: '💰 Refund',
                bg:    status === 'refund_initiated'
                  ? '#1e40af'
                  : 'var(--white)',
                color: status === 'refund_initiated'
                  ? '#fff'
                  : '#1e40af',
                border:`1.5px solid ${
                  status === 'refund_initiated'
                    ? '#1e40af'
                    : '#bfdbfe'
                }`,
              },
            ].map(opt => (
              <button
                key={opt.id}
                data-testid={`decision-${opt.id}`}
                onClick={() => setStatus(opt.id)}
                style={{
                  flex:         1,
                  padding:      '8px 6px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.78rem',
                  fontWeight:   600,
                  background:   opt.bg,
                  color:        opt.color,
                  border:       opt.border,
                  borderRadius: '7px',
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
                ? 'Required: Explain why the return is rejected'
                : 'Optional: Add notes for the customer'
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
              border:       `1.5px solid ${
                error && status === 'rejected' && !remarks.trim()
                  ? 'var(--red)'
                  : 'var(--border2)'
              }`,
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
              background:   loading ? '#a5b4fc' : INDIGO,
              color:        '#fff',
              border:       'none',
              borderRadius: '8px',
              cursor:       loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Submitting...' : 'Submit Decision'}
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

// ── Main returns page ──────────────────────────────────────
export default function EcommerceReturns() {
  const [returns,       setReturns]       = useState([]);
  const [orders,        setOrders]        = useState([]);
  const [pagination,    setPagination]    = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [statusFilter,  setStatusFilter]  = useState('all');
  const [page,          setPage]          = useState(1);
  const [user,          setUser]          = useState(null);
  const [showRequest,   setShowRequest]   = useState(false);
  const [reviewReturn,  setReviewReturn]  = useState(null);
  const [alert,         setAlert]         = useState('');
  const [alertType,     setAlertType]     = useState('success');

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_ec_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    loadReturns();
  }, [statusFilter, page]);

  useEffect(() => {
    if (user?.role === 'customer') loadOrders();
  }, [user]);

  async function loadReturns() {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    params.set('page',  String(page));
    params.set('limit', '10');

    const { ok, data } = await ecApi.getReturns(params.toString());
    if (ok) {
      setReturns(data.data.returns);
      setPagination(data.data.pagination);
    }
    setLoading(false);
  }

  async function loadOrders() {
    const { ok, data } = await ecApi.getOrders();
    if (ok) setOrders(data.data.orders);
  }

  function showAlert(msg, type = 'success') {
    setAlert(msg);
    setAlertType(type);
    setTimeout(() => setAlert(''), 4000);
  }

  const isAdmin = user?.role === 'admin';

  const STATUS_FILTERS = [
    { id: 'all',              label: 'All'              },
    { id: 'requested',        label: 'Requested'        },
    { id: 'approved',         label: 'Approved'         },
    { id: 'rejected',         label: 'Rejected'         },
    { id: 'refund_initiated', label: 'Refund Initiated' },
    { id: 'refunded',         label: 'Refunded'         },
  ];

  return (
    <>
      <Head>
        <title>
          LearnWithDD — {isAdmin ? 'Manage Returns' : 'My Returns'}
        </title>
      </Head>
      <EcommerceLayout
        requiredPage="returns"
        currentPage={isAdmin ? 'Returns' : 'My Returns'}
        title={isAdmin ? 'Return Management' : 'My Returns'}
        subtitle={isAdmin
          ? 'Review and process customer return requests'
          : 'Request and track your product returns'}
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

        {/* Toolbar */}
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          marginBottom:   '20px',
          flexWrap:       'wrap',
          gap:            '12px',
        }}>

          {/* Status filters */}
          <div style={{
            display:  'flex',
            gap:      '6px',
            flexWrap: 'wrap',
          }}>
            {STATUS_FILTERS.map(f => (
              <button
                key={f.id}
                data-testid={`filter-${f.id}`}
                onClick={() => {
                  setStatusFilter(f.id);
                  setPage(1);
                }}
                style={{
                  padding:      '5px 12px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.75rem',
                  fontWeight:   600,
                  background:   statusFilter === f.id
                    ? INDIGO
                    : 'var(--white)',
                  color:        statusFilter === f.id
                    ? '#fff'
                    : 'var(--text2)',
                  border:       `1.5px solid ${
                    statusFilter === f.id
                      ? INDIGO
                      : 'var(--border2)'
                  }`,
                  borderRadius: '20px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                  whiteSpace:   'nowrap',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Customer: request return button */}
          {!isAdmin && (
            <button
              data-testid="btn-request-return"
              onClick={() => setShowRequest(true)}
              style={{
                padding:      '8px 18px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.855rem',
                fontWeight:   600,
                background:   INDIGO,
                color:        '#fff',
                border:       'none',
                borderRadius: '8px',
                cursor:       'pointer',
                whiteSpace:   'nowrap',
              }}
            >
              + Request Return
            </button>
          )}
        </div>

        {/* Returns table */}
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
              fontSize:  '0.875rem',
            }}>
              Loading returns...
            </div>
          ) : returns.length === 0 ? (
            <div style={{
              padding:   '60px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize:     '3rem',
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
                No returns found
              </div>
              <div style={{
                fontSize: '0.875rem',
                color:    'var(--text3)',
              }}>
                {statusFilter !== 'all'
                  ? `No ${statusFilter} returns.`
                  : isAdmin
                    ? 'No return requests yet.'
                    : 'You have not requested any returns yet.'}
              </div>
            </div>
          ) : (
            <>
              <table
                data-testid="returns-table"
                style={{
                  width:          '100%',
                  borderCollapse: 'collapse',
                }}
              >
                <thead>
                  <tr>
                    {[
                      'Return ID',
                      'Order',
                      isAdmin ? 'Customer' : null,
                      'Items',
                      'Refund',
                      'Type',
                      'Requested',
                      'Status',
                      'Action',
                    ].filter(Boolean).map(h => (
                      <th
                        key={h}
                        style={{
                          padding:       '11px 16px',
                          textAlign:     'left',
                          fontSize:      '0.72rem',
                          fontWeight:    600,
                          color:         'var(--text3)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.4px',
                          borderBottom:  '1px solid var(--border)',
                          background:    'var(--bg)',
                          whiteSpace:    'nowrap',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {returns.map((ret, i) => (
                    <tr key={ret.id}>
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <span style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize:  '0.78rem',
                          fontWeight:600,
                          color:     INDIGO,
                        }}>
                          {ret.id}
                        </span>
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.78rem',
                        fontFamily:  "'JetBrains Mono', monospace",
                        color:       'var(--text2)',
                        borderBottom:i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        {ret.orderNumber}
                      </td>

                      {isAdmin && (
                        <td style={{
                          padding:     '12px 16px',
                          fontSize:    '0.82rem',
                          color:       'var(--text2)',
                          borderBottom:i < returns.length - 1
                            ? '1px solid var(--border)'
                            : 'none',
                        }}>
                          <div style={{ fontWeight: 600 }}>
                            {ret.customerName}
                          </div>
                          <div style={{
                            fontSize: '0.72rem',
                            color:    'var(--text3)',
                          }}>
                            {ret.customerEmail}
                          </div>
                        </td>
                      )}

                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.82rem',
                        color:       'var(--text2)',
                        borderBottom:i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        {ret.items?.length} item(s)
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.875rem',
                        fontWeight:  700,
                        color:       INDIGO,
                        borderBottom:i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        ₹{ret.refundAmount?.toLocaleString('en-IN')}
                      </td>

                      <td style={{
                        padding:       '12px 16px',
                        fontSize:      '0.78rem',
                        color:         'var(--text2)',
                        borderBottom:  i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        textTransform: 'capitalize',
                      }}>
                        {ret.returnType?.replace('_', ' ')}
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.82rem',
                        color:       'var(--text2)',
                        borderBottom:i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        {ret.requestedAt
                          ? new Date(ret.requestedAt)
                              .toLocaleDateString('en-IN', {
                                day:   'numeric',
                                month: 'short',
                                year:  'numeric',
                              })
                          : '—'}
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <ReturnStatusBadge status={ret.status} />
                      </td>

                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < returns.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        {isAdmin &&
                          !['refunded', 'rejected'].includes(
                            ret.status
                          ) && (
                          <button
                            data-testid={`btn-review-${ret.id}`}
                            onClick={() => setReviewReturn(ret)}
                            style={{
                              padding:      '5px 12px',
                              fontFamily:   "'Inter', sans-serif",
                              fontSize:     '0.75rem',
                              fontWeight:   600,
                              background:   '#eef2ff',
                              color:        INDIGO,
                              border:       '1px solid #e0e7ff',
                              borderRadius: '6px',
                              cursor:       'pointer',
                              whiteSpace:   'nowrap',
                            }}
                          >
                            Review →
                          </button>
                        )}
                        {!isAdmin && (
                          <div style={{
                            fontSize: '0.75rem',
                            color:    'var(--text3)',
                          }}>
                            {ret.adminRemarks
                              ? ret.adminRemarks.slice(0, 30) + '...'
                              : '—'}
                          </div>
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
                  padding:        '16px',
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
                    Page {pagination.page} of{' '}
                    {pagination.totalPages}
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

        {/* Request return modal */}
        {showRequest && (
          <RequestReturnModal
            orders={orders}
            onSubmit={returnData => {
              setShowRequest(false);
              showAlert(
                `Return request ${returnData.returnId} submitted. Refund: ₹${returnData.refundAmount?.toLocaleString('en-IN')}.`,
                'success'
              );
              loadReturns();
            }}
            onClose={() => setShowRequest(false)}
          />
        )}

        {/* Admin review modal */}
        {reviewReturn && (
          <AdminReviewModal
            returnReq={reviewReturn}
            onSubmit={updateData => {
              setReviewReturn(null);
              showAlert(
                `Return ${updateData.returnId} updated to "${updateData.status}".`,
                'success'
              );
              loadReturns();
            }}
            onClose={() => setReviewReturn(null)}
          />
        )}

      </EcommerceLayout>
    </>
  );
}