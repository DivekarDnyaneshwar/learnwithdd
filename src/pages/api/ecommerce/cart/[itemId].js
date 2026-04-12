// ============================================================
// PUT    /api/ecommerce/cart/[itemId] — update item quantity
// DELETE /api/ecommerce/cart/[itemId] — remove single item
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const { isValidQuantity } = require('../../../../lib/ecValidators');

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
      subtotal:      product.price * item.quantity,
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

  const subtotal       = enrichedItems.reduce((s, i) => s + i.subtotal, 0);
  const itemCount      = enrichedItems.reduce((s, i) => s + i.quantity, 0);
  const couponDiscount = cart.couponDiscount || 0;
  const afterCoupon    = subtotal - couponDiscount;
  const shippingCharge = afterCoupon >= 500 ? 0 : 49;
  const tax            = parseFloat((afterCoupon * 0.18).toFixed(2));
  const totalAmount    = parseFloat(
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

  if (session.role !== 'customer') {
    return error(res, 'Access denied.', [
      {
        field:   'role',
        message: 'Only customers can manage a cart.',
      },
    ], 403);
  }

  const userId  = session.userId;
  const { itemId } = req.query;

  // Ensure cart exists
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

  // Find cart item
  const itemIdx = cart.items.findIndex(i => i.id === itemId);

  if (itemIdx === -1) {
    return notFound(res, `Cart item ${itemId} not found.`);
  }

  const cartItem = cart.items[itemIdx];

  // ── PUT — update item quantity ─────────────────────────
  if (req.method === 'PUT') {
    const { quantity } = req.body;

    if (quantity === undefined || quantity === null) {
      return error(res, 'Validation failed.', [
        {
          field:   'quantity',
          message: 'Quantity is required.',
        },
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

    // Product stock check
    const product = ecDb.products.find(
      p => p.id === cartItem.productId
    );

    if (!product) {
      return notFound(res, 'Product no longer exists.');
    }

    if (product.status !== 'active') {
      return error(res, 'Product not available.', [
        {
          field:   'productId',
          message: `"${product.name}" is no longer available.`,
        },
      ], 400);
    }

    if (qty > product.stock) {
      return error(res, 'Insufficient stock.', [
        {
          field:   'quantity',
          message: `Only ${product.stock} unit(s) of "${product.name}" available.`,
        },
      ], 400);
    }

    // Update quantity
    cart.items[itemIdx].quantity = qty;
    cart.updatedAt = new Date().toISOString();

    // Recalculate coupon if applied
    if (cart.couponCode) {
      const coupon = ecDb.coupons.find(
        c => c.code === cart.couponCode
      );
      if (coupon) {
        const subtotal = cart.items.reduce((s, item) => {
          const p = ecDb.products.find(pr => pr.id === item.productId);
          return s + (p ? p.price * item.quantity : 0);
        }, 0);

        if (coupon.type === 'percentage') {
          let disc = subtotal * (coupon.value / 100);
          if (coupon.maxDiscount) {
            disc = Math.min(disc, coupon.maxDiscount);
          }
          cart.couponDiscount = parseFloat(disc.toFixed(2));
        } else {
          cart.couponDiscount = Math.min(coupon.value, subtotal);
        }

        // Remove coupon if subtotal falls below minimum
        if (subtotal < coupon.minOrderValue) {
          cart.couponCode     = null;
          cart.couponDiscount = 0;
        }
      }
    }

    return success(
      res,
      buildCartResponse(cart),
      `Quantity updated to ${qty}.`
    );
  }

  // ── DELETE — remove single item from cart ──────────────
  if (req.method === 'DELETE') {
    const removedProduct = ecDb.products.find(
      p => p.id === cartItem.productId
    );

    cart.items.splice(itemIdx, 1);
    cart.updatedAt = new Date().toISOString();

    // Recalculate coupon after removal
    if (cart.couponCode && cart.items.length > 0) {
      const coupon = ecDb.coupons.find(
        c => c.code === cart.couponCode
      );

      if (coupon) {
        const subtotal = cart.items.reduce((s, item) => {
          const p = ecDb.products.find(pr => pr.id === item.productId);
          return s + (p ? p.price * item.quantity : 0);
        }, 0);

        if (subtotal < coupon.minOrderValue) {
          cart.couponCode     = null;
          cart.couponDiscount = 0;
        } else {
          if (coupon.type === 'percentage') {
            let disc = subtotal * (coupon.value / 100);
            if (coupon.maxDiscount) {
              disc = Math.min(disc, coupon.maxDiscount);
            }
            cart.couponDiscount = parseFloat(disc.toFixed(2));
          } else {
            cart.couponDiscount = Math.min(coupon.value, subtotal);
          }
        }
      }
    }

    // Clear coupon if cart is empty
    if (cart.items.length === 0) {
      cart.couponCode     = null;
      cart.couponDiscount = 0;
    }

    const productName = removedProduct
      ? removedProduct.name
      : 'Item';

    return success(
      res,
      buildCartResponse(cart),
      `"${productName}" removed from cart.`
    );
  }

  return methodNotAllowed(res);
}