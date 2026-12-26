import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import { once } from 'node:events';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.PORT = '4000';
process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'root';
process.env.DB_PASSWORD = '';
process.env.DB_NAME = 'DB-vels';
process.env.DB_PORT = '3306';
process.env.DATABASE_URL = 'mysql://root@localhost:3306/DB-vels?schema=public';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.SETTLEMENT_ENCRYPTION_KEY = 'audit-test-settlement-encryption-key';
process.env.RATE_LIMIT_MAX = '100000';
process.env.JWT_SECRET = 'audit-test-access-secret';
process.env.JWT_REFRESH_SECRET = 'audit-test-refresh-secret';
process.env.PORTAL_JWT_SECRET = 'audit-test-portal-access-secret';
process.env.PORTAL_JWT_REFRESH_SECRET = 'audit-test-portal-refresh-secret';
process.env.CUSTOMER_JWT_ACCESS_SECRET = 'audit-test-customer-access-secret';
process.env.CUSTOMER_JWT_REFRESH_SECRET = 'audit-test-customer-refresh-secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'audit-test-webhook-secret';
process.env.BCRYPT_ROUNDS = '4';

const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { pool } = await import('../src/config/db.js');
const { signAccessToken: signCustomerAccess } = await import('../src/utils/customerTokens.js');
const { signAccessToken: signPortalAccess } = await import('../src/utils/portalJwt.js');
const { default: app } = await import('../src/app.js');

