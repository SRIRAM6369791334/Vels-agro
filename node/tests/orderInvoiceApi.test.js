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
  RAZORPAY_KEY: 'rzp_test_unit_key',
  RAZORPAY_SECRET: 'unit_test_razorpay_secret',
  RAZORPAY_WEBHOOK_SECRET: 'unit_test_webhook_secret',
});

const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { setSmsSender } = await import('../src/services/smsService.js');
const { setRazorpayGateway } = await import('../src/services/razorpayService.js');
const { pool } = await import('../src/config/db.js');
const { default: app } = await import('../src/app.js');

let server;
let baseUrl;
let adminToken;
let originalPoolQuery;

let productsTable = [];
let customersTable = [];
let customerOtpsTable = [];
let customerSessionsTable = [];
let addressesTable = [];
let cartItemsTable = [];
let couponsTable = [];
let couponRedemptionsTable = [];
let stockMovementsTable = [];
let idempotencyTable = [];
let ordersTable = [];
let orderItemsTable = [];
let orderHistoryTable = [];
let paymentsTable = [];
let invoicesTable = [];
let invoiceItemsTable = [];

let nextSeq = 1n;
const nextId = () => nextSeq++;

function matchesWhere(row, where = {}) {
  if (!where) return true;
  return Object.entries(where).every(([key, expected]) => {
    if (key === 'OR') return expected.some((part) => matchesWhere(row, part));
    if (key === 'scope_ownerId_idemKey') return matchesWhere(row, expected);
    if (key === 'product' && expected && typeof expected === 'object') {
      const p = productsTable.find((x) => x.id === row.productId);
      return p ? matchesWhere(p, expected) : false;
    }
    const val = row[key];
    if (expected && typeof expected === 'object' && !(expected instanceof Date)) {
      if ('notIn' in expected) return !expected.notIn.includes(val);
      if ('in' in expected) return expected.in.includes(val);
      if ('gt' in expected) return val > expected.gt;
      if ('not' in expected) return val !== expected.not;
      if ('lte' in expected) return new Date(val) <= new Date(expected.lte);
      if ('gte' in expected) return new Date(val) >= new Date(expected.gte);
      if ('contains' in expected) return String(val || '').toLowerCase().includes(String(expected.contains).toLowerCase());
      return true;
    }
    return val === expected;
  });
}

function hydrateOrder(o) {
  return {
    ...o,
    customer: customersTable.find((c) => c.id === o.customerId) || null,
    items: orderItemsTable.filter((i) => i.orderId === o.id),
    payments: paymentsTable.filter((p) => p.orderId === o.id),
    invoices: invoicesTable
      .filter((inv) => inv.orderId === o.id)
      .map((inv) => ({ ...inv, items: invoiceItemsTable.filter((ii) => ii.invoiceId === inv.id) })),
    shipments: [],
    returnRequests: [],
    statusHistory: orderHistoryTable.filter((h) => h.orderId === o.id),
  };
}

