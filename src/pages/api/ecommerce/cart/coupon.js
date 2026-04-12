// ============================================================
// POST   /api/ecommerce/cart/coupon — apply coupon to cart
// DELETE /api/ecommerce/cart/coupon — remove coupon from cart
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank } = require('../../../../lib/ecValidators');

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

// ── Calculate cart subtotal ────────────────────────────────
function getCartSubtotal(cart) {
  return cart.items.reduce((sum, item) => {
    const product = ecDb.products.find(p => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

// ── Build cart summary ─────────────────────────────────────
function buildCartSummary(cart) {
  const subtotal       = getCartSubtotal(cart);
  const couponDiscount = cart.couponDiscount || 0;
  const afterCoupon    = subtotal - couponDiscount;
  const shippingCharge = afterCoupon >= 500 ? 0 : 49;
  const tax            = parseFloat((afterCoupon * 0.18).toFixed(2));
  const totalAmount    = parseFloat(
    (afterCoupon + shippingCharge + tax).toFixed(2)
  );

  return {
    subtotal:       parseFloat(subtotal.toFixed(2)),
    couponCode:     cart.couponCode     || null,
    couponDiscount: parseFloat(couponDiscount.toFixed(2)),
    shippingCharge,
    tax,
    totalAmount,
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
        message: 'Only customers can apply coupons.',
      },
    ], 403);
  }

  const userId = session.userId;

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

  // ── POST — apply coupon ────────────────────────────────
  if (req.method === 'POST') {
    const { couponCode } = req.body;

    // Required check
    if (isBlank(couponCode)) {
      return error(res, 'Coupon code is required.', [
        {
          field:   'couponCode',
          message: 'Please enter a coupon code.',
        },
      ], 400);
    }

    const code = couponCode.trim().toUpperCase();

    // Cart must not be empty
    if (cart.items.length === 0) {
      return error(res, 'Cart is empty.', [
        {
          field:   'couponCode',
          message: 'Add items to your cart before applying a coupon.',
        },
      ], 400);
    }

    // Find coupon
    const coupon = ecDb.coupons.find(c => c.code === code);

    if (!coupon) {
      return error(res, 'Invalid coupon.', [
        {
          field:   'couponCode',
          message: `Coupon code "${code}" does not exist.`,
        },
      ], 404);
    }

    // Status check
    if (coupon.status !== 'active') {
      return error(res, 'Coupon not active.', [
        {
          field:   'couponCode',
          message: 'This coupon is no longer active.',
        },
      ], 400);
    }

    // BUG: expiry not checked properly in checkout UI
    // but the API correctly validates it here
    const today = new Date().toISOString().split('T')[0];
    if (coupon.validTo < today) {
      return error(res, 'Coupon expired.', [
        {
          field:   'couponCode',
          message: `This coupon expired on ${coupon.validTo}.`,
        },
      ], 400);
    }

    // Valid from check
    if (coupon.validFrom > today) {
      return error(res, 'Coupon not yet valid.', [
        {
          field:   'couponCode',
          message: `This coupon is valid from ${coupon.validFrom}.`,
        },
      ], 400);
    }

    // Usage limit check
    if (
      coupon.usageLimit !== null &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      return error(res, 'Coupon usage limit reached.', [
        {
          field:   'couponCode',
          message: 'This coupon has reached its maximum usage limit.',
        },
      ], 400);
    }

    // New users only check
    if (coupon.newUsersOnly) {
      const userOrders = ecDb.orders.filter(
        o => o.userId === userId
      );
      if (userOrders.length > 0) {
        return error(res, 'Coupon not applicable.', [
          {
            field:   'couponCode',
            message: 'This coupon is only valid for first-time customers.',
          },
        ], 400);
      }
    }

    // Minimum order value check
    const subtotal = getCartSubtotal(cart);

    if (subtotal < coupon.minOrderValue) {
      return error(res, 'Minimum order value not met.', [
        {
          field:   'couponCode',
          message: `This coupon requires a minimum order of ₹${coupon.minOrderValue.toLocaleString('en-IN')}. Your cart total is ₹${subtotal.toLocaleString('en-IN')}.`,
        },
      ], 400);
    }

    // Calculate discount
    let discountAmount = 0;

    if (coupon.type === 'percentage') {
      discountAmount = subtotal * (coupon.value / 100);
      if (coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      }
    } else if (coupon.type === 'flat') {
      discountAmount = Math.min(coupon.value, subtotal);
    }

    discountAmount = parseFloat(discountAmount.toFixed(2));

    // Apply coupon to cart
    cart.couponCode     = code;
    cart.couponDiscount = discountAmount;
    cart.updatedAt      = new Date().toISOString();

    return success(res, {
      couponCode:     code,
      couponType:     coupon.type,
      couponValue:    coupon.value,
      discountAmount,
      ...buildCartSummary(cart),
    }, `Coupon "${code}" applied. You saved ₹${discountAmount.toLocaleString('en-IN')}!`);
  }

  // ── DELETE — remove coupon ─────────────────────────────
  if (req.method === 'DELETE') {
    if (!cart.couponCode) {
      return error(res, 'No coupon applied.', [
        {
          field:   'couponCode',
          message: 'No coupon is currently applied to your cart.',
        },
      ], 400);
    }

    const removedCode   = cart.couponCode;
    cart.couponCode     = null;
    cart.couponDiscount = 0;
    cart.updatedAt      = new Date().toISOString();

    return success(
      res,
      buildCartSummary(cart),
      `Coupon "${removedCode}" removed from cart.`
    );
  }

  return methodNotAllowed(res);
}