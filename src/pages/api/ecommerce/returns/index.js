// ============================================================
// GET  /api/ecommerce/returns — list returns
// POST /api/ecommerce/returns — request a return
// 7-day return window from delivery date
// BUG: return after 7 days accepted in UI — intentional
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

// ── Enrich return with order and user details ──────────────
function enrichReturn(returnReq) {
  const order = ecDb.orders.find(o => o.id === returnReq.orderId);
  const user  = ecDb.users.find(u => u.id === returnReq.userId);

  return {
    ...returnReq,
    orderNumber:   order ? order.orderNumber  : 'Unknown',
    totalAmount:   order ? order.totalAmount  : 0,
    customerName:  user  ? user.fullName      : 'Unknown',
    customerEmail: user  ? user.email         : 'Unknown',
  };
}

export default function handler(req, res) {
  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  // ── GET — list returns ─────────────────────────────────
  if (req.method === 'GET') {
    const { status, page = 1, limit = 10 } = req.query;

    let returns = [...ecDb.returns];

    // Customer sees only their own returns
    if (session.role === 'customer') {
      returns = returns.filter(r => r.userId === session.userId);
    }

    // Filter by status
    if (status && status !== 'all') {
      returns = returns.filter(r => r.status === status);
    }

    // Sort newest first
    returns.sort(
      (a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)
    );

    // Pagination
    const pageNum    = parseInt(page);
    const limitNum   = parseInt(limit);
    const total      = returns.length;
    const totalPages = Math.ceil(total / limitNum);
    const startIdx   = (pageNum - 1) * limitNum;
    const paginated  = returns
      .slice(startIdx, startIdx + limitNum)
      .map(enrichReturn);

    return success(res, {
      returns: paginated,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages,
        hasNext:    pageNum < totalPages,
        hasPrev:    pageNum > 1,
      },
    }, 'Returns retrieved.');
  }

  // ── POST — request a return ────────────────────────────
  if (req.method === 'POST') {

    // Only customers can request returns
    if (session.role !== 'customer') {
      return error(res, 'Access denied.', [
        {
          field:   'role',
          message: 'Only customers can request returns.',
        },
      ], 403);
    }

    const {
      orderId,
      items,
      reason,
      returnType = 'refund',
    } = req.body;

    const errors = [];

    // ── Required field checks ──────────────────────────
    if (isBlank(orderId)) {
      errors.push({
        field:   'orderId',
        message: 'Order ID is required.',
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      errors.push({
        field:   'items',
        message: 'Please select at least one item to return.',
      });
    }

    if (isBlank(reason)) {
      errors.push({
        field:   'reason',
        message: 'Return reason is required.',
      });
    } else if (reason.trim().length < 20) {
      errors.push({
        field:   'reason',
        message: 'Please provide a detailed reason (minimum 20 characters).',
      });
    } else if (reason.trim().length > 500) {
      errors.push({
        field:   'reason',
        message: 'Return reason cannot exceed 500 characters.',
      });
    }

    if (errors.length > 0) {
      return error(
        res,
        'Please fix the errors below.',
        errors,
        400
      );
    }

    // ── Find order ─────────────────────────────────────
    const order = ecDb.orders.find(
      o => o.id === orderId.toUpperCase()
    );

    if (!order) {
      return error(res, 'Order not found.', [
        {
          field:   'orderId',
          message: `Order ${orderId} does not exist.`,
        },
      ], 404);
    }

    // ── Ownership check ────────────────────────────────
    if (order.userId !== session.userId) {
      return error(res, 'Access denied.', [
        {
          field:   'orderId',
          message: 'You can only request returns for your own orders.',
        },
      ], 403);
    }

    // ── Order must be delivered ────────────────────────
    if (order.status !== 'delivered' && order.status !== 'completed') {
      return error(res, 'Return not allowed.', [
        {
          field:   'orderId',
          message: `Returns can only be requested for delivered orders. Current status: "${order.status}".`,
        },
      ], 400);
    }

    // ── 7-day return window check ──────────────────────
    // BUG: this check is correct on the API
    // but the frontend does not show a warning
    // when return window has passed — intentional
    if (order.deliveredAt) {
      const daysSinceDelivery = Math.floor(
        (Date.now() - new Date(order.deliveredAt).getTime()) /
        (1000 * 60 * 60 * 24)
      );

      if (daysSinceDelivery > 7) {
        return error(res, 'Return window expired.', [
          {
            field:   'orderId',
            message: `The 7-day return window has expired. This order was delivered ${daysSinceDelivery} days ago.`,
          },
        ], 400);
      }
    }

    // ── Check for duplicate return request ────────────
    const existingReturn = ecDb.returns.find(
      r => r.orderId === order.id
    );

    if (existingReturn) {
      return error(res, 'Return already requested.', [
        {
          field:   'orderId',
          message: `A return request (${existingReturn.id}) already exists for this order with status: "${existingReturn.status}".`,
        },
      ], 409);
    }

    // ── Validate return items ──────────────────────────
    const validReturnItems = [];

    for (const returnItem of items) {
      const orderItem = order.items.find(
        i => i.productId === returnItem.productId
      );

      if (!orderItem) {
        return error(res, 'Invalid return item.', [
          {
            field:   'items',
            message: `Product ${returnItem.productId} was not part of this order.`,
          },
        ], 400);
      }

      const returnQty = parseInt(returnItem.quantity) || 1;

      if (returnQty < 1 || returnQty > orderItem.quantity) {
        return error(res, 'Invalid return quantity.', [
          {
            field:   'items',
            message: `Return quantity for "${orderItem.productName}" must be between 1 and ${orderItem.quantity}.`,
          },
        ], 400);
      }

      validReturnItems.push({
        productId:   orderItem.productId,
        productName: orderItem.productName,
        quantity:    returnQty,
        price:       orderItem.price,
      });
    }

    // ── Validate return type ───────────────────────────
    const validReturnTypes = ['refund', 'exchange', 'store_credit'];
    if (!validReturnTypes.includes(returnType)) {
      return error(res, 'Invalid return type.', [
        {
          field:   'returnType',
          message: `Return type must be one of: ${validReturnTypes.join(', ')}.`,
        },
      ], 400);
    }

    // ── Calculate refund amount ────────────────────────
    const refundAmount = validReturnItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // ── Create return request ──────────────────────────
    const now = new Date().toISOString();

    const newReturn = {
      id:           ecDb.nextReturnId(),
      orderId:      order.id,
      userId:       session.userId,
      items:        validReturnItems,
      reason:       reason.trim(),
      returnType,
      refundAmount: parseFloat(refundAmount.toFixed(2)),
      status:       'requested',
      adminRemarks: '',
      requestedAt:  now,
      updatedAt:    now,
    };

    ecDb.returns.push(newReturn);

    return success(
      res,
      {
        returnId:     newReturn.id,
        orderId:      order.id,
        orderNumber:  order.orderNumber,
        refundAmount: newReturn.refundAmount,
        returnType,
        status:       'requested',
      },
      `Return request ${newReturn.id} submitted successfully. We will review it within 24-48 hours.`,
      201
    );
  }

  return methodNotAllowed(res);
}