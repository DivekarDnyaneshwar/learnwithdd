// ============================================================
// GET  /api/ecommerce/reviews — get reviews for a product
// POST /api/ecommerce/reviews — customer: add review
// BUG: 0 star rating allowed — intentional
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank, isValidRating } = require('../../../../lib/ecValidators');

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

  // ── GET — list reviews for a product ──────────────────
  if (req.method === 'GET') {
    const { productId, sort = 'newest' } = req.query;

    if (!productId) {
      return error(res, 'Product ID is required.', [
        {
          field:   'productId',
          message: 'Please provide a productId query parameter.',
        },
      ], 400);
    }

    // Check product exists
    const product = ecDb.products.find(
      p => p.id === productId.toUpperCase()
    );

    if (!product) {
      return error(res, 'Product not found.', [], 404);
    }

    let reviews = ecDb.reviews.filter(
      r => r.productId === productId.toUpperCase()
    );

    // Sort reviews
    switch (sort) {
      case 'highest':
        reviews.sort((a, b) => b.rating - a.rating);
        break;
      case 'lowest':
        reviews.sort((a, b) => a.rating - b.rating);
        break;
      case 'newest':
      default:
        reviews.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        break;
    }

    // Rating distribution
    const ratingDist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      if (ratingDist[r.rating] !== undefined) {
        ratingDist[r.rating]++;
      }
    });

    const avgRating = reviews.length > 0
      ? parseFloat(
          (
            reviews.reduce((s, r) => s + r.rating, 0) /
            reviews.length
          ).toFixed(1)
        )
      : 0;

    return success(res, {
      reviews,
      total:      reviews.length,
      avgRating,
      ratingDist,
    }, 'Reviews retrieved.');
  }

  // ── POST — add review ──────────────────────────────────
  if (req.method === 'POST') {
    const session = getSession(req);

    if (!session) {
      return error(res, 'Unauthorized. Please log in.', [], 401);
    }

    if (session.role !== 'customer') {
      return error(res, 'Access denied.', [
        {
          field:   'role',
          message: 'Only customers can write reviews.',
        },
      ], 403);
    }

    const { productId, rating, title, body } = req.body;
    const errors = [];

    // ── Required field checks ──────────────────────────
    if (isBlank(productId)) {
      errors.push({
        field:   'productId',
        message: 'Product ID is required.',
      });
    }

    if (rating === undefined || rating === null || rating === '') {
      errors.push({
        field:   'rating',
        message: 'Rating is required.',
      });
    }

    if (isBlank(title)) {
      errors.push({
        field:   'title',
        message: 'Review title is required.',
      });
    }

    if (isBlank(body)) {
      errors.push({
        field:   'body',
        message: 'Review content is required.',
      });
    }

    if (errors.length > 0) {
      return error(
        res,
        'Please fill in all required fields.',
        errors,
        400
      );
    }

    // ── Rating validation ──────────────────────────────
    // BUG: isValidRating allows 0 — intentional
    if (!isValidRating(rating)) {
      return error(res, 'Invalid rating.', [
        {
          field:   'rating',
          message: 'Rating must be between 0 and 5.',
        },
      ], 400);
    }

    // ── Title length ───────────────────────────────────
    if (title.trim().length < 5) {
      return error(res, 'Title too short.', [
        {
          field:   'title',
          message: 'Review title must be at least 5 characters.',
        },
      ], 400);
    }

    if (title.trim().length > 100) {
      return error(res, 'Title too long.', [
        {
          field:   'title',
          message: 'Review title cannot exceed 100 characters.',
        },
      ], 400);
    }

    // ── Body length ────────────────────────────────────
    if (body.trim().length < 10) {
      return error(res, 'Review too short.', [
        {
          field:   'body',
          message: 'Review must be at least 10 characters.',
        },
      ], 400);
    }

    if (body.trim().length > 1000) {
      return error(res, 'Review too long.', [
        {
          field:   'body',
          message: 'Review cannot exceed 1000 characters.',
        },
      ], 400);
    }

    // ── Product must exist ─────────────────────────────
    const product = ecDb.products.find(
      p => p.id === productId.toUpperCase()
    );

    if (!product) {
      return error(res, 'Product not found.', [
        {
          field:   'productId',
          message: `Product ${productId} does not exist.`,
        },
      ], 404);
    }

    // ── Customer must have purchased the product ───────
    const hasPurchased = ecDb.orders.some(
      o =>
        o.userId === session.userId &&
        ['delivered', 'completed'].includes(o.status) &&
        o.items.some(i => i.productId === product.id)
    );

    if (!hasPurchased) {
      return error(res, 'Purchase required.', [
        {
          field:   'productId',
          message: 'You can only review products you have purchased and received.',
        },
      ], 403);
    }

    // ── One review per product per customer ────────────
    const existingReview = ecDb.reviews.find(
      r =>
        r.productId === product.id &&
        r.userId    === session.userId
    );

    if (existingReview) {
      return error(res, 'Already reviewed.', [
        {
          field:   'productId',
          message: 'You have already reviewed this product.',
        },
      ], 409);
    }

    // ── Create review ──────────────────────────────────
    const user = ecDb.users.find(u => u.id === session.userId);

    const newReview = {
      id:        ecDb.nextReviewId(),
      productId: product.id,
      userId:    session.userId,
      userName:  user ? user.fullName : 'Customer',
      rating:    parseInt(rating),
      title:     title.trim(),
      body:      body.trim(),
      createdAt: new Date().toISOString(),
    };

    ecDb.reviews.push(newReview);

    // ── Update product average rating ──────────────────
    const productReviews = ecDb.reviews.filter(
      r => r.productId === product.id
    );

    const newAvgRating = parseFloat(
      (
        productReviews.reduce((s, r) => s + r.rating, 0) /
        productReviews.length
      ).toFixed(1)
    );

    const productIdx = ecDb.products.findIndex(
      p => p.id === product.id
    );

    if (productIdx !== -1) {
      ecDb.products[productIdx].rating      = newAvgRating;
      ecDb.products[productIdx].reviewCount = productReviews.length;
    }

    return success(
      res,
      {
        reviewId:  newReview.id,
        productId: product.id,
        rating:    newReview.rating,
      },
      'Review submitted successfully. Thank you for your feedback!',
      201
    );
  }

  return methodNotAllowed(res);
}