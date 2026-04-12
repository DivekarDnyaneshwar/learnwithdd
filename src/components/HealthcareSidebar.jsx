import Link from 'next/link';
import { useRouter } from 'next/router';

const PURPLE = '#7c3aed';

const allLinks = [
  { section: 'Main' },
  { to: '/healthcare/dashboard',        icon: '◴',  label: 'Dashboard',        roles: ['superadmin','admin','doctor','receptionist','patient'] },
  { section: 'Patients' },
  { to: '/healthcare/register-patient', icon: '+',  label: 'Register Patient',  roles: ['superadmin','admin','receptionist'] },
  { to: '/healthcare/book-appointment', icon: '📅', label: 'Book Appointment',  roles: ['superadmin','admin','receptionist','patient'] },
  { section: 'Clinical' },
  { to: '/healthcare/medical-records',  icon: '📋', label: 'Medical Records',   roles: ['superadmin','admin','doctor','patient'] },
  { to: '/healthcare/prescription',     icon: '💊', label: 'Prescription',      roles: ['superadmin','admin','doctor','patient'] },
  { section: 'Finance' },
  { to: '/healthcare/billing',          icon: '🧾', label: 'Billing',           roles: ['superadmin','admin','patient'] },
];

const orderMap = {
  '/healthcare/dashboard':        1,
  '/healthcare/register-patient': 2,
  '/healthcare/book-appointment': 3,
  '/healthcare/medical-records':  4,
  '/healthcare/prescription':     5,
  '/healthcare/billing':          6,
};

export default function HealthcareSidebar({ user }) {
  const router  = useRouter();
  const currentPath  = router.pathname;
  const currentOrder = orderMap[currentPath] || 0;
  const role = user?.role || 'patient';

  // Filter links by role
  const visibleLinks = allLinks.filter(item => {
    if (item.section) return true;
    return item.roles.includes(role);
  });

  // Remove orphan section headers
  const cleanLinks = [];
  for (let i = 0; i < visibleLinks.length; i++) {
    const item = visibleLinks[i];
    if (item.section) {
      const next = visibleLinks[i + 1];
      if (next && !next.section) cleanLinks.push(item);
    } else {
      cleanLinks.push(item);
    }
  }

  const pageLinks = cleanLinks.filter(l => !l.section);
  const total = pageLinks.length;
  const visited = pageLinks.filter(l => (orderMap[l.to] || 0) <= currentOrder && currentOrder > 0).length;
  const pct = total > 0 ? Math.round((visited / total) * 100) : 0;

  function getStatus(to) {
    const lo = orderMap[to] || 0;
    if (currentPath === to) return 'active';
    if (lo < currentOrder) return 'done';
    return 'pending';
  }

  const roleColors = {
    superadmin:   '#7c3aed',
    admin:        '#1d4ed8',
    doctor:       '#0f766e',
    receptionist: '#b45309',
    patient:      '#16a34a',
  };

  const roleLabels = {
    superadmin:   'Super Admin',
    admin:        'Admin',
    doctor:       'Doctor',
    receptionist: 'Receptionist',
    patient:      'Patient',
  };

  return (
    <aside style={{
      width: '230px', minWidth: '230px', background: 'var(--white)',
      borderRight: '1px solid var(--border)', padding: '20px 0',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* Role badge */}
      {user && (
        <div style={{ margin: '0 14px 16px', padding: '10px 12px', borderRadius: '9px', background: '#f5f3ff', border: '1px solid #ede9fe' }}>
          <div style={{ fontSize: '0.7rem', color: PURPLE, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>Logged in as</div>
          <div style={{ fontSize: '0.855rem', fontWeight: 700, color: 'var(--text)', marginBottom: '2px' }}>{user.name}</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: '#ede9fe', color: roleColors[role] || PURPLE }}>
            {roleLabels[role] || role}
          </div>
        </div>
      )}

      {cleanLinks.map((item, i) => {
        if (item.section) {
          return (
            <div key={i} style={{
              fontSize: '0.68rem', fontWeight: 700, color: 'var(--text3)',
              textTransform: 'uppercase', letterSpacing: '0.8px',
              padding: '0 16px', marginBottom: '4px', marginTop: '14px',
            }}>{item.section}</div>
          );
        }

        const status   = getStatus(item.to);
        const isActive = status === 'active';
        const isDone   = status === 'done';

        return (
          <Link key={i} href={item.to} style={{
            display: 'flex', alignItems: 'center', gap: '9px',
            padding: '8px 16px', fontSize: '0.845rem',
            fontWeight: isActive ? 600 : 500,
            color: isActive ? PURPLE : 'var(--text2)',
            textDecoration: 'none',
            borderLeft: isActive ? `2px solid ${PURPLE}` : '2px solid transparent',
            background: isActive ? '#f5f3ff' : 'transparent',
          }}>
            <span style={{ fontSize: '0.95rem', width: '18px', textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
            {item.label}
            <span style={{
              marginLeft: 'auto', width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0,
              background: isActive ? PURPLE : isDone ? 'var(--green)' : 'var(--border2)',
            }} />
          </Link>
        );
      })}

      <div style={{ height: '1px', background: 'var(--border)', margin: '12px 16px' }} />

      {/* Progress */}
      <div style={{ padding: '12px 16px', background: 'var(--bg)', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text2)', fontWeight: 500, marginBottom: '7px' }}>
          <span>Progress</span>
          <span style={{ color: PURPLE, fontWeight: 600 }}>{visited} / {total} pages</span>
        </div>
        <div style={{ height: '5px', background: '#ede9fe', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: PURPLE, borderRadius: '10px', width: `${pct}%`, transition: 'width 0.3s ease' }} />
        </div>
      </div>

      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 16px', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text3)', textDecoration: 'none' }}>
        ← Back to portal
      </Link>
    </aside>
  );
}