function resetData() {
  const now = new Date();
  const future = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const past = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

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
      description: 'Claw',
      specifications: null,
      compatibleModels: 'VA-800',
      hsnCode: '84329090',
      mrp: 700,
      sellingPrice: 600,
      wholesalePrice: 500,
      costPrice: 400,
      gstRate: 18,
      stockQty: 10,
      lowStockThreshold: 2,
      weightKg: 0.5,
      lengthCm: 15,
      widthCm: 5,
      heightCm: 4,
      isReturnable: true,
      returnWindowDays: 7,
      sortOrder: 1,
      isFeatured: true,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      brand: { id: 1n, name: 'Vels', slug: 'vels', code: 'BRD-VELS' },
      category: { id: 1n, name: 'Planting Claws', slug: 'planting-claws', code: 'CAT-CLAW' },
      subcategory: { id: 10n, name: 'Titanium Claws', slug: 'titanium-claws', code: 'SUB-CLW-TI' },
      images: [],
    },
  ];
  customersTable = [
    {
      id: 101n,
      fullName: 'Karthik Farmer',
      mobile: '+919800000055',
      email: 'karthik@example.com',
      referrerPartnerId: null,
      status: 'ACTIVE',
      mobileVerifiedAt: now,
      emailVerifiedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
  addressesTable = [
    {
      id: 11n,
      customerId: 101n,
      fullName: 'Karthik Farmer',
      phone: '+919800000055',
      pincode: '641001',
      addressLine: '10 Anna Salai',
      area: 'Gandhipuram',
      landmark: null,
      cityDistrict: 'Coimbatore',
      state: 'Tamil Nadu',
      addressType: 'FARM',
      isDefault: true,
      deletedAt: null,
    },
    {
      id: 12n,
      customerId: 101n,
      fullName: 'Karthik Branch',
      phone: '+919800000055',
      pincode: '560001',
      addressLine: '22 MG Road',
      area: 'Shivajinagar',
      landmark: null,
      cityDistrict: 'Bengaluru',
      state: 'Karnataka',
      addressType: 'WORK',
      isDefault: false,
      deletedAt: null,
    },
  ];
  customerOtpsTable = [];
  customerSessionsTable = [];
  cartItemsTable = [];
  couponsTable = [
    {
      id: 1n,
      code: 'VELS100',
      title: '₹100 Off',
      description: 'Min order 999',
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
      _count: { redemptions: 0 },
    },
  ];
  couponRedemptionsTable = [];
  stockMovementsTable = [];
  idempotencyTable = [];
  ordersTable = [];
  orderItemsTable = [];
  orderHistoryTable = [];
  paymentsTable = [];
  invoicesTable = [];
  invoiceItemsTable = [];
  nextSeq = 200n;
}

const alerts = [];
function installMocks() {
  alerts.length = 0;
  resetData();
  setSmsSender(async () => ({ ok: true }));
  setRazorpayGateway({
    createOrder: async ({ amountPaise, currency, receipt }) => ({
      gatewayOrderId: `order_rzp_${receipt}`,
      amountPaise,
      currency,
      receipt,
      status: 'created',
      keyId: process.env.RAZORPAY_KEY,
      sandboxMode: true,
    }),
  });

  const mockPrisma = {
    customerNotification: {
      create: async ({ data }) => {
        alerts.push(data);
        return { ...data, id: BigInt(alerts.length) };
      },
    },
    customerNotificationPreference: {
      findUnique: async () => ({ orderUpdates: false, accountAlerts: false }),
    },
    $transaction: async (fn) => fn(mockPrisma),
    auditLog: { create: async () => ({ id: nextId() }) },
    dealership: {
      findFirst: async () => ({
        tradeName: 'Vels Agro Spares',
        legalName: 'Vels Agro Spares Pvt Ltd',
        gstin: '33AABCV1234F1Z5',
        state: 'Tamil Nadu',
      }),
    },
    customer: {
      findFirst: async ({ where } = {}) => customersTable.find((c) => matchesWhere(c, where)) || null,
      findUnique: async ({ where } = {}) => customersTable.find((c) => matchesWhere(c, where)) || null,
    },
    customerOtp: {
      count: async () => 0,
      findFirst: async ({ where } = {}) =>
        customerOtpsTable.filter((o) => matchesWhere(o, where)).sort((a, b) => b.createdAt - a.createdAt)[0] || null,
      create: async ({ data }) => {
        const r = { id: nextId(), attempts: 0, consumedAt: null, createdAt: new Date(), ...data };
        customerOtpsTable.push(r);
        return r;
      },
      update: async ({ where, data }) => {
        const r = customerOtpsTable.find((o) => o.id === BigInt(where.id));
        if (r) Object.assign(r, data);
        return r;
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const r of customerOtpsTable) {
          if (matchesWhere(r, where)) {
            Object.assign(r, data);
            count += 1;
          }
        }
        return { count };
      },
    },
    customerSession: {
      create: async ({ data }) => {
        const r = { id: `csess_${nextId()}`, revokedAt: null, createdAt: new Date(), ...data };
        customerSessionsTable.push(r);
        return r;
      },
      findFirst: async ({ where } = {}) => {
        const r = customerSessionsTable.find((s) => matchesWhere(s, where));
        return r ? { ...r, customer: customersTable.find((c) => c.id === r.customerId) } : null;
      },
    },
    customerAddress: {
      findFirst: async ({ where } = {}) => addressesTable.find((a) => matchesWhere(a, where)) || null,
    },
    product: {
      findFirst: async ({ where } = {}) => productsTable.find((p) => matchesWhere(p, where)) || null,
      update: async ({ where, data }) => {
        const p = productsTable.find((x) => x.id === BigInt(where.id));
        if (p) Object.assign(p, data, { updatedAt: new Date() });
        return p;
      },
    },
    stockMovement: {
      create: async ({ data }) => {
        const r = { id: nextId(), ...data, createdAt: new Date() };
        stockMovementsTable.push(r);
        return r;
      },
    },
    cartItem: {
      findMany: async ({ where } = {}) =>
        cartItemsTable
          .filter((r) => matchesWhere(r, where))
          .map((r) => ({ ...r, product: productsTable.find((p) => p.id === r.productId) })),
      findFirst: async ({ where } = {}) => {
        const r = cartItemsTable.find((x) => matchesWhere(x, where));
        return r ? { ...r, product: productsTable.find((p) => p.id === r.productId) } : null;
      },
      create: async ({ data }) => {
        const r = { id: nextId(), ...data, createdAt: new Date(), updatedAt: new Date() };
        cartItemsTable.push(r);
        return r;
      },
      update: async ({ where, data }) => {
        const r = cartItemsTable.find((x) => x.id === BigInt(where.id));
        if (r) Object.assign(r, data, { updatedAt: new Date() });
        return r;
      },
      deleteMany: async ({ where }) => {
        const before = cartItemsTable.length;
        cartItemsTable = cartItemsTable.filter((r) => !matchesWhere(r, where));
        return { count: before - cartItemsTable.length };
      },
    },
    coupon: {
      findFirst: async ({ where } = {}) => couponsTable.find((c) => matchesWhere(c, where)) || null,
    },
    couponRedemption: {
      count: async ({ where } = {}) => couponRedemptionsTable.filter((r) => matchesWhere(r, where)).length,
      create: async ({ data }) => {
        const r = { id: nextId(), releasedAt: null, ...data, createdAt: new Date() };
        couponRedemptionsTable.push(r);
        return r;
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const r of couponRedemptionsTable) {
          if (matchesWhere(r, where)) {
            Object.assign(r, data);
            count += 1;
          }
        }
        return { count };
      },
    },
    idempotencyKey: {
      findUnique: async ({ where } = {}) => idempotencyTable.find((i) => matchesWhere(i, where)) || null,
      upsert: async ({ where, create, update }) => {
        let r = idempotencyTable.find((i) => matchesWhere(i, where));
        if (r) Object.assign(r, update);
        else {
          r = { id: nextId(), ...create };
          idempotencyTable.push(r);
        }
        return r;
      },
    },
    order: {
      count: async ({ where } = {}) => ordersTable.filter((o) => matchesWhere(o, where)).length,
      findMany: async ({ where } = {}) => ordersTable.filter((o) => matchesWhere(o, where)).map(hydrateOrder),
      findFirst: async ({ where } = {}) => {
        const o = ordersTable.find((x) => matchesWhere(x, where));
        return o ? hydrateOrder(o) : null;
      },
      create: async ({ data }) => {
        const id = nextId();
        const { items, statusHistory, ...rest } = data;
        const orderRow = {
          id,
          ...rest,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        ordersTable.push(orderRow);
        for (const it of items?.create || []) {
          orderItemsTable.push({ id: nextId(), orderId: id, cancelledQuantity: 0, ...it, createdAt: new Date(), updatedAt: new Date() });
        }
        for (const h of statusHistory?.create || []) {
          orderHistoryTable.push({ id: nextId(), orderId: id, ...h, createdAt: new Date() });
        }
        return hydrateOrder(orderRow);
      },
      update: async ({ where, data }) => {
        const o = ordersTable.find((x) => x.id === BigInt(where.id));
        if (o) Object.assign(o, data, { updatedAt: new Date() });
        return o ? hydrateOrder(o) : null;
      },
    },
    orderItem: {
      update: async ({ where, data }) => {
        const oi = orderItemsTable.find((x) => x.id === BigInt(where.id));
        if (oi) Object.assign(oi, data);
        return oi;
      },
    },
    orderStatusHistory: {
      create: async ({ data }) => {
        const h = { id: nextId(), ...data, createdAt: new Date() };
        orderHistoryTable.push(h);
        return h;
      },
    },
    payment: {
      findFirst: async ({ where } = {}) => {
        const p = paymentsTable.find((x) => matchesWhere(x, where));
        return p ? { ...p, order: ordersTable.find((o) => o.id === p.orderId) || null } : null;
      },
      create: async ({ data }) => {
        const p = { id: nextId(), ...data, createdAt: new Date(), updatedAt: new Date() };
        paymentsTable.push(p);
        return p;
      },
      update: async ({ where, data }) => {
        const p = paymentsTable.find((x) => x.id === BigInt(where.id));
        if (p) Object.assign(p, data, { updatedAt: new Date() });
        return p;
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const p of paymentsTable) {
          if (matchesWhere(p, where)) {
            Object.assign(p, data);
            count += 1;
          }
        }
        return { count };
      },
    },
    invoice: {
      findMany: async ({ where } = {}) =>
        invoicesTable
          .filter((inv) => matchesWhere(inv, where))
          .map((inv) => ({
            ...inv,
            items: invoiceItemsTable.filter((ii) => ii.invoiceId === inv.id),
            order: ordersTable.find((o) => o.id === inv.orderId) || null,
          })),
      findFirst: async ({ where } = {}) => {
        const inv = invoicesTable.find((x) => matchesWhere(x, where));
        return inv
          ? {
              ...inv,
              items: invoiceItemsTable.filter((ii) => ii.invoiceId === inv.id),
              order: ordersTable.find((o) => o.id === inv.orderId) || null,
            }
          : null;
      },
      create: async ({ data }) => {
        const id = nextId();
        const { items, ...rest } = data;
        const inv = { id, issuedAt: new Date(), ...rest, createdAt: new Date(), updatedAt: new Date() };
        invoicesTable.push(inv);
        for (const it of items?.create || []) {
          invoiceItemsTable.push({ id: nextId(), invoiceId: id, ...it, createdAt: new Date() });
        }
        return { ...inv, items: invoiceItemsTable.filter((ii) => ii.invoiceId === id) };
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const inv of invoicesTable) {
          if (matchesWhere(inv, where)) {
            Object.assign(inv, data);
            count += 1;
          }
        }
        return { count };
      },
    },
  };

  setPrismaClient(mockPrisma);
}

