import Link from 'next/link';
import { useRouter } from 'next/router';

const INDIGO = '#4f46e5';

const links = [
  { section: 'Payment App' },
  { to: '/payments/login',        icon: '🔒', label: 'Login' },
  { to: '/payments/dashboard',    icon: '◴',  label: 'Dashboard' },
  { section: 'Cards' },
  { to: '/payments/cards',        icon: '💳', label: 'Virtual Cards' },
  { section: 'Payments' },
  { to: '/payments/transactions', icon: '💸', label: 'Transactions' },
  { section: 'Refunds' },
  { to: '/payments/refunds',      icon: '↩',  label: 'Refunds' },
];

const orderMap = {
  '/payments/login':        1,
  '/payments/dashboard':    2,
  '/payments/cards':        3,
  '/payments/transactions': 4,
  '/payments/refunds':      5,
};

export default function PaymentSidebar() {
  const router = useRouter();
  const currentPath = router.pathname;
  const currentOrder = orderMap[currentPath] || 0;
  const total = 5;
  const pct = Math.round((currentOrder / total) * 100);

  function getStatus(to) {
    const lo = orderMap[to] || 0;
    if (currentPath === to) return 'active';
    if (lo < currentOrder) return 'done';
    return 'pending';
  }

  return (
    <aside style={{
      width: '220px', minWidth: '220px', background: 'var(--white)',
      borderRight: '1px solid var(--border)', padding: '20px 0',
      display: 'flex', flexDirection: 'column',
    }}>
      {links.map((item, i) => {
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
        const isDone   = status === 'done';
        return (
          <Link key={i} href={item.to} style={{
            display: 'flex', alignItems: 'center', gap: '9px',
            padding: '8px 16px', fontSize: '0.845rem',
            fontWeight: isActive ? 600 : 500,
            color: isActive ? INDIGO : 'var(--text2)',
            textDecoration: 'none',
            borderLeft: isActive ? `2px solid ${INDIGO}` : '2px solid transparent',
            background: isActive ? '#eef2ff' : 'transparent',
          }}>
            <span style={{ fontSize: '0.95rem', width: '18px', textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
            {item.label}
            <span style={{
              marginLeft: 'auto', width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0,
              background: isActive ? INDIGO : isDone ? 'var(--green)' : 'var(--border2)',
            }} />
          </Link>
        );
      })}

      <div style={{ height: '1px', background: 'var(--border)', margin: '12px 16px' }} />

      <div style={{ padding: '12px 16px', background: 'var(--bg)', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text2)', fontWeight: 500, marginBottom: '7px' }}>
          <span>Progress</span>
          <span style={{ color: INDIGO, fontWeight: 600 }}>{currentOrder} / {total} pages</span>
        </div>
        <div style={{ height: '5px', background: '#c7d2fe', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: INDIGO, borderRadius: '10px', width: `${pct}%`, transition: 'width 0.3s ease' }} />
        </div>
      </div>

      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 16px', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text3)', textDecoration: 'none' }}>
        ← Back to portal
      </Link>
    </aside>
  );
}