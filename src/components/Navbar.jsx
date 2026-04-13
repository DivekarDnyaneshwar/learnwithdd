import Link from 'next/link';
import { useRouter } from 'next/router';

const domainBadges = {
  banking: 'BFSI',
  insurance: 'BFSI',
  telecom: 'Telecom',
  healthcare: 'Healthcare',
  ecommerce: 'Retail',
  payment: 'Fintech',
};

export default function Navbar({ domain, domainLabel, currentPage }) {
  const router = useRouter();

  const styles = {
    nav: {
      background: 'var(--white)', borderBottom: '1px solid var(--border)',
      height: '56px', display: 'flex', alignItems: 'center',
      padding: '0 24px', position: 'sticky', top: 0, zIndex: 200,
    },
    logoWrap: {
      display: 'flex', alignItems: 'center', gap: '8px',
      fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)',
      marginRight: '8px', textDecoration: 'none',
    },
    logoIcon: {
      width: '28px', height: '28px', background: 'var(--blue)',
      borderRadius: '7px', display: 'flex', alignItems: 'center',
      justifyContent: 'center', color: '#fff',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '0.65rem', fontWeight: 500,
    },
    sep: { width: '1px', height: '20px', background: 'var(--border2)', margin: '0 12px' },
    breadcrumb: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', flex: 1 },
    crumbLink: { color: 'var(--text2)', textDecoration: 'none' },
    crumbSep: { color: 'var(--text3)' },
    crumbCurrent: { fontWeight: 600, color: 'var(--text)' },
    badge: {
      fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px',
      borderRadius: '20px', background: 'var(--blue-lt)',
      color: 'var(--blue)', border: '1px solid var(--blue-mid)', marginLeft: '4px',
    },
    navRight: { display: 'flex', alignItems: 'center', gap: '8px' },
    userPill: {
      display: 'flex', alignItems: 'center', gap: '7px',
      fontSize: '0.82rem', color: 'var(--text2)', fontWeight: 500,
      padding: '5px 10px', borderRadius: '8px',
      border: '1px solid var(--border)', background: 'var(--bg)',
    },
    avatar: {
      width: '24px', height: '24px', borderRadius: '50%',
      background: 'var(--blue)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: '0.65rem', fontWeight: 600, color: '#fff',
    },
    logoutBtn: {
      fontSize: '0.8rem', fontWeight: 600, padding: '6px 14px',
      borderRadius: '7px', border: '1px solid var(--border2)',
      background: 'var(--white)', color: 'var(--text2)',
      cursor: 'pointer', fontFamily: "'Inter', sans-serif",
    },
  };

  return (
    <nav style={styles.nav}>
      <Link href="/" style={styles.logoWrap}>
        <div style={styles.logoIcon}>QA</div>
        LearnWithDD
      </Link>

      <div style={styles.sep} />

      <div style={styles.breadcrumb}>
        <Link href="/" style={styles.crumbLink}>Portal</Link>
        <span style={styles.crumbSep}>›</span>
        <Link href={`/${domain}/dashboard`} style={styles.crumbLink}>{domainLabel}</Link>
        <span style={styles.crumbSep}>›</span>
        <span style={styles.crumbCurrent}>{currentPage}</span>
        <span style={styles.badge}>{domainBadges[domain]}</span>
      </div>

      <div style={styles.navRight}>
        <div style={styles.userPill}>
          <div style={styles.avatar}>AD</div>
          Admin
        </div>
        <button
          style={styles.logoutBtn}
          onClick={() => router.push(`/${domain}/login`)}
        >Log out</button>
      </div>
    </nav>
  );
}