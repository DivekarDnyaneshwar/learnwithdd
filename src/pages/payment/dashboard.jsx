// ============================================================
// Payment Gateway Dashboard
// Admin: full analytics, all merchants, fraud alerts
// Merchant: own revenue, transactions, settlement summary
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

// ── Stat card ──────────────────────────────────────────────
function StatCard({ label, value, sub, icon, color, bg, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background:   bg || 'var(--white)',
        border:       '1.5px solid var(--border)',
        borderRadius: '12px',
        padding:      '20px',
        cursor:       onClick ? 'pointer' : 'default',
        transition:   'all 0.15s',
      }}
    >
      <div style={{
        display:        'flex',
        justifyContent: 'space-between',
        alignItems:     'flex-start',
        marginBottom:   '10px',
      }}>
        <div style={{
          fontSize:      '0.72rem',
          fontWeight:    600,
          color:         'var(--text3)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          {label}
        </div>
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
      </div>
      <div style={{
        fontSize:      '1.75rem',
        fontWeight:    700,
        color:         color || 'var(--text)',
        letterSpacing: '-0.5px',
        lineHeight:    1,
        marginBottom:  '6px',
      }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>
          {sub}
        </div>
      )}
    </div>
  );
}

// ── Mini bar chart ─────────────────────────────────────────
function MiniBarChart({ data, color = TEAL }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map(d => d.amount), 1);
  const recent = data.slice(-14);

  return (
    <div style={{
      display:     'flex',
      alignItems:  'flex-end',
      gap:         '3px',
      height:      '60px',
      padding:     '4px 0',
    }}>
      {recent.map((d, i) => {
        const pct = max > 0 ? (d.amount / max) * 100 : 0;
        return (
          <div
            key={d.date}
            title={`${d.date}: ₹${d.amount.toLocaleString('en-IN')}`}
            style={{
              flex:         1,
              height:       `${Math.max(pct, 4)}%`,
              background:   i === recent.length - 1
                ? color
                : `${color}55`,
              borderRadius: '2px 2px 0 0',
              transition:   'height 0.3s',
            }}
          />
        );
      })}
    </div>
  );
}

// ── Method badge ───────────────────────────────────────────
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
      fontSize:     '0.72rem',
      fontWeight:   600,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   s.bg,
      color:        s.color,
      textTransform:'uppercase',
    }}>
      {s.icon} {method}
    </span>
  );
}

// ── Status badge ───────────────────────────────────────────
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
    }}>
      {s.label}
    </span>
  );
}

