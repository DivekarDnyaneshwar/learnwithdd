// ============================================================
// E-Commerce Cart Page
// Shows cart items, quantity controls, coupon application
// Live order summary with tax and shipping calculation
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

export default function EcommerceCart() {
  const router = useRouter();

  const [cart,         setCart]         = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [updatingItem, setUpdatingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);
  const [clearing,     setClearing]     = useState(false);
  const [couponCode,   setCouponCode]   = useState('');
  const [couponLoading,setCouponLoading]= useState(false);
  const [couponError,  setCouponError]  = useState('');
  const [couponSuccess,setCouponSuccess]= useState('');
  const [alert,        setAlert]        = useState('');
  const [alertType,    setAlertType]    = useState('success');

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    setLoading(true);
    const { ok, data } = await ecApi.getCart();
    if (ok) setCart(data.data);
    setLoading(false);
  }

  // ── Update item quantity ───────────────────────────────
  async function updateQuantity(itemId, newQty) {
    setUpdatingItem(itemId);
    const { ok, data } = await ecApi.updateCartItem(itemId, {
      quantity: newQty,
    });
    setUpdatingItem(null);

    if (!ok) {
      const msg = data.errors?.[0]?.message || data.message;
      showAlert(`⚠ ${msg}`, 'error');
    } else {
      setCart(data.data);
    }
  }

  // ── Remove item ────────────────────────────────────────
  async function removeItem(itemId, name) {
    setRemovingItem(itemId);
    const { ok, data } = await ecApi.removeCartItem(itemId);
    setRemovingItem(null);

    if (!ok) {
      showAlert(`⚠ ${data.message}`, 'error');
    } else {
      setCart(data.data);
      showAlert(`"${name}" removed from cart.`, 'success');
    }
  }

  // ── Clear cart ─────────────────────────────────────────
  async function clearCart() {
    setClearing(true);
    const { ok, data } = await ecApi.clearCart();
    setClearing(false);

    if (ok) {
      setCart(data.data);
      setCouponCode('');
      setCouponError('');
      setCouponSuccess('');
      showAlert('Cart cleared.', 'success');
    }
  }

  // ── Apply coupon ───────────────────────────────────────
  async function applyCoupon() {
    setCouponError('');
    setCouponSuccess('');

    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    setCouponLoading(true);
    const { ok, data } = await ecApi.applyCoupon({
      couponCode: couponCode.trim().toUpperCase(),
    });
    setCouponLoading(false);

    if (!ok) {
      const msg = data.errors?.[0]?.message || data.message;
      setCouponError(msg);
    } else {
      setCouponSuccess(data.message);
      setCart(prev => ({
        ...prev,
        couponCode:     data.data.couponCode,
        couponDiscount: data.data.discountAmount,
        subtotal:       data.data.subtotal,
        shippingCharge: data.data.shippingCharge,
        tax:            data.data.tax,
        totalAmount:    data.data.totalAmount,
      }));
      loadCart();
    }
  }

  // ── Remove coupon ──────────────────────────────────────
  async function removeCoupon() {
    setCouponLoading(true);
    const { ok, data } = await ecApi.removeCoupon();
    setCouponLoading(false);

    if (ok) {
      setCouponCode('');
      setCouponError('');
      setCouponSuccess('');
      loadCart();
    }
  }

  // ── Alert helper ───────────────────────────────────────
  function showAlert(msg, type = 'success') {
    setAlert(msg);
    setAlertType(type);
    setTimeout(() => setAlert(''), 3000);
  }

  // ── Loading state ──────────────────────────────────────
  if (loading) {
    return (
      <EcommerceLayout
        requiredPage="cart"
        currentPage="Cart"
        title="My Cart"
        subtitle="Loading your cart..."
      >
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          height:         '300px',
          fontSize:       '0.9rem',
          color:          'var(--text3)',
        }}>
          Loading cart...
        </div>
      </EcommerceLayout>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <>
      <Head><title>LearnWithDD — My Cart</title></Head>
      <EcommerceLayout
        requiredPage="cart"
        currentPage="Cart"
        title="My Cart"
        subtitle={
          isEmpty
            ? 'Your cart is empty'
            : `${cart.itemCount} item(s) in your cart`
        }
      >

        {/* Alert */}
        {alert && (
          <div style={{
            padding:      '10px 16px',
            borderRadius: '8px',
            fontSize:     '0.855rem',
            fontWeight:   500,
            marginBottom: '16px',
            background:   alertType === 'success'
              ? 'var(--green-lt)'
              : 'var(--red-lt)',
            color:        alertType === 'success'
              ? 'var(--green)'
              : 'var(--red)',
            border:       alertType === 'success'
              ? '1px solid #bbf7d0'
              : '1px solid #fecaca',
          }}>
            {alertType === 'success' ? '✓' : '⚠'} {alert}
          </div>
        )}

        {/* Empty cart */}
        {isEmpty ? (
          <div style={{
            textAlign:    'center',
            padding:      '60px 20px',
            background:   'var(--white)',
            borderRadius: '12px',
            border:       '1.5px solid var(--border)',
          }}>
            <div style={{
              fontSize:     '4rem',
              marginBottom: '16px',
            }}>
              🛒
            </div>
            <div style={{
              fontSize:     '1.1rem',
              fontWeight:   700,
              color:        'var(--text)',
              marginBottom: '8px',
            }}>
              Your cart is empty
            </div>
            <div style={{
              fontSize:     '0.875rem',
              color:        'var(--text3)',
              marginBottom: '24px',
            }}>
              Browse our products and add items to your cart
            </div>
            <button
              onClick={() => router.push('/ecommerce/products')}
              style={{
                padding:      '10px 28px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.9rem',
                fontWeight:   600,
                background:   INDIGO,
                color:        '#fff',
                border:       'none',
                borderRadius: '8px',
                cursor:       'pointer',
              }}
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div style={{
            display:             'grid',
            gridTemplateColumns: '1fr 360px',
            gap:                 '24px',
            alignItems:          'start',
          }}>

            {/* ── Cart items ──────────────────────────── */}
            <div>

              {/* Cart header */}
              <div style={{
                display:        'flex',
                justifyContent: 'space-between',
                alignItems:     'center',
                marginBottom:   '12px',
              }}>
                <div style={{
                  fontSize:  '0.875rem',
                  fontWeight:600,
                  color:     'var(--text2)',
                }}>
                  {cart.itemCount} item(s)
                </div>
                <button
                  data-testid="btn-clear-cart"
                  onClick={clearCart}
                  disabled={clearing}
                  style={{
                    padding:      '5px 12px',
                    fontFamily:   "'Inter', sans-serif",
                    fontSize:     '0.78rem',
                    fontWeight:   600,
                    background:   'var(--red-lt)',
                    color:        'var(--red)',
                    border:       '1px solid #fecaca',
                    borderRadius: '6px',
                    cursor:       'pointer',
                  }}
                >
                  {clearing ? 'Clearing...' : 'Clear Cart'}
                </button>
              </div>

              {/* Cart item list */}
              <div style={{
                background:   'var(--white)',
                border:       '1.5px solid var(--border)',
                borderRadius: '12px',
                overflow:     'hidden',
              }}>
                {cart.items.map((item, i) => (
                  <div
                    key={item.cartItemId}
                    data-testid={`cart-item-${item.productId}`}
                    style={{
                      display:     'flex',
                      gap:         '16px',
                      padding:     '18px',
                      borderBottom:i < cart.items.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                      opacity:     removingItem === item.cartItemId
                        ? 0.5
                        : 1,
                      transition:  'opacity 0.2s',
                    }}
                  >
                    {/* Product image */}
                    <div style={{
                      width:          '80px',
                      height:         '80px',
                      background:     'var(--bg)',
                      borderRadius:   '8px',
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      fontSize:       '2.2rem',
                      flexShrink:     0,
                      border:         '1px solid var(--border)',
                      cursor:         'pointer',
                    }}
                    onClick={() => router.push(
                      `/ecommerce/product-detail?id=${item.productId}`
                    )}
                    >
                      {item.image}
                    </div>

                    {/* Product info */}
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div
                        onClick={() => router.push(
                          `/ecommerce/product-detail?id=${item.productId}`
                        )}
                        style={{
                          fontSize:     '0.9rem',
                          fontWeight:   700,
                          color:        'var(--text)',
                          marginBottom: '3px',
                          cursor:       'pointer',
                          overflow:     'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace:   'nowrap',
                        }}
                      >
                        {item.name}
                      </div>
                      <div style={{
                        fontSize:     '0.75rem',
                        color:        'var(--text3)',
                        marginBottom: '8px',
                      }}>
                        {item.brand}
                      </div>

                      {/* Stock warning */}
                      {item.stockStatus === 'low_stock' && (
                        <div style={{
                          fontSize:     '0.72rem',
                          color:        '#854d0e',
                          fontWeight:   600,
                          background:   '#fef9c3',
                          padding:      '2px 8px',
                          borderRadius: '4px',
                          display:      'inline-block',
                          marginBottom: '8px',
                        }}>
                          ⚠ Only {item.stock} left in stock
                        </div>
                      )}

                      {!item.isAvailable && (
                        <div style={{
                          fontSize:     '0.72rem',
                          color:        'var(--red)',
                          fontWeight:   600,
                          background:   'var(--red-lt)',
                          padding:      '2px 8px',
                          borderRadius: '4px',
                          display:      'inline-block',
                          marginBottom: '8px',
                        }}>
                          ✕ Product no longer available
                        </div>
                      )}

                      {/* Quantity + price row */}
                      <div style={{
                        display:     'flex',
                        alignItems:  'center',
                        gap:         '16px',
                        flexWrap:    'wrap',
                      }}>

                        {/* Quantity controls */}
                        <div style={{
                          display:     'flex',
                          alignItems:  'center',
                          border:      '1.5px solid var(--border2)',
                          borderRadius:'7px',
                          overflow:    'hidden',
                        }}>
                          <button
                            data-testid={`btn-qty-minus-${item.cartItemId}`}
                            onClick={() => updateQuantity(
                              item.cartItemId,
                              item.quantity - 1
                            )}
                            disabled={
                              item.quantity <= 1 ||
                              updatingItem === item.cartItemId
                            }
                            style={{
                              width:      '30px',
                              height:     '32px',
                              border:     'none',
                              background: item.quantity <= 1
                                ? 'var(--bg)'
                                : 'var(--white)',
                              cursor:     item.quantity <= 1
                                ? 'not-allowed'
                                : 'pointer',
                              fontSize:   '1rem',
                              fontWeight: 700,
                              color:      item.quantity <= 1
                                ? 'var(--text3)'
                                : 'var(--text)',
                              fontFamily: "'Inter', sans-serif",
                            }}
                          >
                            −
                          </button>
                          <div style={{
                            width:          '36px',
                            height:         '32px',
                            display:        'flex',
                            alignItems:     'center',
                            justifyContent: 'center',
                            fontSize:       '0.875rem',
                            fontWeight:     700,
                            color:          'var(--text)',
                            borderLeft:     '1px solid var(--border)',
                            borderRight:    '1px solid var(--border)',
                          }}>
                            {updatingItem === item.cartItemId
                              ? '...'
                              : item.quantity}
                          </div>
                          <button
                            data-testid={`btn-qty-plus-${item.cartItemId}`}
                            onClick={() => updateQuantity(
                              item.cartItemId,
                              item.quantity + 1
                            )}
                            disabled={
                              item.quantity >= item.maxQuantity ||
                              updatingItem === item.cartItemId
                            }
                            style={{
                              width:      '30px',
                              height:     '32px',
                              border:     'none',
                              background: item.quantity >= item.maxQuantity
                                ? 'var(--bg)'
                                : 'var(--white)',
                              cursor:     item.quantity >= item.maxQuantity
                                ? 'not-allowed'
                                : 'pointer',
                              fontSize:   '1rem',
                              fontWeight: 700,
                              color:      item.quantity >= item.maxQuantity
                                ? 'var(--text3)'
                                : 'var(--text)',
                              fontFamily: "'Inter', sans-serif",
                            }}
                          >
                            +
                          </button>
                        </div>

                        {/* Unit price */}
                        <div style={{
                          fontSize:  '0.82rem',
                          color:     'var(--text3)',
                        }}>
                          ₹{item.price.toLocaleString('en-IN')} each
                        </div>

                        {/* Subtotal */}
                        <div style={{
                          fontSize:   '0.9rem',
                          fontWeight: 700,
                          color:      'var(--text)',
                          marginLeft: 'auto',
                        }}>
                          ₹{item.subtotal.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {/* Remove button */}
                    <button
                      data-testid={`btn-remove-${item.cartItemId}`}
                      onClick={() => removeItem(
                        item.cartItemId,
                        item.name
                      )}
                      disabled={removingItem === item.cartItemId}
                      style={{
                        background:   'none',
                        border:       'none',
                        cursor:       'pointer',
                        color:        'var(--text3)',
                        fontSize:     '1.1rem',
                        padding:      '4px',
                        alignSelf:    'flex-start',
                        flexShrink:   0,
                      }}
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Continue shopping */}
              <button
                onClick={() => router.push('/ecommerce/products')}
                style={{
                  marginTop:    '14px',
                  padding:      '8px 16px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.82rem',
                  fontWeight:   600,
                  background:   'var(--white)',
                  color:        INDIGO,
                  border:       `1.5px solid ${INDIGO}`,
                  borderRadius: '8px',
                  cursor:       'pointer',
                }}
              >
                ← Continue Shopping
              </button>
            </div>

            {/* ── Order summary ────────────────────────── */}
            <div style={{ position: 'sticky', top: '70px' }}>

              {/* Coupon section */}
              <div style={{
                background:   'var(--white)',
                border:       '1.5px solid var(--border)',
                borderRadius: '12px',
                padding:      '18px',
                marginBottom: '16px',
              }}>
                <div style={{
                  fontSize:     '0.875rem',
                  fontWeight:   700,
                  color:        'var(--text)',
                  marginBottom: '12px',
                }}>
                  🎟 Apply Coupon
                </div>

                {/* Available coupons hint */}
                <div style={{
                  fontSize:     '0.72rem',
                  color:        'var(--text3)',
                  marginBottom: '10px',
                  padding:      '6px 10px',
                  background:   'var(--bg)',
                  borderRadius: '6px',
                  lineHeight:   1.6,
                }}>
                  Try: <strong>SAVE10</strong> · <strong>FLAT200</strong> ·{' '}
                  <strong>WELCOME50</strong> ·{' '}
                  <strong style={{ color: 'var(--red)' }}>
                    EXPIRED10
                  </strong>
                  {' '}(Bug: expired coupon)
                </div>

                {cart.couponCode ? (
                  /* Coupon applied */
                  <div style={{
                    display:      'flex',
                    alignItems:   'center',
                    gap:          '10px',
                    padding:      '10px 12px',
                    background:   'var(--green-lt)',
                    border:       '1px solid #bbf7d0',
                    borderRadius: '8px',
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize:   '0.82rem',
                        fontWeight: 700,
                        color:      'var(--green)',
                      }}>
                        ✓ {cart.couponCode} applied
                      </div>
                      <div style={{
                        fontSize: '0.75rem',
                        color:    'var(--green)',
                      }}>
                        Saving ₹{cart.couponDiscount.toLocaleString(
                          'en-IN'
                        )}
                      </div>
                    </div>
                    <button
                      data-testid="btn-remove-coupon"
                      onClick={removeCoupon}
                      disabled={couponLoading}
                      style={{
                        padding:      '4px 10px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.75rem',
                        fontWeight:   600,
                        background:   'var(--white)',
                        color:        'var(--red)',
                        border:       '1px solid #fecaca',
                        borderRadius: '5px',
                        cursor:       'pointer',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  /* Coupon input */
                  <>
                    <div style={{
                      display: 'flex',
                      gap:     '8px',
                    }}>
                      <input
                        data-testid="input-coupon"
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={e => {
                          setCouponCode(e.target.value.toUpperCase());
                          setCouponError('');
                          setCouponSuccess('');
                        }}
                        onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                        style={{
                          flex:         1,
                          padding:      '8px 12px',
                          fontFamily:   "'JetBrains Mono', monospace",
                          fontSize:     '0.875rem',
                          fontWeight:   700,
                          color:        'var(--text)',
                          border:       `1.5px solid ${
                            couponError
                              ? 'var(--red)'
                              : 'var(--border2)'
                          }`,
                          borderRadius: '7px',
                          background:   'var(--white)',
                          outline:      'none',
                          letterSpacing:'1px',
                        }}
                      />
                      <button
                        data-testid="btn-apply-coupon"
                        onClick={applyCoupon}
                        disabled={couponLoading}
                        style={{
                          padding:      '8px 14px',
                          fontFamily:   "'Inter', sans-serif",
                          fontSize:     '0.82rem',
                          fontWeight:   600,
                          background:   couponLoading
                            ? '#a5b4fc'
                            : INDIGO,
                          color:        '#fff',
                          border:       'none',
                          borderRadius: '7px',
                          cursor:       couponLoading
                            ? 'not-allowed'
                            : 'pointer',
                          whiteSpace:   'nowrap',
                        }}
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponError && (
                      <div style={{
                        fontSize:  '0.75rem',
                        color:     'var(--red)',
                        marginTop: '6px',
                      }}>
                        ⚠ {couponError}
                      </div>
                    )}
                    {couponSuccess && (
                      <div style={{
                        fontSize:  '0.75rem',
                        color:     'var(--green)',
                        marginTop: '6px',
                      }}>
                        ✓ {couponSuccess}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Order summary */}
              <div style={{
                background:   'var(--white)',
                border:       '1.5px solid var(--border)',
                borderRadius: '12px',
                padding:      '18px',
              }}>
                <div style={{
                  fontSize:     '0.875rem',
                  fontWeight:   700,
                  color:        'var(--text)',
                  marginBottom: '14px',
                }}>
                  Order Summary
                </div>

                {/* Line items */}
                {[
                  {
                    label: 'Subtotal',
                    value: `₹${cart.subtotal.toLocaleString('en-IN')}`,
                    muted: false,
                  },
                  cart.couponDiscount > 0 && {
                    label: `Coupon (${cart.couponCode})`,
                    value: `-₹${cart.couponDiscount.toLocaleString('en-IN')}`,
                    muted: false,
                    green: true,
                  },
                  {
                    label: 'Shipping',
                    value: cart.shippingCharge === 0
                      ? 'FREE'
                      : `₹${cart.shippingCharge}`,
                    muted: false,
                    green: cart.shippingCharge === 0,
                  },
                  {
                    label: 'Tax (18% GST)',
                    value: `₹${cart.tax.toLocaleString('en-IN')}`,
                    muted: true,
                  },
                ].filter(Boolean).map((row, i) => (
                  <div
                    key={i}
                    style={{
                      display:        'flex',
                      justifyContent: 'space-between',
                      alignItems:     'center',
                      padding:        '7px 0',
                      borderBottom:   '1px solid var(--border)',
                      fontSize:       '0.855rem',
                    }}
                  >
                    <span style={{ color: 'var(--text3)' }}>
                      {row.label}
                    </span>
                    <span style={{
                      fontWeight: 600,
                      color:      row.green
                        ? 'var(--green)'
                        : row.muted
                          ? 'var(--text2)'
                          : 'var(--text)',
                    }}>
                      {row.value}
                    </span>
                  </div>
                ))}

                {/* Total */}
                <div style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  alignItems:     'center',
                  paddingTop:     '12px',
                  marginTop:      '4px',
                }}>
                  <span style={{
                    fontSize:  '0.95rem',
                    fontWeight:700,
                    color:     'var(--text)',
                  }}>
                    Total
                  </span>
                  <span style={{
                    fontSize:   '1.25rem',
                    fontWeight: 700,
                    color:      INDIGO,
                  }}>
                    ₹{cart.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Free shipping progress */}
                {cart.freeShippingRemaining > 0 && (
                  <div style={{
                    marginTop:  '12px',
                    padding:    '8px 10px',
                    background: '#eef2ff',
                    borderRadius:'7px',
                    fontSize:   '0.75rem',
                    color:      INDIGO,
                    fontWeight: 500,
                  }}>
                    Add ₹{cart.freeShippingRemaining.toLocaleString(
                      'en-IN'
                    )} more for free shipping!
                  </div>
                )}

                {/* Checkout button */}
                <button
                  data-testid="btn-checkout"
                  onClick={() => router.push('/ecommerce/checkout')}
                  style={{
                    width:        '100%',
                    padding:      '12px',
                    fontFamily:   "'Inter', sans-serif",
                    fontSize:     '0.9rem',
                    fontWeight:   700,
                    background:   INDIGO,
                    color:        '#fff',
                    border:       'none',
                    borderRadius: '8px',
                    cursor:       'pointer',
                    marginTop:    '16px',
                    transition:   'all 0.15s',
                  }}
                >
                  Proceed to Checkout →
                </button>

                <div style={{
                  textAlign:  'center',
                  marginTop:  '10px',
                  fontSize:   '0.72rem',
                  color:      'var(--text3)',
                }}>
                  🔒 Secure checkout · Free returns
                </div>
              </div>
            </div>
          </div>
        )}

      </EcommerceLayout>
    </>
  );
}