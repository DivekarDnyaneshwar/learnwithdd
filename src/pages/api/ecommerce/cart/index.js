// ============================================================
// GET    /api/ecommerce/cart       — get current user cart
// POST   /api/ecommerce/cart       — add item to cart
// DELETE /api/ecommerce/cart       — clear entire cart
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidQuantity } = require('../../../../lib/ecValidators');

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

// ── Build enriched cart response ───────────────────────────
function buildCartResponse(cart) {
  if (!cart) {
    return {
      items:          [],
      itemCount:      0,
      subtotal:       0,
      couponCode:     null,
      couponDiscount: 0,
      shippingCharge: 0,
      tax:            0,
      totalAmount:    0,
    };
  }

  const enrichedItems = cart.items.map(item => {
    const product = ecDb.products.find(p => p.id === item.productId);
    if (!product) return null;

    const itemSubtotal = product.price * item.quantity;

    return {
      cartItemId:    item.id,
      productId:     product.id,
      name:          product.name,
      sku:           product.sku,
      brand:         product.brand,
      image:         product.images[0],
      price:         product.price,
      originalPrice: product.originalPrice,
      quantity:      item.quantity,
      subtotal:      itemSubtotal,
      stock:         product.stock,
      stockStatus:   product.stock === 0
        ? 'out_of_stock'
        : product.stock <= 5
          ? 'low_stock'
          : 'in_stock',
      maxQuantity:   Math.min(10, product.stock),
      isAvailable:   product.status === 'active' && product.stock > 0,
      addedAt:       item.addedAt,
    };
  }).filter(Boolean);

  const subtotal      = enrichedItems.reduce((s, i) => s + i.subtotal, 0);
  const itemCount     = enrichedItems.reduce((s, i) => s + i.quantity, 0);
  const couponDiscount= cart.couponDiscount || 0;
  const afterCoupon   = subtotal - couponDiscount;
  const shippingCharge= afterCoupon >= 500 ? 0 : 49;
  const tax           = parseFloat((afterCoupon * 0.18).toFixed(2));
  const totalAmount   = parseFloat(
    (afterCoupon + shippingCharge + tax).toFixed(2)
  );

  return {
    items:          enrichedItems,
    itemCount,
    subtotal:       parseFloat(subtotal.toFixed(2)),
    couponCode:     cart.couponCode     || null,
    couponDiscount: parseFloat(couponDiscount.toFixed(2)),
    shippingCharge,
    tax,
    totalAmount,
    freeShippingAt: 500,
    freeShippingRemaining: afterCoupon >= 500
      ? 0
      : parseFloat((500 - afterCoupon).toFixed(2)),
  };
}

export default function handler(req, res) {
  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  // Only customers can manage cart
  if (session.role !== 'customer') {
    return error(res, 'Access denied.', [
      {
        field:   'role',
        message: 'Only customers can manage a cart.',
      },
    ], 403);
  }

  const userId = session.userId;

  // Ensure cart exists for this user
  if (!ecDb.carts[userId]) {
    ecDb.carts[userId] = {
      userId,
      items:          [],
      couponCode:     null,
      couponDiscount: 0,
      updatedAt:      new Date().toISOString(),
    };
  }

  const cart = ecDb.carts[userId];

  // ── GET — return cart with enriched product data ───────
  if (req.method === 'GET') {
    return success(
      res,
      buildCartResponse(cart),
      'Cart retrieved.'
    );
  }

  // ── POST — add item to cart ────────────────────────────
  if (req.method === 'POST') {
    const { productId, quantity = 1 } = req.body;

    // Required field checks
    if (isBlank(productId)) {
      return error(res, 'Validation failed.', [
        { field: 'productId', message: 'Product ID is required.' },
      ], 400);
    }

    const qty = parseInt(quantity);

    // Quantity validation
    if (!isValidQuantity(qty)) {
      return error(res, 'Validation failed.', [
        {
          field:   'quantity',
          message: 'Quantity must be between 1 and 10.',
        },
      ], 400);
    }

    // Product must exist
    const product = ecDb.products.find(
      p => p.id === productId.toUpperCase()
    );

    if (!product) {
      return notFound(res, `Product ${productId} not found.`);
    }

    // Product must be active
    if (product.status !== 'active') {
      return error(res, 'Product not available.', [
        {
          field:   'productId',
          message: 'This product is no longer available.',
        },
      ], 400);
    }

    // Stock check
    if (product.stock === 0) {
      return error(res, 'Out of stock.', [
        {
          field:   'productId',
          message: `"${product.name}" is currently out of stock.`,
        },
      ], 400);
    }

    // Check if item already in cart
    const existingIdx = cart.items.findIndex(
      i => i.productId === product.id
    );

    if (existingIdx !== -1) {
      // Update existing item
      const newQty = cart.items[existingIdx].quantity + qty;

      // BUG: if user adds item multiple times quickly
      // quantity can exceed stock — intentional race condition bug
      if (newQty > product.stock) {
        return error(res, 'Insufficient stock.', [
          {
            field:   'quantity',
            message: `Only ${product.stock} unit(s) available. You already have ${cart.items[existingIdx].quantity} in your cart.`,
          },
        ], 400);
      }

      if (newQty > 10) {
        return error(res, 'Quantity limit reached.', [
          {
            field:   'quantity',
            message: 'Maximum 10 units per item allowed.',
          },
        ], 400);
      }

      cart.items[existingIdx].quantity = newQty;

    } else {
      // Add new item
      if (qty > product.stock) {
        return error(res, 'Insufficient stock.', [
          {
            field:   'quantity',
            message: `Only ${product.stock} unit(s) of "${product.name}" available.`,
          },
        ], 400);
      }

      // Total cart items check
      const totalItems = cart.items.reduce(
        (s, i) => s + i.quantity, 0
      );

      if (totalItems + qty > 50) {
        return error(res, 'Cart limit reached.', [
          {
            field:   'quantity',
            message: 'Your cart cannot contain more than 50 items in total.',
          },
        ], 400);
      }

      cart.items.push({
        id:        ecDb.nextCartItemId(),
        productId: product.id,
        quantity:  qty,
        addedAt:   new Date().toISOString(),
      });
    }

    cart.updatedAt = new Date().toISOString();

    return success(
      res,
      buildCartResponse(cart),
      `"${product.name}" added to cart.`,
      201
    );
  }

  // ── DELETE — clear entire cart ─────────────────────────
  if (req.method === 'DELETE') {
    ecDb.carts[userId] = {
      userId,
      items:          [],
      couponCode:     null,
      couponDiscount: 0,
      updatedAt:      new Date().toISOString(),
    };

    return success(res, buildCartResponse(null), 'Cart cleared.');
  }

  return methodNotAllowed(res);
}