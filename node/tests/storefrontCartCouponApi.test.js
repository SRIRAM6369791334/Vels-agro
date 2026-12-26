import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { once } from 'node:events';
import { after, before, beforeEach, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';

Object.assign(process.env, {
  NODE_ENV: 'test',
  DB_HOST: '127.0.0.1',
  DB_USER: 'nobody',
  DB_PASSWORD: '',
  DB_NAME: 'no_such_db',
  DB_PORT: '1',
  DATABASE_URL: 'mysql://nobody@127.0.0.1:1/no_such_db',
  CLIENT_URL: 'http://localhost:5173',
  FRONTEND_URL: 'http://localhost:5173',
  RATE_LIMIT_MAX: '100000',
  JWT_SECRET: 'test-admin-secret',
  JWT_EXPIRES_IN: '15m',
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_SECRET: 'test-refresh-secret',
  SETTLEMENT_ENCRYPTION_KEY: 'test-settlement-key',
  SUPERADMIN_DEFAULT_EMAIL: 'superadmin@test.local',
  SUPERADMIN_DEFAULT_PASSWORD: 'Password@123',
  CUSTOMER_JWT_SECRET: 'test-customer-secret',
  OTP_HASH_SECRET: 'test-otp-secret',
  DEV_DEFAULT_OTP: '1234',
});

const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { setSmsSender } = await import('../src/services/smsService.js');
const { pool } = await import('../src/config/db.js');
const { default: app } = await import('../src/app.js');

let server;
let baseUrl;
let adminToken;
let originalPoolQuery;

let bannersTable = [];
let brandsTable = [];
let categoriesTable = [];
let subcategoriesTable = [];
let productsTable = [];
let customersTable = [];
let customerOtpsTable = [];
let customerSessionsTable = [];
let guestSessionsTable = [];
let cartItemsTable = [];
let wishlistItemsTable = [];
let couponsTable = [];
let couponRedemptionsTable = [];

let nextCartId = 1n;
let nextWishId = 1n;
let nextCouponId = 1n;
let nextOtpId = 1n;
let nextSessionSeq = 1;

function matchesWhere(row, where = {}) {
  if (!where) return true;
  return Object.entries(where).every(([key, expected]) => {
    if (key === 'OR') return expected.some((part) => matchesWhere(row, part));
    if (key === 'NOT') return !matchesWhere(row, expected);
    if (key === 'product' && expected && typeof expected === 'object') {
      const prod = productsTable.find((p) => p.id === row.productId);
      return prod ? matchesWhere(prod, expected) : false;
    }
    const val = row[key];
    if (expected && typeof expected === 'object' && !(expected instanceof Date)) {
      if ('lte' in expected && !(new Date(val) <= new Date(expected.lte))) return false;
      if ('gte' in expected && !(new Date(val) >= new Date(expected.gte))) return false;
      if ('gt' in expected && !(val > expected.gt)) return false;
      if ('not' in expected && val === expected.not) return false;
      if ('contains' in expected && !String(val || '').toLowerCase().includes(String(expected.contains).toLowerCase())) {
        return false;
      }
      return true;
    }
    return val === expected;
  });
}

function resetData() {
  const now = new Date();
  const future = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const past = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

  bannersTable = [
    {
      id: 1n,
      title: 'Monsoon Paddy Spares Sale',
      subtitle: 'Genuine Vels Claws',
      badgeText: '15% OFF',
      placement: 'HOME',
      imageUrl: 'https://cdn.example.com/banner.jpg',
      imageMime: null,
      imageWidth: 1200,
      imageHeight: 400,
      imageSizeBytes: null,
      buttonText: 'Shop Now',
      linkType: 'CATEGORY',
      linkTargetId: '1',
      deepLink: 'velsagro://categories/1',
      sortOrder: 1,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  brandsTable = [
    {
      id: 1n,
      name: 'Vels',
      slug: 'vels',
      code: 'BRD-VELS',
      origin: 'Coimbatore, India',
      tier: 'OEM',
      description: 'Official Vels spares',
      imageUrl: null,
      imageMime: 'image/png',
      imageWidth: 512,
      imageHeight: 512,
      imageSizeBytes: 2048,
      sortOrder: 1,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  categoriesTable = [
    {
      id: 1n,
      brandId: 1n,
      name: 'Planting Claws',
      slug: 'planting-claws',
      code: 'CAT-CLAW',
      description: 'Claws & tips',
      icon: 'claw',
      accentColor: '#009140',
      imageUrl: null,
      imageMime: 'image/png',
      imageWidth: 512,
      imageHeight: 512,
      imageSizeBytes: 1024,
      sortOrder: 1,
      isFeatured: true,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  subcategoriesTable = [
    {
      id: 10n,
      categoryId: 1n,
      name: 'Titanium Claws',
      slug: 'titanium-claws',
      code: 'SUB-CLW-TI',
      description: 'Hardened claws',
      implementType: '8-Row Transplanter',
      minHPRange: 'All Models',
      imageUrl: null,
      imageMime: 'image/png',
      imageWidth: 512,
      imageHeight: 512,
      imageSizeBytes: 1024,
      sortOrder: 1,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  productsTable = [
    {
      id: 1n,
      brandId: 1n,
      categoryId: 1n,
      subcategoryId: 10n,
      sku: 'VA-CLW-001',
      partNumber: '356-411-01',
      modelCode: 'VA-800',
      name: 'Vels RH Planting Claw',
      slug: 'vels-rh-planting-claw',
      description: 'Genuine RH claw',
      specifications: { material: 'Titanium Alloy' },
      compatibleModels: 'VA-600, VA-800',
      searchText: 'vels rh planting claw va-clw-001',
      hsnCode: '84329090',
      mrp: 650,
      sellingPrice: 550,
      wholesalePrice: 490,
      costPrice: 380,
      gstRate: 18,
      stockQty: 8,
      lowStockThreshold: 3,
      weightKg: 0.45,
      lengthCm: 15,
      widthCm: 6,
      heightCm: 4,
      isReturnable: true,
      returnWindowDays: 7,
      sortOrder: 1,
      isFeatured: true,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      images: [],
    },
    {
      id: 2n,
      brandId: 1n,
      categoryId: 1n,
      subcategoryId: 10n,
      sku: 'VA-CLW-002',
      partNumber: '356-411-02',
      modelCode: 'VA-800',
      name: 'Vels LH Planting Claw',
      slug: 'vels-lh-planting-claw',
      description: 'Genuine LH claw',
      specifications: { material: 'Hardened Steel' },
      compatibleModels: 'VA-600, VA-800',
      searchText: 'vels lh planting claw va-clw-002',
      hsnCode: '84329090',
      mrp: 1200,
      sellingPrice: 1000,
      wholesalePrice: 880,
      costPrice: 700,
      gstRate: 18,
      stockQty: 5,
      lowStockThreshold: 2,
      weightKg: 0.45,
      lengthCm: 15,
      widthCm: 6,
      heightCm: 4,
      isReturnable: true,
      returnWindowDays: 7,
      sortOrder: 2,
      isFeatured: false,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      images: [],
    },
    {
      id: 3n,
      brandId: 1n,
      categoryId: 1n,
      subcategoryId: 10n,
      sku: 'VA-CLW-OOS',
      partNumber: '356-411-03',
      modelCode: 'VA-800',
      name: 'Vels Out Of Stock Pin',
      slug: 'vels-out-of-stock-pin',
      description: 'Zero stock test part',
      specifications: null,
      compatibleModels: 'VA-800',
      searchText: 'vels out of stock pin va-clw-oos',
      hsnCode: '84329090',
      mrp: 300,
      sellingPrice: 250,
      wholesalePrice: 200,
      costPrice: 150,
      gstRate: 18,
      stockQty: 0,
      lowStockThreshold: 2,
      weightKg: 0.2,
      lengthCm: 10,
      widthCm: 5,
      heightCm: 3,
      isReturnable: true,
      returnWindowDays: 7,
      sortOrder: 3,
      isFeatured: false,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      images: [],
    },
  ];
  customersTable = [
    {
      id: 101n,
      fullName: 'Murugan Farmer',
      mobile: '+919800000099',
      email: 'murugan@example.com',
      referrerPartnerId: null,
      status: 'ACTIVE',
      mobileVerifiedAt: now,
      emailVerifiedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  customerOtpsTable = [];
  customerSessionsTable = [];
  guestSessionsTable = [];
  cartItemsTable = [];
  wishlistItemsTable = [];
  couponsTable = [
    {
      id: 1n,
      code: 'VELS100',
      title: '₹100 Off Vels Spares',
      description: 'Min order ₹999',
      discountType: 'FLAT',
      discountValue: 100,
      minOrderAmount: 999,
      maxDiscountAmount: 100,
      audience: 'ALL',
      customerId: null,
      partnerId: null,
      categoryId: null,
      productId: null,
      usageLimitTotal: null,
      usageLimitPerCustomer: 3,
      startsAt: past,
      endsAt: future,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2n,
      code: 'HARVEST20',
      title: '20% Off (Max ₹250)',
      description: 'Percent with max cap',
      discountType: 'PERCENT',
      discountValue: 20,
      minOrderAmount: 500,
      maxDiscountAmount: 250,
      audience: 'ALL',
      customerId: null,
      partnerId: null,
      categoryId: null,
      productId: null,
      usageLimitTotal: null,
      usageLimitPerCustomer: 2,
      startsAt: past,
      endsAt: future,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3n,
      code: 'OLDEXPIRED',
      title: 'Expired Promo',
      description: null,
      discountType: 'FLAT',
      discountValue: 50,
      minOrderAmount: 0,
      maxDiscountAmount: 50,
      audience: 'ALL',
      customerId: null,
      partnerId: null,
      categoryId: null,
      productId: null,
      usageLimitTotal: null,
      usageLimitPerCustomer: 1,
      startsAt: past,
      endsAt: new Date(now.getTime() - 1000),
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  couponRedemptionsTable = [];

  nextCartId = 1n;
  nextWishId = 1n;
  nextCouponId = 4n;
  nextOtpId = 1n;
  nextSessionSeq = 1;
}

function hydrateProduct(p) {
  return {
    ...p,
    brand: brandsTable.find((b) => b.id === p.brandId) || null,
    category: categoriesTable.find((c) => c.id === p.categoryId) || null,
    subcategory: subcategoriesTable.find((s) => s.id === p.subcategoryId) || null,
  };
}

function hydrateCoupon(c) {
  return {
    ...c,
    customer: c.customerId ? customersTable.find((u) => u.id === c.customerId) || null : null,
    partner: null,
    category: c.categoryId ? categoriesTable.find((cat) => cat.id === c.categoryId) || null : null,
    product: c.productId ? productsTable.find((pr) => pr.id === c.productId) || null : null,
    _count: {
      redemptions: couponRedemptionsTable.filter((r) => r.couponId === c.id && r.releasedAt === null).length,
    },
  };
}

function installMocks() {
  resetData();
  setSmsSender(async () => ({ ok: true }));

  const mockPrisma = {
    $transaction: async (fn) => fn(mockPrisma),
    auditLog: { create: async () => ({ id: 1n }) },
    banner: {
      findMany: async ({ where } = {}) => bannersTable.filter((b) => matchesWhere(b, where)),
    },
    brand: {
      findMany: async ({ where, select } = {}) =>
        brandsTable
          .filter((b) => matchesWhere(b, where))
          .map((b) => ({
            ...b,
            ...(select?.categories
              ? {
                  categories: categoriesTable
                    .filter((c) => c.brandId === b.id && !c.deletedAt)
                    .map((c) => ({
                      ...c,
                      subcategories: subcategoriesTable.filter((s) => s.categoryId === c.id && !s.deletedAt),
                    })),
                }
              : {
                  _count: { categories: categoriesTable.filter((c) => c.brandId === b.id && !c.deletedAt).length },
                }),
          })),
    },
    category: {
      findMany: async ({ where } = {}) =>
        categoriesTable
          .filter((c) => matchesWhere(c, where))
          .map((c) => ({
            ...c,
            brand: brandsTable.find((b) => b.id === c.brandId) || null,
            subcategories: subcategoriesTable.filter((s) => s.categoryId === c.id && !s.deletedAt),
          })),
    },
    compatibilityModel: { findMany: async () => [] },
    machineModel: { findMany: async () => [] },
    product: {
      findMany: async ({ where, take } = {}) => {
        const list = productsTable.filter((p) => matchesWhere(p, where)).map(hydrateProduct);
        return take ? list.slice(0, take) : list;
      },
      findFirst: async ({ where } = {}) => {
        const found = productsTable.find((p) => matchesWhere(p, where));
        return found ? hydrateProduct(found) : null;
      },
      groupBy: async ({ by, where }) => {
        const field = by[0];
        const filtered = productsTable.filter((p) => {
          if (where?.deletedAt === null && p.deletedAt !== null) return false;
          if (where?.isActive !== undefined && p.isActive !== where.isActive) return false;
          return p[field] != null;
        });
        const map = new Map();
        for (const row of filtered) {
          const k = row[field];
          map.set(k, (map.get(k) || 0) + 1);
        }
        return Array.from(map.entries()).map(([k, count]) => ({ [field]: k, _count: { _all: count } }));
      },
    },
    guestSession: {
      upsert: async ({ where, create, update }) => {
        let gs = guestSessionsTable.find((g) => g.id === where.id);
        if (gs) {
          Object.assign(gs, update, { updatedAt: new Date() });
        } else {
          gs = { ...create, mergedIntoCustomerId: null, mergedAt: null, createdAt: new Date(), updatedAt: new Date() };
          guestSessionsTable.push(gs);
        }
        return gs;
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const g of guestSessionsTable) {
          if (g.id === where.id) {
            Object.assign(g, data);
            count += 1;
          }
        }
        return { count };
      },
    },
    cartItem: {
      count: async ({ where } = {}) => cartItemsTable.filter((r) => matchesWhere(r, where)).length,
      findMany: async ({ where } = {}) =>
        cartItemsTable
          .filter((r) => matchesWhere(r, where))
          .map((r) => ({ ...r, product: hydrateProduct(productsTable.find((p) => p.id === r.productId)) })),
      findFirst: async ({ where } = {}) => {
        const row = cartItemsTable.find((r) => matchesWhere(r, where));
        if (!row) return null;
        return { ...row, product: hydrateProduct(productsTable.find((p) => p.id === row.productId)) };
      },
      create: async ({ data }) => {
        const row = {
          id: nextCartId++,
          customerId: data.customerId ?? null,
          guestSessionId: data.guestSessionId ?? null,
          productId: BigInt(data.productId),
          quantity: data.quantity,
          unitPriceSnapshot: data.unitPriceSnapshot,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        cartItemsTable.push(row);
        return row;
      },
      update: async ({ where, data }) => {
        const row = cartItemsTable.find((r) => r.id === BigInt(where.id));
        if (row) Object.assign(row, data, { updatedAt: new Date() });
        return row;
      },
      delete: async ({ where }) => {
        cartItemsTable = cartItemsTable.filter((r) => r.id !== BigInt(where.id));
        return { id: where.id };
      },
      deleteMany: async ({ where }) => {
        const before = cartItemsTable.length;
        cartItemsTable = cartItemsTable.filter((r) => !matchesWhere(r, where));
        return { count: before - cartItemsTable.length };
      },
    },
    wishlistItem: {
      count: async ({ where } = {}) => wishlistItemsTable.filter((r) => matchesWhere(r, where)).length,
      findMany: async ({ where } = {}) =>
        wishlistItemsTable
          .filter((r) => matchesWhere(r, where))
          .map((r) => ({ ...r, product: hydrateProduct(productsTable.find((p) => p.id === r.productId)) })),
      findFirst: async ({ where } = {}) => wishlistItemsTable.find((r) => matchesWhere(r, where)) || null,
      create: async ({ data }) => {
        const row = {
          id: nextWishId++,
          customerId: data.customerId ?? null,
          guestSessionId: data.guestSessionId ?? null,
          productId: BigInt(data.productId),
          createdAt: new Date(),
        };
        wishlistItemsTable.push(row);
        return row;
      },
      update: async ({ where, data }) => {
        const row = wishlistItemsTable.find((r) => r.id === BigInt(where.id));
        if (row) Object.assign(row, data);
        return row;
      },
      delete: async ({ where }) => {
        wishlistItemsTable = wishlistItemsTable.filter((r) => r.id !== BigInt(where.id));
        return { id: where.id };
      },
      deleteMany: async ({ where }) => {
        const before = wishlistItemsTable.length;
        wishlistItemsTable = wishlistItemsTable.filter((r) => !matchesWhere(r, where));
        return { count: before - wishlistItemsTable.length };
      },
    },
    coupon: {
      findMany: async ({ where } = {}) => couponsTable.filter((c) => matchesWhere(c, where)).map(hydrateCoupon),
      findFirst: async ({ where } = {}) => {
        const row = couponsTable.find((c) => matchesWhere(c, where));
        return row ? hydrateCoupon(row) : null;
      },
      create: async ({ data }) => {
        const row = {
          id: nextCouponId++,
          ...data,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        couponsTable.push(row);
        return hydrateCoupon(row);
      },
      update: async ({ where, data }) => {
        const row = couponsTable.find((c) => c.id === BigInt(where.id));
        if (row) Object.assign(row, data, { updatedAt: new Date() });
        return row ? hydrateCoupon(row) : null;
      },
    },
    couponRedemption: {
      count: async ({ where } = {}) => couponRedemptionsTable.filter((r) => matchesWhere(r, where)).length,
      findMany: async ({ where } = {}) => couponRedemptionsTable.filter((r) => matchesWhere(r, where)),
    },
    customer: {
      findFirst: async ({ where } = {}) => customersTable.find((c) => matchesWhere(c, where)) || null,
      findUnique: async ({ where } = {}) => customersTable.find((c) => matchesWhere(c, where)) || null,
    },
    customerOtp: {
      count: async () => 0,
      findFirst: async ({ where } = {}) =>
        customerOtpsTable
          .filter((o) => matchesWhere(o, where))
          .sort((a, b) => b.createdAt - a.createdAt)[0] || null,
      create: async ({ data }) => {
        const row = { id: nextOtpId++, attempts: 0, consumedAt: null, createdAt: new Date(), ...data };
        customerOtpsTable.push(row);
        return row;
      },
      update: async ({ where, data }) => {
        const row = customerOtpsTable.find((o) => o.id === BigInt(where.id));
        if (row) Object.assign(row, data);
        return row;
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const row of customerOtpsTable) {
          if (matchesWhere(row, where)) {
            Object.assign(row, data);
            count += 1;
          }
        }
        return { count };
      },
    },
    customerSession: {
      create: async ({ data }) => {
        const row = {
          id: `csess_${nextSessionSeq++}`,
          revokedAt: null,
          createdAt: new Date(),
          ...data,
        };
        customerSessionsTable.push(row);
        return row;
      },
      findFirst: async ({ where } = {}) => {
        const row = customerSessionsTable.find((s) => matchesWhere(s, where));
        if (!row) return null;
        return { ...row, customer: customersTable.find((c) => c.id === row.customerId) || null };
      },
    },
  };

  setPrismaClient(mockPrisma);
}

async function api(path, { method = 'GET', body, token, guestSessionId } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (guestSessionId) headers['X-Guest-Session'] = guestSessionId;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

describe('Storefront Home, Cart, Wishlist, Guest Merge & Coupons APIs', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    adminToken = jwt.sign(
      { id: 1, email: 'superadmin@test.local', user_type: 'SUPER_ADMIN', jti: 'store-test-jti' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    const expectedHash = crypto.createHash('sha256').update(adminToken).digest('hex');
    pool.query = async (sql, params) => {
      if (String(sql).includes('FROM sessions') && params?.[0] === expectedHash) {
        return [[{ id: 'sess-s1', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 60000) }]];
      }
      if (String(sql).includes('FROM admin_users')) {
        return [[{ id: 1, email: 'superadmin@test.local', first_name: 'Super', last_name: 'Admin', phone: null, job_title: null, is_active: 1 }]];
      }
      return [[{ insertId: 1 }]];
    };

    installMocks();
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    pool.query = originalPoolQuery;
    setPrismaClient(undefined);
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    installMocks();
  });

  it('returns live productCount on Brands/Categories and serves combined Storefront Home feed', async () => {
    const brandsRes = await api('/api/v1/brands?includeTree=true');
    assert.equal(brandsRes.status, 200);
    assert.equal(brandsRes.body.data[0].productCount, 3);
    assert.equal(brandsRes.body.data[0].categories[0].productCount, 3);
    assert.equal(brandsRes.body.data[0].categories[0].subcategories[0].productCount, 3);

    const homeRes = await api('/api/v1/storefront/home');
    assert.equal(homeRes.status, 200);
    const home = homeRes.body.data;
    assert.equal(home.banners.length, 1);
    assert.equal(home.brands[0].productCount, 3);
    assert.equal(home.categories[0].productCount, 3);
    assert.equal(home.featuredProducts.length, 1);
    assert.equal(home.newArrivals.length, 3);
    // Expired coupon is excluded from activeCoupons
    assert.deepEqual(
      home.activeCoupons.map((c) => c.code),
      ['VELS100', 'HARVEST20']
    );
    assert.equal(home.featuredProducts[0].wholesalePrice, undefined);
  });

  it('requires authenticated customer for cart, wishlist & coupon validation and rejects removed guest-session route', async () => {
    // 1. Anonymous request AND spoofed X-Guest-Session -> 401
    const unauthCart = await api('/api/v1/customer/cart');
    assert.equal(unauthCart.status, 401);

    const guestAttemptCart = await api('/api/v1/customer/cart', { guestSessionId: 'gst_spoof_1234' });
    assert.equal(guestAttemptCart.status, 401);

    const unauthValidate = await api('/api/v1/coupons/validate', {
      method: 'POST',
      body: { code: 'HARVEST20', subtotal: 1000 },
    });
    assert.equal(unauthValidate.status, 401);

    // Removed guest-session endpoint is blocked with 401 by deny-by-default gate
    const guestInit = await api('/api/v1/storefront/guest-session', { method: 'POST' });
    assert.equal(guestInit.status, 401);

    // 2. Login customer via OTP first
    const reqOtp = await api('/api/v1/customer/auth/otp/request', {
      method: 'POST',
      body: { channel: 'sms', mobile: '+919800000099' },
    });
    assert.equal(reqOtp.status, 200);

    const verifyRes = await api('/api/v1/customer/auth/otp/verify', {
      method: 'POST',
      body: { channel: 'sms', mobile: '+919800000099', otp: '1234' },
    });
    assert.equal(verifyRes.status, 200);
    const customerToken = verifyRes.body.data.accessToken;

    // 3. Reject out-of-stock item add
    const oosRes = await api('/api/v1/customer/cart/items', {
      method: 'POST',
      token: customerToken,
      body: { productId: 3, quantity: 1 },
    });
    assert.equal(oosRes.status, 422);
    assert.equal(oosRes.body.code, 'OUT_OF_STOCK');

    // 4. Add product #1 (qty 2 @ 550 = 1100) + product #2 (qty 1 @ 1000 = 1000) -> 2100
    const add1 = await api('/api/v1/customer/cart/items', {
      method: 'POST',
      token: customerToken,
      body: { productId: 1, quantity: 2 },
    });
    assert.equal(add1.status, 201);
    const add2 = await api('/api/v1/customer/cart/items', {
      method: 'POST',
      token: customerToken,
      body: { productId: 2, quantity: 1 },
    });
    assert.equal(add2.status, 201);
    assert.equal(add2.body.data.itemsTotal, 2100);
    assert.equal(add2.body.data.totalQuantity, 3);

    // 5. Simulate admin price drop -> GET /cart reports PRICE_CHANGED warning accurately
    productsTable[0].sellingPrice = 500;
    const warnCart = await api('/api/v1/customer/cart', { token: customerToken });
    assert.equal(warnCart.status, 200);
    assert.equal(warnCart.body.data.itemsTotal, 2000);
    assert.ok(warnCart.body.data.warnings.some((w) => w.code === 'PRICE_CHANGED'));

    // 6. Validate HARVEST20 (20% of 2000 = 400, capped by maxDiscountAmount = 250)
    const couponOk = await api('/api/v1/customer/cart/validate-coupon', {
      method: 'POST',
      token: customerToken,
      body: { code: 'HARVEST20' },
    });
    assert.equal(couponOk.status, 200);
    assert.equal(couponOk.body.data.discountAmount, 250);
    assert.equal(couponOk.body.data.finalTotal, 1750);

    // 7. Validate expired coupon fails cleanly for authenticated customer
    const couponExp = await api('/api/v1/coupons/validate', {
      method: 'POST',
      token: customerToken,
      body: { code: 'OLDEXPIRED', subtotal: 1000 },
    });
    assert.equal(couponExp.status, 422);

    // 8. Save & remove product #2 on customer wishlist
    const w1 = await api('/api/v1/customer/wishlist/items', {
      method: 'POST',
      token: customerToken,
      body: { productId: 2 },
    });
    assert.equal(w1.status, 201);
    assert.equal(w1.body.data.count, 1);

    const custCart = await api('/api/v1/customer/cart', { token: customerToken });
    assert.equal(custCart.status, 200);
    assert.equal(custCart.body.data.itemCount, 2);

    const custWish = await api('/api/v1/customer/wishlist', { token: customerToken });
    assert.equal(custWish.status, 200);
    assert.equal(custWish.body.data.count, 1);
    assert.equal(custWish.status, 200);
    assert.equal(custWish.body.data.count, 1);

    const remWish = await api('/api/v1/customer/wishlist/items/2', {
      method: 'DELETE',
      token: customerToken,
    });
    assert.equal(remWish.status, 200);
    assert.equal(remWish.body.data.count, 0);
  });

  it('supports Admin Coupons CRUD with duplicate-code guard & soft delete', async () => {
    const now = new Date();
    const endsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const createRes = await api('/api/v1/admin/coupons', {
      method: 'POST',
      token: adminToken,
      body: {
        code: 'MONSOON15',
        title: 'Monsoon 15% Off',
        discountType: 'PERCENT',
        discountValue: 15,
        minOrderAmount: 800,
        maxDiscountAmount: 300,
        startsAt: now.toISOString(),
        endsAt,
      },
    });
    assert.equal(createRes.status, 201);
    const createdId = createRes.body.data.id;

    const dupRes = await api('/api/v1/admin/coupons', {
      method: 'POST',
      token: adminToken,
      body: {
        code: 'monsoon15',
        title: 'Dup',
        discountType: 'FLAT',
        discountValue: 50,
        startsAt: now.toISOString(),
        endsAt,
      },
    });
    assert.equal(dupRes.status, 409);

    const patchRes = await api(`/api/v1/admin/coupons/${createdId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { discountValue: 20 },
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.discountValue, 20);

    const delRes = await api(`/api/v1/admin/coupons/${createdId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delRes.status, 200);
  });
});
