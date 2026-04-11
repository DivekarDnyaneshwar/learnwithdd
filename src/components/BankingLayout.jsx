import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function BankingLayout({ currentPage, title, subtitle, children }) {
  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      <Navbar domain="banking" domainLabel="Banking App" currentPage={currentPage} />
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
        <Sidebar domain="banking" />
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