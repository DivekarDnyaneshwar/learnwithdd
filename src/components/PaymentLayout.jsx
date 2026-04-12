import PaymentSidebar from './PaymentSidebar';
import Link from 'next/link';
import { useRouter } from 'next/router';
import usePaymentAuth from '../hooks/usePaymentAuth';

const INDIGO = '#4f46e5';

export default function PaymentLayout({ currentPage, title, subtitle, children }) {
  const router = useRouter();
  const { checking, user } = usePaymentAuth();

  function handleLogout() {
    sessionStorage.removeItem('pg_token');
    sessionStorage.removeItem('pg_user');
    router.push('/payments/login');
  }

  if (checking) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'var(--bg)',
        fontFamily: "'Inter',sans-serif",
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '12px' }}>💳</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text2)', fontWeight: 500 }}>Verifying session...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      <nav style={{
        background: 'var(--white)', borderBottom: '1px solid var(--border)',
        height: '56px', display: 'flex', alignItems: 'center',
        padding: '0 24px', position: 'sticky', top: 0, zIndex: 200,
      }}>
        <Link href="/" style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)',
          marginRight: '8px', textDecoration: 'none',
        }}>
          <div style={{
            width: '28px', height: '28px', background: INDIGO,
            borderRadius: '7px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#fff',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '0.65rem', fontWeight: 500,
          }}>PG</div>
          QALab
        </Link>

        <div style={{ width: '1px', height: '20px', background: 'var(--border2)', margin: '0 12px' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', flex: 1 }}>
          <Link href="/" style={{ color: 'var(--text2)', textDecoration: 'none' }}>Portal</Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <Link href="/payments/dashboard" style={{ color: 'var(--text2)', textDecoration: 'none' }}>Payment App</Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <span style={{ fontWeight: 600, color: 'var(--text)' }}>{currentPage}</span>
          <span style={{
            fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px',
            borderRadius: '20px', background: '#eef2ff',
            color: INDIGO, border: '1px solid #c7d2fe', marginLeft: '4px',
          }}>Payments</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            fontSize: '0.82rem', color: 'var(--text2)', fontWeight: 500,
            padding: '5px 10px', borderRadius: '8px',
            border: '1px solid var(--border)', background: 'var(--bg)',
          }}>
            <div style={{
              width: '24px', height: '24px', borderRadius: '50%', background: INDIGO,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.65rem', fontWeight: 600, color: '#fff',
            }}>{user?.name?.charAt(0) || 'U'}</div>
            {user?.name || 'User'}
          </div>
          <button
            onClick={handleLogout}
            style={{
              fontSize: '0.8rem', fontWeight: 600, padding: '6px 14px',
              borderRadius: '7px', border: '1px solid var(--border2)',
              background: 'var(--white)', color: 'var(--text2)',
              cursor: 'pointer', fontFamily: "'Inter',sans-serif",
            }}
          >Log out</button>
        </div>
      </nav>

      <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
        <PaymentSidebar />
        <main style={{ flex: 1, padding: '32px 36px', background: 'var(--bg)' }}>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{
              fontSize: '1.35rem', fontWeight: 700, color: 'var(--text)',
              letterSpacing: '-0.4px', marginBottom: '4px',
            }}>{title}</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text2)' }}>{subtitle}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}