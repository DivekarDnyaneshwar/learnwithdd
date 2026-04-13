// ============================================================
// E-Commerce Order Confirmation Page
// Shown after successful order placement
// Reads order details from URL query params
// ============================================================

import { useEffect, useState } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

export default function OrderConfirmation() {
  const router = useRouter();
  const {
    orderId,
    orderNumber,
    total,
    payment,
  } = router.query;

  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) loadOrder();
  }, [orderId]);

  async function loadOrder() {
    setLoading(true);
    const { ok, data } = await ecApi.getOrder(orderId);
    if (ok) setOrder(data.data);
    setLoading(false);
  }

  // ── Payment mode display ───────────────────────────────
  const paymentLabels = {
    upi:        'UPI',
    card:       'Credit/Debit Card',
    netbanking: 'Net Banking',
    wallet:     'Wallet',
    cod:        'Cash on Delivery',
  };

  // ── Estimated delivery ─────────────────────────────────
  function getEstimatedDelivery() {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString('en-IN', {
      weekday: 'long',
      day:     'numeric',
      month:   'long',
      year:    'numeric',
    });
  }

  if (loading) {
    return (
      <EcommerceLayout
        requiredPage="order-confirmation"
        currentPage="Order Confirmed"
        title="Order Confirmed"
        subtitle=""
      >
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          height:         '300px',
          color:          'var(--text3)',
        }}>
          Loading order details...
        </div>
      </EcommerceLayout>
    );
  }

  return (
    <>
      <Head>
        <title>LearnWithDD — Order Confirmed!</title>
      </Head>
      <EcommerceLayout
        requiredPage="order-confirmation"
        currentPage="Order Confirmed"
        title=""
        subtitle=""
        fullWidth
      >
        <div style={{ padding: '32px 36px', maxWidth: '720px' }}>

          {/* ── Success banner ──────────────────────────── */}
          <div style={{
            background:    `linear-gradient(135deg, ${INDIGO} 0%, #7c3aed 100%)`,
            borderRadius:  '14px',
            padding:       '32px',
            textAlign:     'center',
            marginBottom:  '28px',
          }}>
            <div style={{
              fontSize:     '3.5rem',
              marginBottom: '12px',
            }}>
              🎉
            </div>
            <h1 style={{
              fontSize:      '1.5rem',
              fontWeight:    700,
              color:         '#fff',
              letterSpacing: '-0.4px',
              marginBottom:  '8px',
            }}>
              Order Placed Successfully!
            </h1>
            <p style={{
              fontSize:     '0.9rem',
              color:        'rgba(255,255,255,0.8)',
              marginBottom: '16px',
            }}>
              Thank you for your order. We will process it shortly.
            </p>
            <div style={{
              display:        'inline-flex',
              alignItems:     'center',
              gap:            '8px',
              background:     'rgba(255,255,255,0.15)',
              borderRadius:   '8px',
              padding:        '10px 20px',
            }}>
              <span style={{
                fontSize:   '0.78rem',
                color:      'rgba(255,255,255,0.7)',
                fontWeight: 500,
              }}>
                Order Number
              </span>
              <span style={{
                fontSize:   '1rem',
                fontWeight: 700,
                color:      '#fff',
                fontFamily: "'JetBrains Mono', monospace",
                letterSpacing:'1px',
              }}>
                {orderNumber || order?.orderNumber}
              </span>
            </div>
          </div>

          {/* ── Order details grid ───────────────────────── */}
          <div style={{
            display:             'grid',
            gridTemplateColumns: '1fr 1fr',
            gap:                 '16px',
            marginBottom:        '24px',
          }}>

            {/* Payment info */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '10px',
              padding:      '18px',
            }}>
              <div style={{
                fontSize:     '0.72rem',
                fontWeight:   600,
                color:        'var(--text3)',
                textTransform:'uppercase',
                letterSpacing:'0.5px',
                marginBottom: '8px',
              }}>
                Payment
              </div>
              <div style={{
                fontSize:   '1rem',
                fontWeight: 700,
                color:      'var(--text)',
                marginBottom:'4px',
              }}>
                {paymentLabels[payment || order?.paymentMode] ||
                  payment || order?.paymentMode}
              </div>
              <div style={{
                display:      'inline-flex',
                alignItems:   'center',
                gap:          '4px',
                fontSize:     '0.72rem',
                fontWeight:   600,
                padding:      '2px 8px',
                borderRadius: '20px',
                background:   payment === 'cod' || order?.paymentMode === 'cod'
                  ? '#fef9c3'
                  : 'var(--green-lt)',
                color:        payment === 'cod' || order?.paymentMode === 'cod'
                  ? '#854d0e'
                  : 'var(--green)',
              }}>
                {payment === 'cod' || order?.paymentMode === 'cod'
                  ? '⏳ Pay on delivery'
                  : '✓ Payment confirmed'}
              </div>
            </div>

            {/* Order total */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '10px',
              padding:      '18px',
            }}>
              <div style={{
                fontSize:     '0.72rem',
                fontWeight:   600,
                color:        'var(--text3)',
                textTransform:'uppercase',
                letterSpacing:'0.5px',
                marginBottom: '8px',
              }}>
                Order Total
              </div>
              <div style={{
                fontSize:      '1.5rem',
                fontWeight:    700,
                color:         INDIGO,
                letterSpacing: '-0.5px',
              }}>
                ₹{parseFloat(
                  total || order?.totalAmount || 0
                ).toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                })}
              </div>
              {order?.couponCode && (
                <div style={{
                  fontSize:  '0.72rem',
                  color:     'var(--green)',
                  marginTop: '4px',
                  fontWeight:500,
                }}>
                  🎟 Coupon {order.couponCode} applied
                </div>
              )}
            </div>

            {/* Estimated delivery */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '10px',
              padding:      '18px',
            }}>
              <div style={{
                fontSize:     '0.72rem',
                fontWeight:   600,
                color:        'var(--text3)',
                textTransform:'uppercase',
                letterSpacing:'0.5px',
                marginBottom: '8px',
              }}>
                Estimated Delivery
              </div>
              <div style={{
                fontSize:   '0.875rem',
                fontWeight: 700,
                color:      'var(--text)',
                marginBottom:'4px',
              }}>
                {getEstimatedDelivery()}
              </div>
              <div style={{
                fontSize: '0.72rem',
                color:    'var(--text3)',
              }}>
                3-5 business days
              </div>
            </div>

            {/* Order status */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '10px',
              padding:      '18px',
            }}>
              <div style={{
                fontSize:     '0.72rem',
                fontWeight:   600,
                color:        'var(--text3)',
                textTransform:'uppercase',
                letterSpacing:'0.5px',
                marginBottom: '8px',
              }}>
                Order Status
              </div>
              <div style={{
                display:      'inline-flex',
                alignItems:   'center',
                gap:          '6px',
                fontSize:     '0.875rem',
                fontWeight:   700,
                padding:      '4px 12px',
                borderRadius: '20px',
                background:   '#fef9c3',
                color:        '#854d0e',
              }}>
                ⏳ Pending
              </div>
              <div style={{
                fontSize:  '0.72rem',
                color:     'var(--text3)',
                marginTop: '6px',
              }}>
                We will update you via notifications
              </div>
            </div>
          </div>

          {/* ── Order items ──────────────────────────────── */}
          {order?.items && order.items.length > 0 && (
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              overflow:     'hidden',
              marginBottom: '24px',
            }}>
              <div style={{
                padding:     '14px 18px',
                borderBottom:'1px solid var(--border)',
                fontSize:    '0.875rem',
                fontWeight:  700,
                color:       'var(--text)',
              }}>
                Items Ordered ({order.items.length})
              </div>
              {order.items.map((item, i) => (
                <div
                  key={item.productId}
                  style={{
                    display:     'flex',
                    gap:         '14px',
                    padding:     '14px 18px',
                    borderBottom:i < order.items.length - 1
                      ? '1px solid var(--border)'
                      : 'none',
                    alignItems:  'center',
                  }}
                >
                  <div style={{
                    width:          '48px',
                    height:         '48px',
                    background:     'var(--bg)',
                    borderRadius:   '8px',
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                    fontSize:       '1.5rem',
                    border:         '1px solid var(--border)',
                    flexShrink:     0,
                  }}>
                    {item.image || '📦'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize:   '0.875rem',
                      fontWeight: 600,
                      color:      'var(--text)',
                      marginBottom:'2px',
                    }}>
                      {item.productName}
                    </div>
                    <div style={{
                      fontSize: '0.75rem',
                      color:    'var(--text3)',
                    }}>
                      SKU: {item.sku} · Qty: {item.quantity}
                    </div>
                  </div>
                  <div style={{
                    fontSize:   '0.875rem',
                    fontWeight: 700,
                    color:      'var(--text)',
                    textAlign:  'right',
                  }}>
                    <div>
                      ₹{item.subtotal.toLocaleString('en-IN')}
                    </div>
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                      fontWeight:400,
                    }}>
                      ₹{item.price.toLocaleString('en-IN')} each
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Shipping address ─────────────────────────── */}
          {order?.shippingAddress && (
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '18px',
              marginBottom: '24px',
            }}>
              <div style={{
                fontSize:     '0.875rem',
                fontWeight:   700,
                color:        'var(--text)',
                marginBottom: '10px',
              }}>
                📦 Shipping To
              </div>
              <div style={{
                fontSize:   '0.875rem',
                color:      'var(--text2)',
                lineHeight: 1.7,
              }}>
                <strong style={{ color: 'var(--text)' }}>
                  {order.shippingAddress.fullName}
                </strong>
                <br />
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 && (
                  <>, {order.shippingAddress.line2}</>
                )}
                <br />
                {order.shippingAddress.city},{' '}
                {order.shippingAddress.state} —{' '}
                {order.shippingAddress.pin}
                <br />
                📞 {order.shippingAddress.phone}
              </div>
            </div>
          )}

          {/* ── What happens next ────────────────────────── */}
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            padding:      '20px',
            marginBottom: '24px',
          }}>
            <div style={{
              fontSize:     '0.875rem',
              fontWeight:   700,
              color:        'var(--text)',
              marginBottom: '14px',
            }}>
              What happens next?
            </div>
            <div style={{
              display:       'flex',
              flexDirection: 'column',
              gap:           '12px',
            }}>
              {[
                {
                  step:  '1',
                  icon:  '✅',
                  title: 'Order Confirmed',
                  desc:  'Your order has been placed successfully.',
                  done:  true,
                },
                {
                  step:  '2',
                  icon:  '⚙',
                  title: 'Processing',
                  desc:  'We are preparing your items for dispatch.',
                  done:  false,
                },
                {
                  step:  '3',
                  icon:  '🚚',
                  title: 'Shipped',
                  desc:  'Your order will be dispatched within 24 hours.',
                  done:  false,
                },
                {
                  step:  '4',
                  icon:  '📬',
                  title: 'Delivered',
                  desc:  `Expected by ${getEstimatedDelivery()}.`,
                  done:  false,
                },
              ].map((step, i) => (
                <div
                  key={step.step}
                  style={{
                    display:    'flex',
                    gap:        '12px',
                    alignItems: 'flex-start',
                  }}
                >
                  <div style={{
                    width:          '32px',
                    height:         '32px',
                    borderRadius:   '50%',
                    background:     step.done ? INDIGO : 'var(--bg)',
                    border:         `2px solid ${
                      step.done ? INDIGO : 'var(--border2)'
                    }`,
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                    fontSize:       step.done ? '0.75rem' : '0.9rem',
                    color:          step.done ? '#fff' : 'var(--text3)',
                    fontWeight:     700,
                    flexShrink:     0,
                  }}>
                    {step.done ? '✓' : step.icon}
                  </div>
                  <div style={{ paddingTop: '4px' }}>
                    <div style={{
                      fontSize:  '0.855rem',
                      fontWeight:step.done ? 700 : 600,
                      color:     step.done
                        ? INDIGO
                        : 'var(--text2)',
                      marginBottom:'2px',
                    }}>
                      {step.title}
                    </div>
                    <div style={{
                      fontSize: '0.78rem',
                      color:    'var(--text3)',
                    }}>
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Action buttons ───────────────────────────── */}
          <div style={{
            display:  'flex',
            gap:      '12px',
            flexWrap: 'wrap',
          }}>
            <button
              data-testid="btn-view-orders"
              onClick={() => router.push('/ecommerce/order-history')}
              style={{
                flex:         1,
                minWidth:     '160px',
                padding:      '11px 20px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.875rem',
                fontWeight:   600,
                background:   INDIGO,
                color:        '#fff',
                border:       'none',
                borderRadius: '8px',
                cursor:       'pointer',
              }}
            >
              📦 View My Orders
            </button>
            <button
              data-testid="btn-continue-shopping"
              onClick={() => router.push('/ecommerce/products')}
              style={{
                flex:         1,
                minWidth:     '160px',
                padding:      '11px 20px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.875rem',
                fontWeight:   600,
                background:   'var(--white)',
                color:        INDIGO,
                border:       `1.5px solid ${INDIGO}`,
                borderRadius: '8px',
                cursor:       'pointer',
              }}
            >
              🛍 Continue Shopping
            </button>
          </div>

        </div>
      </EcommerceLayout>
    </>
  );
}