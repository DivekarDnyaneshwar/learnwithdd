// ============================================================
// E-Commerce Admin Dashboard
// Admin only — shows store stats, recent orders,
// low stock alerts, revenue summary, quick actions
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

// ── Stat card component ────────────────────────────────────
function StatCard({ label, value, sub, icon, color, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background:   'var(--white)',
        border:       '1.5px solid var(--border)',
        borderRadius: '12px',
        padding:      '20px',
        cursor:       onClick ? 'pointer' : 'default',
        transition:   'all 0.15s',
      }}
    >
      <div style={{
        display:        'flex',
        alignItems:     'flex-start',
        justifyContent: 'space-between',
        marginBottom:   '12px',
      }}>
        <div style={{
          fontSize:     '0.75rem',
          fontWeight:   600,
          color:        'var(--text3)',
          textTransform:'uppercase',
          letterSpacing:'0.5px',
        }}>
          {label}
        </div>
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
      </div>
      <div style={{
        fontSize:      '1.9rem',
        fontWeight:    700,
        color:         color || 'var(--text)',
        letterSpacing: '-0.5px',
        lineHeight:    1,
        marginBottom:  '6px',
      }}>
        {value}
      </div>
      {sub && (
        <div style={{
          fontSize: '0.78rem',
          color:    'var(--text3)',
        }}>
          {sub}
        </div>
      )}
    </div>
  );
}

