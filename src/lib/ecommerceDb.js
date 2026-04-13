// ============================================================
// E-Commerce In-Memory Database
// Industry-standard data structure
// Replace with PostgreSQL (Neon) in production
// ============================================================

const ecDb = {

  // ── USERS ──────────────────────────────────────────────────
  users: [
    {
      id: 'USR001',
      fullName: 'Admin User',
      email: 'admin@learnwithdd.com',
      password: 'Admin@123',
      mobile: '9800000001',
      role: 'admin',
      gender: 'M',
      dob: '1985-01-15',
      status: 'active',
      emailVerified: true,
      createdAt: '2024-01-01T00:00:00.000Z',
      lastLogin: null,
      addresses: [],
    },
    {
      id: 'USR002',
      fullName: 'John Customer',
      email: 'customer@learnwithdd.com',
      password: 'Cust@123',
      mobile: '9876543210',
      role: 'customer',
      gender: 'M',
      dob: '1995-06-20',
      status: 'active',
      emailVerified: true,
      createdAt: '2024-01-15T00:00:00.000Z',
      lastLogin: null,
      addresses: [
        {
          id: 'ADDR001',
          label: 'Home',
          fullName: 'John Customer',
          phone: '9876543210',
          line1: '12 MG Road, Koregaon Park',
          line2: 'Near Starbucks',
          city: 'Pune',
          state: 'Maharashtra',
          pin: '411001',
          isDefault: true,
        },
      ],
    },
  ],

  // ── CATEGORIES ─────────────────────────────────────────────
  categories: [
    { id: 'CAT001', name: 'Electronics',  slug: 'electronics',  icon: '💻' },
    { id: 'CAT002', name: 'Clothing',     slug: 'clothing',     icon: '👕' },
    { id: 'CAT003', name: 'Home & Kitchen',slug: 'home-kitchen', icon: '🏠' },
    { id: 'CAT004', name: 'Sports',       slug: 'sports',       icon: '⚽' },
    { id: 'CAT005', name: 'Books',        slug: 'books',        icon: '📚' },
  ],

  // ── PRODUCTS ───────────────────────────────────────────────
  products: [
    {
      id: 'PRD001',
      sku: 'ELEC-LAP-001',
      name: 'ProBook Laptop 15.6"',
      slug: 'probook-laptop-15',
      categoryId: 'CAT001',
      description: 'High-performance laptop with Intel Core i7, 16GB RAM, 512GB SSD. Perfect for professionals and students. Features a Full HD display, backlit keyboard, and 10-hour battery life.',
      price: 65999,
      originalPrice: 74999,
      stock: 15,
      images: ['💻'],
      brand: 'ProBook',
      rating: 4.3,
      reviewCount: 128,
      tags: ['laptop', 'computer', 'electronics'],
      status: 'active',
      featured: true,
      createdAt: '2024-01-01T00:00:00.000Z',
    },
    {
      id: 'PRD002',
      sku: 'ELEC-PHN-001',
      name: 'Galaxy S24 Smartphone',
      slug: 'galaxy-s24-smartphone',
      categoryId: 'CAT001',
      description: '6.1-inch Dynamic AMOLED display, 50MP triple camera, 5000mAh battery, 256GB storage. Experience next-level mobile performance.',
      price: 45999,
      originalPrice: 52999,
      stock: 30,
      images: ['📱'],
      brand: 'Galaxy',
      rating: 4.5,
      reviewCount: 256,
      tags: ['phone', 'mobile', 'smartphone'],
      status: 'active',
      featured: true,
      createdAt: '2024-01-02T00:00:00.000Z',
    },
    {
      id: 'PRD003',
      sku: 'ELEC-HDN-001',
      name: 'SoundMax Pro Headphones',
      slug: 'soundmax-pro-headphones',
      categoryId: 'CAT001',
      description: 'Premium over-ear wireless headphones with 40-hour battery, active noise cancellation, and Hi-Res Audio certification.',
      price: 4999,
      originalPrice: 7999,
      stock: 50,
      images: ['🎧'],
      brand: 'SoundMax',
      rating: 4.2,
      reviewCount: 89,
      tags: ['headphones', 'audio', 'wireless'],
      status: 'active',
      featured: false,
      createdAt: '2024-01-03T00:00:00.000Z',
    },
    {
      id: 'PRD004',
      sku: 'ELEC-SWT-001',
      name: 'FitPro Smartwatch Series 5',
      slug: 'fitpro-smartwatch-series-5',
      categoryId: 'CAT001',
      description: 'Health tracking smartwatch with ECG, SpO2, GPS, 100+ sport modes, and 7-day battery life. Water resistant up to 50 metres.',
      price: 12999,
      originalPrice: 17999,
      stock: 25,
      images: ['⌚'],
      brand: 'FitPro',
      rating: 4.4,
      reviewCount: 64,
      tags: ['smartwatch', 'fitness', 'wearable'],
      status: 'active',
      featured: true,
      createdAt: '2024-01-04T00:00:00.000Z',
    },
    {
      id: 'PRD005',
      sku: 'CLTH-TSH-001',
      name: 'Premium Cotton T-Shirt',
      slug: 'premium-cotton-tshirt',
      categoryId: 'CAT002',
      description: '100% organic cotton, breathable fabric, available in multiple colours. Pre-shrunk and machine washable. Regular fit.',
      price: 599,
      originalPrice: 999,
      stock: 200,
      images: ['👕'],
      brand: 'CottonCo',
      rating: 4.0,
      reviewCount: 312,
      tags: ['tshirt', 'clothing', 'casual'],
      status: 'active',
      featured: false,
      createdAt: '2024-01-05T00:00:00.000Z',
    },
    {
      id: 'PRD006',
      sku: 'CLTH-JNS-001',
      name: 'Slim Fit Denim Jeans',
      slug: 'slim-fit-denim-jeans',
      categoryId: 'CAT002',
      description: 'Premium stretch denim, slim fit, mid-rise. Available in waist sizes 28-38. Features 5 pockets and a comfortable stretch blend.',
      price: 1799,
      originalPrice: 2999,
      stock: 80,
      images: ['👖'],
      brand: 'DenimLife',
      rating: 4.1,
      reviewCount: 145,
      tags: ['jeans', 'denim', 'pants'],
      status: 'active',
      featured: false,
      createdAt: '2024-01-06T00:00:00.000Z',
    },
    {
      id: 'PRD007',
      sku: 'CLTH-JKT-001',
      name: 'Winter Bomber Jacket',
      slug: 'winter-bomber-jacket',
      categoryId: 'CAT002',
      description: 'Warm insulated bomber jacket with ribbed cuffs and hem. Water-resistant outer shell. Zippered pockets. Available in S-XXL.',
      price: 3499,
      originalPrice: 5999,
      stock: 5,
      images: ['🧥'],
      brand: 'WinterWear',
      rating: 4.6,
      reviewCount: 78,
      tags: ['jacket', 'winter', 'clothing'],
      status: 'active',
      featured: true,
      createdAt: '2024-01-07T00:00:00.000Z',
    },
    {
      id: 'PRD008',
      sku: 'HOME-COF-001',
      name: 'BrewMaster Coffee Maker',
      slug: 'brewmaster-coffee-maker',
      categoryId: 'CAT003',
      description: '12-cup programmable coffee maker with built-in grinder, thermal carafe, and pause-and-pour feature. Auto shutoff after 2 hours.',
      price: 4599,
      originalPrice: 6999,
      stock: 20,
      images: ['☕'],
      brand: 'BrewMaster',
      rating: 4.3,
      reviewCount: 93,
      tags: ['coffee', 'kitchen', 'appliance'],
      status: 'active',
      featured: false,
      createdAt: '2024-01-08T00:00:00.000Z',
    },
    {
      id: 'PRD009',
      sku: 'HOME-LMP-001',
      name: 'Modern LED Desk Lamp',
      slug: 'modern-led-desk-lamp',
      categoryId: 'CAT003',
      description: 'Adjustable LED desk lamp with 5 brightness levels, USB charging port, touch control, and eye-care mode. Memory function remembers last setting.',
      price: 1299,
      originalPrice: 1999,
      stock: 45,
      images: ['💡'],
      brand: 'LightZone',
      rating: 4.2,
      reviewCount: 187,
      tags: ['lamp', 'desk', 'lighting'],
      status: 'active',
      featured: false,
      createdAt: '2024-01-09T00:00:00.000Z',
    },
    {
      id: 'PRD010',
      sku: 'SPRT-SHO-001',
      name: 'AeroRun Running Shoes',
      slug: 'aerorun-running-shoes',
      categoryId: 'CAT004',
      description: 'Lightweight mesh running shoes with cushioned sole and arch support. Ideal for road running and gym workouts. Available in sizes 6-12.',
      price: 2999,
      originalPrice: 4999,
      stock: 60,
      images: ['👟'],
      brand: 'AeroRun',
      rating: 4.5,
      reviewCount: 220,
      tags: ['shoes', 'running', 'sports'],
      status: 'active',
      featured: true,
      createdAt: '2024-01-10T00:00:00.000Z',
    },
    {
      id: 'PRD011',
      sku: 'SPRT-YGA-001',
      name: 'Premium Yoga Mat 6mm',
      slug: 'premium-yoga-mat-6mm',
      categoryId: 'CAT004',
      description: 'Non-slip 6mm thick yoga mat made from eco-friendly TPE material. Includes carrying strap. Size: 183cm x 61cm. Suitable for all yoga styles.',
      price: 899,
      originalPrice: 1499,
      stock: 0,
      images: ['🧘'],
      brand: 'ZenFit',
      rating: 4.1,
      reviewCount: 156,
      tags: ['yoga', 'fitness', 'mat'],
      status: 'active',
      featured: false,
      createdAt: '2024-01-11T00:00:00.000Z',
    },
    {
      id: 'PRD012',
      sku: 'BOOK-JS-001',
      name: 'JavaScript: The Complete Guide',
      slug: 'javascript-complete-guide',
      categoryId: 'CAT005',
      description: 'Comprehensive guide to modern JavaScript from basics to advanced topics. Covers ES2024, React, Node.js, and testing. 850 pages with practical examples.',
      price: 799,
      originalPrice: 1299,
      stock: 100,
      images: ['📖'],
      brand: 'TechBooks',
      rating: 4.7,
      reviewCount: 445,
      tags: ['javascript', 'programming', 'book'],
      status: 'active',
      featured: false,
      createdAt: '2024-01-12T00:00:00.000Z',
    },
  ],

  // ── CARTS ──────────────────────────────────────────────────
  // keyed by userId
  carts: {
    USR002: {
      userId: 'USR002',
      items: [
        {
          id: 'CART-ITEM-001',
          productId: 'PRD003',
          quantity: 1,
          addedAt: '2026-04-10T10:00:00.000Z',
        },
      ],
      couponCode: null,
      couponDiscount: 0,
      updatedAt: '2026-04-10T10:00:00.000Z',
    },
  },

  // ── ORDERS ─────────────────────────────────────────────────
  orders: [
    {
      id: 'ORD001',
      userId: 'USR002',
      orderNumber: 'QALAB-2026-0001',
      items: [
        {
          productId: 'PRD005',
          productName: 'Premium Cotton T-Shirt',
          sku: 'CLTH-TSH-001',
          price: 599,
          quantity: 2,
          subtotal: 1198,
        },
      ],
      shippingAddress: {
        fullName: 'John Customer',
        phone: '9876543210',
        line1: '12 MG Road, Koregaon Park',
        line2: 'Near Starbucks',
        city: 'Pune',
        state: 'Maharashtra',
        pin: '411001',
      },
      subtotal: 1198,
      discount: 0,
      couponCode: null,
      couponDiscount: 0,
      shippingCharge: 0,
      tax: 215.64,
      totalAmount: 1413.64,
      paymentMode: 'upi',
      paymentStatus: 'paid',
      status: 'delivered',
      statusHistory: [
        { status: 'pending',    timestamp: '2026-03-01T10:00:00.000Z', note: 'Order placed' },
        { status: 'processing', timestamp: '2026-03-01T14:00:00.000Z', note: 'Payment confirmed' },
        { status: 'shipped',    timestamp: '2026-03-02T09:00:00.000Z', note: 'Shipped via BlueDart' },
        { status: 'delivered',  timestamp: '2026-03-04T14:30:00.000Z', note: 'Delivered to customer' },
      ],
      deliveredAt: '2026-03-04T14:30:00.000Z',
      createdAt: '2026-03-01T10:00:00.000Z',
      updatedAt: '2026-03-04T14:30:00.000Z',
    },
    {
      id: 'ORD002',
      userId: 'USR002',
      orderNumber: 'QALAB-2026-0002',
      items: [
        {
          productId: 'PRD012',
          productName: 'JavaScript: The Complete Guide',
          sku: 'BOOK-JS-001',
          price: 799,
          quantity: 1,
          subtotal: 799,
        },
      ],
      shippingAddress: {
        fullName: 'John Customer',
        phone: '9876543210',
        line1: '12 MG Road, Koregaon Park',
        line2: '',
        city: 'Pune',
        state: 'Maharashtra',
        pin: '411001',
      },
      subtotal: 799,
      discount: 0,
      couponCode: 'SAVE10',
      couponDiscount: 79.9,
      shippingCharge: 49,
      tax: 131.24,
      totalAmount: 900.34,
      paymentMode: 'card',
      paymentStatus: 'paid',
      status: 'processing',
      statusHistory: [
        { status: 'pending',    timestamp: '2026-04-10T08:00:00.000Z', note: 'Order placed' },
        { status: 'processing', timestamp: '2026-04-10T09:00:00.000Z', note: 'Payment confirmed' },
      ],
      deliveredAt: null,
      createdAt: '2026-04-10T08:00:00.000Z',
      updatedAt: '2026-04-10T09:00:00.000Z',
    },
  ],

  // ── RETURNS ────────────────────────────────────────────────
  returns: [
    {
      id: 'RET001',
      orderId: 'ORD001',
      userId: 'USR002',
      items: [{ productId: 'PRD005', productName: 'Premium Cotton T-Shirt', quantity: 1 }],
      reason: 'The T-shirt size was too large and the colour was different from what was shown on the website.',
      status: 'requested',
      adminRemarks: '',
      requestedAt: '2026-03-07T10:00:00.000Z',
      updatedAt: '2026-03-07T10:00:00.000Z',
    },
  ],

  // ── COUPONS ────────────────────────────────────────────────
  coupons: [
    {
      code: 'SAVE10',
      type: 'percentage',
      value: 10,
      minOrderValue: 500,
      maxDiscount: null,
      usageLimit: null,
      usedCount: 0,
      validFrom: '2024-01-01',
      validTo: '2027-12-31',
      newUsersOnly: false,
      status: 'active',
    },
    {
      code: 'FLAT200',
      type: 'flat',
      value: 200,
      minOrderValue: 1000,
      maxDiscount: null,
      usageLimit: 100,
      usedCount: 12,
      validFrom: '2024-01-01',
      validTo: '2027-12-31',
      newUsersOnly: false,
      status: 'active',
    },
    {
      code: 'WELCOME50',
      type: 'percentage',
      value: 50,
      minOrderValue: 200,
      maxDiscount: 500,
      usageLimit: 1,
      usedCount: 0,
      validFrom: '2024-01-01',
      validTo: '2027-12-31',
      newUsersOnly: true,
      status: 'active',
    },
    {
      code: 'EXPIRED10',
      type: 'percentage',
      value: 10,
      minOrderValue: 100,
      maxDiscount: null,
      usageLimit: null,
      usedCount: 0,
      validFrom: '2023-01-01',
      validTo: '2023-12-31', // already expired
      newUsersOnly: false,
      status: 'active',
    },
  ],

  // ── REVIEWS ────────────────────────────────────────────────
  reviews: [
    {
      id: 'REV001',
      productId: 'PRD001',
      userId: 'USR002',
      userName: 'John Customer',
      rating: 5,
      title: 'Excellent laptop for the price',
      body: 'Very fast, great display. Battery lasts all day. Highly recommended.',
      createdAt: '2026-03-05T10:00:00.000Z',
    },
  ],

  // ── OTP STORE ──────────────────────────────────────────────
  otpStore: {},

  // ── SESSIONS ───────────────────────────────────────────────
  sessions: {},

  // ── COUNTERS ───────────────────────────────────────────────
  _counters: {
    user:       3,
    order:      3,
    return:     2,
    review:     2,
    cartItem:   2,
    address:    2,
  },

  // ── ORDER NUMBER ───────────────────────────────────────────
  _orderSeq: 3,
};

