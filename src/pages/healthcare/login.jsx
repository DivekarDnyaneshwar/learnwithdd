import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

export default function HealthcareLogin() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionMsg, setSessionMsg] = useState('');

  useEffect(() => {
    if (router.query.reason === 'session_expired') {
      setSessionMsg('Your session has expired. Please log in again.');
    }
    // If already logged in redirect to dashboard
    const token = sessionStorage.getItem('learnwithdd_hc_token');
    if (token) router.replace('/healthcare/dashboard');
  }, [router.query]);

  const set = k => e => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
  };

  function validate() {
    const e = {};
    if (!form.email.trim())          e.email    = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email address.';
    if (!form.password.trim())       e.password = 'Password is required.';
    return e;
  }

  async function doLogin() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    setSubmitError('');
    setErrors({});

    const { ok, data } = await hcApi.login({ email: form.email.trim(), password: form.password });

    setLoading(false);

    if (!ok) {
      // Show field-level errors from API
      if (data.errors && data.errors.length > 0) {
        const apiErrors = {};
        data.errors.forEach(e => { apiErrors[e.field] = e.message; });
        setErrors(apiErrors);
      } else {
        setSubmitError(data.message || 'Login failed. Please try again.');
      }
      return;
    }

    // Save session
    sessionStorage.setItem('learnwithdd_hc_token', data.data.token);
    sessionStorage.setItem('learnwithdd_hc_user',  JSON.stringify(data.data.user));

    router.push('/healthcare/dashboard');
  }

  const inputStyle = (field) => ({
    width: '100%', padding: '10px 12px',
    fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)',
    border: `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '8px', background: 'var(--white)', outline: 'none',
    transition: 'border-color 0.15s',
  });

  return (
    <>
      <Head><title>LearnWithDD — Healthcare Login</title></Head>
      <div style={{ fontFamily: "'Inter',sans-serif", background: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', height: '56px', display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', textDecoration: 'none' }}>
            <div style={{ width: '28px', height: '28px', background: PURPLE, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.65rem', fontWeight: 500 }}>QA</div>
            LearnWithDD
          </Link>
          <Link href="/" style={{ fontSize: '0.82rem', color: 'var(--text2)', textDecoration: 'none' }}>← Back to portal</Link>
        </nav>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
          <div style={{ width: '100%', maxWidth: '440px' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ width: '56px', height: '56px', background: '#f5f3ff', border: '1.5px solid #ede9fe', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', margin: '0 auto 14px' }}>🏥</div>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px', marginBottom: '6px' }}>Healthcare System</h1>
              <p style={{ fontSize: '0.855rem', color: 'var(--text2)' }}>Sign in to your account to continue</p>
            </div>

            {/* Session expired message */}
            {sessionMsg && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 500, marginBottom: '16px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' }}>
                ⚠ {sessionMsg}
              </div>
            )}

            {/* Submit error */}
            {submitError && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 500, marginBottom: '16px', background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca' }}>
                ⚠ {submitError}
              </div>
            )}

            {/* Form */}
            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '14px', padding: '32px' }}>

              {/* Demo credentials */}
              <div style={{ background: '#f5f3ff', border: '1px solid #ede9fe', borderRadius: '8px', padding: '12px 14px', marginBottom: '24px', fontSize: '0.78rem', color: 'var(--text2)' }}>
                <div style={{ fontWeight: 700, color: PURPLE, marginBottom: '8px' }}>Demo Accounts</div>
                <div style={{ display: 'grid', gap: '4px' }}>
                  {[
                    ['Super Admin', 'super@learnwithdd.com',     'Super@123'],
                    ['Admin',       'admin@learnwithdd.com',     'Admin@123'],
                    ['Doctor',      'doctor@learnwithdd.com',    'Doctor@123'],
                    ['Receptionist','reception@learnwithdd.com', 'Recept@123'],
                    ['Patient',     'patient@learnwithdd.com',   'Patient@123'],
                  ].map(([role, email, pass]) => (
                    <div
                      key={role}
                      onClick={() => setForm({ email, password: pass })}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 8px', borderRadius: '6px', cursor: 'pointer', background: 'var(--white)', border: '1px solid #ede9fe', transition: 'all 0.15s' }}
                    >
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', background: '#ede9fe', color: PURPLE, whiteSpace: 'nowrap' }}>{role}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text2)', flex: 1 }}>{email}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono',monospace" }}>{pass}</span>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text3)', marginTop: '6px' }}>Click any row to auto-fill credentials</div>
              </div>

              {/* Email */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                  Email Address <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  id="email" name="email" type="email"
                  data-testid="input-email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={set('email')}
                  onKeyDown={e => e.key === 'Enter' && doLogin()}
                  style={inputStyle('email')}
                />
                {errors.email && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    ⚠ {errors.email}
                  </div>
                )}
              </div>

              {/* Password */}
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>
                    Password <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <Link href="/healthcare/forgot-password" style={{ fontSize: '0.78rem', color: PURPLE, textDecoration: 'none', fontWeight: 500 }}>
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="password" name="password" type="password"
                  data-testid="input-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={set('password')}
                  onKeyDown={e => e.key === 'Enter' && doLogin()}
                  style={inputStyle('password')}
                />
                {errors.password && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '5px' }}>
                    ⚠ {errors.password}
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '20px', fontSize: '0.75rem', color: 'var(--text3)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#fef9c3', color: '#854d0e', padding: '2px 7px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 600, border: '1px solid #fde047' }}>⚠ Bug</span>
                {' '}Error message reveals whether email or password is wrong (enumeration attack).
              </div>

              <button
                id="btn-login" data-testid="btn-login"
                onClick={doLogin}
                disabled={loading}
                style={{ width: '100%', padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.15s' }}
              >{loading ? 'Signing in...' : 'Sign In'}</button>

              <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.82rem', color: 'var(--text2)' }}>
                New patient?{' '}
                <Link href="/healthcare/register" style={{ color: PURPLE, fontWeight: 600, textDecoration: 'none' }}>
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