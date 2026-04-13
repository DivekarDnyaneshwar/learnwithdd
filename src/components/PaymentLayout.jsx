// ============================================================
// Payment Gateway Layout
// Wraps all protected payment pages
// Handles auth, access denied, loading states
// ============================================================

import Link              from 'next/link';
import { useRouter }     from 'next/router';
import { useState, useEffect } from 'react';
import PaymentSidebar    from './PaymentSidebar';
import usePaymentAuth    from '../hooks/usePaymentAuth';
import { pgApi }         from '../lib/pgApiClient';

const TEAL = '#0f766e';

export default function PaymentLayout({
  requiredPage,
  currentPage,
  title,
  subtitle,
  children,
  fullWidth = false,
}) {
  const router = useRouter();
  const { checking, user, accessDenied } = usePaymentAuth(requiredPage);
  const [alertCount, setAlertCount] = useState(0);

  // Fetch open fraud alerts count for admin
  useEffect(() => {
    if (user && user.role === 'admin') {
      pgApi.getFraudAlerts('status=open').then(({ ok, data }) => {
        if (ok) setAlertCount(data.data.summary.openCount || 0);
      });
    }
  }, [user]);

  async function handleLogout() {
    try {
      const token = sessionStorage.getItem('learnwithdd_pg_token');
      await pgApi.logout({ token });
    } catch {}
    sessionStorage.removeItem('learnwithdd_pg_token');
    sessionStorage.removeItem('learnwithdd_pg_user');
    router.push('/payment/login');
  }

  // ── Loading ────────────────────────────────────────────
  if (checking) {
    return (
      <div style={{
        minHeight:      '100vh',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        background:     '#f0fdfa',
        fontFamily:     "'Inter', sans-serif",
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '14px' }}>
            💳
          </div>
          <div style={{
            fontSize:   '0.9rem',
            color:      'var(--text2)',
            fontWeight: 500,
          }}>
            Loading payment gateway...
          </div>
        </div>
      </div>
    );
  }

  // ── Access denied ──────────────────────────────────────
  if (accessDenied) {
    return (
      <div style={{
        minHeight:     '100vh',
        display:       'flex',
        flexDirection: 'column',
        fontFamily:    "'Inter', sans-serif",
      }}>
        <nav style={{
          background:     'var(--white)',
          borderBottom:   '1px solid var(--border)',
          height:         '56px',
          display:        'flex',
          alignItems:     'center',
          padding:        '0 24px',
          justifyContent: 'space-between',
        }}>
          <div style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '8px',
            fontWeight: 700,
            fontSize:   '0.95rem',
            color:      'var(--text)',
          }}>
            <div style={{
              width:          '28px',
              height:         '28px',
              background:     TEAL,
              borderRadius:   '7px',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              color:          '#fff',
              fontSize:       '0.65rem',
              fontWeight:     500,
            }}>QA</div>
            LearnWithDD — Payment
          </div>
          <button
            onClick={handleLogout}
            style={{
              fontSize:     '0.8rem',
              fontWeight:   600,
              padding:      '6px 14px',
              borderRadius: '7px',
              border:       '1px solid var(--border2)',
              background:   'var(--white)',
              cursor:       'pointer',
              fontFamily:   "'Inter', sans-serif",
            }}
          >
            Log out
          </button>
        </nav>
        <div style={{
          flex:           1,
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          padding:        '40px',
        }}>
          <div style={{ textAlign: 'center', maxWidth: '400px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>
              🚫
            </div>
            <h1 style={{
              fontSize:     '1.25rem',
              fontWeight:   700,
              color:        'var(--text)',
              marginBottom: '8px',
            }}>
              Access Denied
            </h1>
            <p style={{
              fontSize:     '0.875rem',
              color:        'var(--text2)',
              marginBottom: '24px',
              lineHeight:   1.6,
            }}>
              Your role (<strong>{user?.role}</strong>) does not have
              permission to access this page.
            </p>
            <button
              onClick={() => router.push('/payment/dashboard')}
              style={{
                padding:      '10px 24px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.9rem',
                fontWeight:   600,
                background:   TEAL,
                color:        '#fff',
                border:       'none',
                borderRadius: '8px',
                cursor:       'pointer',
              }}
            >
              ← Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main layout ────────────────────────────────────────
  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Navbar */}
      <nav style={{
        background:     'var(--white)',
        borderBottom:   '1px solid var(--border)',
        height:         '56px',
        display:        'flex',
        alignItems:     'center',
        padding:        '0 24px',
        position:       'sticky',
        top:            0,
        zIndex:         200,
      }}>
        {/* Logo */}
        <Link href="/" style={{
          display:        'flex',
          alignItems:     'center',
          gap:            '8px',
          fontWeight:     700,
          fontSize:       '0.95rem',
          color:          'var(--text)',
          marginRight:    '8px',
          textDecoration: 'none',
        }}>
          <div style={{
            width:          '28px',
            height:         '28px',
            background:     TEAL,
            borderRadius:   '7px',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            color:          '#fff',
            fontFamily:     "'JetBrains Mono', monospace",
            fontSize:       '0.65rem',
            fontWeight:     500,
          }}>
            QA
          </div>
          LearnWithDD
        </Link>

        {/* Separator */}
        <div style={{
          width:      '1px',
          height:     '20px',
          background: 'var(--border2)',
          margin:     '0 12px',
        }} />

        {/* Breadcrumb */}
        <div style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '6px',
          fontSize:   '0.82rem',
          flex:       1,
        }}>
          <Link href="/" style={{
            color:          'var(--text2)',
            textDecoration: 'none',
          }}>
            Portal
          </Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <Link href="/payment/dashboard" style={{
            color:          'var(--text2)',
            textDecoration: 'none',
          }}>
            Payment Gateway
          </Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <span style={{
            fontWeight: 600,
            color:      'var(--text)',
          }}>
            {currentPage}
          </span>
          <span style={{
            fontSize:      '0.7rem',
            fontWeight:    600,
            padding:       '2px 8px',
            borderRadius:  '20px',
            background:    '#f0fdfa',
            color:         TEAL,
            border:        '1px solid #ccfbf1',
            marginLeft:    '4px',
          }}>
            Fintech
          </span>
        </div>

        {/* Right side */}
        <div style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '8px',
        }}>

          {/* Fraud alert bell for admin */}
          {user?.role === 'admin' && alertCount > 0 && (
            <Link href="/payment/fraud-alerts" style={{
              display:        'flex',
              alignItems:     'center',
              gap:            '5px',
              padding:        '5px 10px',
              borderRadius:   '7px',
              background:     'var(--red-lt)',
              color:          'var(--red)',
              border:         '1px solid #fecaca',
              textDecoration: 'none',
              fontSize:       '0.78rem',
              fontWeight:     600,
            }}>
              🚨
              <span>{alertCount} alert{alertCount !== 1 ? 's' : ''}</span>
            </Link>
          )}

          {/* User pill */}
          <div style={{
            display:      'flex',
            alignItems:   'center',
            gap:          '7px',
            fontSize:     '0.82rem',
            color:        'var(--text2)',
            fontWeight:   500,
            padding:      '5px 10px',
            borderRadius: '8px',
            border:       '1px solid var(--border)',
            background:   'var(--bg)',
          }}>
            <div style={{
              width:          '24px',
              height:         '24px',
              borderRadius:   '50%',
              background:     TEAL,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              fontSize:       '0.65rem',
              fontWeight:     600,
              color:          '#fff',
            }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span style={{
              maxWidth:     '120px',
              overflow:     'hidden',
              textOverflow: 'ellipsis',
              whiteSpace:   'nowrap',
            }}>
              {user?.businessName || user?.name || 'User'}
            </span>
          </div>

          {/* Role badge */}
          <div style={{
            fontSize:      '0.7rem',
            fontWeight:    600,
            padding:       '2px 8px',
            borderRadius:  '20px',
            background:    '#f0fdfa',
            color:         TEAL,
            border:        '1px solid #ccfbf1',
            textTransform: 'capitalize',
          }}>
            {user?.role}
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              fontSize:     '0.8rem',
              fontWeight:   600,
              padding:      '6px 14px',
              borderRadius: '7px',
              border:       '1px solid var(--border2)',
              background:   'var(--white)',
              color:        'var(--text2)',
              cursor:       'pointer',
              fontFamily:   "'Inter', sans-serif",
            }}
          >
            Log out
          </button>
        </div>
      </nav>

      {/* App shell */}
      <div style={{
        display:   'flex',
        minHeight: 'calc(100vh - 56px)',
      }}>
        <PaymentSidebar user={user} alertCount={alertCount} />

        <main style={{
          flex:       1,
          padding:    fullWidth ? '0' : '32px 36px',
          background: 'var(--bg)',
          overflow:   'auto',
        }}>
          {!fullWidth && (
            <div style={{ marginBottom: '24px' }}>
              <h1 style={{
                fontSize:      '1.35rem',
                fontWeight:    700,
                color:         'var(--text)',
                letterSpacing: '-0.4px',
                marginBottom:  '4px',
              }}>
                {title}
              </h1>
              {subtitle && (
                <p style={{
                  fontSize: '0.875rem',
                  color:    'var(--text2)',
                }}>
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}