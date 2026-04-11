import Link from 'next/link';
import { useRouter } from 'next/router';

const links = [
  { section: 'Telecom App' },
  { to: '/telecom/login',         icon: '🔒', label: 'Login' },
  { to: '/telecom/dashboard',     icon: '◴',  label: 'Dashboard' },
  { section: 'Customers' },
  { to: '/telecom/new-customer',  icon: '+',  label: 'New Customer' },
  { to: '/telecom/select-plan',   icon: '📶', label: 'Select Plan' },
  { section: 'Billing' },
  { to: '/telecom/manage-tariff', icon: '⚙',  label: 'Manage Tariff' },
  { to: '/telecom/bill',          icon: '🧾', label: 'Generate Bill' },
  { section: 'Reports' },
  { to: '/telecom/usage-report',  icon: '📊', label: 'Usage Report' },
];

const orderMap = {
  '/telecom/login':         1,
  '/telecom/dashboard':     2,
  '/telecom/new-customer':  3,
  '/telecom/select-plan':   4,
  '/telecom/manage-tariff': 5,
  '/telecom/bill':          6,
  '/telecom/usage-report':  7,
};

const TEAL = '#ea580c'; // orange theme for telecom

export default function TelecomSidebar() {
  const router = useRouter();
  const currentPath = router.pathname;
  const currentOrder = orderMap[currentPath] || 0;
  const total = 7;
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
            color: isActive ? TEAL : 'var(--text2)',
            textDecoration: 'none',
            borderLeft: isActive ? `2px solid ${TEAL}` : '2px solid transparent',
            background: isActive ? '#fff7ed' : 'transparent',
          }}>
            <span style={{ fontSize: '0.95rem', width: '18px', textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
            {item.label}
            <span style={{
              marginLeft: 'auto', width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0,
              background: isActive ? TEAL : isDone ? 'var(--green)' : 'var(--border2)',
            }} />
          </Link>
        );
      })}

      <div style={{ height: '1px', background: 'var(--border)', margin: '12px 16px' }} />

      <div style={{ padding: '12px 16px', background: 'var(--bg)', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text2)', fontWeight: 500, marginBottom: '7px' }}>
          <span>Progress</span>
          <span style={{ color: TEAL, fontWeight: 600 }}>{currentOrder} / {total} pages</span>
        </div>
        <div style={{ height: '5px', background: '#fed7aa', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: TEAL, borderRadius: '10px', width: `${pct}%`, transition: 'width 0.3s ease' }} />
        </div>
      </div>

      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 16px', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text3)', textDecoration: 'none' }}>
        ← Back to portal
      </Link>
    </aside>
  );
}