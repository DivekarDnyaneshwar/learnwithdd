import Link from 'next/link';
import { useRouter } from 'next/router';

const bankingLinks = [
  { section: 'Banking App' },
  { to: '/banking/login',           icon: '🔒', label: 'Login' },
  { to: '/banking/dashboard',       icon: '◴',  label: 'Dashboard' },
  { section: 'Customers' },
  { to: '/banking/new-customer',    icon: '+',  label: 'New Customer' },
  { to: '/banking/new-account',     icon: '📄', label: 'New Account' },
  { section: 'Transactions' },
  { to: '/banking/deposit',         icon: '↑',  label: 'Deposit' },
  { to: '/banking/withdrawal',      icon: '↓',  label: 'Withdrawal' },
  { to: '/banking/fund-transfer',   icon: '⇄',  label: 'Fund Transfer' },
  { section: 'Enquiry' },
  { to: '/banking/balance-enquiry', icon: '≡',  label: 'Balance Enquiry' },
  { to: '/banking/mini-statement',  icon: '📋', label: 'Mini Statement' },
  { section: 'Manage' },
  { to: '/banking/delete-account',  icon: '🗑', label: 'Delete Account' },
];

const orderMap = {
  '/banking/login': 1,
  '/banking/dashboard': 2,
  '/banking/new-customer': 3,
  '/banking/new-account': 4,
  '/banking/deposit': 5,
  '/banking/withdrawal': 6,
  '/banking/fund-transfer': 7,
  '/banking/balance-enquiry': 8,
  '/banking/mini-statement': 9,
  '/banking/delete-account': 10,
};

const linksByDomain = { banking: bankingLinks };
const totalByDomain = { banking: 10 };

export default function Sidebar({ domain }) {
  const router = useRouter();
  const currentPath = router.pathname;
  const currentOrder = orderMap[currentPath] || 0;
  const links = linksByDomain[domain] || [];
  const totalPages = totalByDomain[domain] || 10;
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
        const isDone = status === 'done';

        return (
          <Link key={i} href={item.to} style={{
            display: 'flex', alignItems: 'center', gap: '9px',
            padding: '8px 16px', fontSize: '0.845rem',
            fontWeight: isActive ? 600 : 500,
            color: isActive ? 'var(--blue)' : 'var(--text2)',
            textDecoration: 'none',
            borderLeft: isActive ? '2px solid var(--blue)' : '2px solid transparent',
            background: isActive ? 'var(--blue-lt)' : 'transparent',
          }}>
            <span style={{ fontSize: '0.95rem', width: '18px', textAlign: 'center', flexShrink: 0 }}>
              {item.icon}
            </span>
            {item.label}
            <span style={{
              marginLeft: 'auto', width: '7px', height: '7px',
              borderRadius: '50%', flexShrink: 0,
              background: isActive ? 'var(--blue)' : isDone ? 'var(--green)' : 'var(--border2)',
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
          fontSize: '0.75rem', color: 'var(--text2)',
          fontWeight: 500, marginBottom: '7px',
        }}>
          <span>Progress</span>
          <span style={{ color: 'var(--blue)', fontWeight: 600 }}>{currentOrder} / {totalPages} pages</span>
        </div>
        <div style={{ height: '5px', background: 'var(--blue-mid)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', background: 'var(--blue)',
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