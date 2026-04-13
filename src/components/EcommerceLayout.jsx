// ============================================================
// E-Commerce Layout
// Wraps all protected ecommerce pages
// Handles auth check, access denied, loading state
// Shows role-appropriate navbar and sidebar
// ============================================================

import Link              from 'next/link';
import { useRouter }     from 'next/router';
import { useState, useEffect } from 'react';
import EcommerceSidebar  from './EcommerceSidebar';
import useEcommerceAuth  from '../hooks/useEcommerceAuth';
import { ecApi }         from '../lib/ecApiClient';

const INDIGO = '#4f46e5';

export default function EcommerceLayout({
  requiredPage,
  currentPage,
  title,
  subtitle,
  children,
  fullWidth = false,
}) {
  const router                    = useRouter();
  const { checking, user, accessDenied } = useEcommerceAuth(requiredPage);
  const [cartCount, setCartCount] = useState(0);

  // Fetch cart count for customer
  useEffect(() => {
    if (user && user.role === 'customer') {
      ecApi.getCart().then(({ ok, data }) => {
        if (ok && data.data) {
          setCartCount(data.data.itemCount || 0);
        }
      });
    }
  }, [user]);

  // ── Logout handler ─────────────────────────────────────
  async function handleLogout() {
    try {
      const token = sessionStorage.getItem('learnwithdd_ec_token');
      await ecApi.logout({ token });
    } catch {}
    sessionStorage.removeItem('learnwithdd_ec_token');
    sessionStorage.removeItem('learnwithdd_ec_user');
    router.push('/ecommerce/login');
  }

  // ── Loading screen ─────────────────────────────────────
  if (checking) {
    return (
      <div style={{
        minHeight:      '100vh',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        background:     '#eef2ff',
        fontFamily:     "'Inter', sans-serif",
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '14px' }}>
            🛒
          </div>
          <div style={{
            fontSize:   '0.9rem',
            color:      'var(--text2)',
            fontWeight: 500,
          }}>
            Loading your store...
          </div>
          <div style={{
            fontSize:    '0.78rem',
            color:       'var(--text3)',
            marginTop:   '6px',
          }}>
            Please wait
          </div>
        </div>
      </div>
    );
  }

  // ── Access denied screen ───────────────────────────────
  if (accessDenied) {
    return (
      <div style={{
        minHeight:  '100vh',
        display:    'flex',
        flexDirection: 'column',
        fontFamily: "'Inter', sans-serif",
      }}>
        <nav style={{
          background:   'var(--white)',
          borderBottom: '1px solid var(--border)',
          height:       '56px',
          display:      'flex',
          alignItems:   'center',
          padding:      '0 24px',
          justifyContent: 'space-between',
        }}>
          <div style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '8px',
            fontWeight: 700,
            fontSize:   '0.95rem',
            color:      'var(--text)',
          }}>
            <div style={{
              width:        '28px',
              height:       '28px',
              background:   INDIGO,
              borderRadius: '7px',
              display:      'flex',
              alignItems:   'center',
              justifyContent: 'center',
              color:        '#fff',
              fontSize:     '0.65rem',
              fontWeight:   500,
            }}>QA</div>
            LearnWithDD — E-Commerce
          </div>
          <button
            onClick={handleLogout}
            style={{
              fontSize:   '0.8rem',
              fontWeight: 600,
              padding:    '6px 14px',
              borderRadius: '7px',
              border:     '1px solid var(--border2)',
              background: 'var(--white)',
              cursor:     'pointer',
            }}
          >Log out</button>
        </nav>
        <div style={{
          flex:           1,
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          padding:        '40px',
        }}>
          <div style={{ textAlign: 'center', maxWidth: '400px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>
              🚫
            </div>
            <h1 style={{
              fontSize:   '1.25rem',
              fontWeight: 700,
              color:      'var(--text)',
              marginBottom: '8px',
            }}>
              Access Denied
            </h1>
            <p style={{
              fontSize:     '0.875rem',
              color:        'var(--text2)',
              marginBottom: '24px',
              lineHeight:   1.6,
            }}>
              Your role (<strong>{user?.role}</strong>) does not have
              permission to access this page.
            </p>
            <button
              onClick={() => router.push(
                user?.role === 'admin'
                  ? '/ecommerce/dashboard'
                  : '/ecommerce/products'
              )}
              style={{
                padding:    '10px 24px',
                fontFamily: "'Inter', sans-serif",
                fontSize:   '0.9rem',
                fontWeight: 600,
                background: INDIGO,
                color:      '#fff',
                border:     'none',
                borderRadius: '8px',
                cursor:     'pointer',
              }}
            >
              ← Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main layout ────────────────────────────────────────
  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Navbar */}
      <nav style={{
        background:   'var(--white)',
        borderBottom: '1px solid var(--border)',
        height:       '56px',
        display:      'flex',
        alignItems:   'center',
        padding:      '0 24px',
        position:     'sticky',
        top:          0,
        zIndex:       200,
        gap:          0,
      }}>
        {/* Logo */}
        <Link href="/" style={{
          display:        'flex',
          alignItems:     'center',
          gap:            '8px',
          fontWeight:     700,
          fontSize:       '0.95rem',
          color:          'var(--text)',
          marginRight:    '8px',
          textDecoration: 'none',
        }}>
          <div style={{
            width:        '28px',
            height:       '28px',
            background:   INDIGO,
            borderRadius: '7px',
            display:      'flex',
            alignItems:   'center',
            justifyContent: 'center',
            color:        '#fff',
            fontFamily:   "'JetBrains Mono', monospace",
            fontSize:     '0.65rem',
            fontWeight:   500,
          }}>QA</div>
          LearnWithDD
        </Link>

        {/* Separator */}
        <div style={{
          width:      '1px',
          height:     '20px',
          background: 'var(--border2)',
          margin:     '0 12px',
        }} />

        {/* Breadcrumb */}
        <div style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '6px',
          fontSize:   '0.82rem',
          flex:       1,
        }}>
          <Link href="/" style={{
            color:          'var(--text2)',
            textDecoration: 'none',
          }}>
            Portal
          </Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <Link href={
            user?.role === 'admin'
              ? '/ecommerce/dashboard'
              : '/ecommerce/products'
          } style={{
            color:          'var(--text2)',
            textDecoration: 'none',
          }}>
            E-Commerce
          </Link>
          <span style={{ color: 'var(--text3)' }}>›</span>
          <span style={{ fontWeight: 600, color: 'var(--text)' }}>
            {currentPage}
          </span>
          <span style={{
            fontSize:     '0.7rem',
            fontWeight:   600,
            padding:      '2px 8px',
            borderRadius: '20px',
            background:   '#eef2ff',
            color:        INDIGO,
            border:       '1px solid #e0e7ff',
            marginLeft:   '4px',
          }}>
            Retail
          </span>
        </div>

        {/* Right side */}
        <div style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '8px',
        }}>

          {/* Cart icon for customers */}
          {user?.role === 'customer' && (
            <Link href="/ecommerce/cart" style={{
              display:        'flex',
              alignItems:     'center',
              gap:            '5px',
              padding:        '5px 12px',
              borderRadius:   '8px',
              border:         '1px solid var(--border)',
              background:     'var(--bg)',
              textDecoration: 'none',
              color:          'var(--text2)',
              fontSize:       '0.82rem',
              fontWeight:     500,
              position:       'relative',
            }}>
              🛒
              {cartCount > 0 && (
                <span style={{
                  display:        'inline-flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  width:          '18px',
                  height:         '18px',
                  borderRadius:   '50%',
                  background:     INDIGO,
                  color:          '#fff',
                  fontSize:       '0.65rem',
                  fontWeight:     700,
                }}>
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
              {cartCount === 0 && (
                <span>Cart</span>
              )}
            </Link>
          )}

          {/* User pill */}
          <div style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '7px',
            fontSize:   '0.82rem',
            color:      'var(--text2)',
            fontWeight: 500,
            padding:    '5px 10px',
            borderRadius: '8px',
            border:     '1px solid var(--border)',
            background: 'var(--bg)',
          }}>
            <div style={{
              width:        '24px',
              height:       '24px',
              borderRadius: '50%',
              background:   INDIGO,
              display:      'flex',
              alignItems:   'center',
              justifyContent: 'center',
              fontSize:     '0.65rem',
              fontWeight:   600,
              color:        '#fff',
            }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span style={{
              maxWidth:     '120px',
              overflow:     'hidden',
              textOverflow: 'ellipsis',
              whiteSpace:   'nowrap',
            }}>
              {user?.name || 'User'}
            </span>
          </div>

          {/* Role badge */}
          <div style={{
            fontSize:      '0.7rem',
            fontWeight:    600,
            padding:       '2px 8px',
            borderRadius:  '20px',
            background:    '#eef2ff',
            color:         INDIGO,
            border:        '1px solid #e0e7ff',
            textTransform: 'capitalize',
          }}>
            {user?.role}
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              fontSize:   '0.8rem',
              fontWeight: 600,
              padding:    '6px 14px',
              borderRadius: '7px',
              border:     '1px solid var(--border2)',
              background: 'var(--white)',
              color:      'var(--text2)',
              cursor:     'pointer',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            Log out
          </button>
        </div>
      </nav>

      {/* App shell */}
      <div style={{
        display:   'flex',
        minHeight: 'calc(100vh - 56px)',
      }}>
        <EcommerceSidebar user={user} cartCount={cartCount} />

        <main style={{
          flex:       1,
          padding:    fullWidth ? '0' : '32px 36px',
          background: 'var(--bg)',
          overflow:   'auto',
        }}>
          {!fullWidth && (
            <div style={{ marginBottom: '24px' }}>
              <h1 style={{
                fontSize:      '1.35rem',
                fontWeight:    700,
                color:         'var(--text)',
                letterSpacing: '-0.4px',
                marginBottom:  '4px',
              }}>
                {title}
              </h1>
              {subtitle && (
                <p style={{
                  fontSize: '0.875rem',
                  color:    'var(--text2)',
                }}>
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}