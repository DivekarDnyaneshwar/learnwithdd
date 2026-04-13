// ============================================================
// E-Commerce Order History Page
// Customer: see own orders, cancel, view details
// Admin: see all orders, update status, filter by status
// BUG: order total shows wrong currency for large amounts
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

// ── Status badge ───────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    pending:    { bg: '#fef9c3',         color: '#854d0e',       label: 'Pending'    },
    processing: { bg: '#dbeafe',         color: '#1e40af',       label: 'Processing' },
    shipped:    { bg: '#e0e7ff',         color: INDIGO,          label: 'Shipped'    },
    delivered:  { bg: 'var(--green-lt)', color: 'var(--green)',  label: 'Delivered'  },
    completed:  { bg: 'var(--green-lt)', color: 'var(--green)',  label: 'Completed'  },
    cancelled:  { bg: 'var(--red-lt)',   color: 'var(--red)',    label: 'Cancelled'  },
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
      textTransform: 'capitalize',
      whiteSpace:    'nowrap',
    }}>
      {s.label}
    </span>
  );
}

// ── Order detail panel ─────────────────────────────────────
function OrderDetail({
  order,
  onClose,
  onCancel,
  onStatusUpdate,
  isAdmin,
}) {
  const [cancelMode,     setCancelMode]     = useState(false);
  const [cancelReason,   setCancelReason]   = useState('');
  const [cancelError,    setCancelError]    = useState('');
  const [cancelling,     setCancelling]     = useState(false);
  const [newStatus,      setNewStatus]      = useState('');
  const [statusNote,     setStatusNote]     = useState('');
  const [trackingNum,    setTrackingNum]    = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError,    setStatusError]    = useState('');

  const STATUS_TRANSITIONS = {
    pending:    ['processing', 'cancelled'],
    processing: ['shipped',    'cancelled'],
    shipped:    ['delivered'],
    delivered:  ['completed'],
    completed:  [],
    cancelled:  [],
  };

  async function doCancel() {
    setCancelError('');
    if (!cancelReason.trim()) {
      setCancelError('Cancellation reason is required.');
      return;
    }
    if (cancelReason.trim().length < 10) {
      setCancelError('Please provide a detailed reason (min 10 characters).');
      return;
    }

    setCancelling(true);
    const { ok, data } = await ecApi.cancelOrder(
      order.id,
      { reason: cancelReason.trim() }
    );
    setCancelling(false);

    if (!ok) {
      setCancelError(
        data.errors?.[0]?.message || data.message
      );
      return;
    }

    onCancel(data.data);
  }

  async function doStatusUpdate() {
    setStatusError('');
    if (!newStatus) {
      setStatusError('Please select a new status.');
      return;
    }

    setUpdatingStatus(true);
    const { ok, data } = await ecApi.updateOrderStatus(order.id, {
      status:         newStatus,
      note:           statusNote.trim() || undefined,
      trackingNumber: trackingNum.trim() || undefined,
    });
    setUpdatingStatus(false);

    if (!ok) {
      setStatusError(
        data.errors?.[0]?.message || data.message
      );
      return;
    }

    onStatusUpdate(data.data);
  }

  const allowedNext = STATUS_TRANSITIONS[order.status] || [];

  return (
    <div style={{
      position:   'fixed',
      inset:      0,
      background: 'rgba(0,0,0,0.5)',
      zIndex:     1000,
      display:    'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding:    '20px',
    }}>
      <div style={{
        background:   'var(--white)',
        borderRadius: '14px',
        padding:      '28px',
        width:        '100%',
        maxWidth:     '640px',
        maxHeight:    '90vh',
        overflow:     'auto',
      }}>

        {/* Header */}
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'flex-start',
          marginBottom:   '20px',
          paddingBottom:  '16px',
          borderBottom:   '1px solid var(--border)',
        }}>
          <div>
            <div style={{
              fontFamily:   "'JetBrains Mono', monospace",
              fontSize:     '0.78rem',
              color:        'var(--text3)',
              marginBottom: '4px',
            }}>
              {order.id}
            </div>
            <div style={{
              fontSize:   '1.1rem',
              fontWeight: 700,
              color:      'var(--text)',
              marginBottom:'6px',
            }}>
              {order.orderNumber}
            </div>
            <div style={{
              display:   'flex',
              gap:       '8px',
              alignItems:'center',
            }}>
              <StatusBadge status={order.status} />
              <span style={{
                fontSize: '0.75rem',
                color:    'var(--text3)',
              }}>
                {new Date(order.createdAt).toLocaleDateString(
                  'en-IN',
                  {
                    day:   'numeric',
                    month: 'long',
                    year:  'numeric',
                  }
                )}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border:     'none',
              fontSize:   '1.2rem',
              cursor:     'pointer',
              color:      'var(--text3)',
              padding:    '4px',
            }}
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize:     '0.78rem',
            fontWeight:   700,
            color:        'var(--text3)',
            textTransform:'uppercase',
            letterSpacing:'0.4px',
            marginBottom: '10px',
          }}>
            Items
          </div>
          {order.items.map((item, i) => (
            <div
              key={item.productId}
              style={{
                display:     'flex',
                gap:         '12px',
                alignItems:  'center',
                padding:     '10px 0',
                borderBottom:i < order.items.length - 1
                  ? '1px solid var(--border)'
                  : 'none',
              }}
            >
              <div style={{
                width:          '40px',
                height:         '40px',
                background:     'var(--bg)',
                borderRadius:   '7px',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                fontSize:       '1.2rem',
                border:         '1px solid var(--border)',
                flexShrink:     0,
              }}>
                {item.image || '📦'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize:   '0.855rem',
                  fontWeight: 600,
                  color:      'var(--text)',
                }}>
                  {item.productName}
                </div>
                <div style={{
                  fontSize: '0.72rem',
                  color:    'var(--text3)',
                }}>
                  Qty: {item.quantity} ×
                  ₹{item.price.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{
                fontSize:   '0.875rem',
                fontWeight: 700,
                color:      'var(--text)',
              }}>
                ₹{item.subtotal.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>

        {/* Price summary */}
        <div style={{
          background:   'var(--bg)',
          borderRadius: '8px',
          padding:      '12px 14px',
          marginBottom: '16px',
          fontSize:     '0.82rem',
        }}>
          {[
            ['Subtotal',       `₹${order.subtotal?.toLocaleString('en-IN')}`],
            order.couponCode && [
              `Coupon (${order.couponCode})`,
              `-₹${order.couponDiscount?.toLocaleString('en-IN')}`,
            ],
            ['Shipping',       order.shippingCharge === 0
              ? 'FREE'
              : `₹${order.shippingCharge}`],
            ['Tax (GST)',      `₹${order.tax?.toLocaleString('en-IN')}`],
          ].filter(Boolean).map(([k, v]) => (
            <div
              key={k}
              style={{
                display:        'flex',
                justifyContent: 'space-between',
                padding:        '4px 0',
                color:          'var(--text2)',
              }}
            >
              <span>{k}</span>
              <span style={{ fontWeight: 500 }}>{v}</span>
            </div>
          ))}
          <div style={{
            display:        'flex',
            justifyContent: 'space-between',
            paddingTop:     '8px',
            marginTop:      '4px',
            borderTop:      '1px solid var(--border)',
            fontSize:       '0.9rem',
            fontWeight:     700,
            color:          'var(--text)',
          }}>
            <span>Total</span>
            {/* BUG: large amounts show wrong symbol — intentional */}
            <span style={{ color: INDIGO }}>
              {order.totalAmount > 100000
                ? `$${order.totalAmount.toLocaleString('en-IN')}`
                : `₹${order.totalAmount?.toLocaleString('en-IN')}`}
            </span>
          </div>

          {order.totalAmount > 100000 && (
            <div style={{
              fontSize:   '0.72rem',
              color:      'var(--red)',
              marginTop:  '4px',
              fontWeight: 500,
            }}>
              ⚠ Bug: Currency symbol shows $ instead of ₹
              for amounts over ₹1,00,000
            </div>
          )}
        </div>

        {/* Shipping address */}
        {order.shippingAddress && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              fontSize:     '0.78rem',
              fontWeight:   700,
              color:        'var(--text3)',
              textTransform:'uppercase',
              letterSpacing:'0.4px',
              marginBottom: '8px',
            }}>
              Shipping Address
            </div>
            <div style={{
              fontSize:   '0.82rem',
              color:      'var(--text2)',
              lineHeight: 1.7,
              padding:    '10px 12px',
              background: 'var(--bg)',
              borderRadius:'7px',
            }}>
              <strong style={{ color: 'var(--text)' }}>
                {order.shippingAddress.fullName}
              </strong>
              <br />
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 &&
                `, ${order.shippingAddress.line2}`}
              <br />
              {order.shippingAddress.city},{' '}
              {order.shippingAddress.state} —{' '}
              {order.shippingAddress.pin}
              <br />
              📞 {order.shippingAddress.phone}
            </div>
          </div>
        )}

        {/* Status history */}
        {order.statusHistory?.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              fontSize:     '0.78rem',
              fontWeight:   700,
              color:        'var(--text3)',
              textTransform:'uppercase',
              letterSpacing:'0.4px',
              marginBottom: '8px',
            }}>
              Status History
            </div>
            <div style={{
              display:       'flex',
              flexDirection: 'column',
              gap:           '6px',
            }}>
              {[...order.statusHistory]
                .reverse()
                .map((h, i) => (
                  <div
                    key={i}
                    style={{
                      display:    'flex',
                      gap:        '10px',
                      alignItems: 'flex-start',
                      fontSize:   '0.78rem',
                    }}
                  >
                    <div style={{
                      width:          '8px',
                      height:         '8px',
                      borderRadius:   '50%',
                      background:     i === 0 ? INDIGO : 'var(--border2)',
                      marginTop:      '5px',
                      flexShrink:     0,
                    }} />
                    <div>
                      <div style={{
                        fontWeight:    600,
                        color:         'var(--text)',
                        textTransform: 'capitalize',
                      }}>
                        {h.status}
                      </div>
                      <div style={{ color: 'var(--text3)' }}>
                        {h.note}
                      </div>
                      <div style={{
                        color:     'var(--text3)',
                        fontSize:  '0.72rem',
                        marginTop: '1px',
                      }}>
                        {new Date(h.timestamp).toLocaleString(
                          'en-IN'
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ── Admin: update status ──────────────────────── */}
        {isAdmin && allowedNext.length > 0 && (
          <div style={{
            background:   '#eef2ff',
            border:       '1px solid #e0e7ff',
            borderRadius: '10px',
            padding:      '16px',
            marginBottom: '16px',
          }}>
            <div style={{
              fontSize:     '0.82rem',
              fontWeight:   700,
              color:        INDIGO,
              marginBottom: '12px',
            }}>
              Update Order Status
            </div>

            {statusError && (
              <div style={{
                padding:      '6px 10px',
                borderRadius: '6px',
                background:   'var(--red-lt)',
                color:        'var(--red)',
                fontSize:     '0.75rem',
                marginBottom: '10px',
              }}>
                ⚠ {statusError}
              </div>
            )}

            <div style={{ marginBottom: '10px' }}>
              <label style={{
                display:      'block',
                fontSize:     '0.78rem',
                fontWeight:   600,
                color:        'var(--text)',
                marginBottom: '5px',
              }}>
                New Status
              </label>
              <select
                data-testid="select-new-status"
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
                style={{
                  width:        '100%',
                  padding:      '8px 10px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.855rem',
                  border:       '1.5px solid var(--border2)',
                  borderRadius: '7px',
                  background:   'var(--white)',
                  cursor:       'pointer',
                  outline:      'none',
                }}
              >
                <option value="">Select status</option>
                {allowedNext.map(s => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {newStatus === 'shipped' && (
              <div style={{ marginBottom: '10px' }}>
                <label style={{
                  display:      'block',
                  fontSize:     '0.78rem',
                  fontWeight:   600,
                  color:        'var(--text)',
                  marginBottom: '5px',
                }}>
                  Tracking Number (optional)
                </label>
                <input
                  data-testid="input-tracking"
                  type="text"
                  placeholder="e.g. BD123456789IN"
                  value={trackingNum}
                  onChange={e => setTrackingNum(e.target.value)}
                  style={{
                    width:        '100%',
                    padding:      '8px 10px',
                    fontFamily:   "'JetBrains Mono', monospace",
                    fontSize:     '0.855rem',
                    border:       '1.5px solid var(--border2)',
                    borderRadius: '7px',
                    background:   'var(--white)',
                    outline:      'none',
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: '12px' }}>
              <label style={{
                display:      'block',
                fontSize:     '0.78rem',
                fontWeight:   600,
                color:        'var(--text)',
                marginBottom: '5px',
              }}>
                Note (optional)
              </label>
              <input
                data-testid="input-status-note"
                type="text"
                placeholder="Add a note for this status change"
                value={statusNote}
                onChange={e => setStatusNote(e.target.value)}
                style={{
                  width:        '100%',
                  padding:      '8px 10px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.855rem',
                  border:       '1.5px solid var(--border2)',
                  borderRadius: '7px',
                  background:   'var(--white)',
                  outline:      'none',
                }}
              />
            </div>

            <button
              data-testid="btn-update-status"
              onClick={doStatusUpdate}
              disabled={updatingStatus}
              style={{
                padding:      '8px 18px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.82rem',
                fontWeight:   600,
                background:   updatingStatus ? '#a5b4fc' : INDIGO,
                color:        '#fff',
                border:       'none',
                borderRadius: '7px',
                cursor:       updatingStatus
                  ? 'not-allowed'
                  : 'pointer',
              }}
            >
              {updatingStatus ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        )}

        {/* ── Customer: cancel order ────────────────────── */}
        {!isAdmin && order.isCancellable && (
          <div style={{
            background:   '#fef2f2',
            border:       '1px solid #fecaca',
            borderRadius: '10px',
            padding:      '16px',
            marginBottom: '16px',
          }}>
            {!cancelMode ? (
              <button
                data-testid="btn-cancel-order"
                onClick={() => setCancelMode(true)}
                style={{
                  padding:      '8px 16px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.82rem',
                  fontWeight:   600,
                  background:   'var(--red-lt)',
                  color:        'var(--red)',
                  border:       '1px solid #fecaca',
                  borderRadius: '7px',
                  cursor:       'pointer',
                }}
              >
                Cancel Order
              </button>
            ) : (
              <>
                <div style={{
                  fontSize:     '0.82rem',
                  fontWeight:   700,
                  color:        'var(--red)',
                  marginBottom: '10px',
                }}>
                  Cancel Order — {order.orderNumber}
                </div>
                {cancelError && (
                  <div style={{
                    padding:      '6px 10px',
                    borderRadius: '6px',
                    background:   'var(--red-lt)',
                    color:        'var(--red)',
                    fontSize:     '0.75rem',
                    marginBottom: '10px',
                    border:       '1px solid #fecaca',
                  }}>
                    ⚠ {cancelError}
                  </div>
                )}
                <textarea
                  data-testid="input-cancel-reason"
                  placeholder="Please provide a reason for cancellation (min 10 characters)"
                  value={cancelReason}
                  onChange={e => {
                    setCancelReason(e.target.value);
                    setCancelError('');
                  }}
                  rows={3}
                  style={{
                    width:        '100%',
                    padding:      '8px 10px',
                    fontFamily:   "'Inter', sans-serif",
                    fontSize:     '0.855rem',
                    border:       `1.5px solid ${
                      cancelError ? 'var(--red)' : 'var(--border2)'
                    }`,
                    borderRadius: '7px',
                    background:   'var(--white)',
                    outline:      'none',
                    resize:       'vertical',
                    marginBottom: '10px',
                  }}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    data-testid="btn-confirm-cancel"
                    onClick={doCancel}
                    disabled={cancelling}
                    style={{
                      padding:      '7px 16px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      background:   cancelling
                        ? 'var(--border2)'
                        : 'var(--red)',
                      color:        '#fff',
                      border:       'none',
                      borderRadius: '7px',
                      cursor:       cancelling
                        ? 'not-allowed'
                        : 'pointer',
                    }}
                  >
                    {cancelling
                      ? 'Cancelling...'
                      : 'Confirm Cancellation'}
                  </button>
                  <button
                    onClick={() => {
                      setCancelMode(false);
                      setCancelReason('');
                      setCancelError('');
                    }}
                    style={{
                      padding:      '7px 14px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      background:   'var(--white)',
                      color:        'var(--text2)',
                      border:       '1px solid var(--border2)',
                      borderRadius: '7px',
                      cursor:       'pointer',
                    }}
                  >
                    Keep Order
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        <button
          onClick={onClose}
          style={{
            width:        '100%',
            padding:      '9px',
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
          Close
        </button>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────
export default function OrderHistory() {
  const router = useRouter();

  const [orders,       setOrders]       = useState([]);
  const [pagination,   setPagination]   = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page,         setPage]         = useState(1);
  const [selectedOrder,setSelectedOrder]= useState(null);
  const [user,         setUser]         = useState(null);
  const [alert,        setAlert]        = useState('');
  const [alertType,    setAlertType]    = useState('success');

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_ec_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [statusFilter, page]);

  async function loadOrders() {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    params.set('page',  String(page));
    params.set('limit', '10');

    const { ok, data } = await ecApi.getOrders(params.toString());
    if (ok) {
      setOrders(data.data.orders);
      setPagination(data.data.pagination);
    }
    setLoading(false);
  }

  function showAlert(msg, type = 'success') {
    setAlert(msg);
    setAlertType(type);
    setTimeout(() => setAlert(''), 4000);
  }

  function handleCancelled(cancelData) {
    setSelectedOrder(null);
    showAlert(
      `Order ${cancelData.orderNumber} cancelled. ${cancelData.refundMessage}`,
      'success'
    );
    loadOrders();
  }

  function handleStatusUpdated(updateData) {
    setSelectedOrder(null);
    showAlert(
      `Order updated to "${updateData.status}".`,
      'success'
    );
    loadOrders();
  }

  const isAdmin = user?.role === 'admin';

  const STATUS_FILTERS = [
    { id: 'all',        label: 'All Orders' },
    { id: 'pending',    label: 'Pending'    },
    { id: 'processing', label: 'Processing' },
    { id: 'shipped',    label: 'Shipped'    },
    { id: 'delivered',  label: 'Delivered'  },
    { id: 'completed',  label: 'Completed'  },
    { id: 'cancelled',  label: 'Cancelled'  },
  ];

  return (
    <>
      <Head>
        <title>
          LearnWithDD — {isAdmin ? 'All Orders' : 'My Orders'}
        </title>
      </Head>
      <EcommerceLayout
        requiredPage="order-history"
        currentPage={isAdmin ? 'All Orders' : 'My Orders'}
        title={isAdmin ? 'Order Management' : 'My Orders'}
        subtitle={isAdmin
          ? 'View and manage all customer orders'
          : 'Track and manage your orders'}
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

        {/* Bug note */}
        <div style={{
          padding:      '8px 12px',
          borderRadius: '7px',
          background:   '#fef9c3',
          border:       '1px solid #fde047',
          fontSize:     '0.75rem',
          color:        '#854d0e',
          marginBottom: '16px',
          maxWidth:     '600px',
        }}>
          <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
          {' '}Order totals over ₹1,00,000 show $ instead of ₹.
        </div>

        {/* Status filter tabs */}
        <div style={{
          display:      'flex',
          gap:          '6px',
          flexWrap:     'wrap',
          marginBottom: '20px',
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
                padding:      '6px 14px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.78rem',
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
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Orders table */}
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
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div style={{
              padding:   '60px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize:     '3rem',
                marginBottom: '12px',
              }}>
                🧾
              </div>
              <div style={{
                fontSize:     '1rem',
                fontWeight:   700,
                color:        'var(--text)',
                marginBottom: '8px',
              }}>
                No orders found
              </div>
              <div style={{
                fontSize:     '0.875rem',
                color:        'var(--text3)',
                marginBottom: '20px',
              }}>
                {statusFilter !== 'all'
                  ? `No ${statusFilter} orders.`
                  : 'You have not placed any orders yet.'}
              </div>
              {!isAdmin && (
                <button
                  onClick={() => router.push('/ecommerce/products')}
                  style={{
                    padding:      '9px 20px',
                    fontFamily:   "'Inter', sans-serif",
                    fontSize:     '0.875rem',
                    fontWeight:   600,
                    background:   INDIGO,
                    color:        '#fff',
                    border:       'none',
                    borderRadius: '8px',
                    cursor:       'pointer',
                  }}
                >
                  Start Shopping
                </button>
              )}
            </div>
          ) : (
            <>
              <table
                data-testid="orders-table"
                style={{
                  width:          '100%',
                  borderCollapse: 'collapse',
                }}
              >
                <thead>
                  <tr>
                    {[
                      'Order',
                      isAdmin ? 'Customer' : null,
                      'Items',
                      'Date',
                      'Total',
                      'Payment',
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
                  {orders.map((order, i) => (
                    <tr
                      key={order.id}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{
                        padding:     '13px 16px',
                        borderBottom:i < orders.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <div style={{
                          fontFamily:   "'JetBrains Mono', monospace",
                          fontSize:     '0.78rem',
                          fontWeight:   600,
                          color:        INDIGO,
                          marginBottom: '2px',
                        }}>
                          {order.orderNumber}
                        </div>
                        <div style={{
                          fontSize: '0.7rem',
                          color:    'var(--text3)',
                        }}>
                          {order.id}
                        </div>
                      </td>

                      {isAdmin && (
                        <td style={{
                          padding:     '13px 16px',
                          fontSize:    '0.82rem',
                          color:       'var(--text2)',
                          borderBottom:i < orders.length - 1
                            ? '1px solid var(--border)'
                            : 'none',
                        }}>
                          <div style={{ fontWeight: 600 }}>
                            {order.customerName}
                          </div>
                          <div style={{
                            fontSize: '0.72rem',
                            color:    'var(--text3)',
                          }}>
                            {order.customerEmail}
                          </div>
                        </td>
                      )}

                      <td style={{
                        padding:     '13px 16px',
                        fontSize:    '0.82rem',
                        color:       'var(--text2)',
                        borderBottom:i < orders.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        {order.items?.length} item(s)
                      </td>

                      <td style={{
                        padding:     '13px 16px',
                        fontSize:    '0.82rem',
                        color:       'var(--text2)',
                        borderBottom:i < orders.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        {new Date(order.createdAt)
                          .toLocaleDateString('en-IN', {
                            day:   'numeric',
                            month: 'short',
                            year:  'numeric',
                          })}
                      </td>

                      <td style={{
                        padding:     '13px 16px',
                        fontSize:    '0.875rem',
                        fontWeight:  700,
                        borderBottom:i < orders.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        {/* BUG: wrong symbol for > 1,00,000 */}
                        <span style={{
                          color: order.totalAmount > 100000
                            ? 'var(--red)'
                            : 'var(--text)',
                        }}>
                          {order.totalAmount > 100000
                            ? `$${order.totalAmount
                                .toLocaleString('en-IN')}`
                            : `₹${order.totalAmount
                                .toLocaleString('en-IN')}`}
                        </span>
                      </td>

                      <td style={{
                        padding:       '13px 16px',
                        fontSize:      '0.78rem',
                        color:         'var(--text2)',
                        borderBottom:  i < orders.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        textTransform: 'uppercase',
                      }}>
                        {order.paymentMode}
                      </td>

                      <td style={{
                        padding:     '13px 16px',
                        borderBottom:i < orders.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <StatusBadge status={order.status} />
                      </td>

                      <td style={{
                        padding:     '13px 16px',
                        borderBottom:i < orders.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <button
                          data-testid={`btn-view-order-${order.id}`}
                          onClick={async () => {
                            const { ok, data } = await ecApi
                              .getOrder(order.id);
                            if (ok) setSelectedOrder(data.data);
                          }}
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
                          View →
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

        {/* Order detail modal */}
        {selectedOrder && (
          <OrderDetail
            order={selectedOrder}
            isAdmin={isAdmin}
            onClose={() => setSelectedOrder(null)}
            onCancel={handleCancelled}
            onStatusUpdate={handleStatusUpdated}
          />
        )}

      </EcommerceLayout>
    </>
  );
}