const PROTECTED_ROUTES = [
  // Customer App & Checkout protected routes
  ['POST', '/api/v1/customer/auth/logout'],
  ['GET', '/api/v1/customer/me'],
  ['PATCH', '/api/v1/customer/me'],
  ['POST', '/api/v1/customer/me/deletion'],
  ['PUT', '/api/v1/customer/devices'],
  ['GET', '/api/v1/customer/addresses'],
  ['POST', '/api/v1/customer/addresses'],
  ['PUT', '/api/v1/customer/addresses/1'],
  ['DELETE', '/api/v1/customer/addresses/1'],
  ['POST', '/api/v1/customer/addresses/1/default'],
  ['GET', '/api/v1/customer/cart'],
  ['POST', '/api/v1/customer/cart/items'],
  ['PATCH', '/api/v1/customer/cart/items/1'],
  ['DELETE', '/api/v1/customer/cart/items/1'],
  ['DELETE', '/api/v1/customer/cart'],
  ['POST', '/api/v1/customer/cart/validate-coupon'],
  ['GET', '/api/v1/customer/wishlist'],
  ['POST', '/api/v1/customer/wishlist/items'],
  ['DELETE', '/api/v1/customer/wishlist/items/1'],
  ['DELETE', '/api/v1/customer/wishlist'],
  ['POST', '/api/v1/customer/checkout/quote'],
  ['POST', '/api/v1/customer/orders'],
  ['POST', '/api/v1/customer/orders/1/payment'],
  ['POST', '/api/v1/customer/orders/1/verify-payment'],
  ['GET', '/api/v1/customer/orders'],
  ['GET', '/api/v1/customer/orders/1'],
  ['POST', '/api/v1/customer/orders/1/cancel'],
  ['GET', '/api/v1/customer/orders/1/invoice'],
  ['GET', '/api/v1/customer/orders/1/invoice/html'],
  ['POST', '/api/v1/coupons/validate'],
  ['POST', '/api/v1/storefront/guest-session'],

  // Portal protected routes
  ['GET', '/api/v1/auth/me'],
  ['PUT', '/api/v1/auth/password'],
  ['GET', '/api/v1/auth/sessions'],
  ['DELETE', '/api/v1/auth/sessions/others'],
  ['POST', '/api/v1/auth/sessions/revoke-others'],
  ['DELETE', '/api/v1/auth/sessions/11111111-1111-4111-8111-111111111111'],
  ['POST', '/api/v1/auth/logout'],
  ['GET', '/api/v1/dealerships/VELS-01'],
  ['PATCH', '/api/v1/dealerships/VELS-01'],
  ['GET', '/api/v1/settlement-accounts/1'],
  ['PATCH', '/api/v1/settlement-accounts/1'],
  ['GET', '/api/v1/sales-targets'],
  ['PUT', '/api/v1/sales-targets/2026-12'],

  // Admin Auth, Dashboard Users, Roles & Audit Logs
  ['POST', '/api/v1/admin/auth/logout'],
  ['GET', '/api/v1/admin/auth/me'],
  ['PUT', '/api/v1/admin/auth/me'],
  ['GET', '/api/v1/admin/auth/sessions'],
  ['POST', '/api/v1/admin/auth/sessions/revoke-others'],
  ['GET', '/api/v1/admin/dashboard-users'],
  ['GET', '/api/v1/admin/dashboard-users/1'],
  ['POST', '/api/v1/admin/dashboard-users'],
  ['PUT', '/api/v1/admin/dashboard-users/1'],
  ['PATCH', '/api/v1/admin/dashboard-users/1/reset-password'],
  ['PATCH', '/api/v1/admin/dashboard-users/1/status'],
  ['GET', '/api/v1/admin/roles'],
  ['GET', '/api/v1/admin/roles/permissions'],
  ['GET', '/api/v1/admin/roles/1'],
  ['POST', '/api/v1/admin/roles'],
  ['PUT', '/api/v1/admin/roles/1'],
  ['DELETE', '/api/v1/admin/roles/1'],
  ['GET', '/api/v1/admin/audit-logs'],
  ['GET', '/api/v1/admin/login-attempts'],

  // Admin Banners, Brands, Categories, Subcategories, Products, Coupons, Orders & Invoices
  ['GET', '/api/v1/admin/banners'],
  ['GET', '/api/v1/admin/banners/1'],
  ['POST', '/api/v1/admin/banners'],
  ['PATCH', '/api/v1/admin/banners/1'],
  ['DELETE', '/api/v1/admin/banners/1'],
  ['GET', '/api/v1/admin/brands'],
  ['GET', '/api/v1/admin/brands/1'],
  ['POST', '/api/v1/admin/brands'],
  ['PATCH', '/api/v1/admin/brands/1'],
  ['DELETE', '/api/v1/admin/brands/1'],
  ['GET', '/api/v1/admin/categories'],
  ['GET', '/api/v1/admin/categories/1'],
  ['POST', '/api/v1/admin/categories'],
  ['PATCH', '/api/v1/admin/categories/1'],
  ['DELETE', '/api/v1/admin/categories/1'],
  ['GET', '/api/v1/admin/subcategories'],
  ['GET', '/api/v1/admin/subcategories/1'],
  ['POST', '/api/v1/admin/subcategories'],
  ['PATCH', '/api/v1/admin/subcategories/1'],
  ['DELETE', '/api/v1/admin/subcategories/1'],
  ['GET', '/api/v1/admin/products'],
  ['GET', '/api/v1/admin/products/1'],
  ['POST', '/api/v1/admin/products'],
  ['PATCH', '/api/v1/admin/products/1'],
  ['DELETE', '/api/v1/admin/products/1'],
  ['POST', '/api/v1/admin/products/1/stock/adjust'],
  ['POST', '/api/v1/admin/products/1/images'],
  ['DELETE', '/api/v1/admin/products/1/images/1'],
  ['PUT', '/api/v1/admin/products/1/images/reorder'],
  ['GET', '/api/v1/admin/coupons'],
  ['GET', '/api/v1/admin/coupons/1'],
  ['GET', '/api/v1/admin/coupons/1/usages'],
  ['POST', '/api/v1/admin/coupons'],
  ['PATCH', '/api/v1/admin/coupons/1'],
  ['DELETE', '/api/v1/admin/coupons/1'],
  ['GET', '/api/v1/admin/invoices'],
  ['GET', '/api/v1/admin/invoices/1/html'],
  ['GET', '/api/v1/admin/orders'],
  ['GET', '/api/v1/admin/orders/1'],
  ['PATCH', '/api/v1/admin/orders/1/transition'],
  ['PATCH', '/api/v1/admin/orders/1/payment'],

  // Deny-by-default check on unknown internal path
  ['GET', '/api/v1/internal-debug-check'],
];

