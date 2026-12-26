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
process.env.SETTLEMENT_ENCRYPTION_KEY = 'matrix-test-settlement-enc-key';
process.env.RATE_LIMIT_MAX = '100000';
process.env.JWT_SECRET = 'matrix-test-access-secret';
process.env.JWT_REFRESH_SECRET = 'matrix-test-refresh-secret';
process.env.PORTAL_JWT_SECRET = 'matrix-test-portal-access-secret';
process.env.PORTAL_JWT_REFRESH_SECRET = 'matrix-test-portal-refresh-secret';
process.env.CUSTOMER_JWT_ACCESS_SECRET = 'matrix-test-customer-access-secret';
process.env.CUSTOMER_JWT_REFRESH_SECRET = 'matrix-test-customer-refresh-secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'matrix-test-webhook-secret';
process.env.BCRYPT_ROUNDS = '4';

const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { pool } = await import('../src/config/db.js');
const { signAccessToken: signCustomerAccess } = await import('../src/utils/customerTokens.js');
const { signAccessToken: signPortalAccess } = await import('../src/utils/portalJwt.js');
const { default: app } = await import('../src/app.js');

const PROTECTED_ROUTES = [
  // Customer App & Checkout (30)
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

  // Portal (14)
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

  // Admin Auth, Users, Roles & Audit (19)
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

  // Admin Banners, Brands, Categories, Subcategories, Products, Coupons, Orders & Invoices (41)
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
  ['GET', '/api/v1/unknown-protected-endpoint'],
];

const PUBLIC_ROUTES = [
  ['GET', '/', undefined, 200],
  ['GET', '/health', undefined, 200],
  ['GET', '/api/health', undefined, 200],
  ['GET', '/api/docs.json', undefined, 200],
  ['GET', '/api/docs/otp-switcher.js', undefined, 200],
  ['POST', '/api/v1/customer/auth/otp/request', {}, 422],
  ['POST', '/api/v1/customer/auth/otp/verify', {}, 422],
  ['POST', '/api/v1/customer/auth/register', {}, 422],
  ['POST', '/api/v1/customer/auth/refresh', {}, 422],
  ['GET', '/api/v1/customer/auth/referral/VELS100', undefined, 422],
  ['POST', '/api/v1/auth/login', {}, 422],
  ['POST', '/api/v1/auth/refresh', {}, 422],
  ['POST', '/api/v1/auth/forgot-password', {}, 422],
  ['POST', '/api/v1/auth/reset-password', {}, 422],
  ['POST', '/api/v1/admin/auth/login', {}, 400],
  ['POST', '/api/v1/admin/auth/admin/login', {}, 400],
  ['POST', '/api/v1/admin/auth/dashboard/login', {}, 400],
  ['POST', '/api/v1/webhooks/razorpay', {}, 400],
  ['GET', '/api/v1/banners', undefined, 200],
  ['GET', '/api/v1/banners/1/image', undefined, 404],
  ['GET', '/api/v1/brands', undefined, 200],
  ['GET', '/api/v1/brands/1/image', undefined, 404],
  ['GET', '/api/v1/brands/1/categories', undefined, 404],
  ['GET', '/api/v1/categories', undefined, 200],
  ['GET', '/api/v1/categories/1/image', undefined, 404],
  ['GET', '/api/v1/categories/subcategories/1/image', undefined, 404],
  ['GET', '/api/v1/categories/1/subcategories', undefined, 404],
  ['GET', '/api/v1/products', undefined, 200],
  ['GET', '/api/v1/products/images/1', undefined, 404],
  ['GET', '/api/v1/products/1', undefined, 404],
  ['GET', '/api/v1/storefront/home', undefined, 200],
  ['GET', '/api/v1/coupons', undefined, 200],
  ['GET', '/api/v1/customer/coupons', undefined, 200],
  ['GET', '/api/v1/orders/track?orderNumber=ORD-2612-ABCDEF1234&contact=9800000001', undefined, 404],
];

