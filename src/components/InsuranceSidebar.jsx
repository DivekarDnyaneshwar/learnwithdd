import Link from 'next/link';
import { useRouter } from 'next/router';

const insuranceLinks = [
  { section: 'Insurance App' },
  { to: '/insurance/login',          icon: '🔒', label: 'Login' },
  { to: '/insurance/dashboard',      icon: '◴',  label: 'Dashboard' },
  { section: 'Policies' },
  { to: '/insurance/generate-quote', icon: '💰', label: 'Generate Quote' },
  { to: '/insurance/new-policy',     icon: '📄', label: 'New Policy' },
  { to: '/insurance/view-policy',    icon: '🔍', label: 'View Policy' },
  { section: 'Claims' },
  { to: '/insurance/submit-claim',   icon: '📝', label: 'Submit Claim' },
  { to: '/insurance/claim-status',   icon: '📊', label: 'Claim Status' },
];

const orderMap = {
  '/insurance/login':          1,
  '/insurance/dashboard':      2,
  '/insurance/generate-quote': 3,
  '/insurance/new-policy':     4,
  '/insurance/view-policy':    5,
  '/insurance/submit-claim':   6,
  '/insurance/claim-status':   7,
};

export default function InsuranceSidebar() {
  const router = useRouter();
  const currentPath = router.pathname;
  const currentOrder = orderMap[currentPath] || 0;
  const totalPages = 7;
  const pct = Math.round((currentOrder / totalPages) * 100);

  function getStatus(to) {
    const linkOrder = orderMap[to] || 0;
    if (currentPath === to) return 'active';
    if (linkOrder < currentOrder) return 'done';
    return 'pending';
  }

  return (
    <aside style={{
      width: '220px', minWidth: '220px', background: 'var(--white)',
      borderRight: '1px solid var(--border)', padding: '20px 0',
      display: 'flex', flexDirection: 'column',
    }}>
      {insuranceLinks.map((item, i) => {
        if (item.section) {
          return (
            <div key={i} style={{
              fontSize: '0.68rem', fontWeight: 700, color: 'var(--text3)',
              textTransform: 'uppercase', letterSpacing: '0.8px',
              padding: '0 16px', marginBottom: '6px',
              marginTop: i === 0 ? 0 : '16px',
            }}>{item.section}</div>
          );
        }
        const status = getStatus(item.to);
        const isActive = status === 'active';
        const isDone = status === 'done';
        return (
          <Link key={i} href={item.to} style={{
            display: 'flex', alignItems: 'center', gap: '9px',
            padding: '8px 16px', fontSize: '0.845rem',
            fontWeight: isActive ? 600 : 500,
            color: isActive ? '#0f766e' : 'var(--text2)',
            textDecoration: 'none',
            borderLeft: isActive ? '2px solid #0f766e' : '2px solid transparent',
            background: isActive ? '#f0fdfa' : 'transparent',
          }}>
            <span style={{ fontSize: '0.95rem', width: '18px', textAlign: 'center', flexShrink: 0 }}>
              {item.icon}
            </span>
            {item.label}
            <span style={{
              marginLeft: 'auto', width: '7px', height: '7px',
              borderRadius: '50%', flexShrink: 0,
              background: isActive ? '#0f766e' : isDone ? 'var(--green)' : 'var(--border2)',
            }} />
          </Link>
        );
      })}

      <div style={{ height: '1px', background: 'var(--border)', margin: '12px 16px' }} />

      <div style={{
        padding: '12px 16px', background: 'var(--bg)',
        borderTop: '1px solid var(--border)', marginTop: 'auto',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          fontSize: '0.75rem', color: 'var(--text2)', fontWeight: 500, marginBottom: '7px',
        }}>
          <span>Progress</span>
          <span style={{ color: '#0f766e', fontWeight: 600 }}>{currentOrder} / {totalPages} pages</span>
        </div>
        <div style={{ height: '5px', background: '#ccfbf1', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', background: '#0f766e',
            borderRadius: '10px', width: `${pct}%`,
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>

      <Link href="/" style={{
        display: 'flex', alignItems: 'center', gap: '7px',
        padding: '10px 16px', fontSize: '0.8rem', fontWeight: 500,
        color: 'var(--text3)', textDecoration: 'none',
      }}>← Back to portal</Link>
    </aside>
  );
}