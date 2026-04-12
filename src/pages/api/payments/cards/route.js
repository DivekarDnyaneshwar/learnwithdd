// ============================================================
// Payment Gateway - Cards API
// Handles virtual card operations
// Endpoints:
//   GET    /api/payments/cards        -> Get all cards
//   POST   /api/payments/cards        -> Create new card
//
// NOTE:
// - In-memory storage (resets on server restart)
// - Includes intentional QA bugs for testing
// ============================================================

// ── In-memory DB ────────────────────────────────────────────
let cards = [
  {
    id: 'CARD001',
    number: '4111 1111 1111 1234',
    name: 'Demo User',
    limit: 50000,
    used: 10000,
    status: 'active',
    createdAt: new Date().toISOString()
  }
];

// ── Utility: generate card id ───────────────────────────────
function generateCardId() {
  const num = cards.length + 1;
  return 'CARD' + String(num).padStart(3, '0');
}

// ── Utility: generate card number ──────────────────────────
function generateCardNumber() {
  const last4 = Math.floor(1000 + Math.random() * 9000);
  return '4111 1111 1111 ' + last4;
}

// ============================================================
// GET - Fetch all cards
// ============================================================
export async function GET() {
  return Response.json({
    success: true,
    data: cards
  });
}

// ============================================================
// POST - Create new card
// ============================================================
export async function POST(req) {
  try {
    const body = await req.json();

    const name  = body.name;
    const limit = body.limit;

    // ── Basic validation ────────────────────────────────────
    if (!name || !limit) {
      return Response.json(
        {
          success: false,
          message: 'Name and limit are required'
        },
        { status: 400 }
      );
    }

    // BUG: No strict validation for negative or extremely high limits

    // ── Create card object ──────────────────────────────────
    const newCard = {
      id: generateCardId(),
      number: generateCardNumber(),
      name: name,
      limit: Number(limit),
      used: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    cards.push(newCard);

    return Response.json({
      success: true,
      message: 'Card created successfully',
      data: newCard
    });

  } catch (err) {
    return Response.json(
      {
        success: false,
        message: 'Failed to create card'
      },
      { status: 500 }
    );
  }
}