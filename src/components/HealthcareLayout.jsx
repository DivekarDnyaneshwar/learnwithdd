import Link from 'next/link';
import { useRouter } from 'next/router';
import HealthcareSidebar from './HealthcareSidebar';
import useHealthcareAuth from '../hooks/useHealthcareAuth';

const PURPLE = '#7c3aed';

export default function HealthcareLayout({ requiredPage, currentPage, title, subtitle, children }) {
  const router = useRouter();
  const { checking, user, accessDenied } = useHealthcareAuth(requiredPage);

  async function handleLogout() {
    const token = sessionStorage.getItem('learnwithdd_hc_token');
    try {
      await fetch('/api/healthcare/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
    } catch (e) {}
    sessionStorage.removeItem('learnwithdd_hc_token');
    sessionStorage.removeItem('learnwithdd_hc_user');
    router.push('/healthcare/login');
  }

  // Loading screen
  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f3ff', fontFamily: "'Inter',sans-serif" }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🏥</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text2)', fontWeight: 500 }}>Verifying your session...</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text3)', marginTop: '6px' }}>Please wait</div>
        </div>
      </div>
    );
  }

  // Access denied screen
  if (accessDenied) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: "'Inter',sans-serif" }}>
        <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', height: '56px', display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>
            <div style={{ width: '28px', height: '28px', background: PURPLE, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.65rem', fontWeight: 500 }}>QA</div>
            LearnWithDD — Healthcare
          </div>
          <button onClick={handleLogout} style={{ fontSize: '0.8rem', fontWeight: 600, padding: '6px 14px', borderRadius: '7px', border: '1px solid var(--border2)', background: 'var(--white)', cursor: 'pointer' }}>Log out</button>
        </nav>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
          <div style={{ textAlign: 'center', maxWidth: '400px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚫</div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px' }}>Access Denied</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text2)', marginBottom: '24px', lineHeight: 1.6 }}>
              Your role (<strong>{user?.role}</strong>) does not have permission to access this page.
              Please contact your administrator if you think this is a mistake.
            </p>
            <button
              onClick={() => router.push('/healthcare/dashboard')}
              style={{ padding: '10px 24px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >← Go to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Navbar */}
      <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', height: '56px', display: 'flex', alignItems: 'center', padding: '0 24px', position: 'sticky', top: 0, zIndex: 200 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', marginRight: '8px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', background: PURPLE, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.65rem', fontWeight: 500 }}>QA</div>
          LearnWithDD
        </Link>

        <div style={{ width: '1px', height: '20px', background: 'var(--border2)', margin: '0 12px' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', flex: 1 }}>
          <Link href="/" style={{ color: 'var(--text2)', textDecoration: 'none' }}>Portal</Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <Link href="/healthcare/dashboard" style={{ color: 'var(--text2)', textDecoration: 'none' }}>Healthcare</Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <span style={{ fontWeight: 600, color: 'var(--text)' }}>{currentPage}</span>
          <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe', marginLeft: '4px' }}>Healthcare</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.82rem', color: 'var(--text2)', fontWeight: 500, padding: '5px 10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)' }}>
            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: PURPLE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 600, color: '#fff' }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            {user?.name || 'User'}
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe' }}>
            {user?.role}
          </div>
          <button
            onClick={handleLogout}
            style={{ fontSize: '0.8rem', fontWeight: 600, padding: '6px 14px', borderRadius: '7px', border: '1px solid var(--border2)', background: 'var(--white)', color: 'var(--text2)', cursor: 'pointer', fontFamily: "'Inter',sans-serif" }}
          >Log out</button>
        </div>
      </nav>

      {/* App Shell */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
        <HealthcareSidebar user={user} />
        <main style={{ flex: 1, padding: '32px 36px', background: 'var(--bg)' }}>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.4px', marginBottom: '4px' }}>{title}</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text2)' }}>{subtitle}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}