// ── ID GENERATORS ──────────────────────────────────────────
ecDb.nextUserId = () => {
  const id = `USR${String(ecDb._counters.user).padStart(3, '0')}`;
  ecDb._counters.user++;
  return id;
};

ecDb.nextOrderId = () => {
  const id = `ORD${String(ecDb._counters.order).padStart(3, '0')}`;
  ecDb._counters.order++;
  return id;
};

ecDb.nextOrderNumber = () => {
  const num = `QALAB-2026-${String(ecDb._orderSeq).padStart(4, '0')}`;
  ecDb._orderSeq++;
  return num;
};

ecDb.nextReturnId = () => {
  const id = `RET${String(ecDb._counters.return).padStart(3, '0')}`;
  ecDb._counters.return++;
  return id;
};

ecDb.nextReviewId = () => {
  const id = `REV${String(ecDb._counters.review).padStart(3, '0')}`;
  ecDb._counters.review++;
  return id;
};

ecDb.nextCartItemId = () => {
  const id = `CI${String(ecDb._counters.cartItem).padStart(6, '0')}`;
  ecDb._counters.cartItem++;
  return id;
};

ecDb.nextAddressId = () => {
  const id = `ADDR${String(ecDb._counters.address).padStart(3, '0')}`;
  ecDb._counters.address++;
  return id;
};

module.exports = ecDb;