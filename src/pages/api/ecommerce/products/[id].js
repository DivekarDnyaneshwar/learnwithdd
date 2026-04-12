// ============================================================
// GET    /api/ecommerce/products/[id] — get single product
// PUT    /api/ecommerce/products/[id] — admin: update product
// DELETE /api/ecommerce/products/[id] — admin: delete product
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');
const {
  isBlank,
  isValidPrice,
  isValidStock,
  isValidSku,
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

export default function handler(req, res) {
  const { id } = req.query;

  // ── Find product ───────────────────────────────────────
  const productIdx = ecDb.products.findIndex(
    p => p.id === id.toUpperCase()
  );

  if (productIdx === -1) {
    return notFound(res, `Product ${id} not found.`);
  }

  const product = ecDb.products[productIdx];

  // ── GET — single product detail ────────────────────────
  if (req.method === 'GET') {
    const category = ecDb.categories.find(
      c => c.id === product.categoryId
    );

    const reviews = ecDb.reviews
      .filter(r => r.productId === product.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Related products — same category, exclude current
    const related = ecDb.products
      .filter(p =>
        p.categoryId === product.categoryId &&
        p.id         !== product.id         &&
        p.status     === 'active'
      )
      .slice(0, 4)
      .map(p => ({
        id:            p.id,
        name:          p.name,
        price:         p.price,
        originalPrice: p.originalPrice,
        images:        p.images,
        rating:        p.rating,
        stock:         p.stock,
        stockStatus:   p.stock === 0
          ? 'out_of_stock'
          : p.stock <= 5
            ? 'low_stock'
            : 'in_stock',
      }));

    // Average rating from actual reviews
    const avgRating = reviews.length > 0
      ? parseFloat(
          (
            reviews.reduce((sum, r) => sum + r.rating, 0) /
            reviews.length
          ).toFixed(1)
        )
      : product.rating;

    // Rating distribution
    const ratingDist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      if (ratingDist[r.rating] !== undefined) {
        ratingDist[r.rating]++;
      }
    });

    return success(res, {
      id:            product.id,
      sku:           product.sku,
      name:          product.name,
      slug:          product.slug,
      category:      category ? category.name     : 'Uncategorised',
      categoryId:    product.categoryId,
      categorySlug:  category ? category.slug     : '',
      brand:         product.brand,
      description:   product.description,
      price:         product.price,
      originalPrice: product.originalPrice,
      discountPct:   Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      ),
      stock:         product.stock,
      stockStatus:   product.stock === 0
        ? 'out_of_stock'
        : product.stock <= 5
          ? 'low_stock'
          : 'in_stock',
      images:        product.images,
      rating:        avgRating,
      reviewCount:   reviews.length || product.reviewCount,
      ratingDist,
      featured:      product.featured,
      status:        product.status,
      tags:          product.tags,
      reviews,
      related,
      createdAt:     product.createdAt,
    }, 'Product retrieved.');
  }

  // ── PUT — admin: update product ────────────────────────
  if (req.method === 'PUT') {
    const session = getSession(req);

    if (!session) {
      return error(res, 'Unauthorized. Please log in.', [], 401);
    }

    if (session.role !== 'admin') {
      return error(res, 'Access denied.', [
        {
          field:   'role',
          message: 'Only admins can update products.',
        },
      ], 403);
    }

    const {
      name,
      sku,
      categoryId,
      description,
      price,
      originalPrice,
      stock,
      brand,
      tags,
      featured,
      status,
    } = req.body;

    const errors = [];

    // Validate only fields that are provided
    if (name !== undefined) {
      if (isBlank(name)) {
        errors.push({ field: 'name', message: 'Product name cannot be empty.' });
      } else if (name.trim().length < 3 || name.trim().length > 100) {
        errors.push({ field: 'name', message: 'Product name must be between 3 and 100 characters.' });
      }
    }

    if (sku !== undefined) {
      if (isBlank(sku)) {
        errors.push({ field: 'sku', message: 'SKU cannot be empty.' });
      } else if (!isValidSku(sku)) {
        errors.push({ field: 'sku', message: 'SKU must be 3-30 characters. Only uppercase letters, numbers and hyphens allowed.' });
      } else {
        // Check SKU uniqueness — exclude current product
        const skuExists = ecDb.products.find(
          p => p.sku.toUpperCase() === sku.trim().toUpperCase() &&
               p.id !== product.id
        );
        if (skuExists) {
          errors.push({ field: 'sku', message: `SKU "${sku}" is already used by another product.` });
        }
      }
    }

    if (description !== undefined) {
      if (isBlank(description)) {
        errors.push({ field: 'description', message: 'Description cannot be empty.' });
      } else if (description.trim().length < 10) {
        errors.push({ field: 'description', message: 'Description must be at least 10 characters.' });
      } else if (description.trim().length > 1000) {
        errors.push({ field: 'description', message: 'Description cannot exceed 1000 characters.' });
      }
    }

    if (price !== undefined && !isValidPrice(price)) {
      errors.push({ field: 'price', message: 'Price must be a positive number up to ₹10,00,000.' });
    }

    if (originalPrice !== undefined && !isValidPrice(originalPrice)) {
      errors.push({ field: 'originalPrice', message: 'Original price must be a positive number.' });
    }

    if (
      price        !== undefined &&
      originalPrice !== undefined &&
      parseFloat(originalPrice) < parseFloat(price)
    ) {
      errors.push({
        field:   'originalPrice',
        message: 'Original price must be greater than or equal to selling price.',
      });
    }

    if (stock !== undefined && !isValidStock(stock)) {
      errors.push({ field: 'stock', message: 'Stock must be a whole number between 0 and 10,000.' });
    }

    if (categoryId !== undefined) {
      const cat = ecDb.categories.find(c => c.id === categoryId);
      if (!cat) {
        errors.push({ field: 'categoryId', message: 'Selected category does not exist.' });
      }
    }

    const validStatuses = ['active', 'inactive', 'discontinued'];
    if (status !== undefined && !validStatuses.includes(status)) {
      errors.push({ field: 'status', message: 'Status must be active, inactive, or discontinued.' });
    }

    if (errors.length > 0) {
      return error(res, 'Please fix the errors below.', errors, 400);
    }

    // Apply updates
    const updated = { ...ecDb.products[productIdx] };

    if (name         !== undefined) updated.name         = name.trim();
    if (sku          !== undefined) updated.sku          = sku.trim().toUpperCase();
    if (categoryId   !== undefined) updated.categoryId   = categoryId;
    if (description  !== undefined) updated.description  = description.trim();
    if (price        !== undefined) updated.price        = parseFloat(price);
    if (originalPrice!== undefined) updated.originalPrice= parseFloat(originalPrice);
    if (stock        !== undefined) updated.stock        = parseInt(stock);
    if (brand        !== undefined) updated.brand        = brand.trim();
    if (tags         !== undefined) updated.tags         = Array.isArray(tags) ? tags : [];
    if (featured     !== undefined) updated.featured     = featured === true || featured === 'true';
    if (status       !== undefined) updated.status       = status;

    updated.updatedAt = new Date().toISOString();

    ecDb.products[productIdx] = updated;

    return success(
      res,
      {
        productId: updated.id,
        name:      updated.name,
        stock:     updated.stock,
        status:    updated.status,
      },
      `Product "${updated.name}" updated successfully.`
    );
  }

  // ── DELETE — admin: soft delete product ───────────────
  if (req.method === 'DELETE') {
    const session = getSession(req);

    if (!session) {
      return error(res, 'Unauthorized. Please log in.', [], 401);
    }

    if (session.role !== 'admin') {
      return error(res, 'Access denied.', [
        {
          field:   'role',
          message: 'Only admins can delete products.',
        },
      ], 403);
    }

    // Check if product has pending orders
    const pendingOrders = ecDb.orders.filter(
      o =>
        ['pending', 'processing', 'shipped'].includes(o.status) &&
        o.items.some(i => i.productId === product.id)
    );

    if (pendingOrders.length > 0) {
      return error(res, 'Cannot delete product.', [
        {
          field:   'productId',
          message: `This product has ${pendingOrders.length} active order(s). Mark it as inactive instead.`,
        },
      ], 400);
    }

    // Soft delete — mark as discontinued
    ecDb.products[productIdx].status    = 'discontinued';
    ecDb.products[productIdx].updatedAt = new Date().toISOString();

    return success(
      res,
      { productId: product.id },
      `Product "${product.name}" has been discontinued.`
    );
  }

  return methodNotAllowed(res);
}