const PUBLIC_ALLOWLIST_ROUTES = [
  ['GET', '/api/health'],
  ['POST', '/api/v1/customer/auth/otp/request', {}],
  ['POST', '/api/v1/customer/auth/otp/verify', {}],
  ['POST', '/api/v1/customer/auth/register', {}],
  ['POST', '/api/v1/customer/auth/refresh', {}],
  ['GET', '/api/v1/customer/auth/referral/VELS100'],
  ['POST', '/api/v1/auth/login', {}],
  ['POST', '/api/v1/auth/refresh', {}],
  ['POST', '/api/v1/auth/forgot-password', {}],
  ['POST', '/api/v1/auth/reset-password', {}],
  ['POST', '/api/v1/admin/auth/login', {}],
  ['POST', '/api/v1/admin/auth/admin/login', {}],
  ['POST', '/api/v1/admin/auth/dashboard/login', {}],
  ['POST', '/api/v1/webhooks/razorpay', {}],
  ['GET', '/api/v1/banners'],
  ['GET', '/api/v1/banners/1/image'],
  ['GET', '/api/v1/brands'],
  ['GET', '/api/v1/brands/1/image'],
  ['GET', '/api/v1/brands/1/categories'],
  ['GET', '/api/v1/categories'],
  ['GET', '/api/v1/categories/1/image'],
  ['GET', '/api/v1/categories/subcategories/1/image'],
  ['GET', '/api/v1/categories/1/subcategories'],
  ['GET', '/api/v1/products'],
  ['GET', '/api/v1/products/images/1'],
  ['GET', '/api/v1/products/1'],
  ['GET', '/api/v1/storefront/home'],
  ['GET', '/api/v1/coupons'],
  ['GET', '/api/v1/customer/coupons'],
  ['GET', '/api/v1/orders/track?orderNumber=ORD-2612-ABCDEF1234'],
];

let server;
let baseUrl;
let originalPoolQuery;
let originalPoolGetConnection;
let adminToken;
let staffToken;
let customerAToken;
let mechanicToken;
const resetCalls = [];

