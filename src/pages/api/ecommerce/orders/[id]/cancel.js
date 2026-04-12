// ============================================================
// POST /api/ecommerce/orders/[id]/cancel
// Customer or admin can cancel pending or processing orders
// Stock is restored on cancellation
// Cancellation reason is required
// ============================================================

const ecDb = require('../../../../../lib/ecommerceDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../../lib/response');
const { isBlank } = require('../../../../../lib/ecValidators');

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
  if (req.method !== 'POST') return methodNotAllowed(res);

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

  // ── Ownership check ────────────────────────────────────
  // Customer can only cancel their own orders
  // Admin can cancel any order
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
          message: 'You do not have permission to cancel this order.',
        },
      ],
      403
    );
  }

  // ── Check if order can be cancelled ────────────────────
  const cancellableStatuses = ['pending', 'processing'];

  if (!cancellableStatuses.includes(order.status)) {
    return error(
      res,
      'Order cannot be cancelled.',
      [
        {
          field:   'status',
          message: order.status === 'shipped'
            ? 'Order has already been shipped and cannot be cancelled. Please request a return after delivery.'
            : order.status === 'delivered' || order.status === 'completed'
              ? 'Order has already been delivered. Please raise a return request instead.'
              : `Order with status "${order.status}" cannot be cancelled.`,
        },
      ],
      400
    );
  }

  // ── Cancellation reason is required ────────────────────
  const { reason } = req.body;

  if (isBlank(reason)) {
    return error(
      res,
      'Cancellation reason is required.',
      [
        {
          field:   'reason',
          message: 'Please provide a reason for cancelling this order.',
        },
      ],
      400
    );
  }

  if (reason.trim().length < 10) {
    return error(
      res,
      'Reason too short.',
      [
        {
          field:   'reason',
          message: 'Please provide a detailed reason (minimum 10 characters).',
        },
      ],
      400
    );
  }

  if (reason.trim().length > 500) {
    return error(
      res,
      'Reason too long.',
      [
        {
          field:   'reason',
          message: 'Cancellation reason cannot exceed 500 characters.',
        },
      ],
      400
    );
  }

  const now = new Date().toISOString();

  // ── Update order status ────────────────────────────────
  ecDb.orders[orderIdx].status          = 'cancelled';
  ecDb.orders[orderIdx].cancelReason    = reason.trim();
  ecDb.orders[orderIdx].cancelledBy     = session.role;
  ecDb.orders[orderIdx].cancelledAt     = now;
  ecDb.orders[orderIdx].updatedAt       = now;

  // ── Append to status history ───────────────────────────
  ecDb.orders[orderIdx].statusHistory.push({
    status:    'cancelled',
    timestamp: now,
    note:      `Order cancelled by ${session.role}. Reason: ${reason.trim()}`,
    updatedBy: session.name,
  });

  // ── Restore stock for all items ────────────────────────
  for (const item of order.items) {
    const productIdx = ecDb.products.findIndex(
      p => p.id === item.productId
    );

    if (productIdx !== -1) {
      ecDb.products[productIdx].stock += item.quantity;
    }
  }

  // ── Handle payment refund note ─────────────────────────
  let refundMessage = '';

  if (order.paymentStatus === 'paid') {
    refundMessage = order.paymentMode === 'cod'
      ? 'No payment was collected for this order.'
      : `Refund of ₹${order.totalAmount.toLocaleString('en-IN')} will be processed within 5-7 business days.`;
  }

  return success(
    res,
    {
      orderId:       order.id,
      orderNumber:   order.orderNumber,
      status:        'cancelled',
      cancelReason:  reason.trim(),
      refundMessage,
      cancelledAt:   now,
    },
    `Order ${order.orderNumber} has been cancelled successfully. ${refundMessage}`
  );
}