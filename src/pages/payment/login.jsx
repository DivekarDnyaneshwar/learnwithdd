// ============================================================
// Payment Gateway Login Page
// Public — redirects to dashboard if already logged in
// Shows demo credentials for easy testing
// BUG: error reveals email vs password mismatch
// ============================================================

import { useState, useEffect } from 'react';
import { useRouter }           from 'next/router';
import Head                    from 'next/head';
import Link                    from 'next/link';
import { pgApi }               from '../../lib/pgApiClient';

const TEAL = '#0f766e';

const DEMO_ACCOUNTS = [
  {
    role:         'Admin',
    email:        'admin@learnwithdd.com',
    password:     'Admin@123',
    desc:         'Full gateway management access',
    icon:         '👑',
    color:        '#7c3aed',
    bg:           '#f5f3ff',
    border:       '#ede9fe',
  },
  {
    role:         'Merchant',
    email:        'merchant@learnwithdd.com',
    password:     'Merch@123',
    desc:         'Raj Enterprises — KYC Verified',
    icon:         '🏪',
    color:        TEAL,
    bg:           '#f0fdfa',
    border:       '#ccfbf1',
  },
  {
    role:         'Merchant 2',
    email:        'merchant2@learnwithdd.com',
    password:     'Merch@123',
    desc:         'Priya Online Store — KYC Pending',
    icon:         '🏪',
    color:        '#b45309',
    bg:           '#fef9c3',
    border:       '#fde047',
  },
];

export default function PaymentLogin() {
  const router = useRouter();

  const [form,         setForm]         = useState({ email: '', password: '' });
  const [errors,       setErrors]       = useState({});
  const [submitError,  setSubmitError]  = useState('');
  const [loading,      setLoading]      = useState(false);
  const [sessionMsg,   setSessionMsg]   = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (router.query.reason === 'session_expired') {
      setSessionMsg('Your session has expired. Please log in again.');
    }
    const token = sessionStorage.getItem('learnwithdd_pg_token');
    if (token) router.replace('/payment/dashboard');
  }, [router.query]);

  const set = k => e => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
  };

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

  async function doLogin() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    setSubmitError('');
    setErrors({});

    const { ok, data } = await pgApi.login({
      email:    form.email.trim(),
      password: form.password,
    });

    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
      } else {
        setSubmitError(data.message || 'Login failed. Please try again.');
      }
      return;
    }

    sessionStorage.setItem('learnwithdd_pg_token', data.data.token);
    sessionStorage.setItem('learnwithdd_pg_user',  JSON.stringify({
      ...data.data.user,
      kycStatus:    data.data.user.kycStatus,
      businessName: data.data.user.businessName,
    }));

    router.push('/payment/dashboard');
  }

  const inp = field => ({
    width:        '100%',
    padding:      '10px 12px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.875rem',
    color:        'var(--text)',
    border:       `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '8px',
    background:   'var(--white)',
    outline:      'none',
    transition:   'border-color 0.15s',
  });

  return (
    <>
      <Head><title>LearnWithDD — Payment Gateway Login</title></Head>
      <div style={{
        fontFamily:    "'Inter', sans-serif",
        background:    'var(--bg)',
        minHeight:     '100vh',
        display:       'flex',
        flexDirection: 'column',
      }}>

        {/* Navbar */}
        <nav style={{
          background:     'var(--white)',
          borderBottom:   '1px solid var(--border)',
          height:         '56px',
          display:        'flex',
          alignItems:     'center',
          padding:        '0 24px',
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
          <div style={{ width: '100%', maxWidth: '480px' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{
                width:          '64px',
                height:         '64px',
                background:     '#f0fdfa',
                border:         '1.5px solid #ccfbf1',
                borderRadius:   '16px',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                fontSize:       '1.8rem',
                margin:         '0 auto 16px',
              }}>
                💳
              </div>
              <h1 style={{
                fontSize:      '1.4rem',
                fontWeight:    700,
                color:         'var(--text)',
                letterSpacing: '-0.3px',
                marginBottom:  '6px',
              }}>
                Payment Gateway
              </h1>
              <p style={{ fontSize: '0.855rem', color: 'var(--text2)' }}>
                Sign in to access your payment dashboard
              </p>
            </div>

            {/* Session expired */}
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

            {/* Form card */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '14px',
              padding:      '32px',
            }}>

              {/* Demo accounts */}
              <div style={{
                background:   '#f0fdfa',
                border:       '1px solid #ccfbf1',
                borderRadius: '10px',
                padding:      '14px',
                marginBottom: '24px',
              }}>
                <div style={{
                  fontSize:      '0.72rem',
                  fontWeight:    700,
                  color:         TEAL,
                  marginBottom:  '10px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  Demo Accounts — Click to auto-fill
                </div>
                <div style={{
                  display:       'flex',
                  flexDirection: 'column',
                  gap:           '6px',
                }}>
                  {DEMO_ACCOUNTS.map(acc => (
                    <div
                      key={acc.email}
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
                        border:       `1px solid ${acc.border}`,
                        transition:   'all 0.15s',
                      }}
                    >
                      <span style={{ fontSize: '1rem' }}>{acc.icon}</span>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{
                          display:    'flex',
                          alignItems: 'center',
                          gap:        '6px',
                          marginBottom:'1px',
                        }}>
                          <span style={{
                            fontSize:   '0.72rem',
                            fontWeight: 700,
                            color:      acc.color,
                          }}>
                            {acc.role}
                          </span>
                          <span style={{
                            fontSize:     '0.72rem',
                            color:        'var(--text2)',
                            overflow:     'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace:   'nowrap',
                          }}>
                            {acc.email}
                          </span>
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
                        flexShrink: 0,
                      }}>
                        {acc.password}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Email */}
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
                  style={inp('email')}
                  autoComplete="email"
                />
                {errors.email && (
                  <div style={{
                    fontSize:  '0.78rem',
                    color:     'var(--red)',
                    marginTop: '5px',
                  }}>
                    ⚠ {errors.email}
                  </div>
                )}
              </div>

              {/* Password */}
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
                  <Link href="/payment/forgot-password" style={{
                    fontSize:       '0.78rem',
                    color:          TEAL,
                    textDecoration: 'none',
                    fontWeight:     500,
                  }}>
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
                  style={inp('password')}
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
                is wrong (enumeration vulnerability).
              </div>

              {/* Submit */}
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
                  background:   loading ? '#5eead4' : TEAL,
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
                New merchant?{' '}
                <Link href="/payment/register" style={{
                  color:          TEAL,
                  fontWeight:     600,
                  textDecoration: 'none',
                }}>
                  Register your business
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

