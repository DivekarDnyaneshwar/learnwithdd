// ============================================================
// GET  /api/ecommerce/products — list products with filters
// POST /api/ecommerce/products — admin: create new product
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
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

  // ── GET — list all products with filters ───────────────
  if (req.method === 'GET') {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      inStock,
      featured,
      page  = 1,
      limit = 12,
    } = req.query;

    let products = [...ecDb.products];

    // Filter by status — always active for customers
    // Admin can see all
    const session = getSession(req);
    const isAdmin = session && session.role === 'admin';

    if (!isAdmin) {
      products = products.filter(p => p.status === 'active');
    }

    // Search by name, description, brand, tags
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q)        ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)       ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Filter by category
    if (category && category !== 'all') {
      const cat = ecDb.categories.find(
        c => c.slug === category || c.id === category
      );
      if (cat) {
        products = products.filter(p => p.categoryId === cat.id);
      }
    }

    // Filter by price range
    if (minPrice) {
      products = products.filter(
        p => p.price >= parseFloat(minPrice)
      );
    }

    if (maxPrice) {
      products = products.filter(
        p => p.price <= parseFloat(maxPrice)
      );
    }

    // Filter by stock
    if (inStock === 'true') {
      products = products.filter(p => p.stock > 0);
    }

    // Filter by featured
    if (featured === 'true') {
      products = products.filter(p => p.featured === true);
    }

    // Sort
    switch (sort) {
      case 'price_asc':
        products.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        products.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        products.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        products.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        break;
      case 'name_asc':
        products.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        // Default: featured first then by rating
        products.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return b.rating - a.rating;
        });
    }

    // Pagination
    const pageNum     = parseInt(page);
    const limitNum    = parseInt(limit);
    const totalItems  = products.length;
    const totalPages  = Math.ceil(totalItems / limitNum);
    const startIdx    = (pageNum - 1) * limitNum;
    const paginated   = products.slice(startIdx, startIdx + limitNum);

    // Enrich with category name and stock status
    const enriched = paginated.map(p => {
      const category = ecDb.categories.find(c => c.id === p.categoryId);
      const reviews  = ecDb.reviews.filter(r => r.productId === p.id);
      return {
        id:            p.id,
        sku:           p.sku,
        name:          p.name,
        slug:          p.slug,
        category:      category ? category.name : 'Uncategorised',
        categoryId:    p.categoryId,
        categorySlug:  category ? category.slug : '',
        brand:         p.brand,
        price:         p.price,
        originalPrice: p.originalPrice,
        discountPct:   Math.round(
          ((p.originalPrice - p.price) / p.originalPrice) * 100
        ),
        stock:         p.stock,
        stockStatus:   p.stock === 0
          ? 'out_of_stock'
          : p.stock <= 5
            ? 'low_stock'
            : 'in_stock',
        images:        p.images,
        rating:        p.rating,
        reviewCount:   reviews.length || p.reviewCount,
        featured:      p.featured,
        status:        p.status,
        tags:          p.tags,
        createdAt:     p.createdAt,
      };
    });

    return success(res, {
      products:   enriched,
      pagination: {
        total:      totalItems,
        page:       pageNum,
        limit:      limitNum,
        totalPages,
        hasNext:    pageNum < totalPages,
        hasPrev:    pageNum > 1,
      },
      filters: {
        categories: ecDb.categories,
        priceRange: {
          min: Math.min(...ecDb.products.map(p => p.price)),
          max: Math.max(...ecDb.products.map(p => p.price)),
        },
      },
    }, 'Products retrieved.');
  }

  // ── POST — admin: create new product ──────────────────
  if (req.method === 'POST') {
    const session = getSession(req);

    if (!session) {
      return error(res, 'Unauthorized. Please log in.', [], 401);
    }

    if (session.role !== 'admin') {
      return error(res, 'Access denied.', [
        {
          field:   'role',
          message: 'Only admins can create products.',
        },
      ], 403);
    }

    const {
      sku,
      name,
      categoryId,
      description,
      price,
      originalPrice,
      stock,
      brand,
      tags,
      featured,
    } = req.body;

    const errors = [];

    // Required field checks
    if (isBlank(sku))         errors.push({ field: 'sku',         message: 'SKU is required.' });
    if (isBlank(name))        errors.push({ field: 'name',        message: 'Product name is required.' });
    if (isBlank(categoryId))  errors.push({ field: 'categoryId',  message: 'Category is required.' });
    if (isBlank(description)) errors.push({ field: 'description', message: 'Description is required.' });
    if (isBlank(price))       errors.push({ field: 'price',       message: 'Price is required.' });
    if (isBlank(brand))       errors.push({ field: 'brand',       message: 'Brand is required.' });

    if (errors.length > 0) {
      return error(res, 'Please fill in all required fields.', errors, 400);
    }

    // Format validation
    if (!isValidSku(sku)) {
      errors.push({
        field:   'sku',
        message: 'SKU must be 3-30 characters. Only uppercase letters, numbers and hyphens allowed.',
      });
    }

    if (name.trim().length < 3 || name.trim().length > 100) {
      errors.push({
        field:   'name',
        message: 'Product name must be between 3 and 100 characters.',
      });
    }

    if (description.trim().length < 10 || description.trim().length > 1000) {
      errors.push({
        field:   'description',
        message: 'Description must be between 10 and 1000 characters.',
      });
    }

    if (!isValidPrice(price)) {
      errors.push({
        field:   'price',
        message: 'Price must be a positive number up to ₹10,00,000.',
      });
    }

    if (originalPrice && !isValidPrice(originalPrice)) {
      errors.push({
        field:   'originalPrice',
        message: 'Original price must be a positive number.',
      });
    }

    if (originalPrice && parseFloat(originalPrice) < parseFloat(price)) {
      errors.push({
        field:   'originalPrice',
        message: 'Original price must be greater than or equal to selling price.',
      });
    }

    if (stock !== undefined && !isValidStock(stock)) {
      errors.push({
        field:   'stock',
        message: 'Stock must be a whole number between 0 and 10,000.',
      });
    }

    // Category must exist
    const category = ecDb.categories.find(c => c.id === categoryId);
    if (!category) {
      errors.push({
        field:   'categoryId',
        message: 'Selected category does not exist.',
      });
    }

    if (errors.length > 0) {
      return error(res, 'Please fix the errors below.', errors, 400);
    }

    // Duplicate SKU check
    const skuExists = ecDb.products.find(
      p => p.sku.toUpperCase() === sku.trim().toUpperCase()
    );
    if (skuExists) {
      return error(res, 'Duplicate SKU.', [
        {
          field:   'sku',
          message: `SKU "${sku}" already exists. Please use a unique SKU.`,
        },
      ], 409);
    }

    // Generate product ID
    const newProductId = 'PRD' +
      String(ecDb.products.length + 1).padStart(3, '0');

    const slug = name.trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const newProduct = {
      id:            newProductId,
      sku:           sku.trim().toUpperCase(),
      name:          name.trim(),
      slug:          slug + '-' + Date.now(),
      categoryId,
      description:   description.trim(),
      price:         parseFloat(price),
      originalPrice: originalPrice
        ? parseFloat(originalPrice)
        : parseFloat(price),
      stock:         stock !== undefined ? parseInt(stock) : 0,
      images:        ['📦'],
      brand:         brand.trim(),
      rating:        0,
      reviewCount:   0,
      tags:          Array.isArray(tags) ? tags : [],
      status:        'active',
      featured:      featured === true || featured === 'true',
      createdAt:     new Date().toISOString(),
    };

    ecDb.products.push(newProduct);

    return success(
      res,
      {
        productId: newProduct.id,
        sku:       newProduct.sku,
        name:      newProduct.name,
      },
      `Product "${newProduct.name}" created successfully.`,
      201
    );
  }

  return methodNotAllowed(res);
}