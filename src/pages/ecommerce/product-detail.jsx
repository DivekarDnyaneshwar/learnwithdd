// ============================================================
// E-Commerce Product Detail Page
// Shows full product info, stock status, reviews, related
// Customer: add to cart, write review
// BUG: 0 star rating allowed in review form — intentional
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import { useRouter }           from 'next/router';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

// ── Star rating interactive component ─────────────────────
function StarPicker({ value, onChange, size = '1.4rem' }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div style={{ display: 'flex', gap: '4px', cursor: 'pointer' }}>
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          data-testid={`star-${n}`}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(null)}
          onClick={() => onChange(n)}
          style={{
            fontSize:   size,
            color:      n <= (hovered ?? value)
              ? '#f59e0b'
              : 'var(--border2)',
            transition: 'color 0.1s',
          }}
        >
          ★
        </span>
      ))}
      {value === 0 && (
        <span style={{
          fontSize:  '0.72rem',
          color:     'var(--red)',
          alignSelf: 'center',
          marginLeft:'4px',
        }}>
          ⚠ Bug: 0 stars allowed
        </span>
      )}
    </div>
  );
}

// ── Static star display ────────────────────────────────────
function StarDisplay({ rating, size = '0.9rem' }) {
  return (
    <span style={{ fontSize: size, color: '#f59e0b' }}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n}>
          {n <= Math.floor(rating)
            ? '★'
            : n - rating < 1
              ? '½'
              : '☆'}
        </span>
      ))}
    </span>
  );
}

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;

  const [product,     setProduct]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [quantity,    setQuantity]    = useState(1);
  const [adding,      setAdding]      = useState(false);
  const [cartAlert,   setCartAlert]   = useState('');
  const [cartAlertType, setCartAlertType] = useState('success');
  const [user,        setUser]        = useState(null);
  const [activeTab,   setActiveTab]   = useState('description');

  // Review form state
  const [reviewForm,    setReviewForm]    = useState({ rating: 0, title: '', body: '' });
  const [reviewErrors,  setReviewErrors]  = useState({});
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError,   setReviewError]   = useState('');

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_ec_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (id) loadProduct();
  }, [id]);

  async function loadProduct() {
    setLoading(true);
    const { ok, data } = await ecApi.getProduct(id);
    if (ok) setProduct(data.data);
    setLoading(false);
  }

  // ── Add to cart ────────────────────────────────────────
  async function handleAddToCart() {
    setAdding(true);
    const { ok, data } = await ecApi.addToCart({
      productId: product.id,
      quantity,
    });
    setAdding(false);

    if (!ok) {
      const msg = data.errors?.[0]?.message || data.message;
      setCartAlert(`⚠ ${msg}`);
      setCartAlertType('error');
    } else {
      setCartAlert(
        `✓ ${quantity} × "${product.name}" added to cart!`
      );
      setCartAlertType('success');
    }
    setTimeout(() => setCartAlert(''), 4000);
  }

  // ── Submit review ──────────────────────────────────────
  async function submitReview() {
    setReviewErrors({});
    setReviewError('');

    const e = {};
    // BUG: 0 rating is allowed — intentional
    // Real app: if (reviewForm.rating < 1) e.rating = '...'
    if (!reviewForm.title.trim()) {
      e.title = 'Review title is required.';
    } else if (reviewForm.title.trim().length < 5) {
      e.title = 'Title must be at least 5 characters.';
    }
    if (!reviewForm.body.trim()) {
      e.body = 'Review content is required.';
    } else if (reviewForm.body.trim().length < 10) {
      e.body = 'Review must be at least 10 characters.';
    }
    if (Object.keys(e).length > 0) {
      setReviewErrors(e);
      return;
    }

    setReviewLoading(true);
    const { ok, data } = await ecApi.addReview({
      productId: product.id,
      rating:    reviewForm.rating,
      title:     reviewForm.title.trim(),
      body:      reviewForm.body.trim(),
    });
    setReviewLoading(false);

    if (!ok) {
      const msg = data.errors?.[0]?.message || data.message;
      setReviewError(msg);
      return;
    }

    setReviewSuccess('✓ Review submitted successfully!');
    setReviewForm({ rating: 0, title: '', body: '' });
    loadProduct();
    setTimeout(() => setReviewSuccess(''), 3000);
  }

  // ── Input style ────────────────────────────────────────
  const inp = field => ({
    width:        '100%',
    padding:      '9px 12px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.875rem',
    color:        'var(--text)',
    border:       `1.5px solid ${
      reviewErrors[field] ? 'var(--red)' : 'var(--border2)'
    }`,
    borderRadius: '8px',
    background:   'var(--white)',
    outline:      'none',
  });

  if (loading) {
    return (
      <EcommerceLayout
        requiredPage="product-detail"
        currentPage="Product Detail"
        title="Loading..."
        subtitle=""
      >
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          height:         '300px',
          fontSize:       '0.9rem',
          color:          'var(--text3)',
        }}>
          Loading product...
        </div>
      </EcommerceLayout>
    );
  }

  if (!product) {
    return (
      <EcommerceLayout
        requiredPage="product-detail"
        currentPage="Not Found"
        title="Product Not Found"
        subtitle=""
      >
        <div style={{
          textAlign:    'center',
          padding:      '60px',
          background:   'var(--white)',
          borderRadius: '12px',
          border:       '1.5px solid var(--border)',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>
            📦
          </div>
          <div style={{
            fontSize:     '1rem',
            fontWeight:   700,
            color:        'var(--text)',
            marginBottom: '16px',
          }}>
            Product not found
          </div>
          <button
            onClick={() => router.push('/ecommerce/products')}
            style={{
              padding:      '9px 20px',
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
            ← Back to Products
          </button>
        </div>
      </EcommerceLayout>
    );
  }

  const discountPct = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const isOutOfStock = product.stockStatus === 'out_of_stock';
  const isLowStock   = product.stockStatus === 'low_stock';
  const isCustomer   = user?.role === 'customer';

  return (
    <>
      <Head>
        <title>LearnWithDD — {product.name}</title>
      </Head>
      <EcommerceLayout
        requiredPage="product-detail"
        currentPage={product.name}
        title=""
        subtitle=""
        fullWidth
      >
        <div style={{ padding: '28px 36px' }}>

          {/* Breadcrumb */}
          <div style={{
            display:      'flex',
            alignItems:   'center',
            gap:          '6px',
            fontSize:     '0.78rem',
            color:        'var(--text3)',
            marginBottom: '20px',
          }}>
            <span
              onClick={() => router.push('/ecommerce/products')}
              style={{ cursor: 'pointer', color: INDIGO }}
            >
              Products
            </span>
            <span>›</span>
            <span>{product.category}</span>
            <span>›</span>
            <span style={{ color: 'var(--text2)', fontWeight: 500 }}>
              {product.name}
            </span>
          </div>

          {/* Cart alert */}
          {cartAlert && (
            <div style={{
              padding:      '10px 16px',
              borderRadius: '8px',
              fontSize:     '0.855rem',
              fontWeight:   500,
              marginBottom: '16px',
              background:   cartAlertType === 'success'
                ? 'var(--green-lt)'
                : 'var(--red-lt)',
              color:        cartAlertType === 'success'
                ? 'var(--green)'
                : 'var(--red)',
              border:       cartAlertType === 'success'
                ? '1px solid #bbf7d0'
                : '1px solid #fecaca',
            }}>
              {cartAlert}
            </div>
          )}

          {/* ── Main product section ──────────────────── */}
          <div style={{
            display:             'grid',
            gridTemplateColumns: '1fr 1fr',
            gap:                 '32px',
            marginBottom:        '32px',
            alignItems:          'start',
          }}>

            {/* Product image */}
            <div style={{
              background:     '#f8fafc',
              borderRadius:   '12px',
              border:         '1.5px solid var(--border)',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              height:         '360px',
              fontSize:       '8rem',
              position:       'relative',
            }}>
              {product.images[0]}
              {discountPct > 0 && (
                <div style={{
                  position:     'absolute',
                  top:          '16px',
                  left:         '16px',
                  background:   'var(--red)',
                  color:        '#fff',
                  fontSize:     '0.82rem',
                  fontWeight:   700,
                  padding:      '4px 10px',
                  borderRadius: '6px',
                }}>
                  -{discountPct}% OFF
                </div>
              )}
              {product.featured && (
                <div style={{
                  position:     'absolute',
                  top:          '16px',
                  right:        '16px',
                  background:   INDIGO,
                  color:        '#fff',
                  fontSize:     '0.75rem',
                  fontWeight:   700,
                  padding:      '4px 10px',
                  borderRadius: '6px',
                }}>
                  ⭐ Featured
                </div>
              )}
            </div>

            {/* Product info */}
            <div>
              {/* Category + brand */}
              <div style={{
                display:     'flex',
                gap:         '8px',
                marginBottom:'8px',
              }}>
                <span style={{
                  fontSize:     '0.72rem',
                  fontWeight:   600,
                  padding:      '2px 8px',
                  borderRadius: '20px',
                  background:   '#eef2ff',
                  color:        INDIGO,
                  border:       '1px solid #e0e7ff',
                }}>
                  {product.category}
                </span>
                <span style={{
                  fontSize:     '0.72rem',
                  fontWeight:   500,
                  color:        'var(--text3)',
                  alignSelf:    'center',
                }}>
                  by {product.brand}
                </span>
              </div>

              {/* Name */}
              <h1 style={{
                fontSize:      '1.5rem',
                fontWeight:    700,
                color:         'var(--text)',
                letterSpacing: '-0.4px',
                marginBottom:  '12px',
                lineHeight:    1.25,
              }}>
                {product.name}
              </h1>

              {/* Rating */}
              <div style={{
                display:     'flex',
                alignItems:  'center',
                gap:         '8px',
                marginBottom:'16px',
              }}>
                <StarDisplay rating={product.rating} />
                <span style={{
                  fontSize:  '0.875rem',
                  fontWeight:700,
                  color:     'var(--text)',
                }}>
                  {product.rating}
                </span>
                <span style={{
                  fontSize: '0.82rem',
                  color:    'var(--text3)',
                }}>
                  ({product.reviewCount} reviews)
                </span>
              </div>

              {/* Rating distribution */}
              {product.ratingDist && (
                <div style={{
                  marginBottom: '16px',
                  padding:      '12px',
                  background:   'var(--bg)',
                  borderRadius: '8px',
                  border:       '1px solid var(--border)',
                }}>
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = product.ratingDist[star] || 0;
                    const total = product.reviewCount || 1;
                    const pct   = Math.round((count / total) * 100);
                    return (
                      <div
                        key={star}
                        style={{
                          display:     'flex',
                          alignItems:  'center',
                          gap:         '8px',
                          marginBottom:'4px',
                        }}
                      >
                        <span style={{
                          fontSize:  '0.72rem',
                          color:     'var(--text3)',
                          width:     '40px',
                          textAlign: 'right',
                        }}>
                          {star}★
                        </span>
                        <div style={{
                          flex:         1,
                          height:       '6px',
                          background:   'var(--border)',
                          borderRadius: '10px',
                          overflow:     'hidden',
                        }}>
                          <div style={{
                            height:     '100%',
                            width:      `${pct}%`,
                            background: '#f59e0b',
                            borderRadius:'10px',
                          }} />
                        </div>
                        <span style={{
                          fontSize: '0.72rem',
                          color:    'var(--text3)',
                          width:    '30px',
                        }}>
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Price */}
              <div style={{
                display:     'flex',
                alignItems:  'center',
                gap:         '12px',
                marginBottom:'16px',
                flexWrap:    'wrap',
              }}>
                <span style={{
                  fontSize:   '2rem',
                  fontWeight: 700,
                  color:      'var(--text)',
                  letterSpacing:'-0.5px',
                }}>
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span style={{
                      fontSize:       '1.1rem',
                      color:          'var(--text3)',
                      textDecoration: 'line-through',
                    }}>
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span style={{
                      fontSize:     '0.875rem',
                      fontWeight:   700,
                      color:        'var(--green)',
                      background:   'var(--green-lt)',
                      padding:      '3px 8px',
                      borderRadius: '6px',
                    }}>
                      Save ₹{(
                        product.originalPrice - product.price
                      ).toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </div>

              {/* Stock status */}
              <div style={{ marginBottom: '20px' }}>
                {isOutOfStock ? (
                  <div style={{
                    display:      'inline-flex',
                    alignItems:   'center',
                    gap:          '6px',
                    padding:      '6px 12px',
                    background:   'var(--red-lt)',
                    color:        'var(--red)',
                    border:       '1px solid #fecaca',
                    borderRadius: '8px',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                  }}>
                    ✕ Out of Stock
                  </div>
                ) : isLowStock ? (
                  <div style={{
                    display:      'inline-flex',
                    alignItems:   'center',
                    gap:          '6px',
                    padding:      '6px 12px',
                    background:   '#fef9c3',
                    color:        '#854d0e',
                    border:       '1px solid #fde047',
                    borderRadius: '8px',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                  }}>
                    ⚠ Only {product.stock} left in stock!
                  </div>
                ) : (
                  <div style={{
                    display:      'inline-flex',
                    alignItems:   'center',
                    gap:          '6px',
                    padding:      '6px 12px',
                    background:   'var(--green-lt)',
                    color:        'var(--green)',
                    border:       '1px solid #bbf7d0',
                    borderRadius: '8px',
                    fontSize:     '0.82rem',
                    fontWeight:   600,
                  }}>
                    ✓ In Stock ({product.stock} available)
                  </div>
                )}
              </div>

              {/* SKU */}
              <div style={{
                fontSize:     '0.75rem',
                color:        'var(--text3)',
                marginBottom: '20px',
                fontFamily:   "'JetBrains Mono', monospace",
              }}>
                SKU: {product.sku}
              </div>

              {/* Add to cart — customers only */}
              {isCustomer && (
                <div style={{
                  display:     'flex',
                  gap:         '12px',
                  alignItems:  'center',
                  flexWrap:    'wrap',
                }}>
                  {/* Quantity selector */}
                  {!isOutOfStock && (
                    <div style={{
                      display:     'flex',
                      alignItems:  'center',
                      border:      '1.5px solid var(--border2)',
                      borderRadius:'8px',
                      overflow:    'hidden',
                    }}>
                      <button
                        data-testid="btn-qty-minus"
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        style={{
                          width:      '36px',
                          height:     '40px',
                          border:     'none',
                          background: 'var(--bg)',
                          fontSize:   '1rem',
                          cursor:     'pointer',
                          fontFamily: "'Inter', sans-serif",
                          fontWeight: 700,
                          color:      'var(--text)',
                        }}
                      >
                        −
                      </button>
                      <div style={{
                        width:      '44px',
                        height:     '40px',
                        display:    'flex',
                        alignItems: 'center',
                        justifyContent:'center',
                        fontSize:   '0.9rem',
                        fontWeight: 700,
                        color:      'var(--text)',
                        borderLeft: '1px solid var(--border)',
                        borderRight:'1px solid var(--border)',
                      }}>
                        {quantity}
                      </div>
                      <button
                        data-testid="btn-qty-plus"
                        onClick={() => setQuantity(q =>
                          Math.min(
                            Math.min(10, product.stock),
                            q + 1
                          )
                        )}
                        style={{
                          width:      '36px',
                          height:     '40px',
                          border:     'none',
                          background: 'var(--bg)',
                          fontSize:   '1rem',
                          cursor:     'pointer',
                          fontFamily: "'Inter', sans-serif",
                          fontWeight: 700,
                          color:      'var(--text)',
                        }}
                      >
                        +
                      </button>
                    </div>
                  )}

                  <button
                    data-testid="btn-add-to-cart"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || adding}
                    style={{
                      flex:         1,
                      minWidth:     '160px',
                      padding:      '11px 20px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.9rem',
                      fontWeight:   600,
                      background:   isOutOfStock
                        ? 'var(--bg)'
                        : adding
                          ? '#a5b4fc'
                          : INDIGO,
                      color:        isOutOfStock
                        ? 'var(--text3)'
                        : '#fff',
                      border:       isOutOfStock
                        ? '1.5px solid var(--border)'
                        : 'none',
                      borderRadius: '8px',
                      cursor:       isOutOfStock
                        ? 'not-allowed'
                        : 'pointer',
                    }}
                  >
                    {isOutOfStock
                      ? 'Out of Stock'
                      : adding
                        ? 'Adding to cart...'
                        : `🛒 Add ${quantity > 1 ? `${quantity}x ` : ''}to Cart`}
                  </button>

                  <button
                    onClick={() => router.push('/ecommerce/cart')}
                    style={{
                      padding:      '11px 16px',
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
                    View Cart
                  </button>
                </div>
              )}

              {/* Free shipping note */}
              {!isOutOfStock && product.price >= 500 && (
                <div style={{
                  marginTop:  '12px',
                  fontSize:   '0.78rem',
                  color:      'var(--green)',
                  fontWeight: 500,
                }}>
                  ✓ Free shipping on this order
                </div>
              )}

              {!isOutOfStock && product.price < 500 && (
                <div style={{
                  marginTop:  '12px',
                  fontSize:   '0.78rem',
                  color:      'var(--text3)',
                }}>
                  Add ₹{(500 - product.price).toLocaleString('en-IN')} more for free shipping
                </div>
              )}
            </div>
          </div>

          {/* ── Tabs ─────────────────────────────────────── */}
          <div style={{
            background:   'var(--white)',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
            marginBottom: '24px',
          }}>
            {/* Tab headers */}
            <div style={{
              display:     'flex',
              borderBottom:'1px solid var(--border)',
            }}>
              {[
                { id: 'description', label: 'Description' },
                { id: 'reviews',     label: `Reviews (${product.reviewCount})` },
                { id: 'details',     label: 'Details' },
              ].map(tab => (
                <button
                  key={tab.id}
                  data-testid={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding:     '12px 20px',
                    fontFamily:  "'Inter', sans-serif",
                    fontSize:    '0.855rem',
                    fontWeight:  activeTab === tab.id ? 700 : 500,
                    color:       activeTab === tab.id
                      ? INDIGO
                      : 'var(--text2)',
                    background:  'none',
                    border:      'none',
                    borderBottom:activeTab === tab.id
                      ? `2px solid ${INDIGO}`
                      : '2px solid transparent',
                    cursor:      'pointer',
                    transition:  'all 0.15s',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div style={{ padding: '24px' }}>

              {/* Description tab */}
              {activeTab === 'description' && (
                <div style={{
                  fontSize:   '0.895rem',
                  color:      'var(--text2)',
                  lineHeight: 1.8,
                  maxWidth:   '720px',
                }}>
                  {product.description}
                </div>
              )}

              {/* Reviews tab */}
              {activeTab === 'reviews' && (
                <div>

                  {/* Write review — customers only */}
                  {isCustomer && (
                    <div style={{
                      background:   'var(--bg)',
                      border:       '1.5px solid var(--border)',
                      borderRadius: '10px',
                      padding:      '20px',
                      marginBottom: '24px',
                    }}>
                      <div style={{
                        fontSize:     '0.9rem',
                        fontWeight:   700,
                        color:        'var(--text)',
                        marginBottom: '16px',
                      }}>
                        Write a Review
                      </div>

                      {/* Bug note */}
                      <div style={{
                        padding:      '6px 10px',
                        background:   '#fef9c3',
                        border:       '1px solid #fde047',
                        borderRadius: '6px',
                        fontSize:     '0.72rem',
                        color:        '#854d0e',
                        marginBottom: '14px',
                      }}>
                        <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
                        {' '}0 star rating is accepted —
                        should require minimum 1 star.
                      </div>

                      {reviewSuccess && (
                        <div style={{
                          padding:      '8px 12px',
                          borderRadius: '7px',
                          background:   'var(--green-lt)',
                          color:        'var(--green)',
                          border:       '1px solid #bbf7d0',
                          fontSize:     '0.82rem',
                          marginBottom: '14px',
                        }}>
                          {reviewSuccess}
                        </div>
                      )}

                      {reviewError && (
                        <div style={{
                          padding:      '8px 12px',
                          borderRadius: '7px',
                          background:   'var(--red-lt)',
                          color:        'var(--red)',
                          border:       '1px solid #fecaca',
                          fontSize:     '0.82rem',
                          marginBottom: '14px',
                        }}>
                          ⚠ {reviewError}
                        </div>
                      )}

                      {/* Star rating picker */}
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{
                          display:      'block',
                          fontSize:     '0.82rem',
                          fontWeight:   600,
                          color:        'var(--text)',
                          marginBottom: '6px',
                        }}>
                          Your Rating
                        </label>
                        <StarPicker
                          value={reviewForm.rating}
                          onChange={v => setReviewForm(f => ({
                            ...f,
                            rating: v,
                          }))}
                        />
                      </div>

                      {/* Title */}
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{
                          display:      'block',
                          fontSize:     '0.82rem',
                          fontWeight:   600,
                          color:        'var(--text)',
                          marginBottom: '5px',
                        }}>
                          Title{' '}
                          <span style={{ color: 'var(--red)' }}>*</span>
                        </label>
                        <input
                          data-testid="input-review-title"
                          type="text"
                          placeholder="Summarise your experience"
                          value={reviewForm.title}
                          onChange={e => {
                            setReviewForm(f => ({
                              ...f,
                              title: e.target.value,
                            }));
                            if (reviewErrors.title) {
                              setReviewErrors(e => ({
                                ...e,
                                title: '',
                              }));
                            }
                          }}
                          style={inp('title')}
                        />
                        {reviewErrors.title && (
                          <div style={{
                            fontSize:  '0.75rem',
                            color:     'var(--red)',
                            marginTop: '4px',
                          }}>
                            ⚠ {reviewErrors.title}
                          </div>
                        )}
                      </div>

                      {/* Body */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{
                          display:      'block',
                          fontSize:     '0.82rem',
                          fontWeight:   600,
                          color:        'var(--text)',
                          marginBottom: '5px',
                        }}>
                          Review{' '}
                          <span style={{ color: 'var(--red)' }}>*</span>
                        </label>
                        <textarea
                          data-testid="input-review-body"
                          placeholder="Share your detailed experience..."
                          value={reviewForm.body}
                          onChange={e => {
                            setReviewForm(f => ({
                              ...f,
                              body: e.target.value,
                            }));
                            if (reviewErrors.body) {
                              setReviewErrors(e => ({
                                ...e,
                                body: '',
                              }));
                            }
                          }}
                          rows={4}
                          style={{
                            ...inp('body'),
                            resize: 'vertical',
                          }}
                        />
                        {reviewErrors.body && (
                          <div style={{
                            fontSize:  '0.75rem',
                            color:     'var(--red)',
                            marginTop: '4px',
                          }}>
                            ⚠ {reviewErrors.body}
                          </div>
                        )}
                      </div>

                      <button
                        data-testid="btn-submit-review"
                        onClick={submitReview}
                        disabled={reviewLoading}
                        style={{
                          padding:      '9px 20px',
                          fontFamily:   "'Inter', sans-serif",
                          fontSize:     '0.875rem',
                          fontWeight:   600,
                          background:   reviewLoading
                            ? '#a5b4fc'
                            : INDIGO,
                          color:        '#fff',
                          border:       'none',
                          borderRadius: '8px',
                          cursor:       reviewLoading
                            ? 'not-allowed'
                            : 'pointer',
                        }}
                      >
                        {reviewLoading
                          ? 'Submitting...'
                          : 'Submit Review'}
                      </button>
                    </div>
                  )}

                  {/* Reviews list */}
                  {product.reviews && product.reviews.length > 0 ? (
                    <div style={{
                      display:       'flex',
                      flexDirection: 'column',
                      gap:           '14px',
                    }}>
                      {product.reviews.map(review => (
                        <div
                          key={review.id}
                          style={{
                            background:   'var(--white)',
                            border:       '1px solid var(--border)',
                            borderRadius: '10px',
                            padding:      '16px',
                          }}
                        >
                          <div style={{
                            display:        'flex',
                            justifyContent: 'space-between',
                            alignItems:     'flex-start',
                            marginBottom:   '8px',
                          }}>
                            <div>
                              <div style={{
                                display:     'flex',
                                alignItems:  'center',
                                gap:         '8px',
                                marginBottom:'4px',
                              }}>
                                <StarDisplay rating={review.rating} />
                                <span style={{
                                  fontSize:  '0.82rem',
                                  fontWeight:700,
                                  color:     'var(--text)',
                                }}>
                                  {review.title}
                                </span>
                              </div>
                              <span style={{
                                fontSize: '0.75rem',
                                color:    'var(--text3)',
                              }}>
                                by {review.userName}
                              </span>
                            </div>
                            <span style={{
                              fontSize: '0.75rem',
                              color:    'var(--text3)',
                            }}>
                              {new Date(review.createdAt)
                                .toLocaleDateString('en-IN')}
                            </span>
                          </div>
                          <p style={{
                            fontSize:   '0.855rem',
                            color:      'var(--text2)',
                            lineHeight: 1.6,
                            margin:     0,
                          }}>
                            {review.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{
                      textAlign: 'center',
                      padding:   '32px',
                      color:     'var(--text3)',
                      fontSize:  '0.875rem',
                    }}>
                      No reviews yet. Be the first to review this product!
                    </div>
                  )}
                </div>
              )}

              {/* Details tab */}
              {activeTab === 'details' && (
                <div style={{ maxWidth: '480px' }}>
                  {[
                    ['SKU',      product.sku],
                    ['Brand',    product.brand],
                    ['Category', product.category],
                    ['Status',   product.status],
                    ['Stock',    `${product.stock} units`],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      style={{
                        display:        'flex',
                        justifyContent: 'space-between',
                        padding:        '10px 0',
                        borderBottom:   '1px solid var(--border)',
                        fontSize:       '0.875rem',
                      }}
                    >
                      <span style={{
                        color:     'var(--text3)',
                        fontWeight:500,
                      }}>
                        {k}
                      </span>
                      <span style={{
                        color:     'var(--text)',
                        fontWeight:600,
                        textTransform:'capitalize',
                      }}>
                        {v}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Related products ──────────────────────── */}
          {product.related && product.related.length > 0 && (
            <div>
              <div style={{
                fontSize:     '1.1rem',
                fontWeight:   700,
                color:        'var(--text)',
                marginBottom: '16px',
              }}>
                Related Products
              </div>
              <div style={{
                display:             'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap:                 '14px',
              }}>
                {product.related.map(rel => (
                  <div
                    key={rel.id}
                    onClick={() => router.push(
                      `/ecommerce/product-detail?id=${rel.id}`
                    )}
                    style={{
                      background:   'var(--white)',
                      border:       '1.5px solid var(--border)',
                      borderRadius: '10px',
                      padding:      '16px',
                      cursor:       'pointer',
                      transition:   'all 0.15s',
                    }}
                  >
                    <div style={{
                      fontSize:       '3rem',
                      textAlign:      'center',
                      marginBottom:   '10px',
                      background:     'var(--bg)',
                      borderRadius:   '8px',
                      padding:        '12px',
                    }}>
                      {rel.images[0]}
                    </div>
                    <div style={{
                      fontSize:     '0.855rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      marginBottom: '4px',
                      overflow:     'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace:   'nowrap',
                    }}>
                      {rel.name}
                    </div>
                    <div style={{
                      fontSize:   '0.9rem',
                      fontWeight: 700,
                      color:      'var(--text)',
                    }}>
                      ₹{rel.price.toLocaleString('en-IN')}
                    </div>
                    {rel.stock === 0 && (
                      <div style={{
                        fontSize:   '0.72rem',
                        color:      'var(--red)',
                        fontWeight: 500,
                        marginTop:  '4px',
                      }}>
                        Out of stock
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </EcommerceLayout>
    </>
  );
}