function installMocks() {
  const emptyListModel = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    count: async () => 0,
  };

  setPrismaClient({
    $transaction: async run => run({
      partnerProfile: { findUnique: async ({where}) => ({
        userId: 2, status: where.id === 3n ? 'PENDING' : 'ACTIVE',
        partnerType: where.id === 1n ? 'DEALER' : 'MECHANIC',
      }) },
      user: { updateMany: async ({where,data}) => {
        assert.match(data.passwordHash, /^\$2/);
        resetCalls.push(where.role);
        return {count:1};
      } },
      userSession: {updateMany: async ({where}) => resetCalls.push(['sessions',where.userId])},
      passwordResetRequest: {updateMany: async ({where}) => resetCalls.push(['links',where.userId])},
    }),
    banner: { ...emptyListModel },
    brand: { ...emptyListModel },
    category: { ...emptyListModel },
    subcategory: { ...emptyListModel },
    product: { ...emptyListModel },
    productImage: { ...emptyListModel },
    coupon: { ...emptyListModel },
    partnerProfile: { ...emptyListModel },
    customer: {
      findFirst: async ({ where }) => {
        if (where?.id === 101n) {
          return { id: 101n, fullName: 'Customer A', mobile: '+919800000101', email: 'a@example.com', status: 'ACTIVE', deletedAt: null };
        }
        return null;
      },
      findUnique: async ({ where }) => {
        if (where?.id === 101n) {
          return { id: 101n, fullName: 'Customer A', status: 'ACTIVE', deletedAt: null };
        }
        return null;
      },
    },
    customerSession: {
      findFirst: async ({ where }) => {
        if (where?.id === 'cust-sess-a') {
          return {
            id: 'cust-sess-a',
            customerId: 101n,
            expiresAt: new Date(Date.now() + 600000),
            revokedAt: null,
            customer: { id: 101n, fullName: 'Customer A', mobile: '+919800000101', email: 'a@example.com', status: 'ACTIVE', deletedAt: null },
          };
        }
        return null;
      },
      findUnique: async ({ where }) => {
        if (where?.id === 'cust-sess-a') {
          return { id: 'cust-sess-a', customerId: 101n, expiresAt: new Date(Date.now() + 600000), revokedAt: null };
        }
        return null;
      },
      update: async () => ({}),
    },
    user: {
      findFirst: async ({ where }) => {
        if (where?.id === 2) {
          return { id: 2, email: 'mech@vels.local', fullName: 'Mechanic One', role: 'mechanic', dealershipId: 1, partnerProfile: { status: 'ACTIVE', partnerType: 'MECHANIC' } };
        }
        return null;
      },
      findUnique: async ({ where }) => {
        if (where?.id === 2) {
          return { id: 2, email: 'mech@vels.local', fullName: 'Mechanic One', role: 'mechanic', dealershipId: 1, partnerProfile: { status: 'ACTIVE', partnerType: 'MECHANIC' } };
        }
        return null;
      },
    },
    userSession: {
      findFirst: async ({ where }) => {
        if (where?.id === 'portal-sess-mech') {
          return {
            id: 'portal-sess-mech',
            userId: 2,
            expiresAt: new Date(Date.now() + 600000),
            revokedAt: null,
            user: { id: 2, email: 'mech@vels.local', fullName: 'Mechanic One', role: 'mechanic', dealershipId: 1, partnerProfile: { status: 'ACTIVE', partnerType: 'MECHANIC' } },
          };
        }
        return null;
      },
      findUnique: async ({ where }) => {
        if (where?.id === 'portal-sess-mech') {
          return { id: 'portal-sess-mech', userId: 2, expiresAt: new Date(Date.now() + 600000), revokedAt: null };
        }
        return null;
      },
      update: async () => ({}),
    },
    settlementAccount: {
      findUnique: async () => ({ id: 1, userId: 1, holderName: 'Dealer', accountNumber: 'enc', bankName: 'SBI', ifsc: 'SBIN0000001', accountType: 'CURRENT' }),
    },
    order: {
      findFirst: async ({ where }) => {
        // Order 9001 belongs to Customer 102, so Customer 101 must never see it (null -> 404).
        if (where?.orderNumber === 'ORD-2612-ABCDEF1234') return null;
        if (where?.id === 9001n && where?.customerId === 101n) return null;
        return null;
      },
    },
  });
}

