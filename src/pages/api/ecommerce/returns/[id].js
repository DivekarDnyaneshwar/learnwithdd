// ============================================================
// GET /api/ecommerce/returns/[id] — get single return detail
// PUT /api/ecommerce/returns/[id] — admin: approve or reject
// Stock restored on approval
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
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

export default function handler(req, res) {
  const session = getSession(req);

  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  const { id } = req.query;

  // ── Find return request ────────────────────────────────
  const returnIdx = ecDb.returns.findIndex(
    r => r.id === id.toUpperCase()
  );

  if (returnIdx === -1) {
    return notFound(res, `Return request ${id} not found.`);
  }

  const returnReq = ecDb.returns[returnIdx];

  // ── Ownership check for customers ──────────────────────
  if (
    session.role === 'customer' &&
    returnReq.userId !== session.userId
  ) {
    return error(
      res,
      'Access denied.',
      [
        {
          field:   'returnId',
          message: 'You do not have permission to view this return.',
        },
      ],
      403
    );
  }

  // ── GET — return detail ────────────────────────────────
  if (req.method === 'GET') {
    const order = ecDb.orders.find(
      o => o.id === returnReq.orderId
    );
    const user = ecDb.users.find(
      u => u.id === returnReq.userId
    );

    return success(res, {
      ...returnReq,
      orderNumber:   order ? order.orderNumber  : 'Unknown',
      totalAmount:   order ? order.totalAmount  : 0,
      paymentMode:   order ? order.paymentMode  : 'Unknown',
      customerName:  user  ? user.fullName      : 'Unknown',
      customerEmail: user  ? user.email         : 'Unknown',
    }, 'Return request retrieved.');
  }

  // ── PUT — admin: approve or reject ─────────────────────
  if (req.method === 'PUT') {

    // Only admin can update return status
    if (session.role !== 'admin') {
      return error(
        res,
        'Access denied.',
        [
          {
            field:   'role',
            message: 'Only admins can approve or reject returns.',
          },
        ],
        403
      );
    }

    const { status, adminRemarks } = req.body;

    // ── Status is required ─────────────────────────────
    if (isBlank(status)) {
      return error(res, 'Status is required.', [
        {
          field:   'status',
          message: 'Please provide a status: approved or rejected.',
        },
      ], 400);
    }

    // ── Valid status values ────────────────────────────
    const validStatuses = [
      'approved',
      'rejected',
      'refund_initiated',
      'refunded',
    ];

    if (!validStatuses.includes(status)) {
      return error(res, 'Invalid status.', [
        {
          field:   'status',
          message: `Status must be one of: ${validStatuses.join(', ')}.`,
        },
      ], 400);
    }

    // ── Cannot update already finalized return ─────────
    const finalStatuses = ['refunded', 'rejected'];

    if (finalStatuses.includes(returnReq.status)) {
      return error(res, 'Return already finalized.', [
        {
          field:   'status',
          message: `This return has already been ${returnReq.status} and cannot be updated.`,
        },
      ], 400);
    }

    // ── Admin remarks required for rejection ───────────
    if (status === 'rejected' && isBlank(adminRemarks)) {
      return error(res, 'Remarks required for rejection.', [
        {
          field:   'adminRemarks',
          message: 'Please provide a reason for rejecting this return request.',
        },
      ], 400);
    }

    const now = new Date().toISOString();

    // ── Update return request ──────────────────────────
    ecDb.returns[returnIdx].status      = status;
    ecDb.returns[returnIdx].updatedAt   = now;
    ecDb.returns[returnIdx].reviewedBy  = session.name;
    ecDb.returns[returnIdx].reviewedAt  = now;

    if (adminRemarks && !isBlank(adminRemarks)) {
      ecDb.returns[returnIdx].adminRemarks = adminRemarks.trim();
    }

    // ── Restore stock on approval ──────────────────────
    if (status === 'approved') {
      for (const item of returnReq.items) {
        const productIdx = ecDb.products.findIndex(
          p => p.id === item.productId
        );

        if (productIdx !== -1) {
          ecDb.products[productIdx].stock += item.quantity;
        }
      }

      // Update order status to reflect return
      const orderIdx = ecDb.orders.findIndex(
        o => o.id === returnReq.orderId
      );

      if (orderIdx !== -1) {
        ecDb.orders[orderIdx].statusHistory.push({
          status:    'return_approved',
          timestamp: now,
          note:      `Return request ${returnReq.id} approved. Refund of ₹${returnReq.refundAmount.toLocaleString('en-IN')} to be processed.`,
          updatedBy: session.name,
        });
      }
    }

    // ── Set refund initiated status ────────────────────
    if (status === 'refund_initiated') {
      ecDb.returns[returnIdx].refundInitiatedAt = now;
    }

    // ── Set refunded status ────────────────────────────
    if (status === 'refunded') {
      ecDb.returns[returnIdx].refundedAt = now;

      // Update order status
      const orderIdx = ecDb.orders.findIndex(
        o => o.id === returnReq.orderId
      );

      if (orderIdx !== -1) {
        ecDb.orders[orderIdx].statusHistory.push({
          status:    'refunded',
          timestamp: now,
          note:      `Refund of ₹${returnReq.refundAmount.toLocaleString('en-IN')} processed successfully.`,
          updatedBy: session.name,
        });
      }
    }

    // ── Build response message ─────────────────────────
    const messages = {
      approved:          `Return request ${returnReq.id} approved. Stock restored.`,
      rejected:          `Return request ${returnReq.id} rejected.`,
      refund_initiated:  `Refund of ₹${returnReq.refundAmount.toLocaleString('en-IN')} initiated.`,
      refunded:          `Refund of ₹${returnReq.refundAmount.toLocaleString('en-IN')} completed.`,
    };

    return success(
      res,
      {
        returnId:     returnReq.id,
        orderId:      returnReq.orderId,
        status,
        adminRemarks: ecDb.returns[returnIdx].adminRemarks || '',
        updatedAt:    now,
      },
      messages[status]
    );
  }

  return methodNotAllowed(res);
}