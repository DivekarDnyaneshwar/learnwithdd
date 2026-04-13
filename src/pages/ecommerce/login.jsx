// ============================================================
// E-Commerce Login Page
// Public page — redirects to dashboard/products if logged in
// Shows demo credentials for easy testing
// BUG: error reveals whether email or password is wrong
// ============================================================

import { useState, useEffect } from 'react';
import { useRouter }           from 'next/router';
import Head                    from 'next/head';
import Link                    from 'next/link';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

const DEMO_ACCOUNTS = [
  {
    role:     'Admin',
    email:    'admin@learnwithdd.com',
    password: 'Admin@123',
    desc:     'Full store management access',
    color:    '#7c3aed',
    bg:       '#f5f3ff',
  },
  {
    role:     'Customer',
    email:    'customer@learnwithdd.com',
    password: 'Cust@123',
    desc:     'Browse, cart, checkout, orders',
    color:    INDIGO,
    bg:       '#eef2ff',
  },
];

export default function EcommerceLogin() {
  const router = useRouter();

  const [form, setForm]           = useState({ email: '', password: '' });
  const [errors, setErrors]       = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading]     = useState(false);
  const [sessionMsg, setSessionMsg] = useState('');

  // ── Check for session expiry message ──────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (router.query.reason === 'session_expired') {
      setSessionMsg(
        'Your session has expired. Please log in again.'
      );
    }

    // If already logged in redirect away
    const token = sessionStorage.getItem('learnwithdd_ec_token');
    const user  = sessionStorage.getItem('learnwithdd_ec_user');

    if (token && user) {
      try {
        const parsed = JSON.parse(user);
        router.replace(
          parsed.role === 'admin'
            ? '/ecommerce/dashboard'
            : '/ecommerce/products'
        );
      } catch {}
    }
  }, [router.query]);

  // ── Field change handler ───────────────────────────────
  const set = k => e => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
  };

  // ── Client-side validation ─────────────────────────────
  function validate() {
    const e = {};
    if (!form.email.trim()) {
      e.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Please enter a valid email address.';
    }
    if (!form.password.trim()) {
      e.password = 'Password is required.';
    }
    return e;
  }

  // ── Submit handler ─────────────────────────────────────
  async function doLogin() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    setLoading(true);
    setSubmitError('');
    setErrors({});

    const { ok, data } = await ecApi.login({
      email:    form.email.trim(),
      password: form.password,
    });

    setLoading(false);

    if (!ok) {
      // Show field-level errors from API
      if (data.errors && data.errors.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => {
          apiErrors[err.field] = err.message;
        });
        setErrors(apiErrors);
      } else {
        setSubmitError(
          data.message || 'Login failed. Please try again.'
        );
      }
      return;
    }

    // ── Save session ─────────────────────────────────────
    sessionStorage.setItem('learnwithdd_ec_token', data.data.token);
    sessionStorage.setItem(
      'learnwithdd_ec_user',
      JSON.stringify(data.data.user)
    );

    // ── Redirect based on role ───────────────────────────
    if (data.data.user.role === 'admin') {
      router.push('/ecommerce/dashboard');
    } else {
      router.push('/ecommerce/products');
    }
  }

  // ── Input style helper ─────────────────────────────────
  const inputStyle = field => ({
    width:       '100%',
    padding:     '10px 12px',
    fontFamily:  "'Inter', sans-serif",
    fontSize:    '0.875rem',
    color:       'var(--text)',
    border:      `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius:'8px',
    background:  'var(--white)',
    outline:     'none',
    transition:  'border-color 0.15s',
  });

  return (
    <>
      <Head><title>LearnWithDD — E-Commerce Login</title></Head>
      <div style={{
        fontFamily: "'Inter', sans-serif",
        background: 'var(--bg)',
        minHeight:  '100vh',
        display:    'flex',
        flexDirection: 'column',
      }}>

        {/* Navbar */}
        <nav style={{
          background:   'var(--white)',
          borderBottom: '1px solid var(--border)',
          height:       '56px',
          display:      'flex',
          alignItems:   'center',
          padding:      '0 24px',
          justifyContent: 'space-between',
        }}>
          <Link href="/" style={{
            display:        'flex',
            alignItems:     'center',
            gap:            '8px',
            fontWeight:     700,
            fontSize:       '0.95rem',
            color:          'var(--text)',
            textDecoration: 'none',
          }}>
            <div style={{
              width:        '28px',
              height:       '28px',
              background:   INDIGO,
              borderRadius: '7px',
              display:      'flex',
              alignItems:   'center',
              justifyContent: 'center',
              color:        '#fff',
              fontFamily:   "'JetBrains Mono', monospace",
              fontSize:     '0.65rem',
              fontWeight:   500,
            }}>QA</div>
            LearnWithDD
          </Link>
          <Link href="/" style={{
            fontSize:       '0.82rem',
            color:          'var(--text2)',
            textDecoration: 'none',
          }}>
            ← Back to portal
          </Link>
        </nav>

        {/* Main content */}
        <div style={{
          flex:           1,
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          padding:        '40px 24px',
        }}>
          <div style={{ width: '100%', maxWidth: '460px' }}>

            {/* Header */}
            <div style={{
              textAlign:    'center',
              marginBottom: '28px',
            }}>
              <div style={{
                width:        '56px',
                height:       '56px',
                background:   '#eef2ff',
                border:       '1.5px solid #e0e7ff',
                borderRadius: '14px',
                display:      'flex',
                alignItems:   'center',
                justifyContent: 'center',
                fontSize:     '1.6rem',
                margin:       '0 auto 14px',
              }}>
                🛒
              </div>
              <h1 style={{
                fontSize:      '1.35rem',
                fontWeight:    700,
                color:         'var(--text)',
                letterSpacing: '-0.3px',
                marginBottom:  '6px',
              }}>
                E-Commerce Store
              </h1>
              <p style={{
                fontSize: '0.855rem',
                color:    'var(--text2)',
              }}>
                Sign in to shop or manage the store
              </p>
            </div>

            {/* Session expired message */}
            {sessionMsg && (
              <div style={{
                padding:      '10px 14px',
                borderRadius: '8px',
                fontSize:     '0.82rem',
                fontWeight:   500,
                marginBottom: '16px',
                background:   '#fef9c3',
                color:        '#854d0e',
                border:       '1px solid #fde047',
              }}>
                ⚠ {sessionMsg}
              </div>
            )}

            {/* Submit error */}
            {submitError && (
              <div style={{
                padding:      '10px 14px',
                borderRadius: '8px',
                fontSize:     '0.82rem',
                fontWeight:   500,
                marginBottom: '16px',
                background:   'var(--red-lt)',
                color:        'var(--red)',
                border:       '1px solid #fecaca',
              }}>
                ⚠ {submitError}
              </div>
            )}

            {/* Login form */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '14px',
              padding:      '32px',
            }}>

              {/* Demo accounts */}
              <div style={{
                background:   '#eef2ff',
                border:       '1px solid #e0e7ff',
                borderRadius: '10px',
                padding:      '14px',
                marginBottom: '24px',
              }}>
                <div style={{
                  fontSize:     '0.75rem',
                  fontWeight:   700,
                  color:        INDIGO,
                  marginBottom: '10px',
                  textTransform:'uppercase',
                  letterSpacing:'0.5px',
                }}>
                  Demo Accounts — Click to auto-fill
                </div>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}>
                  {DEMO_ACCOUNTS.map(acc => (
                    <div
                      key={acc.role}
                      onClick={() => setForm({
                        email:    acc.email,
                        password: acc.password,
                      })}
                      style={{
                        display:      'flex',
                        alignItems:   'center',
                        gap:          '10px',
                        padding:      '8px 10px',
                        borderRadius: '7px',
                        cursor:       'pointer',
                        background:   acc.bg,
                        border:       `1px solid ${acc.color}22`,
                        transition:   'all 0.15s',
                      }}
                    >
                      <span style={{
                        display:       'inline-flex',
                        alignItems:    'center',
                        justifyContent:'center',
                        fontSize:      '0.68rem',
                        fontWeight:    700,
                        padding:       '2px 8px',
                        borderRadius:  '4px',
                        background:    acc.color,
                        color:         '#fff',
                        whiteSpace:    'nowrap',
                        minWidth:      '70px',
                      }}>
                        {acc.role}
                      </span>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{
                          fontSize:     '0.75rem',
                          fontWeight:   600,
                          color:        'var(--text)',
                        }}>
                          {acc.email}
                        </div>
                        <div style={{
                          fontSize: '0.68rem',
                          color:    'var(--text3)',
                        }}>
                          {acc.desc}
                        </div>
                      </div>
                      <span style={{
                        fontSize:   '0.72rem',
                        fontFamily: "'JetBrains Mono', monospace",
                        color:      'var(--text3)',
                        whiteSpace: 'nowrap',
                      }}>
                        {acc.password}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Email field */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{
                  display:      'block',
                  fontSize:     '0.82rem',
                  fontWeight:   600,
                  color:        'var(--text)',
                  marginBottom: '6px',
                }}>
                  Email Address{' '}
                  <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  data-testid="input-email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={set('email')}
                  onKeyDown={e => e.key === 'Enter' && doLogin()}
                  style={inputStyle('email')}
                  autoComplete="email"
                />
                {errors.email && (
                  <div style={{
                    fontSize:  '0.78rem',
                    color:     'var(--red)',
                    marginTop: '5px',
                    display:   'flex',
                    alignItems:'center',
                    gap:       '4px',
                  }}>
                    ⚠ {errors.email}
                  </div>
                )}
              </div>

              {/* Password field */}
              <div style={{ marginBottom: '8px' }}>
                <div style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  alignItems:     'center',
                  marginBottom:   '6px',
                }}>
                  <label style={{
                    fontSize:  '0.82rem',
                    fontWeight:600,
                    color:     'var(--text)',
                  }}>
                    Password{' '}
                    <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <Link
                    href="/ecommerce/forgot-password"
                    style={{
                      fontSize:       '0.78rem',
                      color:          INDIGO,
                      textDecoration: 'none',
                      fontWeight:     500,
                    }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  data-testid="input-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={set('password')}
                  onKeyDown={e => e.key === 'Enter' && doLogin()}
                  style={inputStyle('password')}
                  autoComplete="current-password"
                />
                {errors.password && (
                  <div style={{
                    fontSize:  '0.78rem',
                    color:     'var(--red)',
                    marginTop: '5px',
                  }}>
                    ⚠ {errors.password}
                  </div>
                )}
              </div>

              {/* Bug note */}
              <div style={{
                marginBottom: '20px',
                padding:      '6px 10px',
                background:   '#fef9c3',
                border:       '1px solid #fde047',
                borderRadius: '5px',
                fontSize:     '0.72rem',
                color:        '#854d0e',
              }}>
                <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
                {' '}Error message reveals whether email or password
                is wrong (enumeration attack vulnerability).
              </div>

              {/* Submit button */}
              <button
                id="btn-login"
                data-testid="btn-login"
                onClick={doLogin}
                disabled={loading}
                style={{
                  width:        '100%',
                  padding:      '11px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.9rem',
                  fontWeight:   600,
                  background:   loading ? '#a5b4fc' : INDIGO,
                  color:        '#fff',
                  border:       'none',
                  borderRadius: '8px',
                  cursor:       loading ? 'not-allowed' : 'pointer',
                  transition:   'background 0.15s',
                }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              {/* Register link */}
              <div style={{
                textAlign:  'center',
                marginTop:  '20px',
                fontSize:   '0.82rem',
                color:      'var(--text2)',
              }}>
                New customer?{' '}
                <Link
                  href="/ecommerce/register"
                  style={{
                    color:          INDIGO,
                    fontWeight:     600,
                    textDecoration: 'none',
                  }}
                >
                  Create an account
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}