const RBAC_STAFF_DENIED_ADMIN_ROUTES = [
  ['GET', '/api/v1/admin/dashboard-users'],
  ['POST', '/api/v1/admin/dashboard-users', {}],
  ['PUT', '/api/v1/admin/dashboard-users/1', {}],
  ['PATCH', '/api/v1/admin/dashboard-users/1/reset-password', {}],
  ['PATCH', '/api/v1/admin/dashboard-users/1/status', {}],
  ['GET', '/api/v1/admin/roles'],
  ['POST', '/api/v1/admin/roles', {}],
  ['PUT', '/api/v1/admin/roles/1', {}],
  ['DELETE', '/api/v1/admin/roles/1'],
  ['GET', '/api/v1/admin/audit-logs'],
  ['GET', '/api/v1/admin/login-attempts'],
  ['POST', '/api/v1/admin/banners', {}],
  ['PATCH', '/api/v1/admin/banners/1', {}],
  ['DELETE', '/api/v1/admin/banners/1'],
  ['POST', '/api/v1/admin/brands', {}],
  ['PATCH', '/api/v1/admin/brands/1', {}],
  ['DELETE', '/api/v1/admin/brands/1'],
  ['POST', '/api/v1/admin/categories', {}],
  ['PATCH', '/api/v1/admin/categories/1', {}],
  ['DELETE', '/api/v1/admin/categories/1'],
  ['POST', '/api/v1/admin/subcategories', {}],
  ['DELETE', '/api/v1/admin/subcategories/1'],
  ['POST', '/api/v1/admin/products', {}],
  ['DELETE', '/api/v1/admin/products/1'],
  ['POST', '/api/v1/admin/coupons', {}],
  ['DELETE', '/api/v1/admin/coupons/1'],
  ['GET', '/api/v1/admin/orders'],
  ['PATCH', '/api/v1/admin/orders/1/transition', {}],
  ['GET', '/api/v1/admin/invoices'],
];

let server;
let baseUrl;
let originalPoolQuery;
let originalPoolGetConnection;
let adminToken;
let limitedStaffToken;
let inactiveStaffToken;
let customerToken;
let mechanicToken;
let dbHealthyFlag = true;

