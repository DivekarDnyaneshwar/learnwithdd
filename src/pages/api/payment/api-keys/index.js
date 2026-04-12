// ============================================================
// GET  /api/payment/api-keys — list merchant API keys
// POST /api/payment/api-keys — generate new API key
// ============================================================

const pgDb = require('../../../../lib/paymentDb');
const { success, error, methodNotAllowed } = require('../../../../lib/response');
const { isBlank } = require('../../../../lib/pgValidators');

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

  // Only merchants can manage their own API keys
  if (session.role !== 'merchant') {
    return error(res, 'Access denied.', [
      {
        field:   'role',
        message: 'Only merchants can manage API keys.',
      },
    ], 403);
  }

  // ── GET — list API keys ────────────────────────────────
  if (req.method === 'GET') {
    const keys = pgDb.apiKeys
      .filter(k => k.merchantId === session.userId)
      .map(k => ({
        id:          k.id,
        name:        k.name,
        keyType:     k.keyType,
        publicKey:   k.publicKey,
        // BUG: secret key partially revealed in list — intentional
        // Real app: never return secret key in list
        secretKey:   k.secretKey.slice(0, 12) + '••••••••••••',
        status:      k.status,
        lastUsed:    k.lastUsed,
        createdAt:   k.createdAt,
        permissions: k.permissions,
      }));

    return success(res, {
      keys,
      total: keys.length,
    }, 'API keys retrieved.');
  }

  // ── POST — generate new API key ────────────────────────
  if (req.method === 'POST') {
    const {
      name,
      keyType    = 'test',
      permissions = ['payment.create', 'payment.read'],
    } = req.body;

    const errors = [];

    if (isBlank(name)) {
      errors.push({
        field:   'name',
        message: 'Key name is required.',
      });
    } else if (name.trim().length < 3) {
      errors.push({
        field:   'name',
        message: 'Key name must be at least 3 characters.',
      });
    } else if (name.trim().length > 50) {
      errors.push({
        field:   'name',
        message: 'Key name cannot exceed 50 characters.',
      });
    }

    const validTypes = ['live', 'test'];
    if (!validTypes.includes(keyType)) {
      errors.push({
        field:   'keyType',
        message: 'Key type must be live or test.',
      });
    }

    const validPerms = [
      'payment.create',
      'payment.read',
      'refund.create',
      'settlement.read',
      'webhook.manage',
    ];
    if (!Array.isArray(permissions) || permissions.length === 0) {
      errors.push({
        field:   'permissions',
        message: 'At least one permission is required.',
      });
    } else {
      const invalidPerms = permissions.filter(
        p => !validPerms.includes(p)
      );
      if (invalidPerms.length > 0) {
        errors.push({
          field:   'permissions',
          message: `Invalid permissions: ${invalidPerms.join(', ')}.`,
        });
      }
    }

    if (errors.length > 0) {
      return error(res, 'Please fix the errors below.', errors, 400);
    }

    // Check max keys per type
    const existingKeys = pgDb.apiKeys.filter(
      k => k.merchantId === session.userId &&
           k.keyType    === keyType        &&
           k.status     === 'active'
    );

    if (existingKeys.length >= 3) {
      return error(res, 'Key limit reached.', [
        {
          field:   'keyType',
          message: `Maximum 3 active ${keyType} keys allowed. Please revoke an existing key first.`,
        },
      ], 400);
    }

    const merchantPrefix = session.userId.toLowerCase();
    const publicKey      = pgDb.generateApiKey(
      `pk_${keyType}`, merchantPrefix
    );
    const secretKey      = pgDb.generateApiKey(
      `sk_${keyType}`, merchantPrefix
    );

    const newKey = {
      id:          pgDb.nextApiKeyId(),
      merchantId:  session.userId,
      name:        name.trim(),
      keyType,
      publicKey,
      secretKey,
      status:      'active',
      lastUsed:    null,
      createdAt:   new Date().toISOString(),
      permissions,
    };

    pgDb.apiKeys.push(newKey);

    return success(res, {
      id:          newKey.id,
      name:        newKey.name,
      keyType:     newKey.keyType,
      publicKey:   newKey.publicKey,
      // Full secret key shown only on creation
      secretKey:   newKey.secretKey,
      permissions: newKey.permissions,
      createdAt:   newKey.createdAt,
      warning:     'Save your secret key now. It will never be shown again in full.',
    }, `API key "${newKey.name}" created successfully.`, 201);
  }

  return methodNotAllowed(res);
}