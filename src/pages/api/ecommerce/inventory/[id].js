// ============================================================
// PUT /api/ecommerce/inventory/[id] — admin: update stock
// BUG: stock can be set to negative via direct input
// Requires reason for audit trail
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
  if (req.method !== 'PUT') return methodNotAllowed(res);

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
          message: 'Only admins can update inventory.',
        },
      ],
      403
    );
  }

  const { id } = req.query;

  // ── Find product ───────────────────────────────────────
  const productIdx = ecDb.products.findIndex(
    p => p.id === id.toUpperCase()
  );

  if (productIdx === -1) {
    return notFound(res, `Product ${id} not found.`);
  }

  const product = ecDb.products[productIdx];

  const {
    stock,
    reason,
    adjustmentType = 'set',
  } = req.body;

  const errors = [];

  // ── Stock value required ───────────────────────────────
  if (stock === undefined || stock === null || stock === '') {
    errors.push({
      field:   'stock',
      message: 'Stock value is required.',
    });
  }

  // ── Reason required ────────────────────────────────────
  if (isBlank(reason)) {
    errors.push({
      field:   'reason',
      message: 'Reason for stock update is required for audit trail.',
    });
  } else if (reason.trim().length < 5) {
    errors.push({
      field:   'reason',
      message: 'Please provide a meaningful reason (minimum 5 characters).',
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

  const stockValue = parseInt(stock);

  // ── Stock value must be a number ───────────────────────
  if (isNaN(stockValue)) {
    return error(res, 'Invalid stock value.', [
      {
        field:   'stock',
        message: 'Stock must be a whole number.',
      },
    ], 400);
  }

  // ── Validate adjustment type ───────────────────────────
  const validTypes = ['set', 'add', 'subtract'];
  if (!validTypes.includes(adjustmentType)) {
    return error(res, 'Invalid adjustment type.', [
      {
        field:   'adjustmentType',
        message: `Adjustment type must be one of: ${validTypes.join(', ')}.`,
      },
    ], 400);
  }

  const previousStock = product.stock;
  let newStock        = previousStock;

  // ── Calculate new stock based on adjustment type ───────
  switch (adjustmentType) {
    case 'set':
      // BUG: negative stock allowed via direct set — intentional
      // Real app: if (stockValue < 0) return error(...)
      newStock = stockValue;
      break;

    case 'add':
      if (stockValue <= 0) {
        return error(res, 'Invalid add value.', [
          {
            field:   'stock',
            message: 'Value to add must be greater than 0.',
          },
        ], 400);
      }
      newStock = previousStock + stockValue;
      break;

    case 'subtract':
      if (stockValue <= 0) {
        return error(res, 'Invalid subtract value.', [
          {
            field:   'stock',
            message: 'Value to subtract must be greater than 0.',
          },
        ], 400);
      }
      if (stockValue > previousStock) {
        return error(res, 'Insufficient stock.', [
          {
            field:   'stock',
            message: `Cannot subtract ${stockValue} from current stock of ${previousStock}.`,
          },
        ], 400);
      }
      newStock = previousStock - stockValue;
      break;
  }

  // ── Upper limit check ──────────────────────────────────
  if (newStock > 10000) {
    return error(res, 'Stock limit exceeded.', [
      {
        field:   'stock',
        message: 'Stock cannot exceed 10,000 units.',
      },
    ], 400);
  }

  // ── Update stock ───────────────────────────────────────
  ecDb.products[productIdx].stock     = newStock;
  ecDb.products[productIdx].updatedAt = new Date().toISOString();

  // ── Log audit entry ────────────────────────────────────
  if (!ecDb.products[productIdx].stockHistory) {
    ecDb.products[productIdx].stockHistory = [];
  }

  ecDb.products[productIdx].stockHistory.push({
    previousStock,
    newStock,
    adjustmentType,
    adjustmentValue: stockValue,
    reason:          reason.trim(),
    updatedBy:       session.name,
    updatedAt:       new Date().toISOString(),
  });

  return success(
    res,
    {
      productId:      product.id,
      name:           product.name,
      sku:            product.sku,
      previousStock,
      newStock,
      adjustmentType,
      reason:         reason.trim(),
    },
    `Stock for "${product.name}" updated from ${previousStock} to ${newStock}.`
  );
}