async function api(path, { method = 'GET', body, token, headers = {} } = {}) {
  const mergedHeaders = { ...headers };
  if (body !== undefined) mergedHeaders['Content-Type'] = 'application/json';
  if (token) mergedHeaders.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: mergedHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const ct = res.headers.get('content-type') || '';
  return {
    status: res.status,
    body: ct.includes('application/json') ? await res.json() : await res.text(),
  };
}

async function loginCustomer() {
  await api('/api/v1/customer/auth/otp/request', { method: 'POST', body: { channel: 'sms', mobile: '+919800000055' } });
  const verify = await api('/api/v1/customer/auth/otp/verify', {
    method: 'POST',
    body: { channel: 'sms', mobile: '+919800000055', otp: '1234' },
  });
  return verify.body.data.accessToken;
}

describe('Checkout, Orders, Razorpay/COD Payments & GST Invoices APIs', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    adminToken = jwt.sign(
      { id: 1, email: 'superadmin@test.local', user_type: 'SUPER_ADMIN', jti: 'ord-test-jti' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    const expectedHash = crypto.createHash('sha256').update(adminToken).digest('hex');
    pool.query = async (sql, params) => {
      if (String(sql).includes('FROM sessions') && params?.[0] === expectedHash) {
        return [[{ id: 'sess-o1', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 60000) }]];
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

  it('completes ONLINE checkout quote -> place order -> payment verify -> intra-state CGST+SGST invoice & public tracking', async () => {
    const token = await loginCustomer();

    // Add 2 units of Product #1 (2 x 600 = 1200) -> Free < 2000, with VELS100 (-100) + TN shipping (+60) = 1160
    await api('/api/v1/customer/cart/items', { method: 'POST', token, body: { productId: 1, quantity: 2 } });

    const quoteRes = await api('/api/v1/customer/checkout/quote', {
      method: 'POST',
      token,
      body: { addressId: 11, couponCode: 'VELS100', paymentMethod: 'ONLINE' },
    });
    assert.equal(quoteRes.status, 200);
    assert.equal(quoteRes.body.data.itemsTotal, 1200);
    assert.equal(quoteRes.body.data.couponDiscount, 100);
    assert.equal(quoteRes.body.data.shippingCharge, 60);
    assert.equal(quoteRes.body.data.grandTotal, 1160);

    // Place order with Idempotency-Key -> reserves stock (10 -> 8), clears cart
    const orderRes = await api('/api/v1/customer/orders', {
      method: 'POST',
      token,
      headers: { 'Idempotency-Key': 'ord-idem-1' },
      body: {
        addressId: 11,
        couponCode: 'VELS100',
        paymentMethod: 'ONLINE',
        quoteHash: quoteRes.body.data.quoteHash,
      },
    });
    assert.equal(orderRes.status, 201);
    const created = orderRes.body.data.order;
    const razorpay = orderRes.body.data.razorpay;
    assert.equal(created.status, 'PAYMENT_PENDING');
    const mobilePending = await api(`/api/v1/customer/orders/${created.id}`, {
      token, headers: { 'User-Agent': 'Dart/3.7 (dart:io)' },
    });
    assert.equal(mobilePending.body.data.status, 'PAYMENT_PENDING');
    assert.equal(created.appStatus, 'placed');
    assert.equal(created.timeline[1].done, false);
    assert.equal(created.statusHistory[0].note, 'Awaiting online payment confirmation');
    assert.equal(productsTable[0].stockQty, 8);
    assert.equal(cartItemsTable.length, 0);
    assert.equal(razorpay.amountPaise, 116000);

    // Replaying exact Idempotency-Key returns same order without deducting stock again
    const replayRes = await api('/api/v1/customer/orders', {
      method: 'POST',
      token,
      headers: { 'Idempotency-Key': 'ord-idem-1' },
      body: {
        addressId: 11,
        couponCode: 'VELS100',
        paymentMethod: 'ONLINE',
        quoteHash: quoteRes.body.data.quoteHash,
      },
    });
    assert.equal(replayRes.status, 201);
    assert.ok(alerts.some(a => a.title === 'Welcome back!'));
    assert.equal(alerts.filter(a => a.title === 'Order created').length, 1);
    assert.equal(alerts.find(a => a.type === 'ORDER').referenceId, BigInt(created.id));
    assert.equal(replayRes.body.data.order.orderNumber, created.orderNumber);
    assert.equal(productsTable[0].stockQty, 8);

    // Invalid signature rejects cleanly
    const badPay = await api(`/api/v1/customer/orders/${created.id}/verify-payment`, {
      method: 'POST',
      token,
      body: {
        gatewayOrderId: razorpay.gatewayOrderId,
        gatewayPaymentId: 'pay_test_1',
        signature: 'invalid_signature',
      },
    });
    assert.equal(badPay.status, 400);

    // Valid HMAC-SHA256 signature confirms order to PLACED and issues intra-state CGST + SGST invoice
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_SECRET)
      .update(`${razorpay.gatewayOrderId}|pay_test_ok_1`)
      .digest('hex');

    const okPay = await api(`/api/v1/customer/orders/${created.id}/verify-payment`, {
      method: 'POST',
      token,
      body: {
        gatewayOrderId: razorpay.gatewayOrderId,
        gatewayPaymentId: 'pay_test_ok_1',
        signature: validSig,
      },
    });
    assert.equal(okPay.status, 200);
    assert.equal(alerts.filter(a => a.title === 'Payment received').length, 1);
    assert.equal(okPay.body.data.status, 'PLACED');
    assert.equal(okPay.body.data.payment.status, 'PAID');
    const detail = await api(`/api/v1/customer/orders/${created.id}`, { token });
    const paid = detail.body.data;
    assert.equal(paid.status, 'PLACED');
    assert.equal(paid.appStatus, 'paymentConfirmed');
    const flutter = { token, headers: { 'User-Agent': 'Dart/3.7 (dart:io)' } };
    const mobileDetail = await api(`/api/v1/customer/orders/${created.id}`, flutter);
    const mobileList = await api('/api/v1/customer/orders', flutter);
    for (const view of [mobileDetail.body.data, mobileList.body.data.items[0]]) {
      assert.equal(view.status, 'PAYMENT_CONFIRMED');
      assert.equal(view.fulfillmentStatus, 'PLACED');
      assert.equal(view.payment.status, 'PAID');
    }
    assert.equal(ordersTable[0].status, 'PLACED');
    assert.equal(paid.timeline[1].current, true);
    assert.equal(paid.timeline[1].at, paid.payment.paidAt);
    assert.equal(paid.timeline[2].done, false);
    assert.equal(paid.statusHistory[0].note, 'Order received');
    assert.equal(paid.statusHistory[1].status, 'paymentConfirmed');
    assert.equal(paid.statusHistory[1].toStatus, 'PLACED');
    assert.equal(orderHistoryTable[0].note, 'Awaiting online payment confirmation');
    assert.ok(okPay.body.data.invoice.cgstAmount > 0);
    assert.equal(okPay.body.data.invoice.igstAmount, 0);

    // Printable HTML GST invoice
    const htmlRes = await api(`/api/v1/customer/orders/${created.id}/invoice/html`, { token });
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.body, /TAX INVOICE/);
    assert.match(htmlRes.body, /Vels RH Planting Claw/);

    // Public order tracking
    const trackRes = await api(`/api/v1/orders/track?orderNumber=${created.orderNumber}&contact=9800000055`);
    assert.equal(trackRes.status, 200);
    assert.equal(trackRes.body.data.status, 'PLACED');
    assert.equal(trackRes.body.data.statusHistory[0].note, 'Order received');

    const confirmed = await api(`/api/v1/admin/orders/${created.id}/transition`, {
      method: 'PATCH', token: adminToken, body: { status: 'CONFIRMED' },
    });
    assert.equal(confirmed.status, 200);
    const url = `/api/v1/customer/orders/${created.id}`;
    assert.equal((await api(url, { token })).body.data.status, 'CONFIRMED');
    const current = (await api(url, flutter)).body.data;
    for (const view of [current, (await api('/api/v1/customer/orders', flutter)).body.data.items[0]]) {
      assert.equal(view.status, 'PROCESSING');
      assert.equal(view.fulfillmentStatus, 'CONFIRMED');
      assert.equal(view.appStatus, 'processing');
    }
    assert.equal(current.statusHistory.at(-1).status, 'processing');
    const advance = status => api(`/api/v1/admin/orders/${created.id}/transition`, {
      method: 'PATCH', token: adminToken, body: { status },
    });
    assert.equal((await advance('SHIPPED')).status, 409);
    const before = alerts.length;
    assert.equal((await advance('PACKED')).status, 200);
    assert.equal((await advance('PACKED')).status, 409);
    assert.equal(alerts.length, before + 1);
    const packed = (await api(url, flutter)).body.data;
    assert.equal(packed.status, 'PACKED');
    assert.equal(packed.appStatus, 'packed');
    assert.equal(packed.shippedAt, null);
    assert.equal(packed.statusHistory.at(-1).status, 'packed');
  });

  it('places COD order (inter-state IGST), allows admin shipping & delivery, and restores stock/coupon on customer cancel', async () => {
    const token = await loginCustomer();

    // Order A (inter-state Karnataka address #12, qty 4 -> 2400 -> FREE shipping -> IGST invoice)
    await api('/api/v1/customer/cart/items', { method: 'POST', token, body: { productId: 1, quantity: 4 } });
    const codRes = await api('/api/v1/customer/orders', {
      method: 'POST',
      token,
      body: { addressId: 12, paymentMethod: 'COD' },
    });
    assert.equal(codRes.status, 201);
    assert.ok(alerts.some(a => a.title === 'Order placed'));
    const codOrder = codRes.body.data.order;
    assert.equal(codOrder.status, 'PLACED');
    const mobileCod = await api(`/api/v1/customer/orders/${codOrder.id}`, {
      token, headers: { 'User-Agent': 'Dart/3.7 (dart:io)' },
    });
    assert.equal(mobileCod.body.data.status, 'PLACED');
    assert.equal(codOrder.totals.shippingCharge, 0);
    assert.ok(codOrder.invoice.igstAmount > 0);
    assert.equal(codOrder.invoice.cgstAmount, 0);
    assert.equal(productsTable[0].stockQty, 6);

    // Admin transitions order CONFIRMED -> PACKED -> SHIPPED -> DELIVERED (auto collects COD)
    const confRes = await api(`/api/v1/admin/orders/${codOrder.id}/transition`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'CONFIRMED', note: 'Packed at Coimbatore' },
    });
    assert.equal(confRes.status, 200);
    const packRes = await api(`/api/v1/admin/orders/${codOrder.id}/transition`, {
      method: 'PATCH', token: adminToken, body: { status: 'PACKED' },
    });
    assert.equal(packRes.status, 200);
    const shipRes = await api(`/api/v1/admin/orders/${codOrder.id}/transition`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'SHIPPED', courierName: 'ST Courier', trackingNumber: 'ST123456' },
    });
    assert.equal(shipRes.status, 200);
    assert.equal(shipRes.body.data.tracking.trackingNumber, 'ST123456');

    const delivRes = await api(`/api/v1/admin/orders/${codOrder.id}/transition`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'DELIVERED' },
    });
    assert.equal(delivRes.status, 200);
    assert.equal(delivRes.body.data.payment.status, 'COD_COLLECTED');

    // Delivered order cannot be cancelled
    const cantCancel = await api(`/api/v1/customer/orders/${codOrder.id}/cancel`, {
      method: 'POST',
      token,
      body: { reason: 'Too late' },
    });
    assert.equal(cantCancel.status, 409);

    // Order B with coupon -> Customer cancels cleanly -> stock restored (6 -> 4 -> 6) and coupon released
    await api('/api/v1/customer/cart/items', { method: 'POST', token, body: { productId: 1, quantity: 2 } });
    const orderBRes = await api('/api/v1/customer/orders', {
      method: 'POST',
      token,
      body: { addressId: 11, couponCode: 'VELS100', paymentMethod: 'COD' },
    });
    assert.equal(productsTable[0].stockQty, 4);
    const cancelB = await api(`/api/v1/customer/orders/${orderBRes.body.data.order.id}/cancel`, {
      method: 'POST',
      token,
      body: { reason: 'Changed mind' },
    });
    assert.equal(cancelB.status, 200);
    assert.ok(alerts.some(a => a.title === 'Order cancelled'));
    assert.equal(cancelB.body.data.status, 'CANCELLED');
    assert.equal(cancelB.body.data.invoice.status, 'CANCELLED');
    assert.equal(productsTable[0].stockQty, 6);
    assert.ok(couponRedemptionsTable.every((r) => r.releasedAt !== null));
  });

  it('persists the checkout before contacting Razorpay and recovers an interrupted receipt', async () => {
    const token = await loginCustomer();
    await api('/api/v1/customer/cart/items', { method: 'POST', token, body: { productId: 1, quantity: 1 } });
    let snapshot;
    let gateway;
    let calls = 0;
    setRazorpayGateway({
      createOrder: async ({ amountPaise, currency, receipt, notes }) => {
        calls++;
        snapshot = structuredClone(idempotencyTable[0]);
        gateway = { id: 'order_existing', receipt, notes, amount: amountPaise, amount_due: amountPaise,
          amount_paid: null, currency, status: 'created' };
        throw new Error('gateway response lost');
      },
      findOrder: async () => gateway,
    });
    const request = { method: 'POST', token, headers: { 'Idempotency-Key': 'restart-1' },
      body: { addressId: 11, paymentMethod: 'ONLINE' } };
    const first = await api('/api/v1/customer/orders', request);
    assert.equal(first.status, 201);
    const id = first.body.data.order.id;
    assert.equal(snapshot.responseBody.order.id, id);
    idempotencyTable[0] = snapshot;
    const replay = await api('/api/v1/customer/orders', request);
    assert.equal(replay.status, 201);
    assert.equal(replay.body.data.order.id, id);
    assert.equal(ordersTable.length, 1);
    assert.equal(productsTable[0].stockQty, 9);
    const changed = await api('/api/v1/customer/orders', { ...request, body: { ...request.body, addressId: 12 } });
    assert.equal(changed.status, 409);
    paymentsTable[0].gatewayOrderId = null;
    const retry = () => api(`/api/v1/customer/orders/${id}/payment`, { method: 'POST', token });
    const recovered = await retry();
    assert.equal(recovered.status, 200, JSON.stringify(recovered.body));
    assert.equal(recovered.body.data.razorpay.gatewayOrderId, gateway.id);
    assert.equal((await retry()).status, 200);
    assert.equal(paymentsTable.length, 1);
    assert.equal(calls, 1);
    gateway.status = 'paid';
    assert.equal((await retry()).body.code, 'PAYMENT_INVALID_STATE');
    gateway.status = 'created';
    gateway.notes.orderId = 'wrong';
    assert.equal((await retry()).body.code, 'PAYMENT_INVALID_STATE');
    ordersTable[0].paymentDueAt = new Date(0);
    assert.equal((await retry()).body.code, 'PAYMENT_LATE');
  });

  it('supports payment retry and signed Razorpay payment.captured webhook', async () => {
    const token = await loginCustomer();
    await api('/api/v1/customer/cart/items', { method: 'POST', token, body: { productId: 1, quantity: 1 } });

    const orderRes = await api('/api/v1/customer/orders', {
      method: 'POST',
      token,
      body: { addressId: 11, paymentMethod: 'ONLINE' },
    });
    assert.equal(orderRes.status, 201);
    const ord = orderRes.body.data.order;

    // Retry gateway order generation
    const retryRes = await api(`/api/v1/customer/orders/${ord.id}/payment`, { method: 'POST', token });
    assert.equal(retryRes.status, 200);
    const gwOrderId = retryRes.body.data.razorpay.gatewayOrderId;

    const webhookBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_wh_999',
            order_id: gwOrderId,
            method: 'upi',
          },
        },
      },
    });

    // Reject forged webhook signature
    const badWh = await fetch(`${baseUrl}/api/v1/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': 'forged_sig' },
      body: webhookBody,
    });
    assert.equal(badWh.status, 400);

    // Valid webhook signature marks payment PAID, order PLACED & issues GST invoice
    const goodSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(webhookBody)
      .digest('hex');
    const goodWh = await fetch(`${baseUrl}/api/v1/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': goodSig },
      body: webhookBody,
    });
    assert.equal(goodWh.status, 200);
    const duplicate = await fetch(`${baseUrl}/api/v1/webhooks/razorpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': goodSig },
      body: webhookBody,
    });
    assert.equal(duplicate.status, 200);
    assert.equal(alerts.filter(a => a.title === 'Payment received').length, 1);

    const detail = await api(`/api/v1/customer/orders/${ord.id}`, { token });
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.status, 'PLACED');
    assert.equal(detail.body.data.payment.status, 'PAID');
    assert.ok(detail.body.data.invoice.invoiceNumber);
  });
});
