// ============================================================
// Payment Gateway Fraud Alerts Page
// Admin only — review, resolve, or dismiss fraud alerts
// Shows risk score, transaction details, merchant history
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import PaymentLayout           from '../../components/PaymentLayout';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

// ── Severity badge ─────────────────────────────────────────
function SeverityBadge({ severity }) {
  const map = {
    critical: { bg: '#fce7f3', color: '#7f1d1d', label: '🔴 Critical' },
    high:     { bg: 'var(--red-lt)',   color: 'var(--red)',   label: '🟠 High'     },
    medium:   { bg: '#fef9c3',         color: '#854d0e',      label: '🟡 Medium'   },
    low:      { bg: 'var(--green-lt)', color: 'var(--green)', label: '🟢 Low'      },
  };
  const s = map[severity] || {
    bg:    'var(--bg)',
    color: 'var(--text3)',
    label: severity,
  };
  return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   700,
      padding:      '3px 10px',
      borderRadius: '20px',
      background:   s.bg,
      color:        s.color,
      whiteSpace:   'nowrap',
    }}>
      {s.label}
    </span>
  );
}

// ── Status badge ───────────────────────────────────────────
function AlertStatusBadge({ status }) {
  const map = {
    open:      { bg: 'var(--red-lt)',   color: 'var(--red)',   label: 'Open'      },
    resolved:  { bg: 'var(--green-lt)', color: 'var(--green)', label: 'Resolved'  },
    dismissed: { bg: 'var(--bg)',       color: 'var(--text3)', label: 'Dismissed' },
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

// ── Fraud score display ────────────────────────────────────
function FraudScoreBar({ score }) {
  const color =
    score >= 80 ? '#7f1d1d' :
    score >= 60 ? 'var(--red)' :
    score >= 40 ? '#f59e0b'  :
    'var(--green)';
  const bg =
    score >= 80 ? '#fce7f3' :
    score >= 60 ? 'var(--red-lt)' :
    score >= 40 ? '#fef9c3' :
    'var(--green-lt)';

  return (
    <div style={{
      background:   bg,
      borderRadius: '8px',
      padding:      '10px 12px',
    }}>
      <div style={{
        display:        'flex',
        justifyContent: 'space-between',
        marginBottom:   '6px',
      }}>
        <span style={{
          fontSize:   '0.72rem',
          color:      color,
          fontWeight: 600,
        }}>
          Fraud Score
        </span>
        <span style={{
          fontSize:   '1.1rem',
          fontWeight: 700,
          color,
        }}>
          {score}/100
        </span>
      </div>
      <div style={{
        height:       '8px',
        background:   'rgba(255,255,255,0.5)',
        borderRadius: '10px',
        overflow:     'hidden',
      }}>
        <div style={{
          height:       '100%',
          width:        `${score}%`,
          background:   color,
          borderRadius: '10px',
          transition:   'width 0.6s ease',
        }} />
      </div>
    </div>
  );
}

// ── Resolve Modal ──────────────────────────────────────────
function ResolveModal({ alert, onSuccess, onClose }) {
  const [status,     setStatus]     = useState('');
  const [resolution, setResolution] = useState('');
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);

  async function submit() {
    setError('');
    if (!status) {
      setError('Please select an action.');
      return;
    }
    if (!resolution.trim()) {
      setError('Resolution note is required.');
      return;
    }
    if (resolution.trim().length < 10) {
      setError('Resolution must be at least 10 characters.');
      return;
    }
    setLoading(true);
    const { ok, data } = await pgApi.resolveFraudAlert(alert.id, {
      status,
      resolution: resolution.trim(),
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
            Review Fraud Alert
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

        {/* Alert summary */}
        <div style={{
          background:   'var(--bg)',
          border:       '1px solid var(--border)',
          borderRadius: '8px',
          padding:      '14px',
          marginBottom: '16px',
        }}>
          <div style={{
            display:      'flex',
            gap:          '8px',
            marginBottom: '8px',
          }}>
            <SeverityBadge severity={alert.severity} />
            <span style={{
              fontSize:      '0.72rem',
              fontWeight:    600,
              padding:       '2px 8px',
              borderRadius:  '20px',
              background:    '#eef2ff',
              color:         '#4f46e5',
              textTransform: 'capitalize',
            }}>
              {alert.alertType?.replace(/_/g, ' ')}
            </span>
          </div>

          <FraudScoreBar score={alert.fraudScore} />

          <div style={{
            marginTop:  '10px',
            fontSize:   '0.82rem',
            color:      'var(--text2)',
            lineHeight: 1.5,
          }}>
            {alert.description}
          </div>

          <div style={{
            marginTop:    '10px',
            display:      'grid',
            gridTemplateColumns: '1fr 1fr',
            gap:          '6px',
            fontSize:     '0.78rem',
          }}>
            {[
              ['Customer',    alert.customerName],
              ['Amount',      `₹${alert.transactionAmount?.toLocaleString('en-IN')}`],
              ['Method',      alert.paymentMethod?.toUpperCase()],
              ['Merchant',    alert.merchantName],
            ].map(([k, v]) => (
              <div key={k} style={{
                background:   'var(--white)',
                borderRadius: '5px',
                padding:      '6px 8px',
              }}>
                <div style={{
                  fontSize:      '0.65rem',
                  color:         'var(--text3)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px',
                  marginBottom:  '2px',
                }}>
                  {k}
                </div>
                <div style={{
                  fontWeight: 600,
                  color:      'var(--text)',
                }}>
                  {v}
                </div>
              </div>
            ))}
          </div>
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

        {/* Action */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '8px',
          }}>
            Action <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <div style={{
            display:       'flex',
            flexDirection: 'column',
            gap:           '8px',
          }}>
            {[
              {
                id:    'resolved',
                icon:  '✓',
                label: 'Mark as Resolved',
                desc:  'Transaction verified as legitimate. Release any holds.',
                selBg: 'var(--green)',
                selBdr:'var(--green)',
                defClr:'var(--green)',
              },
              {
                id:    'dismissed',
                icon:  '—',
                label: 'Dismiss Alert',
                desc:  'False positive. No action needed.',
                selBg: '#6b7280',
                selBdr:'#6b7280',
                defClr:'#6b7280',
              },
            ].map(opt => (
              <button
                key={opt.id}
                data-testid={`action-${opt.id}`}
                onClick={() => setStatus(opt.id)}
                style={{
                  display:      'flex',
                  alignItems:   'center',
                  gap:          '12px',
                  padding:      '12px 14px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.855rem',
                  background:   status === opt.id
                    ? opt.selBg
                    : 'var(--white)',
                  color:        status === opt.id
                    ? '#fff'
                    : opt.defClr,
                  border:       `1.5px solid ${
                    status === opt.id
                      ? opt.selBdr
                      : 'var(--border2)'
                  }`,
                  borderRadius: '8px',
                  cursor:       'pointer',
                  textAlign:    'left',
                  transition:   'all 0.15s',
                  width:        '100%',
                }}
              >
                <span style={{
                  width:          '28px',
                  height:         '28px',
                  borderRadius:   '50%',
                  background:     status === opt.id
                    ? 'rgba(255,255,255,0.25)'
                    : `${opt.selBg}22`,
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  fontWeight:     700,
                  flexShrink:     0,
                }}>
                  {opt.icon}
                </span>
                <div>
                  <div style={{ fontWeight: 600 }}>{opt.label}</div>
                  <div style={{
                    fontSize:   '0.72rem',
                    opacity:    0.8,
                    marginTop:  '1px',
                    fontWeight: 400,
                  }}>
                    {opt.desc}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Resolution note */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Resolution Note{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <textarea
            data-testid="input-resolution"
            placeholder="Describe your findings and the action taken (min 10 characters)"
            value={resolution}
            onChange={e => {
              setResolution(e.target.value);
              setError('');
            }}
            rows={4}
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
              color:        'var(--text)',
            }}
          />
          <div style={{
            display:        'flex',
            justifyContent: 'flex-end',
            marginTop:      '3px',
          }}>
            <span style={{
              fontSize: '0.72rem',
              color:    resolution.length > 450
                ? 'var(--red)'
                : 'var(--text3)',
            }}>
              {resolution.length}/500
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-submit-resolve"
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
            {loading ? 'Submitting...' : 'Submit Review'}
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
export default function FraudAlerts() {
  const router = useRouter();

  const [alerts,       setAlerts]       = useState([]);
  const [summary,      setSummary]      = useState(null);
  const [pagination,   setPagination]   = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [statusFilter, setStatusFilter] = useState('open');
  const [severity,     setSeverity]     = useState('all');
  const [page,         setPage]         = useState(1);
  const [resolving,    setResolving]    = useState(null);
  const [selected,     setSelected]     = useState(null);
  const [pageAlert,    setPageAlert]    = useState('');
  const [alertType,    setAlertType]    = useState('success');

  useEffect(() => {
    loadAlerts();
  }, [statusFilter, severity, page]);

  async function loadAlerts() {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status',   statusFilter);
    if (severity     !== 'all') params.set('severity', severity);
    params.set('page',  String(page));
    params.set('limit', '15');

    const { ok, data } = await pgApi.getFraudAlerts(params.toString());
    if (ok) {
      setAlerts(data.data.alerts || []);
      setSummary(data.data.summary);
      setPagination(data.data.pagination);
    }
    setLoading(false);
  }

  function showAlert(msg, type = 'success') {
    setPageAlert(msg);
    setAlertType(type);
    setTimeout(() => setPageAlert(''), 4000);
  }

  const STATUS_FILTERS = [
    { id: 'all',       label: 'All'       },
    { id: 'open',      label: 'Open'      },
    { id: 'resolved',  label: 'Resolved'  },
    { id: 'dismissed', label: 'Dismissed' },
  ];

  const SEVERITY_FILTERS = [
    { id: 'all',      label: 'All Severity' },
    { id: 'critical', label: '🔴 Critical'  },
    { id: 'high',     label: '🟠 High'      },
    { id: 'medium',   label: '🟡 Medium'    },
    { id: 'low',      label: '🟢 Low'       },
  ];

  return (
    <>
      <Head><title>LearnWithDD — Fraud Alerts</title></Head>
      <PaymentLayout
        requiredPage="fraud-alerts"
        currentPage="Fraud Alerts"
        title="Fraud Alerts"
        subtitle="Review and resolve suspicious transaction flags"
      >

        {/* Page alert */}
        {pageAlert && (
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
            {alertType === 'success' ? '✓' : '⚠'} {pageAlert}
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
                icon:  '🚨',
              },
              {
                label: 'Open',
                value: summary.openCount,
                color: 'var(--red)',
                icon:  '🔓',
              },
              {
                label: 'Critical',
                value: summary.criticalCount,
                color: '#7f1d1d',
                icon:  '🔴',
              },
              {
                label: 'High Risk',
                value: summary.highCount,
                color: 'var(--red)',
                icon:  '🟠',
              },
              {
                label: 'At Risk Amount',
                value: `₹${(summary.totalAtRisk / 1000).toFixed(0)}K`,
                color: 'var(--red)',
                icon:  '💰',
              },
              {
                label: 'Resolved',
                value: summary.resolvedCount,
                color: 'var(--green)',
                icon:  '✅',
              },
            ].map(s => (
              <div key={s.label} style={{
                background:   s.label === 'Open' && summary.openCount > 0
                  ? '#fff5f5'
                  : 'var(--white)',
                border:       s.label === 'Open' && summary.openCount > 0
                  ? '1.5px solid #fecaca'
                  : '1.5px solid var(--border)',
                borderRadius: '10px',
                padding:      '12px 14px',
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
                  <span style={{ fontSize: '0.9rem' }}>{s.icon}</span>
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

        {/* Filters */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '10px',
          padding:      '14px 18px',
          marginBottom: '16px',
        }}>
          <div style={{
            display:      'flex',
            gap:          '6px',
            flexWrap:     'wrap',
            marginBottom: '10px',
          }}>
            {STATUS_FILTERS.map(f => (
              <button
                key={f.id}
                data-testid={`filter-${f.id}`}
                onClick={() => { setStatusFilter(f.id); setPage(1); }}
                style={{
                  padding:      '5px 12px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.78rem',
                  fontWeight:   600,
                  background:   statusFilter === f.id ? TEAL : 'var(--bg)',
                  color:        statusFilter === f.id ? '#fff' : 'var(--text2)',
                  border:       `1.5px solid ${statusFilter === f.id ? TEAL : 'var(--border2)'}`,
                  borderRadius: '20px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {f.label}
                {f.id === 'open' && summary?.openCount > 0 && (
                  <span style={{
                    marginLeft:  '4px',
                    display:     'inline-flex',
                    alignItems:  'center',
                    justifyContent:'center',
                    width:       '16px',
                    height:      '16px',
                    borderRadius:'50%',
                    background:  statusFilter === f.id
                      ? 'rgba(255,255,255,0.3)'
                      : 'var(--red)',
                    color:       '#fff',
                    fontSize:    '0.6rem',
                    fontWeight:  700,
                  }}>
                    {summary.openCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {SEVERITY_FILTERS.map(f => (
              <button
                key={f.id}
                data-testid={`severity-${f.id}`}
                onClick={() => { setSeverity(f.id); setPage(1); }}
                style={{
                  padding:      '4px 10px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.72rem',
                  fontWeight:   600,
                  background:   severity === f.id
                    ? 'var(--text)'
                    : 'var(--bg)',
                  color:        severity === f.id
                    ? '#fff'
                    : 'var(--text2)',
                  border:       `1.5px solid ${severity === f.id ? 'var(--text)' : 'var(--border2)'}`,
                  borderRadius: '20px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Alerts list */}
        {loading ? (
          <div style={{
            padding:   '48px',
            textAlign: 'center',
            color:     'var(--text3)',
            background:'var(--white)',
            borderRadius:'12px',
            border:    '1.5px solid var(--border)',
          }}>
            Loading fraud alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div style={{
            padding:   '60px',
            textAlign: 'center',
            background:'var(--white)',
            borderRadius:'12px',
            border:    '1.5px solid var(--border)',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>
              {statusFilter === 'open' ? '✓' : '🚨'}
            </div>
            <div style={{
              fontSize:   '1rem',
              fontWeight: 700,
              color:      'var(--text)',
            }}>
              {statusFilter === 'open'
                ? 'No open fraud alerts!'
                : 'No alerts found'}
            </div>
            {statusFilter === 'open' && (
              <div style={{
                fontSize:  '0.875rem',
                color:     'var(--text3)',
                marginTop: '6px',
              }}>
                All fraud alerts have been reviewed.
              </div>
            )}
          </div>
        ) : (
          <div style={{
            display:       'flex',
            flexDirection: 'column',
            gap:           '12px',
          }}>
            {alerts.map(alert => (
              <div
                key={alert.id}
                style={{
                  background:   alert.status === 'open' && alert.severity === 'critical'
                    ? '#fff5f5'
                    : 'var(--white)',
                  border:       alert.status === 'open' && alert.severity === 'critical'
                    ? '1.5px solid #fecaca'
                    : alert.status === 'open'
                      ? '1.5px solid var(--border)'
                      : '1.5px solid var(--border)',
                  borderRadius: '12px',
                  padding:      '20px',
                  transition:   'all 0.15s',
                }}
              >
                <div style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  alignItems:     'flex-start',
                  marginBottom:   '14px',
                  flexWrap:       'wrap',
                  gap:            '8px',
                }}>
                  {/* Left: ID + badges */}
                  <div>
                    <div style={{
                      display:      'flex',
                      alignItems:   'center',
                      gap:          '8px',
                      marginBottom: '6px',
                      flexWrap:     'wrap',
                    }}>
                      <span style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize:   '0.78rem',
                        fontWeight: 600,
                        color:      TEAL,
                      }}>
                        {alert.id}
                      </span>
                      <SeverityBadge severity={alert.severity} />
                      <AlertStatusBadge status={alert.status} />
                      <span style={{
                        fontSize:      '0.7rem',
                        fontWeight:    600,
                        padding:       '2px 8px',
                        borderRadius:  '20px',
                        background:    '#eef2ff',
                        color:         '#4f46e5',
                        textTransform: 'capitalize',
                      }}>
                        {alert.alertType?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div style={{
                      fontSize:   '0.875rem',
                      color:      'var(--text2)',
                      lineHeight: 1.5,
                      maxWidth:   '600px',
                    }}>
                      {alert.description}
                    </div>
                  </div>

                  {/* Right: score + time */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{
                      fontSize:      '1.5rem',
                      fontWeight:    700,
                      color:         alert.fraudScore >= 80 ? '#7f1d1d' :
                                     alert.fraudScore >= 60 ? 'var(--red)' :
                                     alert.fraudScore >= 40 ? '#f59e0b' :
                                     'var(--green)',
                      letterSpacing: '-0.5px',
                    }}>
                      {alert.fraudScore}
                    </div>
                    <div style={{
                      fontSize:   '0.68rem',
                      color:      'var(--text3)',
                      fontWeight: 500,
                    }}>
                      Risk Score
                    </div>
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                      marginTop: '4px',
                    }}>
                      {new Date(alert.createdAt).toLocaleDateString(
                        'en-IN',
                        { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
                      )}
                    </div>
                  </div>
                </div>

                {/* Transaction + merchant info */}
                <div style={{
                  display:             'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap:                 '8px',
                  marginBottom:        '14px',
                }}>
                  {[
                    ['Customer',    alert.customerName],
                    ['Amount',      `₹${alert.transactionAmount?.toLocaleString('en-IN')}`],
                    ['Method',      alert.paymentMethod?.toUpperCase() || '—'],
                    ['Merchant',    alert.merchantName],
                    ['Transaction', alert.transactionId],
                    ['Device',      alert.deviceType || '—'],
                  ].map(([k, v]) => (
                    <div key={k} style={{
                      background:   'var(--bg)',
                      borderRadius: '6px',
                      padding:      '8px 10px',
                    }}>
                      <div style={{
                        fontSize:      '0.65rem',
                        color:         'var(--text3)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.3px',
                        fontWeight:    600,
                        marginBottom:  '2px',
                      }}>
                        {k}
                      </div>
                      <div style={{
                        fontSize:   '0.82rem',
                        fontWeight: 600,
                        color:      'var(--text)',
                        fontFamily: k === 'Transaction'
                          ? "'JetBrains Mono', monospace"
                          : 'inherit',
                        fontSize:   k === 'Transaction' ? '0.72rem' : '0.82rem',
                        overflow:   'hidden',
                        textOverflow:'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {v}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Fraud score bar */}
                <div style={{ marginBottom: '14px' }}>
                  <FraudScoreBar score={alert.fraudScore} />
                </div>

                {/* Resolution info (if resolved/dismissed) */}
                {alert.resolution && (
                  <div style={{
                    padding:      '10px 12px',
                    background:   alert.status === 'resolved'
                      ? 'var(--green-lt)'
                      : 'var(--bg)',
                    border:       `1px solid ${
                      alert.status === 'resolved'
                        ? '#bbf7d0'
                        : 'var(--border)'
                    }`,
                    borderRadius: '7px',
                    fontSize:     '0.78rem',
                    color:        alert.status === 'resolved'
                      ? 'var(--green)'
                      : 'var(--text3)',
                    marginBottom: '12px',
                    lineHeight:   1.5,
                  }}>
                    <strong>Resolution:</strong> {alert.resolution}
                    {alert.reviewedByName && (
                      <span style={{ opacity: 0.7 }}>
                        {' '}— by {alert.reviewedByName}
                      </span>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div style={{
                  display:    'flex',
                  gap:        '8px',
                  flexWrap:   'wrap',
                }}>
                  <button
                    onClick={() => router.push(
                      `/payment/transaction-detail?id=${alert.transactionId}`
                    )}
                    style={{
                      padding:      '6px 14px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.78rem',
                      fontWeight:   600,
                      background:   '#f0fdfa',
                      color:        TEAL,
                      border:       '1px solid #ccfbf1',
                      borderRadius: '7px',
                      cursor:       'pointer',
                    }}
                  >
                    View Transaction →
                  </button>

                  {alert.status === 'open' && (
                    <button
                      data-testid={`btn-review-${alert.id}`}
                      onClick={() => setResolving(alert)}
                      style={{
                        padding:      '6px 14px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.78rem',
                        fontWeight:   600,
                        background:   alert.severity === 'critical'
                          ? 'var(--red)'
                          : TEAL,
                        color:        '#fff',
                        border:       'none',
                        borderRadius: '7px',
                        cursor:       'pointer',
                      }}
                    >
                      {alert.severity === 'critical'
                        ? '🚨 Review Now'
                        : 'Review Alert'}
                    </button>
                  )}

                  {selected?.id === alert.id && alert.merchantAlerts?.length > 0 && (
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                      alignSelf: 'center',
                    }}>
                      +{alert.merchantAlerts.length} other alert(s) from this merchant
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div style={{
                display:        'flex',
                justifyContent: 'center',
                alignItems:     'center',
                gap:            '8px',
                padding:        '14px 0',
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
          </div>
        )}

        {/* Resolve modal */}
        {resolving && (
          <ResolveModal
            alert={resolving}
            onSuccess={data => {
              setResolving(null);
              showAlert(
                `Alert ${data.alertId} marked as ${data.status}.`,
                'success'
              );
              loadAlerts();
            }}
            onClose={() => setResolving(null)}
          />
        )}

      </PaymentLayout>
    </>
  );
}