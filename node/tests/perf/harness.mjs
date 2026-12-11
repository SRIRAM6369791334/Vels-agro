// Shared setup for the security probe and the load test.
// Starts the real server (node server.js) as a child process against the TEST database
// with every outside service switched off, and creates throw-away customers / products.
//
// Run with: TEST_DATABASE_URL="mysql://.../vels_customer_api_test" node tests/perf/<script>.mjs
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.env.TEST_DATABASE_URL;
if (!url || !/vels_customer_api_test/.test(url)) {
  console.error('Set TEST_DATABASE_URL to the vels_customer_api_test database. Refusing to run on any other database.');
  process.exit(1);
}

export const PORT = Number(process.env.PERF_PORT || 5199);
export const BASE = `http://127.0.0.1:${PORT}/api/v1`;
export const tag = `pf${crypto.randomBytes(3).toString('hex')}`;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Env for the server child process. Real values from .env are never used for outside services. */
export const serverEnv = {
  NODE_ENV: process.env.PERF_NODE_ENV || 'development',
  PORT: String(PORT),
  DATABASE_URL: url,
  DB_NAME: new URL(url).pathname.slice(1),
  CUSTOMER_JWT_SECRET: 'perf-customer-secret-0123456789abcdef0123',
  OTP_HASH_SECRET: 'perf-otp-secret-0123456789abcdef01234567',
  JWT_SECRET: 'perf-admin-secret-0123456789abcdef012345678',
  SMS_PROVIDER: 'console',
  MAIL_MAILER: 'console',
  SHIPROCKET_EMAIL: 'disabled@example.invalid',
  SHIPROCKET_PASSWORD: 'disabled',
  SHIPROCKET_BASE_URL: 'http://127.0.0.1:9', // closed port: courier calls fail fast, never leave the machine
  SHIPROCKET_WEBHOOK_TOKEN: 'perf-webhook-token',
  RAZORPAY_KEY_ID: 'rzp_test_disabled',
  RAZORPAY_KEY_SECRET: 'perf-rzp-secret',
  RAZORPAY_KEY: 'rzp_test_disabled',
  RAZORPAY_SECRET: 'perf-rzp-secret',
  RAZORPAY_WEBHOOK_SECRET: 'perf-rzp-webhook-secret',
  FCM_SERVICE_ACCOUNT_FILE: path.join(root, 'does-not-exist.json'),
  DEV_DEFAULT_OTP: '1234',
  ...(process.env.PERF_EXTRA_ENV ? JSON.parse(process.env.PERF_EXTRA_ENV) : {}),
};

Object.assign(process.env, serverEnv); // same secrets for token signing in this process

export async function startServer() {
  const child = spawn(process.execPath, ['server.js'], { cwd: root, env: { ...process.env, ...serverEnv }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  child.stdout.on('data', (d) => { log += d; });
  child.stderr.on('data', (d) => { log += d; });
  for (let i = 0; i < 60; i += 1) {
    try {
      const r = await fetch(`${BASE}/products?limit=1`);
      if (r.status < 500) return { child, getLog: () => log };
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  child.kill();
  throw new Error(`Server did not start:\n${log.slice(-2000)}`);
}

const { getPrisma, disconnectPrisma } = await import('../../src/config/prismaClient.js');
const { signAccessToken } = await import('../../src/utils/customerTokens.js');
export const prisma = getPrisma();

export async function createFixtures(customerCount = 10) {
  const cat = await prisma.category.create({ data: { name: `Cat ${tag}`, slug: `cat-${tag}` } });
  const products = [];
  for (let i = 0; i < 20; i += 1) {
    products.push(
      await prisma.product.create({
        data: {
          categoryId: cat.id, sku: `SKU-${tag}-${i}`, name: `Perf Part ${i} ${tag}`, slug: `perf-${i}-${tag}`,
          searchText: `perf part ${i} ${tag}`, mrp: 600, sellingPrice: 500, discountPct: 16.67, stockQty: 100000,
          partNumber: `PP-${tag}-${i}`, modelCode: `KUBOTA-${tag}`, maxPerOrder: 50, isDealOfDay: i < 5,
        },
      }),
    );
  }
  const now = Date.now().toString().slice(-6);
  const customers = [];
  // Batch insert, then sessions, then sign tokens locally (no OTP / SMS)
  await prisma.customer.createMany({
    data: Array.from({ length: customerCount }, (_, i) => ({
      fullName: `Perf User ${i}`, mobile: `+917${now}${String(i).padStart(3, '0')}`.slice(0, 13), mobileVerifiedAt: new Date(),
    })),
    skipDuplicates: true,
  });
  const rows = await prisma.customer.findMany({ where: { fullName: { startsWith: 'Perf User ' }, mobile: { startsWith: `+917${now}` } } });
  for (const c of rows) {
    const s = await prisma.customerSession.create({
      data: { customerId: c.id, refreshTokenHash: crypto.randomBytes(32).toString('hex'), expiresAt: new Date(Date.now() + 3600_000) },
    });
    const addr = await prisma.customerAddress.create({
      data: { customerId: c.id, fullName: c.fullName, phone: c.mobile, pincode: '625001', addressLine: '1 Main Rd', area: 'Town', cityDistrict: 'Madurai', state: 'Tamil Nadu', isDefault: true },
    });
    customers.push({ id: c.id, sessionId: s.id, addressId: Number(addr.id), token: signAccessToken(c.id, s.id) });
  }
  return { category: cat, products, customers, mobilePrefix: `+917${now}` };
}

export async function cleanup(fx) {
  if (!fx) return;
  const ids = fx.customers.map((c) => c.id);
  const orderFilter = { order: { customerId: { in: ids } } };
  await prisma.returnRequest.deleteMany({ where: { customerId: { in: ids } } });
  await prisma.couponRedemption.deleteMany({ where: { customerId: { in: ids } } });
  await prisma.invoiceItem.deleteMany({ where: { invoice: orderFilter } });
  await prisma.invoice.deleteMany({ where: orderFilter });
  await prisma.order.deleteMany({ where: { customerId: { in: ids } } });
  await prisma.cartItem.deleteMany({ where: { customerId: { in: ids } } });
  await prisma.wishlistItem.deleteMany({ where: { customerId: { in: ids } } });
  await prisma.customer.deleteMany({ where: { id: { in: ids } } });
  await prisma.stockMovement.deleteMany({ where: { product: { sku: { startsWith: `SKU-${tag}` } } } });
  await prisma.product.deleteMany({ where: { sku: { startsWith: `SKU-${tag}` } } });
  await prisma.category.deleteMany({ where: { id: fx.category.id } });
}

export async function closeDb() {
  await disconnectPrisma();
}

export async function call(method, p, { token, body, headers = {}, raw } = {}) {
  const t0 = performance.now();
  try {
    const res = await fetch(`${BASE}${p}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      ...(body !== undefined && { body: raw ? body : JSON.stringify(body) }),
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* not json */ }
    return { status: res.status, body: json, text, headers: res.headers, ms: performance.now() - t0 };
  } catch (err) {
    return { status: 0, error: `${err.message}${err.cause ? `: ${err.cause.code || err.cause.message}` : ''}`, ms: performance.now() - t0 };
  }
}
