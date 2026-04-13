// ============================================================
// E-Commerce Products Page
// Customer view: browse, search, filter, sort, add to cart
// Admin view: manage products, add new, edit, delete
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import Head                                 from 'next/head';
import { useRouter }                        from 'next/router';
import EcommerceLayout                      from '../../components/EcommerceLayout';
import { ecApi }                            from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

// ── Star rating display ────────────────────────────────────
function StarRating({ rating, size = '0.8rem' }) {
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

// ── Stock badge ────────────────────────────────────────────
function StockBadge({ stockStatus, stock }) {
  const styles = {
    in_stock:    { bg: 'var(--green-lt)', color: 'var(--green)',  label: 'In Stock' },
    low_stock:   { bg: '#fef9c3',         color: '#854d0e',       label: `Only ${stock} left` },
    out_of_stock:{ bg: 'var(--red-lt)',   color: 'var(--red)',    label: 'Out of Stock' },
  };
  const s = styles[stockStatus] || styles.in_stock;
  return (
    <span style={{
      fontSize:     '0.68rem',
      fontWeight:   600,
      padding:      '2px 7px',
      borderRadius: '20px',
      background:   s.bg,
      color:        s.color,
      whiteSpace:   'nowrap',
    }}>
      {s.label}
    </span>
  );
}

// ── Product card ───────────────────────────────────────────
function ProductCard({ product, onAddToCart, onEdit, onDelete, isAdmin, adding }) {
  const router     = useRouter();
  const discountPct = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  return (
    <div style={{
      background:   'var(--white)',
      border:       '1.5px solid var(--border)',
      borderRadius: '12px',
      overflow:     'hidden',
      display:      'flex',
      flexDirection:'column',
      transition:   'all 0.2s',
    }}>
      {/* Product image area */}
      <div
        onClick={() => router.push(
          `/ecommerce/product-detail?id=${product.id}`
        )}
        style={{
          background:     '#f8fafc',
          height:         '160px',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          fontSize:       '4rem',
          cursor:         'pointer',
          borderBottom:   '1px solid var(--border)',
          position:       'relative',
        }}
      >
        {product.images[0]}
        {discountPct > 0 && (
          <div style={{
            position:     'absolute',
            top:          '10px',
            left:         '10px',
            background:   'var(--red)',
            color:        '#fff',
            fontSize:     '0.68rem',
            fontWeight:   700,
            padding:      '2px 7px',
            borderRadius: '4px',
          }}>
            -{discountPct}%
          </div>
        )}
        {product.featured && (
          <div style={{
            position:     'absolute',
            top:          '10px',
            right:        '10px',
            background:   INDIGO,
            color:        '#fff',
            fontSize:     '0.62rem',
            fontWeight:   700,
            padding:      '2px 7px',
            borderRadius: '4px',
          }}>
            Featured
          </div>
        )}
      </div>

      {/* Product info */}
      <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{
          fontSize:     '0.7rem',
          color:        INDIGO,
          fontWeight:   600,
          marginBottom: '4px',
          textTransform:'uppercase',
          letterSpacing:'0.3px',
        }}>
          {product.category}
        </div>

        <div
          onClick={() => router.push(
            `/ecommerce/product-detail?id=${product.id}`
          )}
          style={{
            fontSize:     '0.9rem',
            fontWeight:   700,
            color:        'var(--text)',
            marginBottom: '6px',
            lineHeight:   1.3,
            cursor:       'pointer',
            display:      '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow:     'hidden',
          }}
        >
          {product.name}
        </div>

        <div style={{
          fontSize:     '0.75rem',
          color:        'var(--text3)',
          marginBottom: '8px',
        }}>
          {product.brand}
        </div>

        <div style={{
          display:     'flex',
          alignItems:  'center',
          gap:         '6px',
          marginBottom:'8px',
        }}>
          <StarRating rating={product.rating} />
          <span style={{ fontSize: '0.72rem', color: 'var(--text3)' }}>
            ({product.reviewCount})
          </span>
        </div>

        <div style={{
          display:     'flex',
          alignItems:  'center',
          gap:         '8px',
          marginBottom:'10px',
          flexWrap:    'wrap',
        }}>
          <span style={{
            fontSize:   '1.1rem',
            fontWeight: 700,
            color:      'var(--text)',
          }}>
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.originalPrice > product.price && (
            <span style={{
              fontSize:       '0.82rem',
              color:          'var(--text3)',
              textDecoration: 'line-through',
            }}>
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
          <StockBadge
            stockStatus={product.stockStatus}
            stock={product.stock}
          />
        </div>

        {/* Admin: edit/delete — Customer: add to cart */}
        {isAdmin ? (
          <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
            <button
              onClick={() => onEdit(product)}
              style={{
                flex:         1,
                padding:      '8px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.78rem',
                fontWeight:   600,
                background:   '#eef2ff',
                color:        INDIGO,
                border:       '1px solid #e0e7ff',
                borderRadius: '7px',
                cursor:       'pointer',
              }}
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(product)}
              style={{
                flex:         1,
                padding:      '8px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.78rem',
                fontWeight:   600,
                background:   'var(--red-lt)',
                color:        'var(--red)',
                border:       '1px solid #fecaca',
                borderRadius: '7px',
                cursor:       'pointer',
              }}
            >
              Delete
            </button>
          </div>
        ) : (
          <button
            data-testid={`btn-add-cart-${product.id}`}
            onClick={() => onAddToCart(product)}
            disabled={
              product.stockStatus === 'out_of_stock' ||
              adding === product.id
            }
            style={{
              width:        '100%',
              padding:      '9px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.82rem',
              fontWeight:   600,
              background:   product.stockStatus === 'out_of_stock'
                ? 'var(--bg)'
                : adding === product.id
                  ? '#a5b4fc'
                  : INDIGO,
              color:        product.stockStatus === 'out_of_stock'
                ? 'var(--text3)'
                : '#fff',
              border:       product.stockStatus === 'out_of_stock'
                ? '1px solid var(--border)'
                : 'none',
              borderRadius: '7px',
              cursor:       product.stockStatus === 'out_of_stock'
                ? 'not-allowed'
                : 'pointer',
              marginTop:    'auto',
              transition:   'all 0.15s',
            }}
          >
            {product.stockStatus === 'out_of_stock'
              ? 'Out of Stock'
              : adding === product.id
                ? 'Adding...'
                : '+ Add to Cart'}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Add/Edit product modal ─────────────────────────────────
function ProductModal({ product, categories, onSave, onClose }) {
  const isEdit = !!product?.id;
  const [f, setF] = useState({
    sku:           product?.sku          || '',
    name:          product?.name         || '',
    categoryId:    product?.categoryId   || '',
    description:   product?.description  || '',
    price:         product?.price        || '',
    originalPrice: product?.originalPrice|| '',
    stock:         product?.stock        ?? '',
    brand:         product?.brand        || '',
    featured:      product?.featured     || false,
    status:        product?.status       || 'active',
  });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const [alert,   setAlert]   = useState('');

  const set = k => e => {
    const val = e.target.type === 'checkbox'
      ? e.target.checked
      : e.target.value;
    setF({ ...f, [k]: val });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setAlert('');
  };

  function validate() {
    const e = {};
    if (!f.sku.trim())         e.sku         = 'SKU is required.';
    if (!f.name.trim())        e.name        = 'Product name is required.';
    if (!f.categoryId)         e.categoryId  = 'Category is required.';
    if (!f.description.trim()) e.description = 'Description is required.';
    if (!f.price)              e.price       = 'Price is required.';
    if (!f.brand.trim())       e.brand       = 'Brand is required.';
    if (f.name.trim().length < 3) e.name     = 'Name must be at least 3 characters.';
    if (f.description.trim().length < 10) e.description = 'Description must be at least 10 characters.';
    if (parseFloat(f.price) <= 0)  e.price   = 'Price must be positive.';
    if (f.originalPrice && parseFloat(f.originalPrice) < parseFloat(f.price)) {
      e.originalPrice = 'Original price must be >= selling price.';
    }
    if (f.stock !== '' && parseInt(f.stock) < 0) {
      e.stock = 'Stock cannot be negative.';
    }
    return e;
  }

  async function save() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const payload = {
      ...f,
      price:         parseFloat(f.price),
      originalPrice: f.originalPrice ? parseFloat(f.originalPrice) : parseFloat(f.price),
      stock:         f.stock !== '' ? parseInt(f.stock) : 0,
    };

    const { ok, data } = isEdit
      ? await ecApi.updateProduct(product.id, payload)
      : await ecApi.createProduct(payload);

    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
      } else {
        setAlert(data.message);
      }
      return;
    }

    onSave();
  }

  const inp = field => ({
    width:        '100%',
    padding:      '8px 10px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.855rem',
    color:        'var(--text)',
    border:       `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '7px',
    background:   'var(--white)',
    outline:      'none',
  });

  const FE = ({ field }) => errors[field]
    ? <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '3px' }}>⚠ {errors[field]}</div>
    : null;

  return (
    <div style={{
      position:       'fixed',
      inset:          0,
      background:     'rgba(0,0,0,0.5)',
      zIndex:         1000,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      padding:        '20px',
    }}>
      <div style={{
        background:   'var(--white)',
        borderRadius: '14px',
        padding:      '28px',
        width:        '100%',
        maxWidth:     '560px',
        maxHeight:    '90vh',
        overflow:     'auto',
      }}>
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          marginBottom:   '20px',
        }}>
          <h2 style={{
            fontSize:  '1.1rem',
            fontWeight:700,
            color:     'var(--text)',
          }}>
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border:     'none',
              fontSize:   '1.2rem',
              cursor:     'pointer',
              color:      'var(--text3)',
              padding:    '4px',
            }}
          >✕</button>
        </div>

        {alert && (
          <div style={{
            padding:      '10px 14px',
            borderRadius: '8px',
            background:   'var(--red-lt)',
            color:        'var(--red)',
            border:       '1px solid #fecaca',
            fontSize:     '0.82rem',
            marginBottom: '14px',
          }}>
            ⚠ {alert}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              SKU <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <input data-testid="input-sku" type="text" placeholder="e.g. ELEC-001" value={f.sku} onChange={set('sku')} style={inp('sku')} />
            <FE field="sku" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Category <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <select data-testid="select-category" value={f.categoryId} onChange={set('categoryId')} style={{ ...inp('categoryId'), cursor: 'pointer' }}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <FE field="categoryId" />
          </div>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
            Product Name <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <input data-testid="input-name" type="text" placeholder="Product name (3-100 characters)" value={f.name} onChange={set('name')} style={inp('name')} />
          <FE field="name" />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
            Description <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <textarea
            data-testid="input-description"
            placeholder="Product description (10-1000 characters)"
            value={f.description}
            onChange={set('description')}
            rows={4}
            style={{ ...inp('description'), resize: 'vertical' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
            <FE field="description" />
            <span style={{ fontSize: '0.68rem', color: 'var(--text3)' }}>{f.description.length}/1000</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Price (₹) <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <input data-testid="input-price" type="number" min="0" placeholder="0" value={f.price} onChange={set('price')} style={inp('price')} />
            <FE field="price" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Original Price (₹)</label>
            <input data-testid="input-original-price" type="number" min="0" placeholder="0" value={f.originalPrice} onChange={set('originalPrice')} style={inp('originalPrice')} />
            <FE field="originalPrice" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Stock</label>
            <input data-testid="input-stock" type="number" min="0" placeholder="0" value={f.stock} onChange={set('stock')} style={inp('stock')} />
            <FE field="stock" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
              Brand <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <input data-testid="input-brand" type="text" placeholder="Brand name" value={f.brand} onChange={set('brand')} style={inp('brand')} />
            <FE field="brand" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Status</label>
            <select value={f.status} onChange={set('status')} style={{ ...inp('status'), cursor: 'pointer' }}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="discontinued">Discontinued</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <input
            type="checkbox"
            id="featured"
            checked={f.featured}
            onChange={set('featured')}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <label htmlFor="featured" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', cursor: 'pointer' }}>
            Mark as Featured Product
          </label>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-save-product"
            onClick={save}
            disabled={loading}
            style={{
              flex:         1,
              padding:      '10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   loading ? '#a5b4fc' : INDIGO,
              color:        '#fff',
              border:       'none',
              borderRadius: '8px',
              cursor:       loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
          </button>
          <button
            onClick={onClose}
            style={{
              flex:         1,
              padding:      '10px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.875rem',
              fontWeight:   600,
              background:   'var(--bg)',
              color:        'var(--text2)',
              border:       '1.5px solid var(--border2)',
              borderRadius: '8px',
              cursor:       'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page component ────────────────────────────────────
export default function EcommerceProducts() {
  const router = useRouter();

  const [products,    setProducts]    = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [pagination,  setPagination]  = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [user,        setUser]        = useState(null);
  const [adding,      setAdding]      = useState(null);
  const [cartAlert,   setCartAlert]   = useState('');
  const [cartAlertType, setCartAlertType] = useState('success');
  const [showModal,   setShowModal]   = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Filters
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('all');
  const [sort,     setSort]     = useState('default');
  const [inStock,  setInStock]  = useState(false);
  const [page,     setPage]     = useState(1);

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_ec_user');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [search, category, sort, inStock, page]);

  async function loadCategories() {
    const { ok, data } = await ecApi.getCategories();
    if (ok) setCategories(data.data.categories);
  }

  async function loadProducts() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search)            params.set('search',  search);
    if (category !== 'all')params.set('category',category);
    if (sort)              params.set('sort',    sort);
    if (inStock)           params.set('inStock', 'true');
    params.set('page',  String(page));
    params.set('limit', '12');

    const { ok, data } = await ecApi.getProducts(params.toString());
    if (ok) {
      setProducts(data.data.products);
      setPagination(data.data.pagination);
    }
    setLoading(false);
  }

  // ── Add to cart ────────────────────────────────────────
  async function handleAddToCart(product) {
    setAdding(product.id);
    const { ok, data } = await ecApi.addToCart({
      productId: product.id,
      quantity:  1,
    });
    setAdding(null);

    if (!ok) {
      const msg = data.errors?.[0]?.message || data.message;
      setCartAlert(`⚠ ${msg}`);
      setCartAlertType('error');
    } else {
      setCartAlert(`✓ "${product.name}" added to cart!`);
      setCartAlertType('success');
    }
    setTimeout(() => setCartAlert(''), 3000);
  }

  // ── Admin: delete product ──────────────────────────────
  async function handleDelete(product) {
    const { ok, data } = await ecApi.deleteProduct(product.id);
    setDeleteConfirm(null);
    if (!ok) {
      setCartAlert(`⚠ ${data.message}`);
      setCartAlertType('error');
    } else {
      setCartAlert(`✓ "${product.name}" discontinued.`);
      setCartAlertType('success');
      loadProducts();
    }
    setTimeout(() => setCartAlert(''), 3000);
  }

  const isAdmin = user?.role === 'admin';

  return (
    <>
      <Head>
        <title>LearnWithDD — {isAdmin ? 'Manage Products' : 'Shop'}</title>
      </Head>
      <EcommerceLayout
        requiredPage="products"
        currentPage={isAdmin ? 'Products' : 'Browse Products'}
        title={isAdmin ? 'Product Management' : 'Shop'}
        subtitle={isAdmin
          ? 'Add, edit, and manage your product catalogue'
          : 'Browse our collection and add items to your cart'}
      >

        {/* Cart alert toast */}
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

        {/* ── Toolbar ──────────────────────────────────── */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '12px',
          padding:      '16px 20px',
          marginBottom: '20px',
        }}>

          {/* Search + Add button row */}
          <div style={{
            display:  'flex',
            gap:      '12px',
            flexWrap: 'wrap',
            alignItems:'center',
            marginBottom: '14px',
          }}>
            {/* Search */}
            <div style={{
              flex:     1,
              minWidth: '200px',
              position: 'relative',
            }}>
              <span style={{
                position: 'absolute',
                left:     '12px',
                top:      '50%',
                transform:'translateY(-50%)',
                fontSize: '0.9rem',
                color:    'var(--text3)',
              }}>
                🔍
              </span>
              <input
                data-testid="input-search"
                type="text"
                placeholder="Search products, brands, categories..."
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                style={{
                  width:        '100%',
                  padding:      '9px 12px 9px 36px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.875rem',
                  color:        'var(--text)',
                  border:       '1.5px solid var(--border2)',
                  borderRadius: '8px',
                  background:   'var(--white)',
                  outline:      'none',
                }}
              />
            </div>

            {/* Sort */}
            <select
              data-testid="select-sort"
              value={sort}
              onChange={e => { setSort(e.target.value); setPage(1); }}
              style={{
                padding:      '9px 12px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.855rem',
                color:        'var(--text)',
                border:       '1.5px solid var(--border2)',
                borderRadius: '8px',
                background:   'var(--white)',
                outline:      'none',
                cursor:       'pointer',
              }}
            >
              <option value="default">Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Best Rating</option>
              <option value="newest">Newest First</option>
              <option value="name_asc">Name A-Z</option>
            </select>

            {/* In stock filter */}
            <label style={{
              display:    'flex',
              alignItems: 'center',
              gap:        '6px',
              fontSize:   '0.82rem',
              fontWeight: 500,
              color:      'var(--text2)',
              cursor:     'pointer',
              whiteSpace: 'nowrap',
            }}>
              <input
                type="checkbox"
                checked={inStock}
                onChange={e => {
                  setInStock(e.target.checked);
                  setPage(1);
                }}
                style={{ cursor: 'pointer' }}
              />
              In stock only
            </label>

            {/* Admin: add product button */}
            {isAdmin && (
              <button
                data-testid="btn-add-product"
                onClick={() => {
                  setEditProduct(null);
                  setShowModal(true);
                }}
                style={{
                  padding:      '9px 18px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.855rem',
                  fontWeight:   600,
                  background:   INDIGO,
                  color:        '#fff',
                  border:       'none',
                  borderRadius: '8px',
                  cursor:       'pointer',
                  whiteSpace:   'nowrap',
                }}
              >
                + Add Product
              </button>
            )}
          </div>

          {/* Category tabs */}
          <div style={{
            display:    'flex',
            gap:        '8px',
            flexWrap:   'wrap',
          }}>
            {[{ id: 'all', name: 'All', icon: '🛍' }, ...categories].map(cat => (
              <button
                key={cat.id}
                data-testid={`cat-${cat.id}`}
                onClick={() => {
                  setCategory(cat.id);
                  setPage(1);
                }}
                style={{
                  display:      'flex',
                  alignItems:   'center',
                  gap:          '4px',
                  padding:      '5px 12px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.78rem',
                  fontWeight:   600,
                  background:   category === cat.id
                    ? INDIGO
                    : 'var(--bg)',
                  color:        category === cat.id
                    ? '#fff'
                    : 'var(--text2)',
                  border:       `1.5px solid ${
                    category === cat.id
                      ? INDIGO
                      : 'var(--border2)'
                  }`,
                  borderRadius: '20px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {cat.icon && <span>{cat.icon}</span>}
                {cat.name}
                {cat.productCount !== undefined && (
                  <span style={{
                    fontSize:   '0.68rem',
                    opacity:    0.7,
                  }}>
                    ({cat.productCount})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        {pagination && (
          <div style={{
            fontSize:     '0.82rem',
            color:        'var(--text3)',
            marginBottom: '16px',
          }}>
            Showing{' '}
            <strong style={{ color: 'var(--text)' }}>
              {products.length}
            </strong>
            {' '}of{' '}
            <strong style={{ color: 'var(--text)' }}>
              {pagination.total}
            </strong>
            {' '}products
            {search && (
              <span>
                {' '}for{' '}
                <strong style={{ color: INDIGO }}>
                  "{search}"
                </strong>
              </span>
            )}
          </div>
        )}

        {/* ── Product grid ─────────────────────────────── */}
        {loading ? (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap:                 '16px',
          }}>
            {Array(8).fill(0).map((_, i) => (
              <div
                key={i}
                style={{
                  background:   'var(--white)',
                  border:       '1.5px solid var(--border)',
                  borderRadius: '12px',
                  height:       '320px',
                }}
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{
            textAlign:    'center',
            padding:      '60px 20px',
            background:   'var(--white)',
            borderRadius: '12px',
            border:       '1.5px solid var(--border)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>
              🔍
            </div>
            <div style={{
              fontSize:     '1rem',
              fontWeight:   700,
              color:        'var(--text)',
              marginBottom: '6px',
            }}>
              No products found
            </div>
            <div style={{
              fontSize: '0.855rem',
              color:    'var(--text3)',
            }}>
              Try adjusting your search or filters
            </div>
            {search && (
              <button
                onClick={() => { setSearch(''); setPage(1); }}
                style={{
                  marginTop:    '16px',
                  padding:      '8px 20px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.82rem',
                  fontWeight:   600,
                  background:   INDIGO,
                  color:        '#fff',
                  border:       'none',
                  borderRadius: '8px',
                  cursor:       'pointer',
                }}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap:                 '16px',
          }}>
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                isAdmin={isAdmin}
                adding={adding}
                onAddToCart={handleAddToCart}
                onEdit={p => {
                  setEditProduct(p);
                  setShowModal(true);
                }}
                onDelete={p => setDeleteConfirm(p)}
              />
            ))}
          </div>
        )}

        {/* ── Pagination ────────────────────────────────── */}
        {pagination && pagination.totalPages > 1 && (
          <div style={{
            display:        'flex',
            justifyContent: 'center',
            alignItems:     'center',
            gap:            '8px',
            marginTop:      '28px',
          }}>
            <button
              onClick={() => setPage(p => p - 1)}
              disabled={!pagination.hasPrev}
              style={{
                padding:      '7px 14px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.82rem',
                fontWeight:   600,
                background:   pagination.hasPrev
                  ? 'var(--white)'
                  : 'var(--bg)',
                color:        pagination.hasPrev
                  ? 'var(--text)'
                  : 'var(--text3)',
                border:       '1.5px solid var(--border2)',
                borderRadius: '7px',
                cursor:       pagination.hasPrev
                  ? 'pointer'
                  : 'not-allowed',
              }}
            >
              ← Prev
            </button>

            {Array.from(
              { length: pagination.totalPages },
              (_, i) => i + 1
            ).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                style={{
                  padding:      '7px 12px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.82rem',
                  fontWeight:   page === p ? 700 : 500,
                  background:   page === p ? INDIGO : 'var(--white)',
                  color:        page === p ? '#fff' : 'var(--text2)',
                  border:       `1.5px solid ${
                    page === p ? INDIGO : 'var(--border2)'
                  }`,
                  borderRadius: '7px',
                  cursor:       'pointer',
                }}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setPage(p => p + 1)}
              disabled={!pagination.hasNext}
              style={{
                padding:      '7px 14px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.82rem',
                fontWeight:   600,
                background:   pagination.hasNext
                  ? 'var(--white)'
                  : 'var(--bg)',
                color:        pagination.hasNext
                  ? 'var(--text)'
                  : 'var(--text3)',
                border:       '1.5px solid var(--border2)',
                borderRadius: '7px',
                cursor:       pagination.hasNext
                  ? 'pointer'
                  : 'not-allowed',
              }}
            >
              Next →
            </button>
          </div>
        )}

        {/* ── Add/Edit modal ────────────────────────────── */}
        {showModal && (
          <ProductModal
            product={editProduct}
            categories={categories}
            onSave={() => {
              setShowModal(false);
              setEditProduct(null);
              loadProducts();
              setCartAlert(
                editProduct
                  ? '✓ Product updated successfully.'
                  : '✓ Product added successfully.'
              );
              setCartAlertType('success');
              setTimeout(() => setCartAlert(''), 3000);
            }}
            onClose={() => {
              setShowModal(false);
              setEditProduct(null);
            }}
          />
        )}

        {/* ── Delete confirmation modal ─────────────────── */}
        {deleteConfirm && (
          <div style={{
            position:       'fixed',
            inset:          0,
            background:     'rgba(0,0,0,0.5)',
            zIndex:         1000,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            padding:        '20px',
          }}>
            <div style={{
              background:   'var(--white)',
              borderRadius: '12px',
              padding:      '28px',
              maxWidth:     '400px',
              width:        '100%',
            }}>
              <div style={{
                fontSize:     '2rem',
                textAlign:    'center',
                marginBottom: '12px',
              }}>
                ⚠
              </div>
              <h3 style={{
                fontSize:     '1rem',
                fontWeight:   700,
                color:        'var(--text)',
                textAlign:    'center',
                marginBottom: '8px',
              }}>
                Discontinue Product?
              </h3>
              <p style={{
                fontSize:     '0.855rem',
                color:        'var(--text2)',
                textAlign:    'center',
                marginBottom: '20px',
                lineHeight:   1.5,
              }}>
                <strong>"{deleteConfirm.name}"</strong> will be marked
                as discontinued and hidden from the store. This action
                can be reversed by editing the product.
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  data-testid="btn-confirm-delete"
                  onClick={() => handleDelete(deleteConfirm)}
                  style={{
                    flex:         1,
                    padding:      '10px',
                    fontFamily:   "'Inter', sans-serif",
                    fontSize:     '0.875rem',
                    fontWeight:   600,
                    background:   'var(--red)',
                    color:        '#fff',
                    border:       'none',
                    borderRadius: '8px',
                    cursor:       'pointer',
                  }}
                >
                  Yes, Discontinue
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  style={{
                    flex:         1,
                    padding:      '10px',
                    fontFamily:   "'Inter', sans-serif",
                    fontSize:     '0.875rem',
                    fontWeight:   600,
                    background:   'var(--bg)',
                    color:        'var(--text2)',
                    border:       '1.5px solid var(--border2)',
                    borderRadius: '8px',
                    cursor:       'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

      </EcommerceLayout>
    </>
  );
}