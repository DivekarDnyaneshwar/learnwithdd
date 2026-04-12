// ============================================================
// POST /api/payments/auth/verify
//
// Verifies session token and returns user info
// Similar to ecommerce verify session API
// ============================================================

const pgDb = require('../../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../../lib/response');

// ── Get session helper ─────────────────────────────────────
function getSession(req) {
  const token = req.headers['x-auth-token'];

  if (!token) return null;

  const session = pgDb.sessions[token];

  if (!session) return null;

  // ── Expiry check ────────────────────────────────────────
  if (Date.now() > session.expiresAt) {
    delete pgDb.sessions[token];
    return null;
  }

  return session;
}

// ============================================================
// Main handler
// ============================================================
export default function handler(req, res) {

  // ── POST — verify session ───────────────────────────────
  if (req.method === 'POST') {

    const session = getSession(req);

    if (!session) {
      return error(res, 'Unauthorized.', [], 401);
    }

    // ── Fetch user ────────────────────────────────────────
    const user = pgDb.users.find(
      u => u.id === session.userId
    );

    if (!user) {
      return error(res, 'User not found.', [], 404);
    }

    // ── Return user info ──────────────────────────────────
    return success(
      res,
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        expiresAt: session.expiresAt,
      },
      'Session valid.'
    );
  }

  // ── Method not allowed ──────────────────────────────────
  return methodNotAllowed(res);
}