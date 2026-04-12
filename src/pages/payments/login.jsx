import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { paymentApi } from '../../lib/paymentApiClient';

const INDIGO = '#4f46e5';

export default function PaymentLogin() {
  const router = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [alert,    setAlert]    = useState(null);
  const [loading,  setLoading]  = useState(false);

  async function doLogin() {
    setLoading(true);
    setAlert(null);

    const { ok, data } = await paymentApi.login({ email, password });
    setLoading(false);

    if (!ok) {
      setAlert({ type: 'error', msg: `⚠ ${data.message || 'Login failed. Please try again.'}` });
      return;
    }

    sessionStorage.setItem('pg_token', data.data.token);
    sessionStorage.setItem('pg_user', JSON.stringify(data.data.user));

    setAlert({ type: 'success', msg: '✓ Login successful. Redirecting...' });
    setTimeout(() => router.push('/payments/dashboard'), 1000);
  }

  const alertStyles = {
    error:   { background: 'var(--red-lt)',   color: 'var(--red)',   border: '1px solid #fecaca' },
    success: { background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0' },
  };

  return (
    <>
      <Head><title>QALab — Payment Gateway Login</title></Head>
      <div style={{ fontFamily: "'Inter',sans-serif", background: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', height: '56px', display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', textDecoration: 'none' }}>
            <div style={{ width: '28px', height: '28px', background: INDIGO, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.65rem', fontWeight: 500 }}>PG</div>
            QALab
          </Link>
          <Link href="/" style={{ fontSize: '0.82rem', color: 'var(--text2)', textDecoration: 'none' }}>← Back to portal</Link>
        </nav>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '14px', padding: '40px', width: '100%', maxWidth: '420px' }}>

            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ width: '52px', height: '52px', background: '#eef2ff', border: '1.5px solid #c7d2fe', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', margin: '0 auto 14px' }}>💳</div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px', marginBottom: '6px' }}>Payment Gateway</h1>
              <p style={{ fontSize: '0.855rem', color: 'var(--text2)' }}>Sign in to access the payment management system</p>
            </div>

            <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', padding: '12px 14px', marginBottom: '20px', fontSize: '0.8rem', color: 'var(--text2)' }}>
              <p style={{ marginBottom: '4px' }}><strong>Demo credentials</strong></p>
              <p style={{ marginBottom: '4px' }}>Admin: <strong>admin@pg.com</strong> / <strong>Admin@123</strong></p>
              <p>User: <strong>user@pg.com</strong> / <strong>User@123</strong></p>
            </div>

            {alert && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 500, marginBottom: '16px', ...alertStyles[alert.type] }}>
                {alert.msg}
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                Email <span style={{ color: 'var(--red)' }}>*</span>
              </label>
              <input
                id="email" name="email" data-testid="input-email"
                type="email" placeholder="Enter email" value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && doLogin()}
                style={{ width: '100%', padding: '9px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)', border: '1.5px solid var(--border2)', borderRadius: '8px', background: 'var(--white)', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                Password <span style={{ color: 'var(--red)' }}>*</span>
                <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '8px' }}>⚠ Bug</span>
              </label>
              <input
                id="password" name="password" data-testid="input-password"
                type="password" placeholder="Enter password" value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && doLogin()}
                style={{ width: '100%', padding: '9px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)', border: '1.5px solid var(--border2)', borderRadius: '8px', background: 'var(--white)', outline: 'none', boxSizing: 'border-box' }}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text3)', marginTop: '5px' }}>Bug: error message reveals whether email or password is wrong.</div>
            </div>

            <button
              id="btn-login" data-testid="btn-login"
              onClick={doLogin} disabled={loading}
              style={{ width: '100%', padding: '10px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a5b4fc' : INDIGO, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '4px' }}
            >{loading ? 'Signing in...' : 'Sign In'}</button>

            <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text3)' }}>
              QALab Demo — Payment Domain
            </div>
          </div>
        </div>
      </div>
    </>
  );
}