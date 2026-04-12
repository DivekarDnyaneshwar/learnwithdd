// ============================================================
// GET  /api/ecommerce/orders — list orders
// POST /api/ecommerce/orders — place new order
// Full stock validation, address validation, coupon handling
// Stock decremented atomically on order placement
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank,
  isValidMobile,
  isValidPin,
  isValidAddress,
} = require('../../../../lib/ecValidators');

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

// ── Enrich order with product details ─────────────────────
function enrichOrder(order) {
  const user = ecDb.users.find(u => u.id === order.userId);
  return {
    ...order,
    customerName:  user ? user.fullName : 'Unknown',
    customerEmail: user ? user.email    : 'Unknown',
  };
}

export default function handler(req, res) {
  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  // ── GET — list orders ──────────────────────────────────
  if (req.method === 'GET') {
    const {
      status,
      page  = 1,
      limit = 10,
    } = req.query;

    let orders = [...ecDb.orders];

    // Customer sees only their own orders
    if (session.role === 'customer') {
      orders = orders.filter(o => o.userId === session.userId);
    }

    // Filter by status
    if (status && status !== 'all') {
      orders = orders.filter(o => o.status === status);
    }

    // Sort by newest first
    orders.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Pagination
    const pageNum    = parseInt(page);
    const limitNum   = parseInt(limit);
    const total      = orders.length;
    const totalPages = Math.ceil(total / limitNum);
    const startIdx   = (pageNum - 1) * limitNum;
    const paginated  = orders
      .slice(startIdx, startIdx + limitNum)
      .map(enrichOrder);

    return success(res, {
      orders: paginated,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages,
        hasNext:    pageNum < totalPages,
        hasPrev:    pageNum > 1,
      },
    }, 'Orders retrieved.');
  }

  // ── POST — place new order ─────────────────────────────
  if (req.method === 'POST') {

    // Only customers can place orders
    if (session.role !== 'customer') {
      return error(res, 'Access denied.', [
        {
          field:   'role',
          message: 'Only customers can place orders.',
        },
      ], 403);
    }

    const userId = session.userId;
    const {
      shippingAddress,
      paymentMode,
      useCartCoupon = true,
    } = req.body;

    const errors = [];

    // ── Validate shipping address ──────────────────────
    if (!shippingAddress) {
      return error(res, 'Shipping address is required.', [
        {
          field:   'shippingAddress',
          message: 'Please provide a shipping address.',
        },
      ], 400);
    }

    const {
      fullName,
      phone,
      line1,
      city,
      state,
      pin,
    } = shippingAddress;

    if (isBlank(fullName)) {
      errors.push({
        field:   'shippingAddress.fullName',
        message: 'Recipient name is required.',
      });
    } else if (fullName.trim().length < 3) {
      errors.push({
        field:   'shippingAddress.fullName',
        message: 'Recipient name must be at least 3 characters.',
      });
    }

    if (isBlank(phone)) {
      errors.push({
        field:   'shippingAddress.phone',
        message: 'Contact phone number is required.',
      });
    } else if (!isValidMobile(phone)) {
      errors.push({
        field:   'shippingAddress.phone',
        message: 'Phone must be a valid 10-digit mobile number.',
      });
    }

    if (isBlank(line1)) {
      errors.push({
        field:   'shippingAddress.line1',
        message: 'Street address is required.',
      });
    } else if (!isValidAddress(line1)) {
      errors.push({
        field:   'shippingAddress.line1',
        message: 'Please enter a complete address (minimum 10 characters).',
      });
    }

    if (isBlank(city)) {
      errors.push({
        field:   'shippingAddress.city',
        message: 'City is required.',
      });
    }

    if (isBlank(state)) {
      errors.push({
        field:   'shippingAddress.state',
        message: 'State is required.',
      });
    }

    if (isBlank(pin)) {
      errors.push({
        field:   'shippingAddress.pin',
        message: 'PIN code is required.',
      });
    } else if (!isValidPin(pin)) {
      errors.push({
        field:   'shippingAddress.pin',
        message: 'PIN code must be exactly 6 digits.',
      });
    }

    // ── Validate payment mode ──────────────────────────
    if (isBlank(paymentMode)) {
      errors.push({
        field:   'paymentMode',
        message: 'Payment mode is required.',
      });
    } else {
      const validModes = [
        'cod',
        'upi',
        'card',
        'netbanking',
        'wallet',
      ];
      if (!validModes.includes(paymentMode)) {
        errors.push({
          field:   'paymentMode',
          message: `Invalid payment mode. Choose from: ${validModes.join(', ')}.`,
        });
      }
    }

    if (errors.length > 0) {
      return error(
        res,
        'Please fix the errors below.',
        errors,
        400
      );
    }

    // ── Get user cart ──────────────────────────────────
    const cart = ecDb.carts[userId];

    if (!cart || cart.items.length === 0) {
      return error(res, 'Cart is empty.', [
        {
          field:   'cart',
          message: 'Your cart is empty. Add items before placing an order.',
        },
      ], 400);
    }

    // ── Stock validation for all items ─────────────────
    const stockErrors = [];
    const orderItems  = [];

    for (const cartItem of cart.items) {
      const product = ecDb.products.find(
        p => p.id === cartItem.productId
      );

      if (!product) {
        stockErrors.push({
          field:   'cart',
          message: `A product in your cart no longer exists. Please refresh your cart.`,
        });
        continue;
      }

      if (product.status !== 'active') {
        stockErrors.push({
          field:   'cart',
          message: `"${product.name}" is no longer available. Please remove it from your cart.`,
        });
        continue;
      }

      if (product.stock < cartItem.quantity) {
        stockErrors.push({
          field:   'cart',
          message: product.stock === 0
            ? `"${product.name}" is out of stock. Please remove it from your cart.`
            : `Only ${product.stock} unit(s) of "${product.name}" are available, but you have ${cartItem.quantity} in your cart.`,
        });
        continue;
      }

      orderItems.push({
        productId:   product.id,
        productName: product.name,
        sku:         product.sku,
        price:       product.price,
        quantity:    cartItem.quantity,
        subtotal:    product.price * cartItem.quantity,
      });
    }

    if (stockErrors.length > 0) {
      return error(
        res,
        'Some items in your cart have stock issues.',
        stockErrors,
        400
      );
    }

    // ── Calculate order totals ─────────────────────────
    const subtotal = orderItems.reduce(
      (s, i) => s + i.subtotal, 0
    );

    let couponCode     = null;
    let couponDiscount = 0;

    if (useCartCoupon && cart.couponCode) {
      couponCode     = cart.couponCode;
      couponDiscount = cart.couponDiscount || 0;

      // Re-validate coupon at order time
      const coupon = ecDb.coupons.find(
        c => c.code === couponCode
      );

      if (!coupon || coupon.status !== 'active') {
        couponCode     = null;
        couponDiscount = 0;
      }
    }

    const afterCoupon    = subtotal - couponDiscount;
    const shippingCharge = afterCoupon >= 500 ? 0 : 49;
    const tax            = parseFloat((afterCoupon * 0.18).toFixed(2));
    const totalAmount    = parseFloat(
      (afterCoupon + shippingCharge + tax).toFixed(2)
    );

    // ── Decrement stock atomically ─────────────────────
    // This is done before creating the order to prevent
    // overselling in concurrent requests
    for (const orderItem of orderItems) {
      const productIdx = ecDb.products.findIndex(
        p => p.id === orderItem.productId
      );
      if (productIdx !== -1) {
        ecDb.products[productIdx].stock -= orderItem.quantity;
      }
    }

    // ── Create order ───────────────────────────────────
    const now          = new Date().toISOString();
    const newOrderId   = ecDb.nextOrderId();
    const orderNumber  = ecDb.nextOrderNumber();

    const newOrder = {
      id:          newOrderId,
      userId,
      orderNumber,
      items:       orderItems,
      shippingAddress: {
        fullName: fullName.trim(),
        phone:    phone.trim(),
        line1:    line1.trim(),
        line2:    shippingAddress.line2
          ? shippingAddress.line2.trim()
          : '',
        city:     city.trim(),
        state:    state.trim(),
        pin:      pin.trim(),
      },
      subtotal:       parseFloat(subtotal.toFixed(2)),
      discount:       0,
      couponCode,
      couponDiscount: parseFloat(couponDiscount.toFixed(2)),
      shippingCharge,
      tax,
      totalAmount,
      paymentMode,
      paymentStatus:  paymentMode === 'cod' ? 'pending' : 'paid',
      status:         'pending',
      statusHistory:  [
        {
          status:    'pending',
          timestamp: now,
          note:      'Order placed successfully.',
        },
      ],
      deliveredAt: null,
      createdAt:   now,
      updatedAt:   now,
    };

    ecDb.orders.push(newOrder);

    // ── Increment coupon usage count ───────────────────
    if (couponCode) {
      const couponIdx = ecDb.coupons.findIndex(
        c => c.code === couponCode
      );
      if (couponIdx !== -1) {
        ecDb.coupons[couponIdx].usedCount++;
      }
    }

    // ── Clear the cart after successful order ──────────
    ecDb.carts[userId] = {
      userId,
      items:          [],
      couponCode:     null,
      couponDiscount: 0,
      updatedAt:      now,
    };

    return success(
      res,
      {
        orderId:     newOrderId,
        orderNumber,
        totalAmount,
        paymentMode,
        paymentStatus: newOrder.paymentStatus,
        itemCount:   orderItems.length,
        estimatedDelivery: '3-5 business days',
      },
      `Order ${orderNumber} placed successfully!`,
      201
    );
  }

  return methodNotAllowed(res);
}