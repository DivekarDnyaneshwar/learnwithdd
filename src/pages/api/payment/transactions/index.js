// ============================================================
// GET  /api/payment/transactions — list with filters
// POST /api/payment/transactions — create new transaction
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank,
  isValidAmount,
  isValidCurrency,
  isValidPaymentMethod,
  getFraudRisk,
  calculateGatewayFee,
} = require('../../../../lib/pgValidators');
const { calculateGatewayFee: calcFee } = require('../../../../lib/pgPermissions');

// ── Auth helper ────────────────────────────────────────────
function getSession(req) {
  const token = req.headers['x-auth-token'];
  if (!token) return null;
  const session = pgDb.sessions[token];
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    delete pgDb.sessions[token];
    return null;
  }
  return session;
}

// ── Enrich transaction ──────────────────────────────────────
function enrichTransaction(txn) {
  const merchant = pgDb.users.find(u => u.id === txn.merchantId);
  const refund   = pgDb.refunds.find(r => r.transactionId === txn.id);
  return {
    ...txn,
    merchantName:     merchant ? merchant.businessName : 'Unknown',
    merchantEmail:    merchant ? merchant.email        : 'Unknown',
    fraudRisk:        getFraudRisk(txn.fraudScore),
    refundDetails:    refund || null,
    canRefund:        txn.status === 'success' &&
                      txn.refundStatus !== 'refunded' &&
                      !pgDb.refunds.find(
                        r => r.transactionId === txn.id &&
                             r.status === 'pending'
                      ),
  };
}

