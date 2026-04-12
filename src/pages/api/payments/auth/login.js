// ============================================================
// POST /api/payments/auth/login
// ============================================================

import pgDb from '../../../../lib/paymentDb';
import { isBlank, isValidEmail } from '../../../../lib/pgValidators';

// ── Generate token ─────────────────────────────────────────
function generateToken() {
  return 'PGT_' + Math.random().toString(36).substring(2);
}

export default function handler(req, res) {

  // ── Only POST allowed ───────────────────────────────────
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed',
      errors: []
    });
  }

  try {
    const { email, password } = req.body;
    const errors = [];

    // ── Validation ───────────────────────────────────────
    if (isBlank(email)) {
      errors.push({ field: 'email', message: 'Email is required.' });
    } else if (!isValidEmail(email)) {
      errors.push({ field: 'email', message: 'Invalid email format.' });
    }

    if (isBlank(password)) {
      errors.push({ field: 'password', message: 'Password is required.' });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors
      });
    }

    // ── Auth ─────────────────────────────────────────────
    const user = pgDb.users.find(
      u => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!user || user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
        errors: [{ field: 'email', message: 'Email or password is incorrect.' }]
      });
    }

    // ── Session ──────────────────────────────────────────
    const token = generateToken();

    pgDb.sessions[token] = {
      userId: user.id,
      role: user.role,
      createdAt: Date.now(),
      expiresAt: Date.now() + 3600000,
    };

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      }
    });

  } catch {
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
      errors: []
    });
  }
}