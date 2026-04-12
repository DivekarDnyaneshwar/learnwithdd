// ============================================================
// GET /api/ecommerce/inventory — admin: full inventory list
// Shows stock levels, low stock alerts, out of stock items
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');

// ── Auth helper ────────────────────────────────────────────
function getSession(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return null;
  const session = ecDb.sessions[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    delete ecDb.sessions[token];
    return null;
  }
  return session;
}

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);

  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  if (session.role !== 'admin') {
    return error(
      res,
      'Access denied.',
      [
        {
          field:   'role',
          message: 'Only admins can view inventory.',
        },
      ],
      403
    );
  }

  const { filter, category } = req.query;

  let products = [...ecDb.products];

  // Filter by stock status
  switch (filter) {
    case 'out_of_stock':
      products = products.filter(p => p.stock === 0);
      break;
    case 'low_stock':
      products = products.filter(p => p.stock > 0 && p.stock <= 5);
      break;
    case 'in_stock':
      products = products.filter(p => p.stock > 5);
      break;
    default:
      break;
  }

  // Filter by category
  if (category && category !== 'all') {
    const cat = ecDb.categories.find(
      c => c.id === category || c.slug === category
    );
    if (cat) {
      products = products.filter(p => p.categoryId === cat.id);
    }
  }

  // Sort by stock ascending (most critical first)
  products.sort((a, b) => a.stock - b.stock);

  // Enrich with category info and order stats
  const inventory = products.map(p => {
    const category = ecDb.categories.find(
      c => c.id === p.categoryId
    );

    // Count pending orders for this product
    const pendingOrderCount = ecDb.orders.filter(
      o =>
        ['pending', 'processing', 'shipped'].includes(o.status) &&
        o.items.some(i => i.productId === p.id)
    ).length;

    // Total units sold
    const totalSold = ecDb.orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => {
        const item = o.items.find(i => i.productId === p.id);
        return sum + (item ? item.quantity : 0);
      }, 0);

    return {
      id:              p.id,
      sku:             p.sku,
      name:            p.name,
      brand:           p.brand,
      category:        category ? category.name : 'Uncategorised',
      categoryId:      p.categoryId,
      price:           p.price,
      stock:           p.stock,
      stockStatus:     p.stock === 0
        ? 'out_of_stock'
        : p.stock <= 5
          ? 'low_stock'
          : 'in_stock',
      stockAlert:      p.stock === 0
        ? 'Out of stock — restock immediately'
        : p.stock <= 5
          ? `Low stock — only ${p.stock} unit(s) remaining`
          : null,
      pendingOrders:   pendingOrderCount,
      totalSold,
      status:          p.status,
      image:           p.images[0],
    };
  });

  // Summary stats
  const summary = {
    totalProducts:    inventory.length,
    outOfStock:       inventory.filter(p => p.stock === 0).length,
    lowStock:         inventory.filter(p => p.stock > 0 && p.stock <= 5).length,
    inStock:          inventory.filter(p => p.stock > 5).length,
    totalStockValue:  parseFloat(
      inventory
        .reduce((sum, p) => sum + p.price * p.stock, 0)
        .toFixed(2)
    ),
  };

  return success(
    res,
    { inventory, summary, categories: ecDb.categories },
    'Inventory retrieved.'
  );
}