// ── Fraud risk badge ───────────────────────────────────────
function FraudBadge({ score }) {
  const color =
    score >= 80 ? '#7f1d1d' :
    score >= 60 ? 'var(--red)' :
    score >= 40 ? '#f59e0b' :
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

export default function PaymentDashboard() {
  const router = useRouter();

  const [analytics,     setAnalytics]     = useState(null);
  const [transactions,  setTransactions]  = useState([]);
  const [fraudAlerts,   setFraudAlerts]   = useState([]);
  const [merchants,     setMerchants]     = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [user,          setUser]          = useState(null);
  const [period,        setPeriod]        = useState('30d');

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_pg_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (user) fetchData();
  }, [user, period]);

  async function fetchData() {
    setLoading(true);
    try {
      const promises = [
        pgApi.getAnalytics(`period=${period}`),
        pgApi.getTransactions('limit=8&sort=newest'),
      ];

      if (user?.role === 'admin') {
        promises.push(pgApi.getFraudAlerts('status=open&limit=5'));
        promises.push(pgApi.getMerchants());
      }

      const results = await Promise.all(promises);

      if (results[0].ok) setAnalytics(results[0].data.data);
      if (results[1].ok) setTransactions(results[1].data.data.transactions || []);

      if (user?.role === 'admin') {
        if (results[2]?.ok) setFraudAlerts(results[2].data.data.alerts || []);
        if (results[3]?.ok) setMerchants(results[3].data.data.merchants || []);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    }
    setLoading(false);
  }

  const isAdmin = user?.role === 'admin';

  // ── Format currency ────────────────────────────────────
  function fmt(amount) {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    }
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return `₹${amount.toLocaleString('en-IN')}`;
  }

  if (loading) {
    return (
      <PaymentLayout
        requiredPage="dashboard"
        currentPage="Dashboard"
        title="Dashboard"
        subtitle="Loading..."
      >
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap:                 '16px',
          marginBottom:        '28px',
        }}>
          {Array(6).fill(0).map((_, i) => (
            <div key={i} style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              height:       '100px',
            }} />
          ))}
        </div>
      </PaymentLayout>
    );
  }

  const s = analytics?.summary;

  return (
    <>
      <Head>
        <title>
          LearnWithDD — {isAdmin ? 'Gateway Dashboard' : 'Merchant Dashboard'}
        </title>
      </Head>
      <PaymentLayout
        requiredPage="dashboard"
        currentPage="Dashboard"
        title={isAdmin ? 'Gateway Dashboard' : 'Merchant Dashboard'}
        subtitle={isAdmin
          ? 'Real-time payment gateway overview'
          : `Welcome back, ${user?.businessName || user?.name}`}
      >

        {/* Period selector */}
        <div style={{
          display:        'flex',
          gap:            '6px',
          marginBottom:   '24px',
          alignItems:     'center',
        }}>
          <span style={{
            fontSize:  '0.78rem',
            color:     'var(--text3)',
            fontWeight:500,
            marginRight:'4px',
          }}>
            Period:
          </span>
          {[
            { id: '7d',  label: 'Last 7 days'  },
            { id: '30d', label: 'Last 30 days' },
            { id: '90d', label: 'Last 90 days' },
            { id: '1y',  label: 'Last year'    },
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              style={{
                padding:      '5px 12px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.78rem',
                fontWeight:   600,
                background:   period === p.id ? TEAL : 'var(--white)',
                color:        period === p.id ? '#fff' : 'var(--text2)',
                border:       `1.5px solid ${period === p.id ? TEAL : 'var(--border2)'}`,
                borderRadius: '20px',
                cursor:       'pointer',
                transition:   'all 0.15s',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* ── Revenue banner ────────────────────────────── */}
        {s && (
          <div style={{
            background:    `linear-gradient(135deg, ${TEAL} 0%, #0891b2 100%)`,
            borderRadius:  '14px',
            padding:       '24px 28px',
            marginBottom:  '24px',
            display:       'flex',
            alignItems:    'center',
            justifyContent:'space-between',
            flexWrap:      'wrap',
            gap:           '16px',
          }}>
            <div>
              <div style={{
                fontSize:     '0.8rem',
                color:        'rgba(255,255,255,0.7)',
                fontWeight:   500,
                marginBottom: '4px',
              }}>
                {isAdmin ? 'Total Gateway Revenue' : 'Total Revenue'} ({period})
              </div>
              <div style={{
                fontSize:      '2.2rem',
                fontWeight:    700,
                color:         '#fff',
                letterSpacing: '-1px',
              }}>
                {fmt(s.totalRevenue)}
              </div>
              <div style={{
                fontSize:   '0.78rem',
                color:      'rgba(255,255,255,0.6)',
                marginTop:  '4px',
              }}>
                Net after fees: {fmt(s.netRevenue)}
              </div>
            </div>

            {/* Mini chart */}
            {analytics?.dailyRevenue && (
              <div style={{
                flex:     1,
                maxWidth: '200px',
                minWidth: '120px',
              }}>
                <div style={{
                  fontSize:     '0.72rem',
                  color:        'rgba(255,255,255,0.6)',
                  marginBottom: '6px',
                  textAlign:    'right',
                }}>
                  Daily revenue (last 14 days)
                </div>
                <MiniBarChart
                  data={analytics.dailyRevenue}
                  color="#fff"
                />
              </div>
            )}

            <div style={{
              display:  'flex',
              gap:      '24px',
              flexWrap: 'wrap',
            }}>
              {[
                ['Transactions', s.totalTransactions],
                ['Success Rate', `${s.successRate}%`],
                ['Avg Value',    fmt(s.avgTxnValue)],
                ['Pending',      fmt(s.pendingSettlement)],
              ].map(([label, value]) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div style={{
                    fontSize:   '1.3rem',
                    fontWeight: 700,
                    color:      '#fff',
                  }}>
                    {value}
                  </div>
                  <div style={{
                    fontSize: '0.72rem',
                    color:    'rgba(255,255,255,0.6)',
                  }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Stats grid ────────────────────────────────── */}
        {s && (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
            gap:                 '14px',
            marginBottom:        '28px',
          }}>
            <StatCard
              label="Successful"
              value={s.successCount}
              icon="✅"
              color="var(--green)"
              sub={fmt(s.totalRevenue)}
              onClick={() => router.push('/payment/transactions')}
            />
            <StatCard
              label="Failed"
              value={s.failedCount}
              icon="❌"
              color="var(--red)"
              sub={`${s.totalTransactions > 0
                ? (100 - s.successRate).toFixed(1)
                : 0}% fail rate`}
              onClick={() => router.push('/payment/transactions')}
            />
            <StatCard
              label="Pending"
              value={s.pendingCount}
              icon="⏳"
              color="#f59e0b"
              sub="Awaiting confirmation"
            />
            <StatCard
              label="Gateway Fees"
              value={fmt(s.totalFees)}
              icon="💸"
              color="#7c3aed"
              sub="Deducted from revenue"
            />
            <StatCard
              label="Flagged"
              value={s.flaggedCount}
              icon="🚨"
              color="var(--red)"
              sub={`Avg fraud score: ${s.avgFraudScore}`}
              onClick={isAdmin
                ? () => router.push('/payment/fraud-alerts')
                : undefined}
            />
            <StatCard
              label="Refund Rate"
              value={`${s.refundRate}%`}
              icon="↩"
              color="#0891b2"
              sub={`Total: ${fmt(s.totalRefunded)}`}
              onClick={() => router.push('/payment/refunds')}
            />
          </div>
        )}

        {/* ── Two column layout ─────────────────────────── */}
        <div style={{
          display:             'grid',
          gridTemplateColumns: isAdmin ? '1fr 1fr' : '1fr 380px',
          gap:                 '20px',
          marginBottom:        '24px',
          alignItems:          'start',
        }}>

          {/* Recent transactions */}
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
          }}>
            <div style={{
              padding:        '14px 18px',
              borderBottom:   '1px solid var(--border)',
              display:        'flex',
              justifyContent: 'space-between',
              alignItems:     'center',
            }}>
              <span style={{
                fontSize:  '0.9rem',
                fontWeight:700,
                color:     'var(--text)',
              }}>
                Recent Transactions
              </span>
              <button
                onClick={() => router.push('/payment/transactions')}
                style={{
                  fontSize:     '0.75rem',
                  fontWeight:   600,
                  padding:      '4px 10px',
                  borderRadius: '6px',
                  background:   '#f0fdfa',
                  color:        TEAL,
                  border:       '1px solid #ccfbf1',
                  cursor:       'pointer',
                  fontFamily:   "'Inter', sans-serif",
                }}
              >
                View all →
              </button>
            </div>

            {transactions.length === 0 ? (
              <div style={{
                padding:   '32px',
                textAlign: 'center',
                color:     'var(--text3)',
                fontSize:  '0.855rem',
              }}>
                No transactions found.
              </div>
            ) : (
              transactions.map((txn, i) => (
                <div
                  key={txn.id}
                  onClick={() => router.push('/payment/transactions')}
                  style={{
                    display:     'flex',
                    gap:         '12px',
                    padding:     '11px 18px',
                    borderBottom:i < transactions.length - 1
                      ? '1px solid var(--border)'
                      : 'none',
                    cursor:      'pointer',
                    alignItems:  'center',
                  }}
                >
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{
                      display:      'flex',
                      alignItems:   'center',
                      gap:          '6px',
                      marginBottom: '3px',
                    }}>
                      <span style={{
                        fontSize:     '0.82rem',
                        fontWeight:   600,
                        color:        'var(--text)',
                        overflow:     'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace:   'nowrap',
                      }}>
                        {txn.customerName}
                      </span>
                      {txn.flagged && (
                        <span style={{
                          fontSize:     '0.65rem',
                          fontWeight:   700,
                          padding:      '1px 5px',
                          borderRadius: '4px',
                          background:   'var(--red-lt)',
                          color:        'var(--red)',
                        }}>
                          FLAGGED
                        </span>
                      )}
                    </div>
                    <div style={{
                      display:  'flex',
                      gap:      '6px',
                      flexWrap: 'wrap',
                    }}>
                      <MethodBadge method={txn.method} />
                      <span style={{
                        fontSize:   '0.72rem',
                        color:      'var(--text3)',
                        fontFamily: "'JetBrains Mono', monospace",
                      }}>
                        {txn.id}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{
                      fontSize:     '0.9rem',
                      fontWeight:   700,
                      color:        'var(--text)',
                      marginBottom: '3px',
                    }}>
                      ₹{txn.amount.toLocaleString('en-IN')}
                    </div>
                    <StatusBadge status={txn.status} />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Admin: fraud alerts / Merchant: method breakdown */}
          {isAdmin ? (
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              overflow:     'hidden',
            }}>
              <div style={{
                padding:        '14px 18px',
                borderBottom:   '1px solid var(--border)',
                display:        'flex',
                justifyContent: 'space-between',
                alignItems:     'center',
                background:     fraudAlerts.length > 0
                  ? '#fef2f2'
                  : 'var(--white)',
              }}>
                <span style={{
                  fontSize:  '0.9rem',
                  fontWeight:700,
                  color:     fraudAlerts.length > 0
                    ? 'var(--red)'
                    : 'var(--text)',
                }}>
                  {fraudAlerts.length > 0
                    ? `🚨 ${fraudAlerts.length} Open Fraud Alert${fraudAlerts.length !== 1 ? 's' : ''}`
                    : '✓ No Open Fraud Alerts'}
                </span>
                {fraudAlerts.length > 0 && (
                  <button
                    onClick={() => router.push('/payment/fraud-alerts')}
                    style={{
                      fontSize:     '0.75rem',
                      fontWeight:   600,
                      padding:      '4px 10px',
                      borderRadius: '6px',
                      background:   'var(--red-lt)',
                      color:        'var(--red)',
                      border:       '1px solid #fecaca',
                      cursor:       'pointer',
                      fontFamily:   "'Inter', sans-serif",
                    }}
                  >
                    Review all →
                  </button>
                )}
              </div>

              {fraudAlerts.length === 0 ? (
                <div style={{
                  padding:   '32px',
                  textAlign: 'center',
                  color:     'var(--text3)',
                  fontSize:  '0.855rem',
                }}>
                  ✓ All fraud alerts have been reviewed.
                </div>
              ) : (
                fraudAlerts.map((alert, i) => {
                  const severityColor = {
                    critical: '#7f1d1d',
                    high:     'var(--red)',
                    medium:   '#f59e0b',
                    low:      'var(--green)',
                  }[alert.severity] || 'var(--text3)';

                  const severityBg = {
                    critical: '#fce7f3',
                    high:     'var(--red-lt)',
                    medium:   '#fef9c3',
                    low:      'var(--green-lt)',
                  }[alert.severity] || 'var(--bg)';

                  return (
                    <div
                      key={alert.id}
                      style={{
                        padding:     '12px 18px',
                        borderBottom:i < fraudAlerts.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}
                    >
                      <div style={{
                        display:        'flex',
                        justifyContent: 'space-between',
                        alignItems:     'flex-start',
                        marginBottom:   '4px',
                      }}>
                        <div style={{
                          fontSize:  '0.82rem',
                          fontWeight:600,
                          color:     'var(--text)',
                        }}>
                          {alert.customerName}
                        </div>
                        <span style={{
                          fontSize:      '0.68rem',
                          fontWeight:    700,
                          padding:       '2px 7px',
                          borderRadius:  '4px',
                          background:    severityBg,
                          color:         severityColor,
                          textTransform: 'uppercase',
                        }}>
                          {alert.severity}
                        </span>
                      </div>
                      <div style={{
                        fontSize:     '0.75rem',
                        color:        'var(--text3)',
                        marginBottom: '4px',
                        overflow:     'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace:   'nowrap',
                      }}>
                        {alert.description}
                      </div>
                      <div style={{
                        display:    'flex',
                        alignItems: 'center',
                        gap:        '8px',
                      }}>
                        <FraudBadge score={alert.fraudScore} />
                        <span style={{
                          fontSize:  '0.75rem',
                          fontWeight:600,
                          color:     'var(--text)',
                        }}>
                          ₹{alert.transactionAmount?.toLocaleString('en-IN')}
                        </span>
                        <span style={{
                          fontSize:   '0.72rem',
                          color:      'var(--text3)',
                          marginLeft: 'auto',
                        }}>
                          {alert.paymentMethod}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* Merchant: Payment method breakdown */
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
            }}>
              <div style={{
                fontSize:     '0.9rem',
                fontWeight:   700,
                color:        'var(--text)',
                marginBottom: '16px',
              }}>
                Payment Methods
              </div>

              {analytics?.methodBreakdown?.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  color:     'var(--text3)',
                  fontSize:  '0.855rem',
                  padding:   '20px',
                }}>
                  No data available.
                </div>
              ) : (
                analytics?.methodBreakdown?.map(m => (
                  <div key={m.method} style={{ marginBottom: '12px' }}>
                    <div style={{
                      display:        'flex',
                      justifyContent: 'space-between',
                      marginBottom:   '4px',
                    }}>
                      <MethodBadge method={m.method} />
                      <div style={{ textAlign: 'right' }}>
                        <span style={{
                          fontSize:  '0.82rem',
                          fontWeight:700,
                          color:     'var(--text)',
                        }}>
                          {fmt(m.amount)}
                        </span>
                        <span style={{
                          fontSize:   '0.72rem',
                          color:      'var(--text3)',
                          marginLeft: '6px',
                        }}>
                          {m.percentage}%
                        </span>
                      </div>
                    </div>
                    <div style={{
                      height:       '6px',
                      background:   'var(--border)',
                      borderRadius: '10px',
                      overflow:     'hidden',
                    }}>
                      <div style={{
                        height:     '100%',
                        width:      `${m.percentage}%`,
                        background: TEAL,
                        borderRadius:'10px',
                        transition: 'width 0.5s ease',
                      }} />
                    </div>
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                      marginTop: '2px',
                    }}>
                      {m.count} transaction{m.count !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))
              )}

              {/* Settlement CTA */}
              {s && s.pendingSettlement > 0 && (
                <div style={{
                  marginTop:    '16px',
                  padding:      '12px 14px',
                  background:   '#f0fdfa',
                  border:       '1px solid #ccfbf1',
                  borderRadius: '8px',
                }}>
                  <div style={{
                    fontSize:   '0.78rem',
                    color:      TEAL,
                    fontWeight: 600,
                    marginBottom:'2px',
                  }}>
                    Pending Settlement
                  </div>
                  <div style={{
                    fontSize:   '1.2rem',
                    fontWeight: 700,
                    color:      TEAL,
                  }}>
                    {fmt(s.pendingSettlement)}
                  </div>
                  <button
                    onClick={() => router.push('/payment/settlements')}
                    style={{
                      marginTop:    '8px',
                      padding:      '5px 12px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.75rem',
                      fontWeight:   600,
                      background:   TEAL,
                      color:        '#fff',
                      border:       'none',
                      borderRadius: '6px',
                      cursor:       'pointer',
                    }}
                  >
                    View Settlements →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Admin: Merchant leaderboard ───────────────── */}
        {isAdmin && analytics?.merchantLeaderboard?.length > 0 && (
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
            marginBottom: '24px',
          }}>
            <div style={{
              padding:     '14px 18px',
              borderBottom:'1px solid var(--border)',
              fontSize:    '0.9rem',
              fontWeight:  700,
              color:       'var(--text)',
            }}>
              Top Merchants by Revenue ({period})
            </div>
            <table
              data-testid="merchant-leaderboard"
              style={{ width: '100%', borderCollapse: 'collapse' }}
            >
              <thead>
                <tr>
                  {['#', 'Merchant', 'Revenue', 'Transactions'].map(h => (
                    <th key={h} style={{
                      padding:       '10px 18px',
                      textAlign:     'left',
                      fontSize:      '0.72rem',
                      fontWeight:    600,
                      color:         'var(--text3)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.4px',
                      borderBottom:  '1px solid var(--border)',
                      background:    'var(--bg)',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {analytics.merchantLeaderboard.map((m, i) => (
                  <tr key={m.id}>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.875rem',
                      fontWeight:  700,
                      color:       i === 0 ? '#f59e0b' : 'var(--text3)',
                      borderBottom:i < analytics.merchantLeaderboard.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.875rem',
                      fontWeight:  600,
                      color:       'var(--text)',
                      borderBottom:i < analytics.merchantLeaderboard.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {m.name}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.875rem',
                      fontWeight:  700,
                      color:       TEAL,
                      borderBottom:i < analytics.merchantLeaderboard.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {fmt(m.totalRevenue)}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.875rem',
                      color:       'var(--text2)',
                      borderBottom:i < analytics.merchantLeaderboard.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {m.txnCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Top customers ─────────────────────────────── */}
        {analytics?.topCustomers?.length > 0 && (
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
          }}>
            <div style={{
              padding:     '14px 18px',
              borderBottom:'1px solid var(--border)',
              fontSize:    '0.9rem',
              fontWeight:  700,
              color:       'var(--text)',
            }}>
              Top Customers ({period})
            </div>
            <table
              data-testid="top-customers"
              style={{ width: '100%', borderCollapse: 'collapse' }}
            >
              <thead>
                <tr>
                  {['Customer', 'Email', 'Total Spent', 'Transactions'].map(h => (
                    <th key={h} style={{
                      padding:       '10px 18px',
                      textAlign:     'left',
                      fontSize:      '0.72rem',
                      fontWeight:    600,
                      color:         'var(--text3)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.4px',
                      borderBottom:  '1px solid var(--border)',
                      background:    'var(--bg)',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {analytics.topCustomers.map((c, i) => (
                  <tr key={c.email}>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.875rem',
                      fontWeight:  600,
                      color:       'var(--text)',
                      borderBottom:i < analytics.topCustomers.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {c.name}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.82rem',
                      color:       'var(--text2)',
                      borderBottom:i < analytics.topCustomers.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {c.email}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.875rem',
                      fontWeight:  700,
                      color:       TEAL,
                      borderBottom:i < analytics.topCustomers.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {fmt(c.totalSpent)}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.875rem',
                      color:       'var(--text2)',
                      borderBottom:i < analytics.topCustomers.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {c.txnCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </PaymentLayout>
    </>
  );
}