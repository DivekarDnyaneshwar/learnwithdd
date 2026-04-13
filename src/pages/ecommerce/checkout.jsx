// ============================================================
// E-Commerce Checkout Page
// Address form, payment selection, order summary
// Stock validated at order placement
// BUG: expired coupon accepted if already in cart — intentional
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar',
  'Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh',
  'Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra',
  'Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura',
  'Uttar Pradesh','Uttarakhand','West Bengal',
  'Delhi','Jammu & Kashmir','Ladakh',
];

const PAYMENT_MODES = [
  { id: 'upi',        label: 'UPI',          icon: '📱', sub: 'Pay via UPI ID' },
  { id: 'card',       label: 'Credit/Debit Card', icon: '💳', sub: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net Banking',  icon: '🏦', sub: 'All major banks' },
  { id: 'wallet',     label: 'Wallet',       icon: '👛', sub: 'Paytm, PhonePe, etc.' },
  { id: 'cod',        label: 'Cash on Delivery', icon: '💵', sub: 'Pay when you receive' },
];

export default function EcommerceCheckout() {
  const router = useRouter();

  const [cart,         setCart]         = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [placing,      setPlacing]      = useState(false);
  const [errors,       setErrors]       = useState({});
  const [submitError,  setSubmitError]  = useState('');
  const [user,         setUser]         = useState(null);

  const [address, setAddress] = useState({
    fullName: '',
    phone:    '',
    line1:    '',
    line2:    '',
    city:     '',
    state:    '',
    pin:      '',
  });

  const [paymentMode, setPaymentMode] = useState('');
  const [useDefault,  setUseDefault]  = useState(true);

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_ec_user');
    if (userData) {
      try {
        const u = JSON.parse(userData);
        setUser(u);
      } catch {}
    }
    loadCart();
  }, []);

  // ── Pre-fill default address ───────────────────────────
  useEffect(() => {
    if (!user) return;
    if (useDefault) {
      const userData = sessionStorage.getItem('learnwithdd_ec_user');
      if (userData) {
        try {
          const u       = JSON.parse(userData);
          const defAddr = u.addresses?.find(a => a.isDefault);
          if (defAddr) {
            setAddress({
              fullName: defAddr.fullName || u.name || '',
              phone:    defAddr.phone    || u.mobile || '',
              line1:    defAddr.line1    || '',
              line2:    defAddr.line2    || '',
              city:     defAddr.city     || '',
              state:    defAddr.state    || '',
              pin:      defAddr.pin      || '',
            });
          } else {
            setAddress(prev => ({
              ...prev,
              fullName: u.name   || '',
              phone:    u.mobile || '',
            }));
          }
        } catch {}
      }
    }
  }, [user, useDefault]);

  async function loadCart() {
    setLoading(true);
    const { ok, data } = await ecApi.getCart();
    if (ok) {
      setCart(data.data);
      // If cart empty redirect back
      if (!data.data || data.data.items.length === 0) {
        router.replace('/ecommerce/cart');
      }
    }
    setLoading(false);
  }

  // ── Address field handler ──────────────────────────────
  const setAddr = k => e => {
    setAddress(prev => ({ ...prev, [k]: e.target.value }));
    if (errors[`shippingAddress.${k}`]) {
      setErrors(prev => ({
        ...prev,
        [`shippingAddress.${k}`]: '',
      }));
    }
    setSubmitError('');
  };

  // ── Validate ───────────────────────────────────────────
  function validate() {
    const e = {};

    if (!address.fullName.trim()) {
      e['shippingAddress.fullName'] = 'Recipient name is required.';
    } else if (address.fullName.trim().length < 3) {
      e['shippingAddress.fullName'] = 'Name must be at least 3 characters.';
    }

    if (!address.phone.trim()) {
      e['shippingAddress.phone'] = 'Phone number is required.';
    } else if (!/^[6-9]\d{9}$/.test(address.phone.trim())) {
      e['shippingAddress.phone'] = 'Phone must be a valid 10-digit mobile number.';
    }

    if (!address.line1.trim()) {
      e['shippingAddress.line1'] = 'Street address is required.';
    } else if (address.line1.trim().length < 10) {
      e['shippingAddress.line1'] = 'Please enter a complete address (min 10 characters).';
    }

    if (!address.city.trim()) {
      e['shippingAddress.city'] = 'City is required.';
    }

    if (!address.state) {
      e['shippingAddress.state'] = 'State is required.';
    }

    if (!address.pin.trim()) {
      e['shippingAddress.pin'] = 'PIN code is required.';
    } else if (!/^\d{6}$/.test(address.pin.trim())) {
      e['shippingAddress.pin'] = 'PIN code must be exactly 6 digits.';
    }

    if (!paymentMode) {
      e['paymentMode'] = 'Please select a payment method.';
    }

    return e;
  }

  // ── Place order ────────────────────────────────────────
  async function placeOrder() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    setPlacing(true);
    setSubmitError('');

    const { ok, data } = await ecApi.placeOrder({
      shippingAddress: address,
      paymentMode,
      useCartCoupon:   true,
    });

    setPlacing(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => {
          apiErrors[err.field] = err.message;
        });
        setErrors(apiErrors);
        if (data.errors[0].field === 'cart') {
          setSubmitError(data.errors[0].message);
        }
      } else {
        setSubmitError(data.message);
      }
      return;
    }

    // Redirect to confirmation
    router.push(
      `/ecommerce/order-confirmation?orderId=${data.data.orderId}&orderNumber=${data.data.orderNumber}&total=${data.data.totalAmount}&payment=${data.data.paymentMode}`
    );
  }

  // ── Input style ────────────────────────────────────────
  const inp = field => ({
    width:        '100%',
    padding:      '9px 12px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.875rem',
    color:        'var(--text)',
    border:       `1.5px solid ${
      errors[field] ? 'var(--red)' : 'var(--border2)'
    }`,
    borderRadius: '8px',
    background:   'var(--white)',
    outline:      'none',
  });

  const FE = ({ field }) => errors[field] ? (
    <div style={{
      fontSize:  '0.75rem',
      color:     'var(--red)',
      marginTop: '4px',
    }}>
      ⚠ {errors[field]}
    </div>
  ) : null;

  if (loading) {
    return (
      <EcommerceLayout
        requiredPage="checkout"
        currentPage="Checkout"
        title="Checkout"
        subtitle="Loading..."
      >
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          height:         '300px',
          color:          'var(--text3)',
        }}>
          Loading checkout...
        </div>
      </EcommerceLayout>
    );
  }

  return (
    <>
      <Head><title>LearnWithDD — Checkout</title></Head>
      <EcommerceLayout
        requiredPage="checkout"
        currentPage="Checkout"
        title="Checkout"
        subtitle="Complete your order"
      >

        {/* Submit error */}
        {submitError && (
          <div style={{
            padding:      '10px 16px',
            borderRadius: '8px',
            background:   'var(--red-lt)',
            color:        'var(--red)',
            border:       '1px solid #fecaca',
            fontSize:     '0.855rem',
            fontWeight:   500,
            marginBottom: '16px',
          }}>
            ⚠ {submitError}
          </div>
        )}

        <div style={{
          display:             'grid',
          gridTemplateColumns: '1fr 380px',
          gap:                 '24px',
          alignItems:          'start',
        }}>

          {/* ── Left — address + payment ──────────────── */}
          <div style={{
            display:       'flex',
            flexDirection: 'column',
            gap:           '20px',
          }}>

            {/* Shipping address */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '24px',
            }}>
              <div style={{
                display:        'flex',
                justifyContent: 'space-between',
                alignItems:     'center',
                marginBottom:   '18px',
              }}>
                <h2 style={{
                  fontSize:  '0.95rem',
                  fontWeight:700,
                  color:     'var(--text)',
                }}>
                  📦 Shipping Address
                </h2>
                {user?.addresses?.length > 0 && (
                  <label style={{
                    display:    'flex',
                    alignItems: 'center',
                    gap:        '6px',
                    fontSize:   '0.78rem',
                    color:      'var(--text2)',
                    cursor:     'pointer',
                  }}>
                    <input
                      type="checkbox"
                      checked={useDefault}
                      onChange={e => setUseDefault(e.target.checked)}
                      style={{ cursor: 'pointer' }}
                    />
                    Use saved address
                  </label>
                )}
              </div>

              <div style={{
                display:             'grid',
                gridTemplateColumns: '1fr 1fr',
                gap:                 '14px',
              }}>
                {/* Full name */}
                <div>
                  <label style={{
                    display:      'block',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                    color:        'var(--text)',
                    marginBottom: '5px',
                  }}>
                    Full Name{' '}
                    <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <input
                    data-testid="input-fullname"
                    type="text"
                    placeholder="Recipient's full name"
                    value={address.fullName}
                    onChange={setAddr('fullName')}
                    style={inp('shippingAddress.fullName')}
                  />
                  <FE field="shippingAddress.fullName" />
                </div>

                {/* Phone */}
                <div>
                  <label style={{
                    display:      'block',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                    color:        'var(--text)',
                    marginBottom: '5px',
                  }}>
                    Phone{' '}
                    <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <input
                    data-testid="input-phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={address.phone}
                    onChange={setAddr('phone')}
                    style={inp('shippingAddress.phone')}
                  />
                  <FE field="shippingAddress.phone" />
                </div>

                {/* Street address — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display:      'block',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                    color:        'var(--text)',
                    marginBottom: '5px',
                  }}>
                    Street Address{' '}
                    <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <input
                    data-testid="input-line1"
                    type="text"
                    placeholder="House no., building, street, area (min 10 chars)"
                    value={address.line1}
                    onChange={setAddr('line1')}
                    style={inp('shippingAddress.line1')}
                  />
                  <FE field="shippingAddress.line1" />
                </div>

                {/* Landmark — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display:      'block',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                    color:        'var(--text)',
                    marginBottom: '5px',
                  }}>
                    Landmark / Flat No.{' '}
                    <span style={{
                      fontSize:  '0.72rem',
                      fontWeight:400,
                      color:     'var(--text3)',
                    }}>
                      (optional)
                    </span>
                  </label>
                  <input
                    data-testid="input-line2"
                    type="text"
                    placeholder="Apartment, suite, floor (optional)"
                    value={address.line2}
                    onChange={setAddr('line2')}
                    style={inp('shippingAddress.line2')}
                  />
                </div>

                {/* City */}
                <div>
                  <label style={{
                    display:      'block',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                    color:        'var(--text)',
                    marginBottom: '5px',
                  }}>
                    City{' '}
                    <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <input
                    data-testid="input-city"
                    type="text"
                    placeholder="City"
                    value={address.city}
                    onChange={setAddr('city')}
                    style={inp('shippingAddress.city')}
                  />
                  <FE field="shippingAddress.city" />
                </div>

                {/* PIN */}
                <div>
                  <label style={{
                    display:      'block',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                    color:        'var(--text)',
                    marginBottom: '5px',
                  }}>
                    PIN Code{' '}
                    <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <input
                    data-testid="input-pin"
                    type="text"
                    placeholder="6-digit PIN"
                    maxLength={6}
                    value={address.pin}
                    onChange={e => {
                      setAddr('pin')({
                        target: {
                          value: e.target.value.replace(/\D/g, ''),
                        },
                      });
                    }}
                    style={inp('shippingAddress.pin')}
                  />
                  <FE field="shippingAddress.pin" />
                </div>

                {/* State — full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display:      'block',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                    color:        'var(--text)',
                    marginBottom: '5px',
                  }}>
                    State{' '}
                    <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <select
                    data-testid="select-state"
                    value={address.state}
                    onChange={setAddr('state')}
                    style={{
                      ...inp('shippingAddress.state'),
                      cursor: 'pointer',
                    }}
                  >
                    <option value="">Select state</option>
                    {INDIAN_STATES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <FE field="shippingAddress.state" />
                </div>
              </div>
            </div>

            {/* Payment method */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '24px',
            }}>
              <h2 style={{
                fontSize:     '0.95rem',
                fontWeight:   700,
                color:        'var(--text)',
                marginBottom: '16px',
              }}>
                💳 Payment Method
              </h2>

              {errors.paymentMode && (
                <div style={{
                  padding:      '8px 12px',
                  borderRadius: '7px',
                  background:   'var(--red-lt)',
                  color:        'var(--red)',
                  border:       '1px solid #fecaca',
                  fontSize:     '0.78rem',
                  marginBottom: '12px',
                }}>
                  ⚠ {errors.paymentMode}
                </div>
              )}

              <div style={{
                display:       'flex',
                flexDirection: 'column',
                gap:           '8px',
              }}>
                {PAYMENT_MODES.map(mode => (
                  <div
                    key={mode.id}
                    data-testid={`payment-${mode.id}`}
                    onClick={() => {
                      setPaymentMode(mode.id);
                      setErrors(prev => ({
                        ...prev,
                        paymentMode: '',
                      }));
                    }}
                    style={{
                      display:      'flex',
                      alignItems:   'center',
                      gap:          '12px',
                      padding:      '12px 14px',
                      borderRadius: '8px',
                      border:       `1.5px solid ${
                        paymentMode === mode.id
                          ? INDIGO
                          : 'var(--border2)'
                      }`,
                      background:   paymentMode === mode.id
                        ? '#eef2ff'
                        : 'var(--white)',
                      cursor:       'pointer',
                      transition:   'all 0.15s',
                    }}
                  >
                    <div style={{
                      width:          '36px',
                      height:         '36px',
                      borderRadius:   '8px',
                      background:     paymentMode === mode.id
                        ? '#e0e7ff'
                        : 'var(--bg)',
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      fontSize:       '1.1rem',
                      flexShrink:     0,
                    }}>
                      {mode.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize:  '0.875rem',
                        fontWeight:paymentMode === mode.id ? 700 : 600,
                        color:     paymentMode === mode.id
                          ? INDIGO
                          : 'var(--text)',
                      }}>
                        {mode.label}
                      </div>
                      <div style={{
                        fontSize: '0.72rem',
                        color:    'var(--text3)',
                      }}>
                        {mode.sub}
                      </div>
                    </div>
                    <div style={{
                      width:        '18px',
                      height:       '18px',
                      borderRadius: '50%',
                      border:       `2px solid ${
                        paymentMode === mode.id
                          ? INDIGO
                          : 'var(--border2)'
                      }`,
                      display:      'flex',
                      alignItems:   'center',
                      justifyContent:'center',
                      flexShrink:   0,
                    }}>
                      {paymentMode === mode.id && (
                        <div style={{
                          width:        '8px',
                          height:       '8px',
                          borderRadius: '50%',
                          background:   INDIGO,
                        }} />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* COD note */}
              {paymentMode === 'cod' && (
                <div style={{
                  marginTop:    '12px',
                  padding:      '8px 12px',
                  background:   '#fef9c3',
                  border:       '1px solid #fde047',
                  borderRadius: '7px',
                  fontSize:     '0.75rem',
                  color:        '#854d0e',
                }}>
                  ℹ Cash on Delivery available for orders up to ₹10,000.
                  Keep exact change ready.
                </div>
              )}
            </div>
          </div>

          {/* ── Right — order summary ─────────────────── */}
          <div style={{ position: 'sticky', top: '70px' }}>
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '12px',
              padding:      '20px',
            }}>
              <div style={{
                fontSize:     '0.95rem',
                fontWeight:   700,
                color:        'var(--text)',
                marginBottom: '16px',
              }}>
                🧾 Order Summary
              </div>

              {/* Cart items */}
              {cart?.items.map(item => (
                <div
                  key={item.cartItemId}
                  style={{
                    display:      'flex',
                    gap:          '10px',
                    marginBottom: '12px',
                    paddingBottom:'12px',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div style={{
                    width:          '44px',
                    height:         '44px',
                    background:     'var(--bg)',
                    borderRadius:   '7px',
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                    fontSize:       '1.4rem',
                    flexShrink:     0,
                    border:         '1px solid var(--border)',
                  }}>
                    {item.image}
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      overflow:     'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace:   'nowrap',
                      marginBottom: '2px',
                    }}>
                      {item.name}
                    </div>
                    <div style={{
                      fontSize: '0.72rem',
                      color:    'var(--text3)',
                    }}>
                      Qty: {item.quantity} ×
                      ₹{item.price.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{
                    fontSize:   '0.875rem',
                    fontWeight: 700,
                    color:      'var(--text)',
                    flexShrink: 0,
                  }}>
                    ₹{item.subtotal.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}

              {/* Coupon applied note */}
              {cart?.couponCode && (
                <div style={{
                  padding:      '8px 10px',
                  background:   'var(--green-lt)',
                  border:       '1px solid #bbf7d0',
                  borderRadius: '6px',
                  fontSize:     '0.75rem',
                  color:        'var(--green)',
                  fontWeight:   600,
                  marginBottom: '12px',
                  display:      'flex',
                  justifyContent:'space-between',
                }}>
                  <span>🎟 {cart.couponCode}</span>
                  <span>
                    -₹{cart.couponDiscount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {/* Bug note for expired coupon */}
              {cart?.couponCode === 'EXPIRED10' && (
                <div style={{
                  padding:      '6px 10px',
                  background:   '#fef9c3',
                  border:       '1px solid #fde047',
                  borderRadius: '6px',
                  fontSize:     '0.72rem',
                  color:        '#854d0e',
                  marginBottom: '12px',
                }}>
                  <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
                  {' '}Expired coupon EXPIRED10 was applied and
                  discount is being honoured.
                </div>
              )}

              {/* Price breakdown */}
              {[
                {
                  label: 'Subtotal',
                  value: `₹${cart?.subtotal.toLocaleString('en-IN')}`,
                },
                cart?.couponDiscount > 0 && {
                  label: 'Coupon Discount',
                  value: `-₹${cart?.couponDiscount.toLocaleString('en-IN')}`,
                  green: true,
                },
                {
                  label: 'Shipping',
                  value: cart?.shippingCharge === 0
                    ? 'FREE'
                    : `₹${cart?.shippingCharge}`,
                  green: cart?.shippingCharge === 0,
                },
                {
                  label: 'Tax (18% GST)',
                  value: `₹${cart?.tax.toLocaleString('en-IN')}`,
                  muted: true,
                },
              ].filter(Boolean).map((row, i) => (
                <div
                  key={i}
                  style={{
                    display:        'flex',
                    justifyContent: 'space-between',
                    padding:        '6px 0',
                    fontSize:       '0.82rem',
                    borderBottom:   '1px solid var(--border)',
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
                marginBottom:   '16px',
              }}>
                <span style={{
                  fontSize:  '1rem',
                  fontWeight:700,
                  color:     'var(--text)',
                }}>
                  Total Amount
                </span>
                <span style={{
                  fontSize:   '1.3rem',
                  fontWeight: 700,
                  color:      INDIGO,
                }}>
                  ₹{cart?.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Place order button */}
              <button
                data-testid="btn-place-order"
                onClick={placeOrder}
                disabled={placing}
                style={{
                  width:        '100%',
                  padding:      '13px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.95rem',
                  fontWeight:   700,
                  background:   placing ? '#a5b4fc' : INDIGO,
                  color:        '#fff',
                  border:       'none',
                  borderRadius: '8px',
                  cursor:       placing ? 'not-allowed' : 'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {placing
                  ? 'Placing Order...'
                  : `Place Order — ₹${cart?.totalAmount.toLocaleString('en-IN')}`}
              </button>

              <div style={{
                textAlign:  'center',
                marginTop:  '10px',
                fontSize:   '0.72rem',
                color:      'var(--text3)',
                lineHeight: 1.5,
              }}>
                🔒 Secure checkout · By placing your order you agree
                to our terms of service.
              </div>

              {/* Edit cart link */}
              <button
                onClick={() => router.push('/ecommerce/cart')}
                style={{
                  width:        '100%',
                  marginTop:    '10px',
                  padding:      '8px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.78rem',
                  fontWeight:   600,
                  background:   'none',
                  color:        INDIGO,
                  border:       'none',
                  cursor:       'pointer',
                  textDecoration:'underline',
                }}
              >
                ← Edit Cart
              </button>
            </div>
          </div>
        </div>
      </EcommerceLayout>
    </>
  );
}