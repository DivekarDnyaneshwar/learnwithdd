import InsuranceSidebar from './InsuranceSidebar';
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function InsuranceLayout({ currentPage, title, subtitle, children }) {
  const router = useRouter();

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Navbar */}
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
            width: '28px', height: '28px', background: '#0f766e',
            borderRadius: '7px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#fff',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.65rem', fontWeight: 500,
          }}>QA</div>
          LearnWithDD
        </Link>

        <div style={{ width: '1px', height: '20px', background: 'var(--border2)', margin: '0 12px' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', flex: 1 }}>
          <Link href="/" style={{ color: 'var(--text2)', textDecoration: 'none' }}>Portal</Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <Link href="/insurance/dashboard" style={{ color: 'var(--text2)', textDecoration: 'none' }}>Insurance App</Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <span style={{ fontWeight: 600, color: 'var(--text)' }}>{currentPage}</span>
          <span style={{
            fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px',
            borderRadius: '20px', background: '#f0fdfa',
            color: '#0f766e', border: '1px solid #99f6e4', marginLeft: '4px',
          }}>BFSI</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            fontSize: '0.82rem', color: 'var(--text2)', fontWeight: 500,
            padding: '5px 10px', borderRadius: '8px',
            border: '1px solid var(--border)', background: 'var(--bg)',
          }}>
            <div style={{
              width: '24px', height: '24px', borderRadius: '50%',
              background: '#0f766e', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '0.65rem', fontWeight: 600, color: '#fff',
            }}>AG</div>
            Agent
          </div>
          <button
            onClick={() => router.push('/insurance/login')}
            style={{
              fontSize: '0.8rem', fontWeight: 600, padding: '6px 14px',
              borderRadius: '7px', border: '1px solid var(--border2)',
              background: 'var(--white)', color: 'var(--text2)',
              cursor: 'pointer', fontFamily: "'Inter', sans-serif",
            }}
          >Log out</button>
        </div>
      </nav>

      {/* Shell */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
        <InsuranceSidebar />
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