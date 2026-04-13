// ============================================================
// E-Commerce Admin Inventory Page
// Admin only — view and update stock levels
// Full audit trail for every stock change
// BUG: stock can be set to negative — intentional
// ============================================================

import { useState, useEffect } from 'react';
import Head                    from 'next/head';
import EcommerceLayout         from '../../components/EcommerceLayout';
import { ecApi }               from '../../lib/ecApiClient';

const INDIGO = '#4f46e5';

// ── Stock status badge ─────────────────────────────────────
function StockBadge({ stock }) {
  if (stock < 0) return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   600,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   '#fce7f3',
      color:        '#9d174d',
      whiteSpace:   'nowrap',
    }}>
      ⚠ Negative
    </span>
  );
  if (stock === 0) return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   600,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   'var(--red-lt)',
      color:        'var(--red)',
      whiteSpace:   'nowrap',
    }}>
      Out of Stock
    </span>
  );
  if (stock <= 5) return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   600,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   '#fef9c3',
      color:        '#854d0e',
      whiteSpace:   'nowrap',
    }}>
      Low Stock
    </span>
  );
  return (
    <span style={{
      fontSize:     '0.7rem',
      fontWeight:   600,
      padding:      '2px 8px',
      borderRadius: '20px',
      background:   'var(--green-lt)',
      color:        'var(--green)',
      whiteSpace:   'nowrap',
    }}>
      In Stock
    </span>
  );
}