export default function EcommerceDashboard() {
  const router = useRouter();

  const [stats,         setStats]         = useState(null);
  const [recentOrders,  setRecentOrders]  = useState([]);
  const [lowStock,      setLowStock]      = useState([]);
  const [recentReturns, setRecentReturns] = useState([]);
  const [loading,       setLoading]       = useState(true);

  // ── Fetch all dashboard data ───────────────────────────
  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const [
        ordersRes,
        inventoryRes,
        returnsRes,
        productsRes,
      ] = await Promise.all([
        ecApi.getOrders(),
        ecApi.getInventory(),
        ecApi.getReturns(),
        ecApi.getProducts(),
      ]);

      const orders    = ordersRes.ok
        ? ordersRes.data.data.orders
        : [];
      const inventory = inventoryRes.ok
        ? inventoryRes.data.data.inventory
        : [];
      const returns   = returnsRes.ok
        ? returnsRes.data.data.returns
        : [];
      const products  = productsRes.ok
        ? productsRes.data.data.products
        : [];

      // ── Calculate stats ──────────────────────────────
      const totalRevenue = orders
        .filter(o => o.status !== 'cancelled')
        .reduce((s, o) => s + o.totalAmount, 0);

      const todayStr = new Date().toISOString().split('T')[0];

      const todayOrders = orders.filter(
        o => o.createdAt && o.createdAt.startsWith(todayStr)
      ).length;

      setStats({
        totalOrders:    orders.length,
        todayOrders,
        pendingOrders:  orders.filter(
          o => o.status === 'pending'
        ).length,
        processingOrders: orders.filter(
          o => o.status === 'processing'
        ).length,
        shippedOrders:  orders.filter(
          o => o.status === 'shipped'
        ).length,
        deliveredOrders:orders.filter(
          o => o.status === 'delivered' ||
               o.status === 'completed'
        ).length,
        cancelledOrders:orders.filter(
          o => o.status === 'cancelled'
        ).length,
        totalRevenue,
        totalProducts:  products.length,
        outOfStock:     inventory.filter(
          p => p.stock === 0
        ).length,
        lowStockCount:  inventory.filter(
          p => p.stock > 0 && p.stock <= 5
        ).length,
        pendingReturns: returns.filter(
          r => r.status === 'requested'
        ).length,
        totalStockValue: inventory.reduce(
          (s, p) => s + p.price * p.stock, 0
        ),
      });

      setRecentOrders(orders.slice(0, 6));
      setLowStock(
        inventory
          .filter(p => p.stock <= 5)
          .slice(0, 6)
      );
      setRecentReturns(returns.slice(0, 4));

    } catch (err) {
      console.error('Dashboard fetch error:', err);
    }
    setLoading(false);
  }

  // ── Status badge helper ────────────────────────────────
  function StatusBadge({ status }) {
    const styles = {
      pending:    { bg: '#fef9c3', color: '#854d0e' },
      processing: { bg: '#dbeafe', color: '#1e40af' },
      shipped:    { bg: '#e0e7ff', color: INDIGO },
      delivered:  { bg: 'var(--green-lt)', color: 'var(--green)' },
      completed:  { bg: 'var(--green-lt)', color: 'var(--green)' },
      cancelled:  { bg: 'var(--red-lt)',   color: 'var(--red)' },
      requested:  { bg: '#fef9c3',         color: '#854d0e' },
      approved:   { bg: 'var(--green-lt)', color: 'var(--green)' },
      rejected:   { bg: 'var(--red-lt)',   color: 'var(--red)' },
    };
    const s = styles[status] || {
      bg:    'var(--bg)',
      color: 'var(--text3)',
    };
    return (
      <span style={{
        fontSize:      '0.7rem',
        fontWeight:    600,
        padding:       '2px 8px',
        borderRadius:  '20px',
        background:    s.bg,
        color:         s.color,
        textTransform: 'capitalize',
        whiteSpace:    'nowrap',
      }}>
        {status}
      </span>
    );
  }

  // ── Loading skeleton ───────────────────────────────────
  if (loading) {
    return (
      <EcommerceLayout
        requiredPage="dashboard"
        currentPage="Dashboard"
        title="Admin Dashboard"
        subtitle="Loading store data..."
      >
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap:                 '16px',
          marginBottom:        '28px',
        }}>
          {Array(8).fill(0).map((_, i) => (
            <div key={i} style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
              height:       '100px',
              background:   'linear-gradient(90deg, var(--bg) 25%, var(--border) 50%, var(--bg) 75%)',
              backgroundSize: '200% 100%',
            }} />
          ))}
        </div>
      </EcommerceLayout>
    );
  }

  return (
    <>
      <Head><title>LearnWithDD — E-Commerce Dashboard</title></Head>
      <EcommerceLayout
        requiredPage="dashboard"
        currentPage="Dashboard"
        title="Admin Dashboard"
        subtitle="Store overview — live data for testing"
      >

        {/* ── Revenue banner ─────────────────────────── */}
        <div style={{
          background:    `linear-gradient(135deg, ${INDIGO} 0%, #7c3aed 100%)`,
          borderRadius:  '12px',
          padding:       '24px 28px',
          marginBottom:  '24px',
          display:       'flex',
          alignItems:    'center',
          justifyContent:'space-between',
          flexWrap:      'wrap',
          gap:           '16px',
        }}>
          <div>
            <div style={{
              fontSize:   '0.8rem',
              color:      'rgba(255,255,255,0.7)',
              fontWeight: 500,
              marginBottom:'4px',
            }}>
              Total Revenue (all time)
            </div>
            <div style={{
              fontSize:      '2.2rem',
              fontWeight:    700,
              color:         '#fff',
              letterSpacing: '-1px',
            }}>
              ₹{stats?.totalRevenue.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
              })}
            </div>
            <div style={{
              fontSize:   '0.78rem',
              color:      'rgba(255,255,255,0.6)',
              marginTop:  '4px',
            }}>
              Across {stats?.totalOrders} orders
            </div>
          </div>
          <div style={{
            display:  'flex',
            gap:      '20px',
            flexWrap: 'wrap',
          }}>
            {[
              ['Today',   stats?.todayOrders,     'orders'],
              ['Pending', stats?.pendingOrders,   'orders'],
              ['Returns', stats?.pendingReturns,  'pending'],
            ].map(([label, value, unit]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize:   '1.5rem',
                  fontWeight: 700,
                  color:      '#fff',
                }}>
                  {value}
                </div>
                <div style={{
                  fontSize: '0.72rem',
                  color:    'rgba(255,255,255,0.6)',
                }}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Stats grid ─────────────────────────────── */}
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap:                 '14px',
          marginBottom:        '28px',
        }}>
          <StatCard
            label="Total Orders"
            value={stats?.totalOrders}
            icon="🧾"
            onClick={() => router.push('/ecommerce/order-history')}
          />
          <StatCard
            label="Processing"
            value={stats?.processingOrders}
            icon="⚙"
            color="#1e40af"
            onClick={() => router.push('/ecommerce/order-history')}
          />
          <StatCard
            label="Shipped"
            value={stats?.shippedOrders}
            icon="🚚"
            color={INDIGO}
            onClick={() => router.push('/ecommerce/order-history')}
          />
          <StatCard
            label="Delivered"
            value={stats?.deliveredOrders}
            icon="✅"
            color="var(--green)"
          />
          <StatCard
            label="Total Products"
            value={stats?.totalProducts}
            icon="📦"
            onClick={() => router.push('/ecommerce/products')}
          />
          <StatCard
            label="Out of Stock"
            value={stats?.outOfStock}
            icon="⚠"
            color="var(--red)"
            onClick={() => router.push('/ecommerce/admin-inventory')}
          />
          <StatCard
            label="Low Stock"
            value={stats?.lowStockCount}
            icon="📉"
            color="#f59e0b"
            onClick={() => router.push('/ecommerce/admin-inventory')}
          />
          <StatCard
            label="Pending Returns"
            value={stats?.pendingReturns}
            icon="↩"
            color="#854d0e"
            onClick={() => router.push('/ecommerce/returns')}
          />
        </div>

        {/* ── Two column layout ──────────────────────── */}
        <div style={{
          display:             'grid',
          gridTemplateColumns: '1fr 1fr',
          gap:                 '20px',
          marginBottom:        '24px',
        }}>

          {/* Recent orders */}
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
          }}>
            <div style={{
              padding:        '14px 18px',
              borderBottom:   '1px solid var(--border)',
              display:        'flex',
              justifyContent: 'space-between',
              alignItems:     'center',
            }}>
              <span style={{
                fontSize:  '0.9rem',
                fontWeight:700,
                color:     'var(--text)',
              }}>
                Recent Orders
              </span>
              <button
                onClick={() => router.push('/ecommerce/order-history')}
                style={{
                  fontSize:   '0.75rem',
                  fontWeight: 600,
                  padding:    '4px 10px',
                  borderRadius:'6px',
                  background: '#eef2ff',
                  color:      INDIGO,
                  border:     '1px solid #e0e7ff',
                  cursor:     'pointer',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                View all →
              </button>
            </div>
            {recentOrders.length === 0 ? (
              <div style={{
                padding:   '32px',
                textAlign: 'center',
                color:     'var(--text3)',
                fontSize:  '0.855rem',
              }}>
                No orders yet.
              </div>
            ) : (
              recentOrders.map((order, i) => (
                <div
                  key={order.id}
                  onClick={() => router.push(
                    '/ecommerce/order-history'
                  )}
                  style={{
                    padding:     '12px 18px',
                    borderBottom:i < recentOrders.length - 1
                      ? '1px solid var(--border)'
                      : 'none',
                    display:     'flex',
                    alignItems:  'center',
                    gap:         '12px',
                    cursor:      'pointer',
                  }}
                >
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      marginBottom: '2px',
                      overflow:     'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace:   'nowrap',
                    }}>
                      {order.orderNumber}
                    </div>
                    <div style={{
                      fontSize: '0.75rem',
                      color:    'var(--text3)',
                    }}>
                      {order.customerName} ·{' '}
                      {order.items?.length} item(s)
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontSize:   '0.82rem',
                      fontWeight: 600,
                      color:      'var(--text)',
                      marginBottom:'3px',
                    }}>
                      ₹{order.totalAmount?.toLocaleString('en-IN')}
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Low stock alerts */}
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
          }}>
            <div style={{
              padding:        '14px 18px',
              borderBottom:   '1px solid var(--border)',
              display:        'flex',
              justifyContent: 'space-between',
              alignItems:     'center',
              background:     lowStock.some(p => p.stock === 0)
                ? '#fef2f2'
                : 'var(--white)',
            }}>
              <span style={{
                fontSize:  '0.9rem',
                fontWeight:700,
                color:     lowStock.some(p => p.stock === 0)
                  ? 'var(--red)'
                  : 'var(--text)',
              }}>
                {lowStock.some(p => p.stock === 0)
                  ? '⚠ Stock Alerts'
                  : '📦 Stock Status'}
              </span>
              <button
                onClick={() => router.push(
                  '/ecommerce/admin-inventory'
                )}
                style={{
                  fontSize:   '0.75rem',
                  fontWeight: 600,
                  padding:    '4px 10px',
                  borderRadius:'6px',
                  background: '#eef2ff',
                  color:      INDIGO,
                  border:     '1px solid #e0e7ff',
                  cursor:     'pointer',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Manage →
              </button>
            </div>
            {lowStock.length === 0 ? (
              <div style={{
                padding:   '32px',
                textAlign: 'center',
                color:     'var(--text3)',
                fontSize:  '0.855rem',
              }}>
                ✓ All products are well stocked.
              </div>
            ) : (
              lowStock.map((product, i) => (
                <div
                  key={product.id}
                  style={{
                    padding:      '11px 18px',
                    borderBottom: i < lowStock.length - 1
                      ? '1px solid var(--border)'
                      : 'none',
                    display:     'flex',
                    alignItems:  'center',
                    gap:         '12px',
                  }}
                >
                  <span style={{ fontSize: '1.1rem' }}>
                    {product.image}
                  </span>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      overflow:     'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace:   'nowrap',
                    }}>
                      {product.name}
                    </div>
                    <div style={{
                      fontSize: '0.72rem',
                      color:    'var(--text3)',
                    }}>
                      {product.sku}
                    </div>
                  </div>
                  <div style={{
                    textAlign:  'right',
                    flexShrink: 0,
                  }}>
                    <div style={{
                      fontSize:   '0.82rem',
                      fontWeight: 700,
                      color:      product.stock === 0
                        ? 'var(--red)'
                        : '#f59e0b',
                    }}>
                      {product.stock === 0
                        ? 'Out of stock'
                        : `${product.stock} left`}
                    </div>
                    <div style={{
                      fontSize: '0.72rem',
                      color:    'var(--text3)',
                    }}>
                      ₹{product.price?.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Recent returns ─────────────────────────── */}
        {recentReturns.length > 0 && (
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
          }}>
            <div style={{
              padding:        '14px 18px',
              borderBottom:   '1px solid var(--border)',
              display:        'flex',
              justifyContent: 'space-between',
              alignItems:     'center',
            }}>
              <span style={{
                fontSize:  '0.9rem',
                fontWeight:700,
                color:     'var(--text)',
              }}>
                Recent Returns
              </span>
              <button
                onClick={() => router.push('/ecommerce/returns')}
                style={{
                  fontSize:   '0.75rem',
                  fontWeight: 600,
                  padding:    '4px 10px',
                  borderRadius:'6px',
                  background: '#eef2ff',
                  color:      INDIGO,
                  border:     '1px solid #e0e7ff',
                  cursor:     'pointer',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Manage returns →
              </button>
            </div>
            <table
              data-testid="returns-table"
              style={{
                width:          '100%',
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                <tr>
                  {[
                    'Return ID',
                    'Order',
                    'Customer',
                    'Refund',
                    'Requested',
                    'Status',
                  ].map(h => (
                    <th
                      key={h}
                      style={{
                        padding:       '10px 18px',
                        textAlign:     'left',
                        fontSize:      '0.72rem',
                        fontWeight:    600,
                        color:         'var(--text3)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                        borderBottom:  '1px solid var(--border)',
                        background:    'var(--bg)',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentReturns.map((r, i) => (
                  <tr key={r.id}>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.78rem',
                      fontFamily:  "'JetBrains Mono', monospace",
                      color:       'var(--text2)',
                      borderBottom:i < recentReturns.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {r.id}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.78rem',
                      fontFamily:  "'JetBrains Mono', monospace",
                      color:       'var(--text2)',
                      borderBottom:i < recentReturns.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {r.orderNumber}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.855rem',
                      color:       'var(--text2)',
                      borderBottom:i < recentReturns.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {r.customerName}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.855rem',
                      fontWeight:  600,
                      color:       'var(--text)',
                      borderBottom:i < recentReturns.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      ₹{r.refundAmount?.toLocaleString('en-IN')}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      fontSize:    '0.855rem',
                      color:       'var(--text2)',
                      borderBottom:i < recentReturns.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      {r.requestedAt
                        ? new Date(r.requestedAt)
                            .toLocaleDateString('en-IN')
                        : '—'}
                    </td>
                    <td style={{
                      padding:     '11px 18px',
                      borderBottom:i < recentReturns.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Quick actions ──────────────────────────── */}
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap:                 '12px',
          marginTop:           '24px',
        }}>
          {[
            {
              icon:  '📦',
              label: 'Manage Products',
              sub:   'Add, edit, update products',
              path:  '/ecommerce/products',
            },
            {
              icon:  '📊',
              label: 'Inventory',
              sub:   'Update stock levels',
              path:  '/ecommerce/admin-inventory',
            },
            {
              icon:  '🧾',
              label: 'All Orders',
              sub:   'Process and update orders',
              path:  '/ecommerce/order-history',
            },
            {
              icon:  '↩',
              label: 'Returns',
              sub:   'Approve or reject returns',
              path:  '/ecommerce/returns',
            },
          ].map(action => (
            <div
              key={action.label}
              onClick={() => router.push(action.path)}
              style={{
                background:   'var(--white)',
                border:       '1.5px solid var(--border)',
                borderRadius: '10px',
                padding:      '16px',
                cursor:       'pointer',
                transition:   'all 0.15s',
                display:      'flex',
                alignItems:   'center',
                gap:          '12px',
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>
                {action.icon}
              </span>
              <div>
                <div style={{
                  fontSize:  '0.855rem',
                  fontWeight:700,
                  color:     'var(--text)',
                }}>
                  {action.label}
                </div>
                <div style={{
                  fontSize: '0.75rem',
                  color:    'var(--text3)',
                }}>
                  {action.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

      </EcommerceLayout>
    </>
  );
}