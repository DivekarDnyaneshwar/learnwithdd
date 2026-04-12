// ============================================================
// Payment Gateway Sidebar
// Role-aware navigation — admin vs merchant views
// ============================================================

import Link          from 'next/link';
import { useRouter } from 'next/router';

const TEAL = '#0f766e';

const adminLinks = [
  { section: 'Overview' },
  { to: '/payment/dashboard',         icon: '◴',  label: 'Dashboard'      },
  { section: 'Transactions' },
  { to: '/payment/transactions',      icon: '💳', label: 'Transactions'   },
  { section: 'Operations' },
  { to: '/payment/refunds',           icon: '↩',  label: 'Refunds'        },
  { to: '/payment/settlements',       icon: '🏦', label: 'Settlements'    },
  { section: 'Security' },
  { to: '/payment/fraud-alerts',      icon: '🚨', label: 'Fraud Alerts'   },
];

const merchantLinks = [
  { section: 'Overview' },
  { to: '/payment/dashboard',         icon: '◴',  label: 'Dashboard'      },
  { section: 'Payments' },
  { to: '/payment/transactions',      icon: '💳', label: 'Transactions'   },
  { section: 'Finance' },
  { to: '/payment/refunds',           icon: '↩',  label: 'Refunds'        },
  { to: '/payment/settlements',       icon: '🏦', label: 'Settlements'    },
  { section: 'Developer' },
  { to: '/payment/api-keys',          icon: '🔑', label: 'API Keys'       },
];

export default function PaymentSidebar({ user, alertCount = 0 }) {
  const router = useRouter();
  const role   = user?.role || 'merchant';
  const links  = role === 'admin' ? adminLinks : merchantLinks;

  function isActive(to) {
    return router.pathname === to;
  }

  const kycColors = {
    verified: { bg: 'var(--green-lt)', color: 'var(--green)', label: 'KYC Verified'  },
    pending:  { bg: '#fef9c3',         color: '#854d0e',      label: 'KYC Pending'   },
    rejected: { bg: 'var(--red-lt)',   color: 'var(--red)',   label: 'KYC Rejected'  },
  };

  return (
    <aside style={{
      width:         '230px',
      minWidth:      '230px',
      background:    'var(--white)',
      borderRight:   '1px solid var(--border)',
      padding:       '20px 0',
      display:       'flex',
      flexDirection: 'column',
    }}>

      {/* User info */}
      {user && (
        <div style={{
          margin:       '0 14px 16px',
          padding:      '12px 14px',
          borderRadius: '10px',
          background:   '#f0fdfa',
          border:       '1px solid #ccfbf1',
        }}>
          <div style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '10px',
            marginBottom:'8px',
          }}>
            <div style={{
              width:          '36px',
              height:         '36px',
              borderRadius:   '50%',
              background:     TEAL,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              fontSize:       '0.85rem',
              fontWeight:     700,
              color:          '#fff',
              flexShrink:     0,
            }}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{
                fontSize:     '0.845rem',
                fontWeight:   700,
                color:        'var(--text)',
                overflow:     'hidden',
                textOverflow: 'ellipsis',
                whiteSpace:   'nowrap',
              }}>
                {user.name}
              </div>
              <div style={{
                fontSize:      '0.68rem',
                color:         'var(--text3)',
                overflow:      'hidden',
                textOverflow:  'ellipsis',
                whiteSpace:    'nowrap',
              }}>
                {user.businessName || user.email}
              </div>
            </div>
          </div>

          {/* Role badge */}
          <div style={{
            display:       'inline-flex',
            alignItems:    'center',
            fontSize:      '0.68rem',
            fontWeight:    600,
            padding:       '2px 8px',
            borderRadius:  '20px',
            background:    '#ccfbf1',
            color:         TEAL,
            textTransform: 'capitalize',
            marginBottom:  '6px',
          }}>
            {role === 'admin' ? '👑 Admin' : '🏪 Merchant'}
          </div>

          {/* KYC status for merchants */}
          {role === 'merchant' && user.kycStatus && (
            <div>
              <div style={{
                display:      'inline-flex',
                alignItems:   'center',
                gap:          '4px',
                fontSize:     '0.68rem',
                fontWeight:   600,
                padding:      '2px 8px',
                borderRadius: '20px',
                background:   kycColors[user.kycStatus]?.bg    || 'var(--bg)',
                color:        kycColors[user.kycStatus]?.color  || 'var(--text3)',
              }}>
                {user.kycStatus === 'verified' ? '✓' : user.kycStatus === 'pending' ? '⏳' : '✕'}
                {' '}{kycColors[user.kycStatus]?.label}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Nav links */}
      {links.map((item, i) => {
        if (item.section) {
          return (
            <div key={i} style={{
              fontSize:      '0.68rem',
              fontWeight:    700,
              color:         'var(--text3)',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              padding:       '0 16px',
              marginBottom:  '4px',
              marginTop:     i === 0 ? 0 : '14px',
            }}>
              {item.section}
            </div>
          );
        }

        const active = isActive(item.to);

        return (
          <Link key={i} href={item.to} style={{
            display:        'flex',
            alignItems:     'center',
            gap:            '9px',
            padding:        '8px 16px',
            fontSize:       '0.845rem',
            fontWeight:     active ? 600 : 500,
            color:          active ? TEAL : 'var(--text2)',
            textDecoration: 'none',
            borderLeft:     active
              ? `2px solid ${TEAL}`
              : '2px solid transparent',
            background:     active ? '#f0fdfa' : 'transparent',
            transition:     'all 0.15s',
          }}>
            <span style={{
              fontSize:   '0.95rem',
              width:      '18px',
              textAlign:  'center',
              flexShrink: 0,
            }}>
              {item.icon}
            </span>

            <span style={{ flex: 1 }}>{item.label}</span>

            {/* Alert badge on fraud alerts */}
            {item.to === '/payment/fraud-alerts' && alertCount > 0 && (
              <span style={{
                display:        'inline-flex',
                alignItems:     'center',
                justifyContent: 'center',
                minWidth:       '20px',
                height:         '20px',
                borderRadius:   '10px',
                background:     'var(--red)',
                color:          '#fff',
                fontSize:       '0.65rem',
                fontWeight:     700,
                padding:        '0 5px',
              }}>
                {alertCount > 99 ? '99+' : alertCount}
              </span>
            )}

            {/* Active dot */}
            {item.to !== '/payment/fraud-alerts' && (
              <span style={{
                width:        '6px',
                height:       '6px',
                borderRadius: '50%',
                background:   active ? TEAL : 'var(--border2)',
                flexShrink:   0,
              }} />
            )}
          </Link>
        );
      })}

      <div style={{
        height:     '1px',
        background: 'var(--border)',
        margin:     '12px 16px',
      }} />

      {/* Back to portal */}
      <Link href="/" style={{
        display:        'flex',
        alignItems:     'center',
        gap:            '7px',
        padding:        '10px 16px',
        fontSize:       '0.8rem',
        fontWeight:     500,
        color:          'var(--text3)',
        textDecoration: 'none',
      }}>
        ← Back to portal
      </Link>
    </aside>
  );
}