// ── Update stock modal ─────────────────────────────────────
function UpdateStockModal({ product, onSave, onClose }) {
  const [adjustmentType, setAdjustmentType] = useState('set');
  const [stock,          setStock]          = useState('');
  const [reason,         setReason]         = useState('');
  const [errors,         setErrors]         = useState({});
  const [loading,        setLoading]        = useState(false);
  const [preview,        setPreview]        = useState(null);

  // ── Live preview calculation ───────────────────────────
  function calcPreview(type, val) {
    const v = parseInt(val);
    if (isNaN(v)) { setPreview(null); return; }

    let newStock;
    switch (type) {
      case 'set':      newStock = v; break;
      case 'add':      newStock = product.stock + v; break;
      case 'subtract': newStock = product.stock - v; break;
      default:         newStock = v;
    }
    setPreview(newStock);
  }

  function handleStockChange(val) {
    setStock(val);
    calcPreview(adjustmentType, val);
    if (errors.stock) setErrors(e => ({ ...e, stock: '' }));
  }

  function handleTypeChange(type) {
    setAdjustmentType(type);
    calcPreview(type, stock);
  }

  function validate() {
    const e = {};
    if (stock === '' || stock === null) {
      e.stock = 'Stock value is required.';
    } else if (isNaN(parseInt(stock))) {
      e.stock = 'Stock must be a whole number.';
    }
    if (!reason.trim()) {
      e.reason = 'Reason is required for audit trail.';
    } else if (reason.trim().length < 5) {
      e.reason = 'Please provide a meaningful reason (min 5 characters).';
    }
    if (adjustmentType === 'add' && parseInt(stock) <= 0) {
      e.stock = 'Value to add must be greater than 0.';
    }
    if (adjustmentType === 'subtract' && parseInt(stock) <= 0) {
      e.stock = 'Value to subtract must be greater than 0.';
    }
    return e;
  }

  async function save() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await ecApi.updateStock(product.id, {
      stock:          parseInt(stock),
      reason:         reason.trim(),
      adjustmentType,
    });
    setLoading(false);

    if (!ok) {
      const msg = data.errors?.[0]?.message || data.message;
      setErrors({ stock: msg });
      return;
    }

    onSave(data.data);
  }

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
        maxWidth:     '480px',
      }}>

        {/* Header */}
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'flex-start',
          marginBottom:   '20px',
        }}>
          <div>
            <h2 style={{
              fontSize:     '1rem',
              fontWeight:   700,
              color:        'var(--text)',
              marginBottom: '4px',
            }}>
              Update Stock
            </h2>
            <div style={{
              fontSize: '0.82rem',
              color:    'var(--text2)',
            }}>
              {product.name}
            </div>
          </div>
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
          >
            ✕
          </button>
        </div>

        {/* Current stock */}
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          padding:        '12px 14px',
          background:     'var(--bg)',
          borderRadius:   '8px',
          marginBottom:   '16px',
          border:         '1px solid var(--border)',
        }}>
          <div>
            <div style={{
              fontSize:   '0.72rem',
              color:      'var(--text3)',
              fontWeight: 600,
              textTransform:'uppercase',
              letterSpacing:'0.4px',
              marginBottom:'2px',
            }}>
              Current Stock
            </div>
            <div style={{
              fontSize:   '1.5rem',
              fontWeight: 700,
              color:      product.stock <= 0
                ? 'var(--red)'
                : product.stock <= 5
                  ? '#f59e0b'
                  : 'var(--text)',
            }}>
              {product.stock}
            </div>
          </div>
          <StockBadge stock={product.stock} />
        </div>

        {/* Bug note */}
        <div style={{
          padding:      '8px 12px',
          background:   '#fef9c3',
          border:       '1px solid #fde047',
          borderRadius: '7px',
          fontSize:     '0.75rem',
          color:        '#854d0e',
          marginBottom: '16px',
        }}>
          <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
          {' '}When adjustment type is "Set", negative values
          are accepted — stock can be set to -1, -100, etc.
        </div>

        {/* Adjustment type */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '8px',
          }}>
            Adjustment Type
          </label>
          <div style={{
            display: 'flex',
            gap:     '8px',
          }}>
            {[
              {
                id:    'set',
                label: '📌 Set',
                sub:   'Set to exact value',
              },
              {
                id:    'add',
                label: '➕ Add',
                sub:   'Add to current',
              },
              {
                id:    'subtract',
                label: '➖ Subtract',
                sub:   'Remove from current',
              },
            ].map(type => (
              <button
                key={type.id}
                data-testid={`type-${type.id}`}
                onClick={() => handleTypeChange(type.id)}
                style={{
                  flex:         1,
                  padding:      '8px 6px',
                  fontFamily:   "'Inter', sans-serif",
                  fontSize:     '0.75rem',
                  fontWeight:   600,
                  background:   adjustmentType === type.id
                    ? INDIGO
                    : 'var(--white)',
                  color:        adjustmentType === type.id
                    ? '#fff'
                    : 'var(--text2)',
                  border:       `1.5px solid ${
                    adjustmentType === type.id
                      ? INDIGO
                      : 'var(--border2)'
                  }`,
                  borderRadius: '7px',
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                  textAlign:    'center',
                }}
              >
                <div>{type.label}</div>
                <div style={{
                  fontSize:   '0.65rem',
                  opacity:    0.75,
                  marginTop:  '2px',
                  fontWeight: 400,
                }}>
                  {type.sub}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Stock value */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            {adjustmentType === 'set'
              ? 'New Stock Value'
              : adjustmentType === 'add'
                ? 'Units to Add'
                : 'Units to Subtract'}{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
            {adjustmentType === 'set' && (
              <span style={{
                display:    'inline-flex',
                fontSize:   '0.62rem',
                fontWeight: 600,
                padding:    '1px 5px',
                borderRadius:'4px',
                background: '#fef9c3',
                color:      '#854d0e',
                border:     '1px solid #fde047',
                marginLeft: '6px',
              }}>
                ⚠ Bug
              </span>
            )}
          </label>
          <input
            data-testid="input-stock-value"
            type="number"
            placeholder={
              adjustmentType === 'set'
                ? 'Enter new stock value'
                : adjustmentType === 'add'
                  ? 'Units to add'
                  : 'Units to subtract'
            }
            value={stock}
            onChange={e => handleStockChange(e.target.value)}
            style={inp('stock')}
          />
          <FE field="stock" />
        </div>

        {/* Live preview */}
        {preview !== null && (
          <div style={{
            padding:      '10px 14px',
            borderRadius: '8px',
            background:   preview < 0
              ? '#fce7f3'
              : preview === 0
                ? 'var(--red-lt)'
                : preview <= 5
                  ? '#fef9c3'
                  : 'var(--green-lt)',
            border:       `1px solid ${
              preview < 0
                ? '#fbcfe8'
                : preview === 0
                  ? '#fecaca'
                  : preview <= 5
                    ? '#fde047'
                    : '#bbf7d0'
            }`,
            marginBottom: '14px',
            fontSize:     '0.82rem',
          }}>
            <div style={{
              display:        'flex',
              justifyContent: 'space-between',
              alignItems:     'center',
            }}>
              <span style={{ color: 'var(--text2)' }}>
                New Stock Preview
              </span>
              <span style={{
                fontSize:   '1.1rem',
                fontWeight: 700,
                color:      preview < 0
                  ? '#9d174d'
                  : preview === 0
                    ? 'var(--red)'
                    : preview <= 5
                      ? '#854d0e'
                      : 'var(--green)',
              }}>
                {preview} units
              </span>
            </div>
            {preview < 0 && (
              <div style={{
                fontSize:  '0.72rem',
                color:     '#9d174d',
                marginTop: '4px',
                fontWeight:600,
              }}>
                ⚠ Bug: Negative stock will be saved!
              </div>
            )}
          </div>
        )}

        {/* Reason */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display:      'block',
            fontSize:     '0.82rem',
            fontWeight:   600,
            color:        'var(--text)',
            marginBottom: '5px',
          }}>
            Reason / Note{' '}
            <span style={{ color: 'var(--red)' }}>*</span>
            <span style={{
              fontSize:   '0.72rem',
              color:      'var(--text3)',
              fontWeight: 400,
              marginLeft: '6px',
            }}>
              (saved to audit trail)
            </span>
          </label>
          <input
            data-testid="input-reason"
            type="text"
            placeholder="e.g. New shipment received, Damaged goods removed"
            value={reason}
            onChange={e => {
              setReason(e.target.value);
              if (errors.reason) setErrors(er => ({
                ...er,
                reason: '',
              }));
            }}
            style={inp('reason')}
          />
          <FE field="reason" />
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            data-testid="btn-update-stock"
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
            {loading ? 'Updating...' : 'Update Stock'}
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

// ── Main page ──────────────────────────────────────────────
export default function AdminInventory() {
  const [inventory,    setInventory]    = useState([]);
  const [summary,      setSummary]      = useState(null);
  const [categories,   setCategories]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [filterStock,  setFilterStock]  = useState('all');
  const [filterCat,    setFilterCat]    = useState('all');
  const [search,       setSearch]       = useState('');
  const [editProduct,  setEditProduct]  = useState(null);
  const [alert,        setAlert]        = useState('');
  const [alertType,    setAlertType]    = useState('success');

  useEffect(() => {
    loadInventory();
    loadCategories();
  }, []);

  async function loadInventory(filter, category) {
    setLoading(true);
    const params = new URLSearchParams();
    const f = filter   !== undefined ? filter   : filterStock;
    const c = category !== undefined ? category : filterCat;
    if (f !== 'all')   params.set('filter',   f);
    if (c !== 'all')   params.set('category', c);

    const { ok, data } = await ecApi.getInventory();
    if (ok) {
      setInventory(data.data.inventory);
      setSummary(data.data.summary);
    }
    setLoading(false);
  }

  async function loadCategories() {
    const { ok, data } = await ecApi.getCategories();
    if (ok) setCategories(data.data.categories);
  }

  function showAlert(msg, type = 'success') {
    setAlert(msg);
    setAlertType(type);
    setTimeout(() => setAlert(''), 4000);
  }

  // ── Filter products client-side ────────────────────────
  const filtered = inventory.filter(p => {
    const matchSearch = !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase());

    const matchStock =
      filterStock === 'all'         ? true :
      filterStock === 'out_of_stock'? p.stock === 0 :
      filterStock === 'low_stock'   ? p.stock > 0 && p.stock <= 5 :
      filterStock === 'in_stock'    ? p.stock > 5 :
      filterStock === 'negative'    ? p.stock < 0 :
      true;

    const matchCat = filterCat === 'all'
      ? true
      : p.categoryId === filterCat;

    return matchSearch && matchStock && matchCat;
  });

  return (
    <>
      <Head><title>LearnWithDD — Inventory Management</title></Head>
      <EcommerceLayout
        requiredPage="admin-inventory"
        currentPage="Inventory"
        title="Inventory Management"
        subtitle="Monitor and update product stock levels"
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

        {/* ── Summary cards ───────────────────────────── */}
        {summary && (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap:                 '14px',
            marginBottom:        '24px',
          }}>
            {[
              {
                label: 'Total Products',
                value: summary.totalProducts,
                icon:  '📦',
                color: 'var(--text)',
                bg:    'var(--white)',
              },
              {
                label: 'In Stock',
                value: summary.inStock,
                icon:  '✅',
                color: 'var(--green)',
                bg:    'var(--green-lt)',
                filter:'in_stock',
              },
              {
                label: 'Low Stock',
                value: summary.lowStock,
                icon:  '⚠',
                color: '#854d0e',
                bg:    '#fef9c3',
                filter:'low_stock',
              },
              {
                label: 'Out of Stock',
                value: summary.outOfStock,
                icon:  '✕',
                color: 'var(--red)',
                bg:    'var(--red-lt)',
                filter:'out_of_stock',
              },
              {
                label: 'Stock Value',
                value: `₹${summary.totalStockValue.toLocaleString(
                  'en-IN',
                  { maximumFractionDigits: 0 }
                )}`,
                icon:  '💰',
                color: INDIGO,
                bg:    '#eef2ff',
              },
            ].map(card => (
              <div
                key={card.label}
                onClick={() => card.filter && setFilterStock(
                  card.filter
                )}
                style={{
                  background:   card.bg,
                  border:       '1.5px solid var(--border)',
                  borderRadius: '10px',
                  padding:      '16px',
                  cursor:       card.filter ? 'pointer' : 'default',
                  transition:   'all 0.15s',
                }}
              >
                <div style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  alignItems:     'flex-start',
                  marginBottom:   '8px',
                }}>
                  <span style={{
                    fontSize:     '0.72rem',
                    fontWeight:   600,
                    color:        'var(--text3)',
                    textTransform:'uppercase',
                    letterSpacing:'0.4px',
                  }}>
                    {card.label}
                  </span>
                  <span style={{ fontSize: '1rem' }}>{card.icon}</span>
                </div>
                <div style={{
                  fontSize:   '1.5rem',
                  fontWeight: 700,
                  color:      card.color,
                }}>
                  {card.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Filters ──────────────────────────────────── */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '10px',
          padding:      '16px 20px',
          marginBottom: '16px',
          display:      'flex',
          gap:          '12px',
          flexWrap:     'wrap',
          alignItems:   'center',
        }}>
          {/* Search */}
          <div style={{
            flex:     1,
            minWidth: '180px',
            position: 'relative',
          }}>
            <span style={{
              position:  'absolute',
              left:      '10px',
              top:       '50%',
              transform: 'translateY(-50%)',
              fontSize:  '0.85rem',
              color:     'var(--text3)',
            }}>
              🔍
            </span>
            <input
              data-testid="input-search"
              type="text"
              placeholder="Search by name, SKU, brand..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width:        '100%',
                padding:      '8px 12px 8px 32px',
                fontFamily:   "'Inter', sans-serif",
                fontSize:     '0.855rem',
                color:        'var(--text)',
                border:       '1.5px solid var(--border2)',
                borderRadius: '7px',
                background:   'var(--white)',
                outline:      'none',
              }}
            />
          </div>

          {/* Stock filter */}
          <select
            data-testid="select-stock-filter"
            value={filterStock}
            onChange={e => setFilterStock(e.target.value)}
            style={{
              padding:      '8px 12px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.855rem',
              color:        'var(--text)',
              border:       '1.5px solid var(--border2)',
              borderRadius: '7px',
              background:   'var(--white)',
              outline:      'none',
              cursor:       'pointer',
            }}
          >
            <option value="all">All Stock</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock (≤5)</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="negative">Negative Stock</option>
          </select>

          {/* Category filter */}
          <select
            data-testid="select-category"
            value={filterCat}
            onChange={e => setFilterCat(e.target.value)}
            style={{
              padding:      '8px 12px',
              fontFamily:   "'Inter', sans-serif",
              fontSize:     '0.855rem',
              color:        'var(--text)',
              border:       '1.5px solid var(--border2)',
              borderRadius: '7px',
              background:   'var(--white)',
              outline:      'none',
              cursor:       'pointer',
            }}
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          {/* Results count */}
          <div style={{
            fontSize:  '0.78rem',
            color:     'var(--text3)',
            whiteSpace:'nowrap',
          }}>
            {filtered.length} products
          </div>
        </div>

        {/* ── Inventory table ───────────────────────────── */}
        <div style={{
          background:   'var(--white)',
          border:       '1.5px solid var(--border)',
          borderRadius: '12px',
          overflow:     'hidden',
        }}>
          {loading ? (
            <div style={{
              padding:   '48px',
              textAlign: 'center',
              color:     'var(--text3)',
            }}>
              Loading inventory...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{
              padding:   '48px',
              textAlign: 'center',
              color:     'var(--text3)',
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>
                📦
              </div>
              <div style={{
                fontSize:  '0.9rem',
                fontWeight:600,
                color:     'var(--text)',
              }}>
                No products found
              </div>
            </div>
          ) : (
            <table
              data-testid="inventory-table"
              style={{
                width:          '100%',
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                <tr>
                  {[
                    'Product',
                    'SKU',
                    'Category',
                    'Price',
                    'Stock',
                    'Status',
                    'Pending Orders',
                    'Total Sold',
                    'Action',
                  ].map(h => (
                    <th
                      key={h}
                      style={{
                        padding:       '11px 16px',
                        textAlign:     'left',
                        fontSize:      '0.72rem',
                        fontWeight:    600,
                        color:         'var(--text3)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                        borderBottom:  '1px solid var(--border)',
                        background:    'var(--bg)',
                        whiteSpace:    'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((product, i) => (
                  <tr
                    key={product.id}
                    style={{
                      background: product.stock < 0
                        ? '#fce7f3'
                        : product.stock === 0
                          ? '#fff5f5'
                          : 'var(--white)',
                    }}
                  >
                    {/* Product */}
                    <td style={{
                      padding:     '12px 16px',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      <div style={{
                        display:    'flex',
                        alignItems: 'center',
                        gap:        '10px',
                      }}>
                        <span style={{ fontSize: '1.3rem' }}>
                          {product.image}
                        </span>
                        <div style={{ overflow: 'hidden' }}>
                          <div style={{
                            fontSize:     '0.855rem',
                            fontWeight:   600,
                            color:        'var(--text)',
                            overflow:     'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace:   'nowrap',
                            maxWidth:     '180px',
                          }}>
                            {product.name}
                          </div>
                          <div style={{
                            fontSize: '0.72rem',
                            color:    'var(--text3)',
                          }}>
                            {product.brand}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* SKU */}
                    <td style={{
                      padding:     '12px 16px',
                      fontSize:    '0.75rem',
                      fontFamily:  "'JetBrains Mono', monospace",
                      color:       'var(--text2)',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                      whiteSpace:  'nowrap',
                    }}>
                      {product.sku}
                    </td>

                    {/* Category */}
                    <td style={{
                      padding:     '12px 16px',
                      fontSize:    '0.82rem',
                      color:       'var(--text2)',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                      whiteSpace:  'nowrap',
                    }}>
                      {product.category}
                    </td>

                    {/* Price */}
                    <td style={{
                      padding:     '12px 16px',
                      fontSize:    '0.855rem',
                      fontWeight:  600,
                      color:       'var(--text)',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                      whiteSpace:  'nowrap',
                    }}>
                      ₹{product.price.toLocaleString('en-IN')}
                    </td>

                    {/* Stock quantity */}
                    <td style={{
                      padding:     '12px 16px',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      <div style={{
                        fontSize:   '1.1rem',
                        fontWeight: 700,
                        color:      product.stock < 0
                          ? '#9d174d'
                          : product.stock === 0
                            ? 'var(--red)'
                            : product.stock <= 5
                              ? '#f59e0b'
                              : 'var(--text)',
                      }}>
                        {product.stock}
                      </div>
                    </td>

                    {/* Status badge */}
                    <td style={{
                      padding:     '12px 16px',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      <StockBadge stock={product.stock} />
                      {product.stockAlert && (
                        <div style={{
                          fontSize:  '0.68rem',
                          color:     product.stock === 0
                            ? 'var(--red)'
                            : '#854d0e',
                          marginTop: '4px',
                          maxWidth:  '160px',
                          lineHeight: 1.3,
                        }}>
                          {product.stockAlert}
                        </div>
                      )}
                    </td>

                    {/* Pending orders */}
                    <td style={{
                      padding:     '12px 16px',
                      fontSize:    '0.855rem',
                      fontWeight:  product.pendingOrders > 0
                        ? 700
                        : 400,
                      color:       product.pendingOrders > 0
                        ? INDIGO
                        : 'var(--text3)',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                      textAlign:   'center',
                    }}>
                      {product.pendingOrders}
                    </td>

                    {/* Total sold */}
                    <td style={{
                      padding:     '12px 16px',
                      fontSize:    '0.855rem',
                      color:       'var(--text2)',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                      textAlign:   'center',
                    }}>
                      {product.totalSold}
                    </td>

                    {/* Action */}
                    <td style={{
                      padding:     '12px 16px',
                      borderBottom:i < filtered.length - 1
                        ? '1px solid var(--border)'
                        : 'none',
                    }}>
                      <button
                        data-testid={`btn-update-${product.id}`}
                        onClick={() => setEditProduct(product)}
                        style={{
                          padding:      '5px 12px',
                          fontFamily:   "'Inter', sans-serif",
                          fontSize:     '0.75rem',
                          fontWeight:   600,
                          background:   '#eef2ff',
                          color:        INDIGO,
                          border:       '1px solid #e0e7ff',
                          borderRadius: '6px',
                          cursor:       'pointer',
                          whiteSpace:   'nowrap',
                        }}
                      >
                        Update Stock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Update stock modal */}
        {editProduct && (
          <UpdateStockModal
            product={editProduct}
            onSave={updateData => {
              setEditProduct(null);
              showAlert(
                `Stock for "${updateData.name}" updated: ${updateData.previousStock} → ${updateData.newStock}.`,
                updateData.newStock < 0 ? 'error' : 'success'
              );
              loadInventory();
            }}
            onClose={() => setEditProduct(null)}
          />
        )}

      </EcommerceLayout>
    </>
  );
}