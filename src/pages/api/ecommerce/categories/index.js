// ============================================================
// GET /api/ecommerce/categories — list all categories
// Public endpoint — no auth required
// ============================================================

const ecDb = require('../../../../lib/ecommerceDb');
const { success, methodNotAllowed } = require('../../../../lib/response');

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);

  // Enrich categories with product count
  const categories = ecDb.categories.map(cat => {
    const productCount = ecDb.products.filter(
      p => p.categoryId === cat.id && p.status === 'active'
    ).length;

    return {
      ...cat,
      productCount,
    };
  });

  return success(
    res,
    { categories },
    'Categories retrieved.'
  );
}