// ============================================================
// GET  /api/ecommerce/orders/[id] — get single order detail
// PUT  /api/ecommerce/orders/[id] — admin: update order status
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');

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

// ── Valid status transitions ───────────────────────────────
const STATUS_TRANSITIONS = {
  pending:    ['processing', 'cancelled'],
  processing: ['shipped',    'cancelled'],
  shipped:    ['delivered'],
  delivered:  ['completed'],
  completed:  [],
  cancelled:  [],
};

export default function handler(req, res) {
  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const { id } = req.query;

  // ── Find order ─────────────────────────────────────────
  const orderIdx = ecDb.orders.findIndex(
    o => o.id === id.toUpperCase()
  );

  if (orderIdx === -1) {
    return notFound(res, `Order ${id} not found.`);
  }

  const order = ecDb.orders[orderIdx];

  // ── Ownership check for customers ──────────────────────
  if (
    session.role === 'customer' &&
    order.userId !== session.userId
  ) {
    return error(
      res,
      'Access denied.',
      [
        {
          field:   'orderId',
          message: 'You do not have permission to view this order.',
        },
      ],
      403
    );
  }

  // ── GET — order detail ─────────────────────────────────
  if (req.method === 'GET') {
    const user = ecDb.users.find(u => u.id === order.userId);

    // Enrich items with current product info
    const enrichedItems = order.items.map(item => {
      const product = ecDb.products.find(
        p => p.id === item.productId
      );
      return {
        ...item,
        image:         product ? product.images[0]    : '📦',
        currentPrice:  product ? product.price        : item.price,
        currentStock:  product ? product.stock        : 0,
        productStatus: product ? product.status       : 'unknown',
        brand:         product ? product.brand        : '',
      };
    });

    // Check if order is returnable
    const isReturnable =
      order.status === 'delivered' &&
      order.deliveredAt !== null &&
      (Date.now() - new Date(order.deliveredAt).getTime()) <=
        7 * 24 * 60 * 60 * 1000; // 7 days

    // Check if order is cancellable
    const isCancellable = ['pending', 'processing'].includes(
      order.status
    );

    // Get existing return if any
    const existingReturn = ecDb.returns.find(
      r => r.orderId === order.id
    );

    return success(res, {
      id:             order.id,
      orderNumber:    order.orderNumber,
      status:         order.status,
      paymentMode:    order.paymentMode,
      paymentStatus:  order.paymentStatus,
      items:          enrichedItems,
      shippingAddress:order.shippingAddress,
      subtotal:       order.subtotal,
      discount:       order.discount,
      couponCode:     order.couponCode,
      couponDiscount: order.couponDiscount,
      shippingCharge: order.shippingCharge,
      tax:            order.tax,
      totalAmount:    order.totalAmount,
      statusHistory:  order.statusHistory,
      deliveredAt:    order.deliveredAt,
      isReturnable,
      isCancellable,
      existingReturn: existingReturn || null,
      customer: user
        ? {
            name:  user.fullName,
            email: user.email,
          }
        : null,
      createdAt:  order.createdAt,
      updatedAt:  order.updatedAt,
    }, 'Order retrieved.');
  }

  // ── PUT — admin: update order status ───────────────────
  if (req.method === 'PUT') {

    if (session.role !== 'admin') {
      return error(
        res,
        'Access denied.',
        [
          {
            field:   'role',
            message: 'Only admins can update order status.',
          },
        ],
        403
      );
    }

    const { status, note, trackingNumber } = req.body;

    // Status is required
    if (!status) {
      return error(res, 'Status is required.', [
        {
          field:   'status',
          message: 'Please provide a status to update.',
        },
      ], 400);
    }

    // Validate status value
    const allStatuses = [
      'pending',
      'processing',
      'shipped',
      'delivered',
      'completed',
      'cancelled',
    ];

    if (!allStatuses.includes(status)) {
      return error(res, 'Invalid status.', [
        {
          field:   'status',
          message: `Status must be one of: ${allStatuses.join(', ')}.`,
        },
      ], 400);
    }

    // Validate transition
    const allowedNext = STATUS_TRANSITIONS[order.status];

    if (!allowedNext.includes(status)) {
      return error(res, 'Invalid status transition.', [
        {
          field:   'status',
          message: `Cannot change status from "${order.status}" to "${status}". Allowed transitions: ${allowedNext.join(', ') || 'none'}.`,
        },
      ], 400);
    }

    const now = new Date().toISOString();

    // Update order
    ecDb.orders[orderIdx].status    = status;
    ecDb.orders[orderIdx].updatedAt = now;

    // Track delivery timestamp
    if (status === 'delivered') {
      ecDb.orders[orderIdx].deliveredAt = now;
    }

    // Add tracking number if provided
    if (trackingNumber && status === 'shipped') {
      ecDb.orders[orderIdx].trackingNumber = trackingNumber.trim();
    }

    // Append to status history
    ecDb.orders[orderIdx].statusHistory.push({
      status,
      timestamp: now,
      note:      note
        ? note.trim()
        : `Order ${status} by admin.`,
      updatedBy: session.name,
    });

    // If cancelled — restore stock
    if (status === 'cancelled') {
      for (const item of order.items) {
        const productIdx = ecDb.products.findIndex(
          p => p.id === item.productId
        );
        if (productIdx !== -1) {
          ecDb.products[productIdx].stock += item.quantity;
        }
      }
    }

    return success(
      res,
      {
        orderId:     order.id,
        orderNumber: order.orderNumber,
        status,
        updatedAt:   now,
      },
      `Order ${order.orderNumber} updated to "${status}".`
    );
  }

  return methodNotAllowed(res);
}