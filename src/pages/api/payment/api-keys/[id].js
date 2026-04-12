// ============================================================
// GET    /api/payment/api-keys/[id] — get single key
// DELETE /api/payment/api-keys/[id] — revoke key
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, notFound, methodNotAllowed } = require('../../../../lib/response');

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

export default function handler(req, res) {
  const session = getSession(req);
  if (!session) {
    return error(res, 'Unauthorized. Please log in.', [], 401);
  }

  if (session.role !== 'merchant') {
    return error(res, 'Access denied.', [
      {
        field:   'role',
        message: 'Only merchants can manage API keys.',
      },
    ], 403);
  }

  const { id } = req.query;

  const keyIdx = pgDb.apiKeys.findIndex(
    k => k.id === id.toUpperCase()
  );

  if (keyIdx === -1) {
    return notFound(res, `API key ${id} not found.`);
  }

  const apiKey = pgDb.apiKeys[keyIdx];

  // Ownership check
  if (apiKey.merchantId !== session.userId) {
    return error(res, 'Access denied.', [
      {
        field:   'id',
        message: 'You do not have access to this API key.',
      },
    ], 403);
  }

  // ── GET ────────────────────────────────────────────────
  if (req.method === 'GET') {
    return success(res, {
      id:          apiKey.id,
      name:        apiKey.name,
      keyType:     apiKey.keyType,
      publicKey:   apiKey.publicKey,
      // BUG: full secret key exposed in detail view — intentional
      secretKey:   apiKey.secretKey,
      status:      apiKey.status,
      lastUsed:    apiKey.lastUsed,
      createdAt:   apiKey.createdAt,
      permissions: apiKey.permissions,
    }, 'API key retrieved.');
  }

  // ── DELETE — revoke key ────────────────────────────────
  if (req.method === 'DELETE') {
    if (apiKey.status === 'revoked') {
      return error(res, 'Key already revoked.', [
        {
          field:   'id',
          message: 'This API key has already been revoked.',
        },
      ], 400);
    }

    // Cannot revoke last active key of a type
    const activeKeysOfType = pgDb.apiKeys.filter(
      k =>
        k.merchantId === session.userId &&
        k.keyType    === apiKey.keyType &&
        k.status     === 'active'       &&
        k.id         !== apiKey.id
    );

    if (activeKeysOfType.length === 0) {
      return error(res, 'Cannot revoke last key.', [
        {
          field:   'id',
          message: `You must have at least one active ${apiKey.keyType} key. Generate a new key before revoking this one.`,
        },
      ], 400);
    }

    pgDb.apiKeys[keyIdx].status    = 'revoked';
    pgDb.apiKeys[keyIdx].revokedAt = new Date().toISOString();

    return success(res, {
      id:        apiKey.id,
      name:      apiKey.name,
      status:    'revoked',
      revokedAt: pgDb.apiKeys[keyIdx].revokedAt,
    }, `API key "${apiKey.name}" has been revoked.`);
  }

  return methodNotAllowed(res);
}