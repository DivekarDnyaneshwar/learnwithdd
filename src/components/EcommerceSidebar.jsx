// ============================================================
// E-Commerce Sidebar
// Role-aware navigation — admin vs customer views
// Shows different links based on logged-in role
// ============================================================

import Link      from 'next/link';
import { useRouter } from 'next/router';

const INDIGO = '#4f46e5';

// ── Admin links ────────────────────────────────────────────
const adminLinks = [
  { section: 'Overview' },
  { to: '/ecommerce/dashboard',        icon: '◴',  label: 'Dashboard'  },
  { section: 'Catalogue' },
  { to: '/ecommerce/products',         icon: '📦', label: 'Products'   },
  { section: 'Operations' },
  { to: '/ecommerce/order-history',    icon: '🧾', label: 'All Orders' },
  { to: '/ecommerce/returns',          icon: '↩',  label: 'Returns'    },
  { to: '/ecommerce/admin-inventory',  icon: '📊', label: 'Inventory'  },
];

// ── Customer links ─────────────────────────────────────────
const customerLinks = [
  { section: 'Shop' },
  { to: '/ecommerce/products',         icon: '🛍', label: 'Browse Products' },
  { section: 'My Account' },
  { to: '/ecommerce/cart',             icon: '🛒', label: 'My Cart'         },
  { to: '/ecommerce/order-history',    icon: '🧾', label: 'My Orders'       },
  { to: '/ecommerce/returns',          icon: '↩',  label: 'My Returns'      },
];

export default function EcommerceSidebar({ user, cartCount = 0 }) {
  const router  = useRouter();
  const role    = user?.role || 'customer';
  const links   = role === 'admin' ? adminLinks : customerLinks;

  function isActive(to) {
    return router.pathname === to;
  }

  return (
    <aside style={{
      width:        '230px',
      minWidth:     '230px',
      background:   'var(--white)',
      borderRight:  '1px solid var(--border)',
      padding:      '20px 0',
      display:      'flex',
      flexDirection:'column',
    }}>

      {/* User info pill */}
      {user && (
        <div style={{
          margin:       '0 14px 16px',
          padding:      '12px 14px',
          borderRadius: '10px',
          background:   '#eef2ff',
          border:       '1px solid #e0e7ff',
        }}>
          <div style={{
            display:      'flex',
            alignItems:   'center',
            gap:          '10px',
          }}>
            <div style={{
              width:        '36px',
              height:       '36px',
              borderRadius: '50%',
              background:   INDIGO,
              display:      'flex',
              alignItems:   'center',
              justifyContent: 'center',
              fontSize:     '0.85rem',
              fontWeight:   700,
              color:        '#fff',
              flexShrink:   0,
            }}>
              {user.name.charAt(0).toUpperCase()}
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
                display:      'inline-flex',
                alignItems:   'center',
                fontSize:     '0.68rem',
                fontWeight:   600,
                padding:      '1px 7px',
                borderRadius: '20px',
                background:   '#ede9fe',
                color:        INDIGO,
                marginTop:    '2px',
                textTransform:'capitalize',
              }}>
                {role}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation links */}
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
            display:     'flex',
            alignItems:  'center',
            gap:         '9px',
            padding:     '8px 16px',
            fontSize:    '0.845rem',
            fontWeight:  active ? 600 : 500,
            color:       active ? INDIGO : 'var(--text2)',
            textDecoration: 'none',
            borderLeft:  active
              ? `2px solid ${INDIGO}`
              : '2px solid transparent',
            background:  active ? '#eef2ff' : 'transparent',
            transition:  'all 0.15s',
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

            {/* Cart count badge */}
            {item.to === '/ecommerce/cart' && cartCount > 0 && (
              <span style={{
                display:       'inline-flex',
                alignItems:    'center',
                justifyContent:'center',
                width:         '20px',
                height:        '20px',
                borderRadius:  '50%',
                background:    INDIGO,
                color:         '#fff',
                fontSize:      '0.68rem',
                fontWeight:    700,
              }}>
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}

            {/* Active indicator dot */}
            {item.to !== '/ecommerce/cart' && (
              <span style={{
                width:        '6px',
                height:       '6px',
                borderRadius: '50%',
                background:   active
                  ? INDIGO
                  : 'var(--border2)',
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
        display:     'flex',
        alignItems:  'center',
        gap:         '7px',
        padding:     '10px 16px',
        fontSize:    '0.8rem',
        fontWeight:  500,
        color:       'var(--text3)',
        textDecoration: 'none',
      }}>
        ← Back to portal
      </Link>
    </aside>
  );
}