async function rawFetch(method, routePath, { body, token, headers: extraHeaders = {} } = {}) {
  const headers = { ...extraHeaders };
  if (body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${baseUrl}${routePath}`, {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  let parsed = null;
  try {
    parsed = await response.json();
  } catch {
    parsed = null;
  }
  return { status: response.status, body: parsed, headers: response.headers };
}

describe('Phase 3 - API Security Audit & Every-Route Verification', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    originalPoolGetConnection = pool.getConnection.bind(pool);

    adminToken = jwt.sign(
      { id: 1, email: 'superadmin@test.local', user_type: 'SUPER_ADMIN', jti: 'audit-admin-jti' },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '15m' }
    );
    staffToken = jwt.sign(
      { id: 10, email: 'staff@test.local', user_type: 'DASHBOARD_USER', jti: 'audit-staff-jti' },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '15m' }
    );
    const adminHash = crypto.createHash('sha256').update(adminToken).digest('hex');
    const staffHash = crypto.createHash('sha256').update(staffToken).digest('hex');

    customerAToken = signCustomerAccess(101n, 'cust-sess-a');
    mechanicToken = signPortalAccess({ id: 2, role: 'mechanic' }, 'portal-sess-mech');

    pool.getConnection = async () => ({
      query: async () => [[{ 1: 1 }]],
      release: () => {},
    });

    pool.query = async (sql, params) => {
      const q = String(sql);
      if (q.includes('FROM sessions') && params?.[0] === adminHash) {
        return [[{ id: 'sess-adm', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 600000) }]];
      }
      if (q.includes('FROM sessions') && params?.[0] === staffHash) {
        return [[{ id: 'sess-stf', user_type: 'DASHBOARD_USER', user_id: 10, is_revoked: 0, expires_at: new Date(Date.now() + 600000) }]];
      }
      if (q.includes('FROM admin_users')) {
        return [[{ id: 1, email: 'superadmin@test.local', first_name: 'Super', last_name: 'Admin', phone: null, job_title: null, is_active: 1 }]];
      }
      if (q.includes('FROM dashboard_users')) {
        return [[{ id: 10, email: 'staff@test.local', first_name: 'Staff', last_name: 'User', phone: null, job_title: null, is_active: 1, role_id: 2, role_name: 'Viewer', is_system: 0 }]];
      }
      return [[]];
    };

    installMocks();
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    delete process.env.ENABLE_TEST_RATE_LIMIT;
    pool.query = originalPoolQuery;
    pool.getConnection = originalPoolGetConnection;
    setPrismaClient(undefined);
    await new Promise((resolve) => server.close(resolve));
  });

  it(`enforces deny-by-default 401 on ALL ${PROTECTED_ROUTES.length} protected API routes with no token`, async () => {
    for (const [method, routePath] of PROTECTED_ROUTES) {
      const res = await rawFetch(method, routePath);
      assert.equal(
        res.status,
        401,
        `Expected 401 for unauthenticated ${method} ${routePath}, got ${res.status}`
      );
    }
  });

  it(`allows ALL ${PUBLIC_ALLOWLIST_ROUTES.length} public allowlist routes to be reached without 401`, async () => {
    for (const [method, routePath, body] of PUBLIC_ALLOWLIST_ROUTES) {
      const res = await rawFetch(method, routePath, body ? { body } : {});
      assert.notEqual(
        res.status,
        401,
        `Public allowlist route ${method} ${routePath} unexpectedly returned 401`
      );
    }
  });

  it('rejects forged, expired, alg:none, and wrong-app JWTs with 401', async () => {
    const forgedAdmin = jwt.sign({ id: 1, user_type: 'SUPER_ADMIN', jti: 'x' }, 'wrong-secret', { algorithm: 'HS256' });
    const expiredAdmin = jwt.sign({ id: 1, user_type: 'SUPER_ADMIN', jti: 'x' }, process.env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: '-10s',
    });
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ id: 1, user_type: 'SUPER_ADMIN', jti: 'x', exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url');
    const algNoneToken = `${header}.${payload}.`;

    for (const badToken of [forgedAdmin, expiredAdmin, algNoneToken, customerAToken]) {
      const res = await rawFetch('GET', '/api/v1/admin/banners', { token: badToken });
      assert.equal(res.status, 401);
    }

    // Admin token rejected on Customer routes
    const admOnCustomer = await rawFetch('GET', '/api/v1/customer/me', { token: adminToken });
    assert.equal(admOnCustomer.status, 401);

    // Forged token rejected on Portal routes
    const forgedPortal = jwt.sign({ role: 'dealer', sessionId: 'x', tokenType: 'portal-access' }, 'wrong-secret', {
      algorithm: 'HS256',
      subject: '1',
    });
    const badPortal = await rawFetch('GET', '/api/v1/auth/me', { token: forgedPortal });
    assert.equal(badPortal.status, 401);
  });

  it('restricts partner resets to super admins and revokes sessions and links for both roles', async () => {
    const reset = (id, partnerType, token = adminToken, password = 'Test-only-secret-123') =>
      rawFetch('POST', '/api/v1/admin/partners/' + id + '/reset-password',
        { token, body: { email:'partner@example.com', partnerType, password } });
    assert.equal((await reset(1,'DEALER',staffToken)).status,403);
    assert.equal((await reset(1,'DEALER',adminToken,'short')).status,400);
    assert.equal((await reset(3,'MECHANIC')).status,409);
    assert.equal((await reset(1,'MECHANIC')).status,409);
    assert.equal((await reset(1,'DEALER')).status,200);
    assert.equal((await reset(2,'MECHANIC')).status,200);
    assert.deepEqual(resetCalls,['dealer',['sessions',2],['links',2],'mechanic',['sessions',2],['links',2]]);
  });

  it('enforces authorization (403 RBAC) and cross-customer order IDOR protection (404)', async () => {
    // Mechanic is blocked from settlement account read
    const mechRes = await rawFetch('GET', '/api/v1/settlement-accounts/1', { token: mechanicToken });
    assert.equal(mechRes.status, 403);

    // Non-superadmin staff is blocked from superadmin dashboard-users management
    const staffRes = await rawFetch('GET', '/api/v1/admin/dashboard-users', { token: staffToken });
    assert.equal(staffRes.status, 403);

    // Customer A cannot read Customer B's order #9001
    const idorRes = await rawFetch('GET', '/api/v1/customer/orders/9001', { token: customerAToken });
    assert.equal(idorRes.status, 404);
  });

  it('rejects invalid URL scheme, negative product price, short staff password, and bad path ID with 400', async () => {
    const badBanner = await rawFetch('POST', '/api/v1/admin/banners', {
      token: adminToken,
      body: { title: 'Test', imageUrl: 'http://insecure.example.com/banner.png' },
    });
    assert.equal(badBanner.status, 400);

    const badProduct = await rawFetch('POST', '/api/v1/admin/products', {
      token: adminToken,
      body: { name: 'Part', categoryId: 1, mrp: 100, sellingPrice: -5 },
    });
    assert.equal(badProduct.status, 400);

    const badStaff = await rawFetch('POST', '/api/v1/admin/dashboard-users', {
      token: adminToken,
      body: { email: 'newstaff@vels.local', first_name: 'New', role_id: 2, password: '123' },
    });
    assert.equal(badStaff.status, 400);

    const badId = await rawFetch('GET', '/api/v1/admin/dashboard-users/not-a-number', { token: adminToken });
    assert.equal(badId.status, 400);
  });

  it('rejects forged Razorpay webhook signature with 400 and enforces strict rate limit (429)', async () => {
    const badWh = await rawFetch('POST', '/api/v1/webhooks/razorpay', {
      headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': 'forged_sig' },
      body: JSON.stringify({ event: 'payment.captured' }),
    });
    assert.equal(badWh.status, 400);

    process.env.ENABLE_TEST_RATE_LIMIT = 'true';
    try {
      let saw429 = false;
      for (let i = 1; i <= 16; i += 1) {
        const res = await rawFetch('GET', '/api/v1/orders/track?orderNumber=ORD-2612-ABCDEF1234');
        if (i <= 15) {
          assert.notEqual(res.status, 429, `Request ${i} hit rate limit prematurely`);
        } else if (res.status === 429) {
          saw429 = true;
        }
      }
      assert.equal(saw429, true, 'Expected 16th request on /api/v1/orders/track to return 429');
    } finally {
      delete process.env.ENABLE_TEST_RATE_LIMIT;
    }
  });
});