async function httpCall(method, routePath, { body, token, headers: extra = {} } = {}) {
  const headers = { ...extra };
  if (body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${routePath}`, {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  let parsed = null;
  try {
    parsed = await res.json();
  } catch {
    parsed = null;
  }
  return { status: res.status, body: parsed, headers: res.headers };
}

describe('Complete API Route Matrix, RBAC & Middleware Integration Suite', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    originalPoolGetConnection = pool.getConnection.bind(pool);

    const emptyModel = {
      findMany: async () => [],
      findFirst: async () => null,
      findUnique: async () => null,
      count: async () => 0,
    };

    setPrismaClient({
      banner: { ...emptyModel },
      brand: { ...emptyModel },
      category: { ...emptyModel },
      subcategory: { ...emptyModel },
      compatibilityModel: { ...emptyModel },
      machineModel: { ...emptyModel },
      product: { ...emptyModel },
      productImage: { ...emptyModel },
      coupon: { ...emptyModel },
      partnerProfile: { ...emptyModel },
      order: { ...emptyModel },
      customer: {
        findFirst: async ({ where }) =>
          where?.id === 101n
            ? { id: 101n, fullName: 'Customer A', mobile: '+919800000101', email: 'a@example.com', status: 'ACTIVE', deletedAt: null }
            : null,
        findUnique: async ({ where }) =>
          where?.id === 101n ? { id: 101n, fullName: 'Customer A', status: 'ACTIVE', deletedAt: null } : null,
      },
      customerSession: {
        findFirst: async ({ where }) =>
          where?.id === 'cust-sess-m'
            ? {
                id: 'cust-sess-m',
                customerId: 101n,
                expiresAt: new Date(Date.now() + 600000),
                revokedAt: null,
                customer: { id: 101n, fullName: 'Customer A', mobile: '+919800000101', email: 'a@example.com', status: 'ACTIVE', deletedAt: null },
              }
            : null,
        findUnique: async () => null,
        update: async () => ({}),
      },
      user: {
        findFirst: async ({ where }) =>
          where?.id === 2 ? { id: 2, email: 'mech@vels.local', fullName: 'Mech', role: 'mechanic', dealershipId: 1, partnerProfile: { status: 'ACTIVE', partnerType: 'MECHANIC' } } : null,
        findUnique: async ({ where }) =>
          where?.id === 2 ? { id: 2, email: 'mech@vels.local', fullName: 'Mech', role: 'mechanic', dealershipId: 1, partnerProfile: { status: 'ACTIVE', partnerType: 'MECHANIC' } } : null,
      },
      userSession: {
        findFirst: async ({ where }) =>
          where?.id === 'portal-sess-m'
            ? {
                id: 'portal-sess-m',
                userId: 2,
                expiresAt: new Date(Date.now() + 600000),
                revokedAt: null,
                user: { id: 2, email: 'mech@vels.local', fullName: 'Mech', role: 'mechanic', dealershipId: 1, partnerProfile: { status: 'ACTIVE', partnerType: 'MECHANIC' } },
              }
            : null,
        update: async () => ({}),
      },
      settlementAccount: {
        findUnique: async () => ({ id: 1, userId: 1, holderName: 'Dealer', accountNumber: 'enc', bankName: 'SBI', ifsc: 'SBIN0000001', accountType: 'CURRENT' }),
      },
    });

    adminToken = jwt.sign(
      { id: 1, email: 'superadmin@test.local', user_type: 'SUPER_ADMIN', jti: 'mx-admin' },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '15m' }
    );
    limitedStaffToken = jwt.sign(
      { id: 10, email: 'staff@test.local', user_type: 'DASHBOARD_USER', jti: 'mx-staff' },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '15m' }
    );
    inactiveStaffToken = jwt.sign(
      { id: 11, email: 'inactive@test.local', user_type: 'DASHBOARD_USER', jti: 'mx-inactive' },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '15m' }
    );

    const adminHash = crypto.createHash('sha256').update(adminToken).digest('hex');
    const staffHash = crypto.createHash('sha256').update(limitedStaffToken).digest('hex');
    const inactiveHash = crypto.createHash('sha256').update(inactiveStaffToken).digest('hex');

    customerToken = signCustomerAccess('101', 'cust-sess-m');
    mechanicToken = signPortalAccess({ id: 2, role: 'mechanic' }, 'portal-sess-m');

    pool.getConnection = async () => {
      if (!dbHealthyFlag) {
        throw new Error('Simulated DB disconnect');
      }
      return {
        query: async () => [[{ 1: 1 }]],
        release: () => {},
      };
    };

    pool.query = async (sql, params) => {
      const q = String(sql);
      if (q.includes('FROM sessions') && params?.[0] === adminHash) {
        return [[{ id: 's-adm', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 600000) }]];
      }
      if (q.includes('FROM sessions') && params?.[0] === staffHash) {
        return [[{ id: 's-stf', user_type: 'DASHBOARD_USER', user_id: 10, is_revoked: 0, expires_at: new Date(Date.now() + 600000) }]];
      }
      if (q.includes('FROM sessions') && params?.[0] === inactiveHash) {
        return [[{ id: 's-ina', user_type: 'DASHBOARD_USER', user_id: 11, is_revoked: 0, expires_at: new Date(Date.now() + 600000) }]];
      }
      if (q.includes('FROM admin_users')) {
        return [[{ id: 1, email: 'superadmin@test.local', first_name: 'Super', last_name: 'Admin', phone: null, job_title: null, is_active: 1 }]];
      }
      if (q.includes('FROM dashboard_users')) {
        if (params?.[0] === 11) {
          return [[{ id: 11, email: 'inactive@test.local', first_name: 'Off', last_name: 'Staff', phone: null, job_title: null, is_active: 0, role_id: 2, role_name: 'Viewer', is_system: 0 }]];
        }
        return [[{ id: 10, email: 'staff@test.local', first_name: 'Staff', last_name: 'Viewer', phone: null, job_title: null, is_active: 1, role_id: 2, role_name: 'Viewer', is_system: 0 }]];
      }
      return [[]];
    };

    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    pool.query = originalPoolQuery;
    pool.getConnection = originalPoolGetConnection;
    setPrismaClient(undefined);
    await new Promise((resolve) => server.close(resolve));
  });

  describe(`Protected Endpoints Reject Unauthenticated Requests (401) (${PROTECTED_ROUTES.length})`, () => {
    for (const [method, routePath] of PROTECTED_ROUTES) {
      it(`401 without token: ${method} ${routePath}`, async () => {
        const res = await httpCall(method, routePath);
        assert.equal(res.status, 401);
      });
    }
  });

  describe(`Public Allowlist & Infra Routes Reachability (${PUBLIC_ROUTES.length})`, () => {
    for (const [method, routePath, body, expectedStatus] of PUBLIC_ROUTES) {
      it(`public reachable (${expectedStatus}): ${method} ${routePath}`, async () => {
        const res = await httpCall(method, routePath, body !== undefined ? { body } : {});
        assert.equal(res.status, expectedStatus, `Got ${res.status} on ${method} ${routePath}`);
      });
    }
  });

  describe(`Admin Staff RBAC Permission Guards (403) (${RBAC_STAFF_DENIED_ADMIN_ROUTES.length})`, () => {
    for (const [method, routePath, body] of RBAC_STAFF_DENIED_ADMIN_ROUTES) {
      it(`403 for zero-permission staff token: ${method} ${routePath}`, async () => {
        const res = await httpCall(method, routePath, { token: limitedStaffToken, body });
        assert.equal(res.status, 403);
      });
    }
  });

  describe('Security Headers, CORS, Token Rejection, Health & Error Handling', () => {
    it('rejects unsigned alg:none JWT on admin route with 401', async () => {
      const h = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
      const p = Buffer.from(JSON.stringify({ id: 1, user_type: 'SUPER_ADMIN' })).toString('base64url');
      const res = await httpCall('GET', '/api/v1/admin/orders', { token: `${h}.${p}.` });
      assert.equal(res.status, 401);
    });

    it('rejects deactivated dashboard staff user token with 401/403', async () => {
      const res = await httpCall('GET', '/api/v1/admin/auth/me', { token: inactiveStaffToken });
      assert.equal([401, 403].includes(res.status), true);
    });

    it('blocks customer token on admin endpoint with 401', async () => {
      const res = await httpCall('GET', '/api/v1/admin/categories', { token: customerToken });
      assert.equal(res.status, 401);
    });

    it('blocks admin token on customer cart endpoint with 401', async () => {
      const res = await httpCall('GET', '/api/v1/customer/cart', { token: adminToken });
      assert.equal(res.status, 401);
    });

    it('blocks mechanic token from settlement account GET and PATCH with 403', async () => {
      const g = await httpCall('GET', '/api/v1/settlement-accounts/1', { token: mechanicToken });
      const p = await httpCall('PATCH', '/api/v1/settlement-accounts/1', { token: mechanicToken, body: { bankName: 'HDFC' } });
      assert.equal(g.status, 403);
      assert.equal(p.status, 403);
    });

    it('blocks mechanic token from dealership PATCH with 403', async () => {
      const res = await httpCall('PATCH', '/api/v1/dealerships/VELS-01', { token: mechanicToken, body: { tradeName: 'Hacked' } });
      assert.equal(res.status, 403);
    });

    it('echoes valid X-Request-Id header on response', async () => {
      const res = await httpCall('GET', '/health', { headers: { 'X-Request-Id': 'vels-req-check-123' } });
      assert.equal(res.headers.get('x-request-id'), 'vels-req-check-123');
    });

    it('replaces unsafe X-Request-Id containing disallowed characters', async () => {
      const res = await httpCall('GET', '/health', { headers: { 'X-Request-Id': 'bad/id with spaces!@#' } });
      assert.notEqual(res.headers.get('x-request-id'), 'bad/id with spaces!@#');
      assert.equal(Boolean(res.headers.get('x-request-id')), true);
    });

    it('attaches hardened Helmet & privacy response headers without X-Powered-By', async () => {
      const res = await httpCall('GET', '/api/v1/products');
      assert.equal(res.headers.get('x-powered-by'), null);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
      assert.equal(res.headers.get('permissions-policy'), 'camera=(), microphone=(), geolocation=()');
    });

    it('allows whitelisted CORS origin and blocks untrusted origin with 403', async () => {
      const okCors = await httpCall('GET', '/api/health', { headers: { Origin: 'http://localhost:5173' } });
      assert.equal(okCors.status, 200);
      assert.equal(okCors.headers.get('access-control-allow-origin'), 'http://localhost:5173');

      const badCors = await httpCall('GET', '/api/health', { headers: { Origin: 'https://malicious-attacker.example' } });
      assert.equal(badCors.status, 403);
    });

    it('returns 400 Invalid JSON format on malformed request body', async () => {
      const res = await httpCall('POST', '/api/v1/admin/auth/login', {
        body: '{"email": "broken',
        headers: { 'Content-Type': 'application/json' },
      });
      assert.equal(res.status, 400);
      assert.equal(res.body?.message, 'Invalid JSON format in request body.');
    });

    it('returns 503 degraded status when DB connection fails on /api/health', async () => {
      dbHealthyFlag = false;
      const res = await httpCall('GET', '/api/health');
      dbHealthyFlag = true;
      assert.equal(res.status, 503);
      assert.equal(res.body?.data?.status, 'degraded');
    });

    it('returns 404 JSON envelope on unknown non-API route', async () => {
      const res = await httpCall('GET', '/definitely-not-a-route-xyz');
      assert.equal(res.status, 404);
      assert.equal(res.body?.success, false);
    });

    for (const [method, path] of [
      ['GET', '/api/v1/products/0'],
      ['GET', '/api/v1/products/-5'],
      ['GET', '/api/v1/categories/0/image'],
      ['GET', '/api/v1/brands/0/categories'],
      ['GET', '/api/v1/banners/abc/image'],
    ]) {
      it(`rejects invalid ID format cleanly on ${method} ${path}`, async () => {
        const res = await httpCall(method, path);
        assert.equal([400, 404, 422].includes(res.status), true);
      });
    }

    it('allows authenticated superAdmin access to empty admin listings with 200', async () => {
      const [brands, cats, subs, prods, banners, coupons, orders] = await Promise.all([
        httpCall('GET', '/api/v1/admin/brands', { token: adminToken }),
        httpCall('GET', '/api/v1/admin/categories', { token: adminToken }),
        httpCall('GET', '/api/v1/admin/subcategories', { token: adminToken }),
        httpCall('GET', '/api/v1/admin/products', { token: adminToken }),
        httpCall('GET', '/api/v1/admin/banners', { token: adminToken }),
        httpCall('GET', '/api/v1/admin/coupons', { token: adminToken }),
        httpCall('GET', '/api/v1/admin/orders', { token: adminToken }),
      ]);
      for (const r of [brands, cats, subs, prods, banners, coupons, orders]) {
        assert.equal(r.status, 200);
        assert.equal(r.body?.success, true);
      }
    });
  });
});
