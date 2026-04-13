// ============================================================
// Payment Gateway Transaction Detail Page
// Full transaction info with timeline, fee breakdown,
// refund history, fraud alert, settlement info
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

function StatusBadge({ status }) {
  const map = {
    success:       { bg: 'var(--green-lt)', color: 'var(--green)', label: 'Success'  },
    failed:        { bg: 'var(--red-lt)',   color: 'var(--red)',   label: 'Failed'   },
    pending:       { bg: '#fef9c3',         color: '#854d0e',      label: 'Pending'  },
  };
  const s = map[status] || { bg: 'var(--bg)', color: 'var(--text3)', label: status };
  return (
    <span style={{
      fontSize:     '0.75rem',
      fontWeight:   600,
      padding:      '3px 10px',
      borderRadius: '20px',
      background:   s.bg,
      color:        s.color,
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
      gap:          '4px',
      fontSize:     '0.78rem',
      fontWeight:   600,
      padding:      '3px 10px',
      borderRadius: '20px',
      background:   s.bg,
      color:        s.color,
    }}>
      {s.icon} {method?.toUpperCase()}
    </span>
  );
}

export default function TransactionDetail() {
  const router = useRouter();
  const { id } = router.query;

  const [txn,     setTxn]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [user,    setUser]    = useState(null);
  const [alert,   setAlert]   = useState('');
  const [alertType,setAlertType] = useState('success');

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_pg_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (id) loadTransaction();
  }, [id]);

  async function loadTransaction() {
    setLoading(true);
    const { ok, data } = await pgApi.getTransaction(id);
    if (ok) setTxn(data.data);
    setLoading(false);
  }

  function showAlert(msg, type = 'success') {
    setAlert(msg);
    setAlertType(type);
    setTimeout(() => setAlert(''), 4000);
  }

  if (loading) {
    return (
      <PaymentLayout
        requiredPage="transaction-detail"
        currentPage="Transaction Detail"
        title="Loading..."
        subtitle=""
      >
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          height:         '300px',
          color:          'var(--text3)',
        }}>
          Loading transaction...
        </div>
      </PaymentLayout>
    );
  }

  if (!txn) {
    return (
      <PaymentLayout
        requiredPage="transaction-detail"
        currentPage="Not Found"
        title="Transaction Not Found"
        subtitle=""
      >
        <div style={{
          textAlign:    'center',
          padding:      '60px',
          background:   'var(--white)',
          borderRadius: '12px',
          border:       '1.5px solid var(--border)',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>💳</div>
          <div style={{
            fontSize:     '1rem',
            fontWeight:   700,
            color:        'var(--text)',
            marginBottom: '16px',
          }}>
            Transaction not found
          </div>
          <button
            onClick={() => router.push('/payment/transactions')}
            style={{
              padding:      '9px 20px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   TEAL,
              color:        '#fff',
              border:       'none',
              borderRadius: '8px',
              cursor:       'pointer',
            }}
          >
            ← Back to Transactions
          </button>
        </div>
      </PaymentLayout>
    );
  }

  const fraudColor =
    txn.fraudScore >= 80 ? '#7f1d1d' :
    txn.fraudScore >= 60 ? 'var(--red)' :
    txn.fraudScore >= 40 ? '#f59e0b'  :
    'var(--green)';

  const fraudBg =
    txn.fraudScore >= 80 ? '#fce7f3' :
    txn.fraudScore >= 60 ? 'var(--red-lt)' :
    txn.fraudScore >= 40 ? '#fef9c3' :
    'var(--green-lt)';

  return (
    <>
      <Head><title>LearnWithDD — {txn.id}</title></Head>
      <PaymentLayout
        requiredPage="transaction-detail"
        currentPage={txn.id}
        title=""
        subtitle=""
        fullWidth
      >
        <div style={{ padding: '28px 36px' }}>

          {/* Breadcrumb */}
          <div style={{
            display:      'flex',
            alignItems:   'center',
            gap:          '6px',
            fontSize:     '0.78rem',
            color:        'var(--text3)',
            marginBottom: '20px',
          }}>
            <span
              onClick={() => router.push('/payment/transactions')}
              style={{ cursor: 'pointer', color: TEAL }}
            >
              Transactions
            </span>
            <span>›</span>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              color:      'var(--text2)',
              fontWeight: 500,
            }}>
              {txn.id}
            </span>
          </div>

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

          {/* ── Top section ──────────────────────────────── */}
          <div style={{
            display:             'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap:                 '16px',
            marginBottom:        '24px',
          }}>

            {/* Transaction overview */}
            <div style={{
              background:     `linear-gradient(135deg, ${TEAL} 0%, #0891b2 100%)`,
              borderRadius:   '12px',
              padding:        '24px',
              color:          '#fff',
            }}>
              <div style={{
                fontSize:     '0.72rem',
                color:        'rgba(255,255,255,0.7)',
                fontWeight:   600,
                marginBottom: '4px',
                textTransform:'uppercase',
              }}>
                Transaction Amount
              </div>
              <div style={{
                fontSize:      '2.2rem',
                fontWeight:    700,
                letterSpacing: '-1px',
                marginBottom:  '12px',
              }}>
                ₹{txn.amount?.toLocaleString('en-IN')}
              </div>
              <div style={{
                display: 'flex',
                gap:     '8px',
                flexWrap:'wrap',
              }}>
                <StatusBadge status={txn.status} />
                <MethodBadge method={txn.method} />
              </div>
              {txn.flagged && (
                <div style={{
                  marginTop:    '10px',
                  padding:      '6px 10px',
                  background:   'rgba(255,0,0,0.2)',
                  borderRadius: '6px',
                  fontSize:     '0.75rem',
                  fontWeight:   600,
                }}>
                  🚨 Flagged: {txn.flagReason}
                </div>
              )}
            </div>

            {/* Customer info */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
            }}>
              <div style={{
                fontSize:      '0.72rem',
                fontWeight:    700,
                color:         'var(--text3)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom:  '14px',
              }}>
                Customer Information
              </div>
              {[
                ['Name',   txn.customerName],
                ['Email',  txn.customerEmail],
                ['Phone',  txn.customerPhone || '—'],
                ['Device', txn.deviceType],
                ['IP',     txn.ipAddress],
              ].map(([k, v]) => (
                <div key={k} style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  padding:        '5px 0',
                  borderBottom:   '1px solid var(--border)',
                  fontSize:       '0.82rem',
                }}>
                  <span style={{ color: 'var(--text3)' }}>{k}</span>
                  <span style={{
                    color:      'var(--text2)',
                    fontWeight: k === 'Name' ? 600 : 400,
                    fontFamily: k === 'IP'
                      ? "'JetBrains Mono', monospace"
                      : 'inherit',
                    fontSize:   k === 'IP' ? '0.75rem' : '0.82rem',
                  }}>
                    {v}
                  </span>
                </div>
              ))}
            </div>

            {/* Fraud score */}
            <div style={{
              background:   fraudBg,
              border:       `1.5px solid ${fraudColor}33`,
              borderRadius: '12px',
              padding:      '20px',
            }}>
              <div style={{
                fontSize:      '0.72rem',
                fontWeight:    700,
                color:         fraudColor,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom:  '10px',
              }}>
                Fraud Risk Analysis
              </div>
              <div style={{
                fontSize:      '3rem',
                fontWeight:    700,
                color:         fraudColor,
                letterSpacing: '-2px',
                lineHeight:    1,
                marginBottom:  '8px',
              }}>
                {txn.fraudScore}
                <span style={{
                  fontSize:   '1rem',
                  fontWeight: 400,
                  color:      `${fraudColor}88`,
                }}>
                  /100
                </span>
              </div>
              <div style={{
                height:       '8px',
                background:   'rgba(255,255,255,0.5)',
                borderRadius: '10px',
                overflow:     'hidden',
                marginBottom: '10px',
              }}>
                <div style={{
                  height:       '100%',
                  width:        `${txn.fraudScore}%`,
                  background:   fraudColor,
                  borderRadius: '10px',
                  transition:   'width 0.8s ease',
                }} />
              </div>
              <div style={{
                fontSize:   '0.82rem',
                fontWeight: 700,
                color:      fraudColor,
              }}>
                {txn.fraudRisk?.label}
              </div>
              {txn.fraudAlert && (
                <div style={{
                  marginTop:  '10px',
                  fontSize:   '0.75rem',
                  color:      fraudColor,
                  fontWeight: 500,
                }}>
                  Alert: {txn.fraudAlert.alertType?.replace(/_/g, ' ')}
                  <br />
                  Status: {txn.fraudAlert.status}
                </div>
              )}
            </div>
          </div>

          {/* ── Main content ──────────────────────────────── */}
          <div style={{
            display:             'grid',
            gridTemplateColumns: '1fr 1fr',
            gap:                 '20px',
            marginBottom:        '24px',
          }}>

            {/* Transaction details */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
            }}>
              <div style={{
                fontSize:      '0.82rem',
                fontWeight:    700,
                color:         'var(--text)',
                marginBottom:  '14px',
                paddingBottom: '10px',
                borderBottom:  '1px solid var(--border)',
              }}>
                Transaction Details
              </div>
              {[
                ['Transaction ID',  txn.id,                true],
                ['Order ID',        txn.orderId,            true],
                ['Gateway Ref',     txn.gatewayRef,         true],
                ['Currency',        txn.currency,           false],
                ['Description',     txn.description,        false],
                ['Merchant',        txn.merchantName,       false],
                ['Settlement',      txn.settlementId || '—',txn.settlementId],
                ['Settlement Status',txn.settlementStatus?.replace(/_/g,' ') || '—', false],
              ].map(([k, v, mono]) => (
                <div key={k} style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  padding:        '7px 0',
                  borderBottom:   '1px solid var(--border)',
                  fontSize:       '0.82rem',
                  gap:            '12px',
                }}>
                  <span style={{
                    color:     'var(--text3)',
                    flexShrink:0,
                  }}>
                    {k}
                  </span>
                  <span style={{
                    color:      'var(--text2)',
                    fontFamily: mono
                      ? "'JetBrains Mono', monospace"
                      : 'inherit',
                    fontSize:   mono ? '0.75rem' : '0.82rem',
                    fontWeight: k === 'Transaction ID' || k === 'Gateway Ref'
                      ? 600
                      : 400,
                    textAlign:  'right',
                    wordBreak:  'break-all',
                  }}>
                    {v}
                  </span>
                </div>
              ))}
            </div>

            {/* Fee breakdown */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
            }}>
              <div style={{
                fontSize:      '0.82rem',
                fontWeight:    700,
                color:         'var(--text)',
                marginBottom:  '14px',
                paddingBottom: '10px',
                borderBottom:  '1px solid var(--border)',
              }}>
                Fee Breakdown
              </div>

              {txn.feeBreakdown && (
                <>
                  {[
                    ['Gross Amount',    `₹${txn.feeBreakdown.grossAmount?.toLocaleString('en-IN')}`,   false],
                    ['Gateway Fee',     `₹${txn.feeBreakdown.gatewayFee?.toLocaleString('en-IN')}`,    true],
                    ['GST on Fee (18%)',`₹${txn.feeBreakdown.gstOnFee?.toLocaleString('en-IN')}`,      true],
                    ['Total Deducted',  `₹${txn.feeBreakdown.totalDeducted?.toLocaleString('en-IN')}`, true],
                  ].map(([k, v, deduction]) => (
                    <div key={k} style={{
                      display:        'flex',
                      justifyContent: 'space-between',
                      padding:        '7px 0',
                      borderBottom:   '1px solid var(--border)',
                      fontSize:       '0.82rem',
                    }}>
                      <span style={{ color: 'var(--text3)' }}>{k}</span>
                      <span style={{
                        color:      deduction ? 'var(--red)' : 'var(--text2)',
                        fontWeight: 500,
                      }}>
                        {deduction ? `-${v}` : v}
                      </span>
                    </div>
                  ))}

                  <div style={{
                    display:        'flex',
                    justifyContent: 'space-between',
                    padding:        '10px 0 0',
                    marginTop:      '4px',
                    fontSize:       '0.9rem',
                    fontWeight:     700,
                  }}>
                    <span style={{ color: 'var(--text)' }}>Net Amount</span>
                    <span style={{ color: TEAL }}>
                      ₹{txn.feeBreakdown.netAmount?.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div style={{
                    marginTop:    '12px',
                    padding:      '10px 12px',
                    background:   '#f0fdfa',
                    borderRadius: '7px',
                    fontSize:     '0.75rem',
                    color:        TEAL,
                    fontWeight:   500,
                  }}>
                    ℹ Gateway charges {txn.method === 'upi' ? '0.5%'
                      : txn.method === 'card' ? '2.5%'
                      : '1.5%'} + 18% GST on fee for {txn.method?.toUpperCase()} payments.
                  </div>
                </>
              )}
            </div>
          </div>

          {/* ── Timeline ─────────────────────────────────── */}
          {txn.timeline && txn.timeline.length > 0 && (
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
              marginBottom: '24px',
            }}>
              <div style={{
                fontSize:      '0.82rem',
                fontWeight:    700,
                color:         'var(--text)',
                marginBottom:  '18px',
                paddingBottom: '10px',
                borderBottom:  '1px solid var(--border)',
              }}>
                Transaction Timeline
              </div>

              <div style={{ position: 'relative' }}>
                {/* Vertical line */}
                <div style={{
                  position:   'absolute',
                  left:       '15px',
                  top:        '8px',
                  bottom:     '8px',
                  width:      '2px',
                  background: 'var(--border)',
                }} />

                {txn.timeline.map((event, i) => {
                  const iconMap = {
                    done:    { icon: '✓', color: 'var(--green)', bg: 'var(--green-lt)' },
                    success: { icon: '✓', color: 'var(--green)', bg: 'var(--green-lt)' },
                    failed:  { icon: '✕', color: 'var(--red)',   bg: 'var(--red-lt)'   },
                    pending: { icon: '⏳', color: '#f59e0b',     bg: '#fef9c3'          },
                    warning: { icon: '⚠', color: 'var(--red)',   bg: 'var(--red-lt)'   },
                  };
                  const s = iconMap[event.status] || iconMap.pending;

                  return (
                    <div
                      key={i}
                      style={{
                        display:      'flex',
                        gap:          '16px',
                        marginBottom: i < txn.timeline.length - 1 ? '20px' : 0,
                        position:     'relative',
                      }}
                    >
                      {/* Dot */}
                      <div style={{
                        width:          '32px',
                        height:         '32px',
                        borderRadius:   '50%',
                        background:     s.bg,
                        display:        'flex',
                        alignItems:     'center',
                        justifyContent: 'center',
                        fontSize:       '0.78rem',
                        fontWeight:     700,
                        color:          s.color,
                        flexShrink:     0,
                        border:         `2px solid ${s.color}44`,
                        zIndex:         1,
                      }}>
                        {s.icon}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, paddingTop: '4px' }}>
                        <div style={{
                          display:        'flex',
                          justifyContent: 'space-between',
                          alignItems:     'flex-start',
                          marginBottom:   '3px',
                        }}>
                          <div style={{
                            fontSize:   '0.875rem',
                            fontWeight: 700,
                            color:      'var(--text)',
                          }}>
                            {event.event}
                          </div>
                          <div style={{
                            fontSize:   '0.72rem',
                            color:      'var(--text3)',
                            whiteSpace: 'nowrap',
                            marginLeft: '12px',
                          }}>
                            {new Date(event.timestamp).toLocaleString(
                              'en-IN',
                              {
                                day:    'numeric',
                                month:  'short',
                                hour:   '2-digit',
                                minute: '2-digit',
                              }
                            )}
                          </div>
                        </div>
                        <div style={{
                          fontSize:   '0.78rem',
                          color:      'var(--text2)',
                          lineHeight: 1.5,
                        }}>
                          {event.note}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Refunds ───────────────────────────────────── */}
          {txn.refunds && txn.refunds.length > 0 && (
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              overflow:     'hidden',
              marginBottom: '24px',
            }}>
              <div style={{
                padding:     '14px 20px',
                borderBottom:'1px solid var(--border)',
                fontSize:    '0.82rem',
                fontWeight:  700,
                color:       'var(--text)',
              }}>
                Refund History ({txn.refunds.length})
              </div>
              {txn.refunds.map((r, i) => (
                <div key={r.id} style={{
                  padding:     '14px 20px',
                  borderBottom:i < txn.refunds.length - 1
                    ? '1px solid var(--border)'
                    : 'none',
                  display:     'flex',
                  justifyContent:'space-between',
                  alignItems:  'flex-start',
                }}>
                  <div>
                    <div style={{
                      display:      'flex',
                      alignItems:   'center',
                      gap:          '8px',
                      marginBottom: '4px',
                    }}>
                      <span style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize:   '0.78rem',
                        fontWeight: 600,
                        color:      TEAL,
                      }}>
                        {r.id}
                      </span>
                      <span style={{
                        fontSize:      '0.7rem',
                        fontWeight:    600,
                        padding:       '1px 7px',
                        borderRadius:  '20px',
                        background:    r.status === 'approved'
                          ? 'var(--green-lt)'
                          : r.status === 'pending'
                            ? '#fef9c3'
                            : 'var(--red-lt)',
                        color:         r.status === 'approved'
                          ? 'var(--green)'
                          : r.status === 'pending'
                            ? '#854d0e'
                            : 'var(--red)',
                        textTransform: 'capitalize',
                      }}>
                        {r.status}
                      </span>
                      <span style={{
                        fontSize:      '0.7rem',
                        fontWeight:    600,
                        padding:       '1px 7px',
                        borderRadius:  '20px',
                        background:    '#eef2ff',
                        color:         '#4f46e5',
                        textTransform: 'capitalize',
                      }}>
                        {r.type}
                      </span>
                    </div>
                    <div style={{
                      fontSize: '0.78rem',
                      color:    'var(--text3)',
                    }}>
                      {r.reason?.slice(0, 80)}{r.reason?.length > 80 ? '...' : ''}
                    </div>
                    {r.adminRemarks && (
                      <div style={{
                        fontSize:  '0.75rem',
                        color:     'var(--text3)',
                        marginTop: '2px',
                        fontStyle: 'italic',
                      }}>
                        Admin: {r.adminRemarks}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{
                      fontSize:   '0.9rem',
                      fontWeight: 700,
                      color:      'var(--text)',
                    }}>
                      ₹{r.amount?.toLocaleString('en-IN')}
                    </div>
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                    }}>
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Settlement info ───────────────────────────── */}
          {txn.settlement && (
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
              marginBottom: '24px',
            }}>
              <div style={{
                fontSize:      '0.82rem',
                fontWeight:    700,
                color:         'var(--text)',
                marginBottom:  '14px',
                paddingBottom: '10px',
                borderBottom:  '1px solid var(--border)',
                display:       'flex',
                justifyContent:'space-between',
                alignItems:    'center',
              }}>
                <span>Settlement Information</span>
                <span style={{
                  fontSize:      '0.7rem',
                  fontWeight:    600,
                  padding:       '2px 8px',
                  borderRadius:  '20px',
                  background:    txn.settlement.status === 'settled'
                    ? 'var(--green-lt)'
                    : '#fef9c3',
                  color:         txn.settlement.status === 'settled'
                    ? 'var(--green)'
                    : '#854d0e',
                  textTransform: 'capitalize',
                }}>
                  {txn.settlement.status}
                </span>
              </div>

              <div style={{
                display:             'grid',
                gridTemplateColumns: '1fr 1fr',
                gap:                 '10px',
              }}>
                {[
                  ['Settlement ID',  txn.settlement.id],
                  ['Batch Date',     txn.settlement.batchDate],
                  ['UTR Number',     txn.settlement.utrNumber || 'Pending'],
                  ['Gross Amount',   `₹${txn.settlement.grossAmount?.toLocaleString('en-IN')}`],
                  ['Gateway Fee',    `₹${txn.settlement.gatewayFee?.toLocaleString('en-IN')}`],
                  ['Net Amount',     `₹${txn.settlement.netAmount?.toLocaleString('en-IN')}`],
                ].map(([k, v]) => (
                  <div key={k} style={{
                    background:   'var(--bg)',
                    borderRadius: '7px',
                    padding:      '10px 12px',
                  }}>
                    <div style={{
                      fontSize:      '0.68rem',
                      color:         'var(--text3)',
                      fontWeight:    600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.4px',
                      marginBottom:  '3px',
                    }}>
                      {k}
                    </div>
                    <div style={{
                      fontSize:   '0.875rem',
                      fontWeight: 600,
                      color:      k === 'Net Amount' ? TEAL : 'var(--text)',
                      fontFamily: k === 'Settlement ID' || k === 'UTR Number'
                        ? "'JetBrains Mono', monospace"
                        : 'inherit',
                    }}>
                      {v}
                    </div>
                  </div>
                ))}
              </div>

              {txn.settlement.status === 'settled' && (
                <div style={{
                  marginTop:    '12px',
                  padding:      '10px 14px',
                  background:   '#f0fdfa',
                  border:       '1px solid #ccfbf1',
                  borderRadius: '8px',
                  fontSize:     '0.78rem',
                  color:        TEAL,
                  fontWeight:   500,
                }}>
                  ✓ Settled on{' '}
                  {new Date(txn.settlement.settledAt).toLocaleString(
                    'en-IN',
                    { day: 'numeric', month: 'long', year: 'numeric' }
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── Action buttons ────────────────────────────── */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => router.push('/payment/transactions')}
              style={{
                padding:      '10px 20px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.875rem',
                fontWeight:   600,
                background:   'var(--white)',
                color:        'var(--text2)',
                border:       '1.5px solid var(--border2)',
                borderRadius: '8px',
                cursor:       'pointer',
              }}
            >
              ← Back to Transactions
            </button>

            {txn.canRefund && user?.role === 'merchant' && (
              <button
                onClick={() => router.push('/payment/refunds')}
                style={{
                  padding:      '10px 20px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.875rem',
                  fontWeight:   600,
                  background:   '#eef2ff',
                  color:        '#4f46e5',
                  border:       '1.5px solid #e0e7ff',
                  borderRadius: '8px',
                  cursor:       'pointer',
                }}
              >
                ↩ Request Refund
              </button>
            )}

            {txn.fraudAlert && user?.role === 'admin' && (
              <button
                onClick={() => router.push('/payment/fraud-alerts')}
                style={{
                  padding:      '10px 20px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.875rem',
                  fontWeight:   600,
                  background:   'var(--red-lt)',
                  color:        'var(--red)',
                  border:       '1.5px solid #fecaca',
                  borderRadius: '8px',
                  cursor:       'pointer',
                }}
              >
                🚨 Review Fraud Alert
              </button>
            )}

            {txn.settlement && (
              <button
                onClick={() => router.push('/payment/settlements')}
                style={{
                  padding:      '10px 20px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.875rem',
                  fontWeight:   600,
                  background:   '#f0fdfa',
                  color:        TEAL,
                  border:       '1.5px solid #ccfbf1',
                  borderRadius: '8px',
                  cursor:       'pointer',
                }}
              >
                🏦 View Settlement
              </button>
            )}
          </div>

        </div>
      </PaymentLayout>
    </>
  );
}