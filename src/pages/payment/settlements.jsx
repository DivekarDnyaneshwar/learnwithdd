// ============================================================
// Payment Gateway Settlements Page
// Merchant: view own settlement batches and details
// Admin: view all merchant settlements
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

// ── Settlement status badge ────────────────────────────────
function SettlementBadge({ status }) {
  const map = {
    settled: { bg: 'var(--green-lt)', color: 'var(--green)', label: 'Settled' },
    pending: { bg: '#fef9c3',         color: '#854d0e',      label: 'Pending' },
    on_hold: { bg: 'var(--red-lt)',   color: 'var(--red)',   label: 'On Hold' },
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

// ── Settlement detail panel ────────────────────────────────
function SettlementDetail({ stl, onClose }) {
  if (!stl) return null;

  return (
    <div style={{
      position:   'fixed',
      right:      0,
      top:        0,
      bottom:     0,
      width:      '460px',
      background: 'var(--white)',
      borderLeft: '1px solid var(--border)',
      zIndex:     500,
      overflow:   'auto',
      padding:    '24px',
      boxShadow:  '-4px 0 20px rgba(0,0,0,0.1)',
    }}>

      {/* Header */}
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
            {stl.id}
          </div>
          <div style={{
            fontSize:  '1rem',
            fontWeight:700,
            color:     'var(--text)',
          }}>
            Settlement — {stl.batchDate}
          </div>
          <div style={{
            display:   'flex',
            gap:       '8px',
            marginTop: '6px',
          }}>
            <SettlementBadge status={stl.status} />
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
          }}
        >
          ✕
        </button>
      </div>

      {/* Amount summary */}
      <div style={{
        background:    `linear-gradient(135deg, ${TEAL} 0%, #0891b2 100%)`,
        borderRadius:  '10px',
        padding:       '18px',
        marginBottom:  '16px',
        color:         '#fff',
      }}>
        <div style={{
          fontSize:   '0.72rem',
          color:      'rgba(255,255,255,0.7)',
          fontWeight: 600,
          marginBottom:'4px',
        }}>
          Net Settlement Amount
        </div>
        <div style={{
          fontSize:      '1.8rem',
          fontWeight:    700,
          letterSpacing: '-0.5px',
        }}>
          ₹{stl.netAmount?.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
          })}
        </div>
        <div style={{
          fontSize:   '0.75rem',
          color:      'rgba(255,255,255,0.6)',
          marginTop:  '4px',
        }}>
          {stl.transactionCount} transaction(s) in this batch
        </div>
      </div>

      {/* Fee breakdown */}
      <div style={{
        background:   'var(--bg)',
        borderRadius: '8px',
        padding:      '14px',
        marginBottom: '16px',
      }}>
        <div style={{
          fontSize:      '0.72rem',
          fontWeight:    700,
          color:         'var(--text3)',
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
          marginBottom:  '10px',
        }}>
          Fee Breakdown
        </div>
        {[
          ['Gross Amount',     `₹${stl.grossAmount?.toLocaleString('en-IN')}`,      false],
          ['Gateway Fee',      `-₹${stl.gatewayFee?.toLocaleString('en-IN')}`,      true],
          ['GST on Fee (18%)', `-₹${stl.gstOnFee?.toLocaleString('en-IN')}`,        true],
          ['Net Amount',       `₹${stl.netAmount?.toLocaleString('en-IN')}`,         false],
        ].map(([k, v, deduction]) => (
          <div key={k} style={{
            display:        'flex',
            justifyContent: 'space-between',
            padding:        '5px 0',
            borderBottom:   k !== 'Net Amount'
              ? '1px solid var(--border)'
              : 'none',
            fontSize:       k === 'Net Amount' ? '0.9rem' : '0.82rem',
            fontWeight:     k === 'Net Amount' ? 700 : 400,
          }}>
            <span style={{ color: 'var(--text3)' }}>{k}</span>
            <span style={{
              color: deduction
                ? 'var(--red)'
                : k === 'Net Amount'
                  ? TEAL
                  : 'var(--text2)',
            }}>
              {v}
            </span>
          </div>
        ))}
      </div>

      {/* Bank details */}
      <div style={{
        background:   'var(--bg)',
        borderRadius: '8px',
        padding:      '14px',
        marginBottom: '16px',
      }}>
        <div style={{
          fontSize:      '0.72rem',
          fontWeight:    700,
          color:         'var(--text3)',
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
          marginBottom:  '10px',
        }}>
          Bank Details
        </div>
        {[
          ['Account',    stl.bankAccount || '—'],
          ['IFSC',       stl.ifscCode    || '—'],
          ['UTR Number', stl.utrNumber   || 'Pending'],
          ['Settled On', stl.settledAt
            ? new Date(stl.settledAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric',
              })
            : 'Pending'],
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
              fontWeight: k === 'UTR Number' ? 600 : 400,
              color:      k === 'UTR Number' && stl.utrNumber
                ? TEAL
                : 'var(--text2)',
              fontFamily: k === 'UTR Number' || k === 'Account'
                ? "'JetBrains Mono', monospace"
                : 'inherit',
              fontSize:   k === 'UTR Number' || k === 'Account'
                ? '0.75rem'
                : '0.82rem',
            }}>
              {v}
            </span>
          </div>
        ))}
      </div>

      {/* Method breakdown */}
      {stl.methodBreakdown && Object.keys(stl.methodBreakdown).length > 0 && (
        <div style={{
          background:   'var(--bg)',
          borderRadius: '8px',
          padding:      '14px',
          marginBottom: '16px',
        }}>
          <div style={{
            fontSize:      '0.72rem',
            fontWeight:    700,
            color:         'var(--text3)',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            marginBottom:  '10px',
          }}>
            Payment Method Breakdown
          </div>
          {Object.entries(stl.methodBreakdown).map(([method, data]) => (
            <div key={method} style={{
              display:        'flex',
              justifyContent: 'space-between',
              padding:        '5px 0',
              borderBottom:   '1px solid var(--border)',
              fontSize:       '0.82rem',
            }}>
              <span style={{
                color:         TEAL,
                textTransform: 'uppercase',
                fontWeight:    500,
              }}>
                {method}
              </span>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                  ₹{(typeof data === 'object' ? data.amount : data)
                    ?.toLocaleString('en-IN')}
                </span>
                {typeof data === 'object' && (
                  <span style={{
                    fontSize:   '0.72rem',
                    color:      'var(--text3)',
                    marginLeft: '6px',
                  }}>
                    ({data.count} txn{data.count !== 1 ? 's' : ''})
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Transactions in batch */}
      {stl.transactions && stl.transactions.length > 0 && (
        <div>
          <div style={{
            fontSize:      '0.72rem',
            fontWeight:    700,
            color:         'var(--text3)',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            marginBottom:  '10px',
          }}>
            Transactions in This Batch
          </div>
          {stl.transactions.map((t, i) => (
            <div key={t.id} style={{
              display:     'flex',
              justifyContent:'space-between',
              alignItems:  'center',
              padding:     '8px 0',
              borderBottom:i < stl.transactions.length - 1
                ? '1px solid var(--border)'
                : 'none',
              fontSize:    '0.82rem',
            }}>
              <div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize:   '0.72rem',
                  color:      TEAL,
                  fontWeight: 600,
                }}>
                  {t.id}
                </div>
                <div style={{
                  fontSize: '0.72rem',
                  color:    'var(--text3)',
                }}>
                  {t.customerName} · {t.method?.toUpperCase()}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{
                  fontWeight: 700,
                  color:      'var(--text)',
                }}>
                  ₹{t.amount?.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────
export default function PaymentSettlements() {
  const [settlements,  setSettlements]  = useState([]);
  const [summary,      setSummary]      = useState(null);
  const [pagination,   setPagination]   = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [user,         setUser]         = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page,         setPage]         = useState(1);
  const [selected,     setSelected]     = useState(null);
  const [loadingDetail,setLoadingDetail]= useState(false);

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_pg_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    loadSettlements();
  }, [statusFilter, page]);

  async function loadSettlements() {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    params.set('page',  String(page));
    params.set('limit', '15');

    const { ok, data } = await pgApi.getSettlements(params.toString());
    if (ok) {
      setSettlements(data.data.settlements || []);
      setSummary(data.data.summary);
      setPagination(data.data.pagination);
    }
    setLoading(false);
  }

  async function loadDetail(id) {
    setLoadingDetail(true);
    const { ok, data } = await pgApi.getSettlement(id);
    if (ok) setSelected(data.data);
    setLoadingDetail(false);
  }

  const isAdmin = user?.role === 'admin';

  const STATUS_FILTERS = [
    { id: 'all',     label: 'All'     },
    { id: 'settled', label: 'Settled' },
    { id: 'pending', label: 'Pending' },
  ];

  return (
    <>
      <Head><title>LearnWithDD — Settlements</title></Head>
      <PaymentLayout
        requiredPage="settlements"
        currentPage="Settlements"
        title="Settlements"
        subtitle={isAdmin
          ? 'All merchant settlement batches'
          : 'Your settlement history and pending payouts'}
      >

        {/* Summary strip */}
        {summary && (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap:                 '12px',
            marginBottom:        '20px',
          }}>
            {[
              {
                label: 'Total Batches',
                value: summary.total,
                color: 'var(--text)',
                icon:  '📦',
              },
              {
                label: 'Settled',
                value: summary.settledCount,
                color: 'var(--green)',
                icon:  '✅',
              },
              {
                label: 'Pending',
                value: summary.pendingCount,
                color: '#f59e0b',
                icon:  '⏳',
              },
              {
                label: 'Gross Volume',
                value: `₹${(summary.totalGross / 100000).toFixed(1)}L`,
                color: 'var(--text)',
                icon:  '💰',
              },
              {
                label: 'Total Fees',
                value: `₹${(summary.totalFees / 1000).toFixed(1)}K`,
                color: 'var(--red)',
                icon:  '💸',
              },
              {
                label: 'Net Settled',
                value: `₹${(summary.totalNet / 100000).toFixed(1)}L`,
                color: TEAL,
                icon:  '🏦',
              },
            ].map(s => (
              <div key={s.label} style={{
                background:   'var(--white)',
                border:       '1.5px solid var(--border)',
                borderRadius: '10px',
                padding:      '14px 16px',
              }}>
                <div style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  alignItems:     'center',
                  marginBottom:   '6px',
                }}>
                  <div style={{
                    fontSize:      '0.68rem',
                    color:         'var(--text3)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                    fontWeight:    600,
                  }}>
                    {s.label}
                  </div>
                  <span style={{ fontSize: '1rem' }}>{s.icon}</span>
                </div>
                <div style={{
                  fontSize:   '1.3rem',
                  fontWeight: 700,
                  color:      s.color,
                }}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Status filters */}
        <div style={{
          display:        'flex',
          gap:            '6px',
          marginBottom:   '16px',
          flexWrap:       'wrap',
          alignItems:     'center',
        }}>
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
            </button>
          ))}
        </div>

        {/* Settlements table */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '12px',
          overflow:     'hidden',
          marginRight:  selected ? '470px' : 0,
          transition:   'margin-right 0.3s',
        }}>
          {loading ? (
            <div style={{
              padding:   '48px',
              textAlign: 'center',
              color:     'var(--text3)',
            }}>
              Loading settlements...
            </div>
          ) : settlements.length === 0 ? (
            <div style={{
              padding:   '60px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>
                🏦
              </div>
              <div style={{
                fontSize:  '1rem',
                fontWeight:700,
                color:     'var(--text)',
              }}>
                No settlements found
              </div>
            </div>
          ) : (
            <>
              <table
                data-testid="settlements-table"
                style={{ width: '100%', borderCollapse: 'collapse' }}
              >
                <thead>
                  <tr>
                    {[
                      'Settlement ID',
                      isAdmin ? 'Merchant' : null,
                      'Batch Date',
                      'Transactions',
                      'Gross Amount',
                      'Fees',
                      'Net Amount',
                      'UTR Number',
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
                  {settlements.map((stl, i) => (
                    <tr
                      key={stl.id}
                      style={{
                        background: selected?.id === stl.id
                          ? '#f0fdfa'
                          : 'var(--white)',
                      }}
                    >
                      {/* Settlement ID */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <span style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize:   '0.78rem',
                          fontWeight: 600,
                          color:      TEAL,
                        }}>
                          {stl.id}
                        </span>
                      </td>

                      {/* Admin: Merchant */}
                      {isAdmin && (
                        <td style={{
                          padding:     '12px 16px',
                          fontSize:    '0.855rem',
                          color:       'var(--text2)',
                          fontWeight:  600,
                          borderBottom:i < settlements.length - 1
                            ? '1px solid var(--border)'
                            : 'none',
                        }}>
                          {stl.merchantName}
                        </td>
                      )}

                      {/* Batch Date */}
                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.855rem',
                        color:       'var(--text2)',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        {new Date(stl.batchDate).toLocaleDateString(
                          'en-IN',
                          {
                            day:   'numeric',
                            month: 'short',
                            year:  'numeric',
                          }
                        )}
                      </td>

                      {/* Transaction count */}
                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.855rem',
                        color:       'var(--text2)',
                        textAlign:   'center',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        {stl.transactionCount}
                      </td>

                      {/* Gross amount */}
                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.875rem',
                        fontWeight:  600,
                        color:       'var(--text)',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        ₹{stl.grossAmount?.toLocaleString('en-IN')}
                      </td>

                      {/* Fees */}
                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.82rem',
                        color:       'var(--red)',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        -₹{(stl.gatewayFee + stl.gstOnFee)
                          .toLocaleString('en-IN', {
                            maximumFractionDigits: 0,
                          })}
                      </td>

                      {/* Net amount */}
                      <td style={{
                        padding:     '12px 16px',
                        fontSize:    '0.9rem',
                        fontWeight:  700,
                        color:       TEAL,
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                        whiteSpace:  'nowrap',
                      }}>
                        ₹{stl.netAmount?.toLocaleString('en-IN', {
                          maximumFractionDigits: 0,
                        })}
                      </td>

                      {/* UTR Number */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        {stl.utrNumber ? (
                          <span style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize:   '0.75rem',
                            color:      'var(--text2)',
                          }}>
                            {stl.utrNumber}
                          </span>
                        ) : (
                          <span style={{
                            fontSize: '0.75rem',
                            color:    'var(--text3)',
                          }}>
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <SettlementBadge status={stl.status} />
                      </td>

                      {/* Action */}
                      <td style={{
                        padding:     '12px 16px',
                        borderBottom:i < settlements.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}>
                        <button
                          data-testid={`btn-view-${stl.id}`}
                          onClick={() => {
                            if (selected?.id === stl.id) {
                              setSelected(null);
                            } else {
                              loadDetail(stl.id);
                            }
                          }}
                          style={{
                            padding:      '5px 10px',
                            fontFamily:   "'Inter', sans-serif",
                            fontSize:     '0.75rem',
                            fontWeight:   600,
                            background:   selected?.id === stl.id
                              ? TEAL
                              : '#f0fdfa',
                            color:        selected?.id === stl.id
                              ? '#fff'
                              : TEAL,
                            border:       '1px solid #ccfbf1',
                            borderRadius: '6px',
                            cursor:       'pointer',
                            whiteSpace:   'nowrap',
                          }}
                        >
                          {loadingDetail && selected?.id !== stl.id
                            ? '...'
                            : selected?.id === stl.id
                              ? 'Close'
                              : 'Details'}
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

        {/* Detail side panel */}
        {selected && (
          <SettlementDetail
            stl={selected}
            onClose={() => setSelected(null)}
          />
        )}

      </PaymentLayout>
    </>
  );
}