export default function handler(req, res) {
  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  // ── GET — list transactions ────────────────────────────
  if (req.method === 'GET') {
    const {
      status,
      method,
      merchantId,
      search,
      flagged,
      dateFrom,
      dateTo,
      minAmount,
      maxAmount,
      sort    = 'newest',
      page    = 1,
      limit   = 15,
    } = req.query;

    let transactions = [...pgDb.transactions];

    // Merchant sees only their own
    if (session.role === 'merchant') {
      transactions = transactions.filter(
        t => t.merchantId === session.userId
      );
    }

    // Admin can filter by merchant
    if (session.role === 'admin' && merchantId) {
      transactions = transactions.filter(
        t => t.merchantId === merchantId
      );
    }

    // Filter by status
    if (status && status !== 'all') {
      transactions = transactions.filter(t => t.status === status);
    }

    // Filter by method
    if (method && method !== 'all') {
      transactions = transactions.filter(t => t.method === method);
    }

    // Filter by flagged
    if (flagged === 'true') {
      transactions = transactions.filter(t => t.flagged === true);
    }

    // Filter by date range
    if (dateFrom) {
      transactions = transactions.filter(
        t => new Date(t.createdAt) >= new Date(dateFrom)
      );
    }
    if (dateTo) {
      transactions = transactions.filter(
        t => new Date(t.createdAt) <= new Date(dateTo + 'T23:59:59.999Z')
      );
    }

    // Filter by amount range
    if (minAmount) {
      transactions = transactions.filter(
        t => t.amount >= parseFloat(minAmount)
      );
    }
    if (maxAmount) {
      transactions = transactions.filter(
        t => t.amount <= parseFloat(maxAmount)
      );
    }

    // Search by order ID, gateway ref, customer name/email
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      transactions = transactions.filter(
        t =>
          t.orderId.toLowerCase().includes(q)          ||
          t.gatewayRef.toLowerCase().includes(q)        ||
          t.customerName.toLowerCase().includes(q)      ||
          t.customerEmail.toLowerCase().includes(q)     ||
          t.id.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (sort) {
      case 'oldest':
        transactions.sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
        break;
      case 'amount_high':
        transactions.sort((a, b) => b.amount - a.amount);
        break;
      case 'amount_low':
        transactions.sort((a, b) => a.amount - b.amount);
        break;
      case 'fraud_high':
        transactions.sort((a, b) => b.fraudScore - a.fraudScore);
        break;
      case 'newest':
      default:
        transactions.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    // Pagination
    const pageNum    = parseInt(page);
    const limitNum   = parseInt(limit);
    const total      = transactions.length;
    const totalPages = Math.ceil(total / limitNum);
    const startIdx   = (pageNum - 1) * limitNum;
    const paginated  = transactions
      .slice(startIdx, startIdx + limitNum)
      .map(enrichTransaction);

    // Summary stats for filtered results
    const summary = {
      total,
      totalAmount:   transactions
        .filter(t => t.status === 'success')
        .reduce((s, t) => s + t.amount, 0),
      successCount:  transactions.filter(t => t.status === 'success').length,
      failedCount:   transactions.filter(t => t.status === 'failed').length,
      pendingCount:  transactions.filter(t => t.status === 'pending').length,
      flaggedCount:  transactions.filter(t => t.flagged).length,
      refundedCount: transactions.filter(
        t => t.refundStatus === 'refunded' || t.refundStatus === 'partial_refund'
      ).length,
    };

    return success(res, {
      transactions: paginated,
      summary,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages,
        hasNext:    pageNum < totalPages,
        hasPrev:    pageNum > 1,
      },
    }, 'Transactions retrieved.');
  }

  // ── POST — create new transaction ──────────────────────
  if (req.method === 'POST') {
    if (session.role !== 'merchant') {
      return error(res, 'Access denied.', [
        { field: 'role', message: 'Only merchants can create transactions.' },
      ], 403);
    }

    const {
      orderId,
      amount,
      currency     = 'INR',
      method,
      customerName,
      customerEmail,
      customerPhone,
      description,
      metadata,
    } = req.body;

    const errors = [];

    if (isBlank(orderId))       errors.push({ field: 'orderId',       message: 'Order ID is required.'         });
    if (isBlank(amount))        errors.push({ field: 'amount',        message: 'Amount is required.'            });
    if (isBlank(method))        errors.push({ field: 'method',        message: 'Payment method is required.'   });
    if (isBlank(customerName))  errors.push({ field: 'customerName',  message: 'Customer name is required.'    });
    if (isBlank(customerEmail)) errors.push({ field: 'customerEmail', message: 'Customer email is required.'   });
    if (isBlank(description))   errors.push({ field: 'description',   message: 'Description is required.'      });

    if (errors.length > 0) {
      return error(res, 'Please fill in all required fields.', errors, 400);
    }

    // BUG: allows 0 amount — intentional
    if (!isValidAmount(amount)) {
      return error(res, 'Invalid amount.', [
        { field: 'amount', message: 'Amount must be between 0 and ₹1,00,00,000.' },
      ], 400);
    }

    if (!isValidCurrency(currency)) {
      return error(res, 'Invalid currency.', [
        { field: 'currency', message: 'Supported currencies: INR, USD, EUR, GBP, AED, SGD.' },
      ], 400);
    }

    if (!isValidPaymentMethod(method)) {
      return error(res, 'Invalid payment method.', [
        { field: 'method', message: 'Supported methods: card, upi, netbanking, wallet, emi, paylater.' },
      ], 400);
    }

    // Check for duplicate orderId for this merchant
    const dupOrder = pgDb.transactions.find(
      t => t.merchantId === session.userId &&
           t.orderId === orderId.trim() &&
           t.status !== 'failed'
    );
    if (dupOrder) {
      return error(res, 'Duplicate order.', [
        { field: 'orderId', message: `Order ${orderId} already has a transaction: ${dupOrder.id}.` },
      ], 409);
    }

    // Simulate fraud score
    const amtNum      = parseFloat(amount);
    let   fraudScore  = Math.floor(Math.random() * 30);
    if (amtNum > 20000)  fraudScore += 40;
    if (amtNum > 50000)  fraudScore += 30;
    if (method === 'card') fraudScore += 10;
    fraudScore = Math.min(99, fraudScore);

    const flagged    = fraudScore >= 70;
    const flagReason = flagged
      ? amtNum > 50000
        ? 'Unusually large transaction amount'
        : amtNum > 20000
          ? 'High value transaction from new merchant'
          : 'High fraud score detected'
      : null;

    // Simulate payment status
    const rand   = Math.random();
    const status = rand < 0.85 ? 'success' : rand < 0.95 ? 'failed' : 'pending';

    const now          = new Date().toISOString();
    const newTxnId     = pgDb.nextTransactionId();
    const gatewayRef   = pgDb.generateGatewayRef();

    const newTxn = {
      id:              newTxnId,
      merchantId:      session.userId,
      orderId:         orderId.trim(),
      amount:          amtNum,
      currency:        currency.toUpperCase(),
      method:          method.toLowerCase(),
      status,
      gatewayRef,
      customerName:    customerName.trim(),
      customerEmail:   customerEmail.trim(),
      customerPhone:   customerPhone ? customerPhone.trim() : '',
      description:     description.trim(),
      metadata:        metadata || {},
      ipAddress:       req.headers['x-forwarded-for'] || '0.0.0.0',
      deviceType:      'api',
      fraudScore,
      flagged,
      flagReason,
      failureReason:   status === 'failed' ? 'Payment declined by bank' : null,
      refundStatus:    null,
      refundAmount:    0,
      settlementId:    null,
      settlementStatus:status === 'success' ? 'awaiting_settlement' : 'not_applicable',
      createdAt:       now,
      updatedAt:       now,
    };

    pgDb.transactions.push(newTxn);

    // Auto-create fraud alert if flagged
    if (flagged) {
      pgDb.fraudAlerts.push({
        id:            pgDb.nextFraudAlertId(),
        transactionId: newTxnId,
        merchantId:    session.userId,
        fraudScore,
        alertType:     amtNum > 50000
          ? 'unusually_large_amount'
          : 'high_fraud_score',
        severity:      fraudScore >= 80 ? 'critical' : fraudScore >= 70 ? 'high' : 'medium',
        description:   flagReason,
        status:        'open',
        reviewedBy:    null,
        reviewedAt:    null,
        resolution:    null,
        createdAt:     now,
      });
    }

    return success(res, {
      transactionId: newTxnId,
      orderId:       orderId.trim(),
      amount:        amtNum,
      currency:      currency.toUpperCase(),
      status,
      gatewayRef,
      fraudScore,
      flagged,
    }, `Transaction ${newTxnId} created with status: ${status}.`, 201);
  }

  return methodNotAllowed(res);
}