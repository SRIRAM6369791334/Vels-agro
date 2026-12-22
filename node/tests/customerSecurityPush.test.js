import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';

// Port 1 is closed on purpose: these tests must never reach a real database or Firebase.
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
  RATE_LIMIT_MAX: '1',
  JWT_SECRET: 'test-admin-secret',
  JWT_EXPIRES_IN: '15m',
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_SECRET: 'test-refresh-secret',
  SETTLEMENT_ENCRYPTION_KEY: 'test-settlement-key',
  SUPERADMIN_DEFAULT_EMAIL: 'superadmin@test.local',
  SUPERADMIN_DEFAULT_PASSWORD: 'Password@123',
  CUSTOMER_JWT_SECRET: 'test-customer-secret',
  OTP_HASH_SECRET: 'test-otp-secret',
});

const { deliverWelcome, pushStored, listNotifications } = await import('../src/services/notificationService.js');
const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { default: app } = await import('../src/app.js');
const { sendToCustomer, setPushTransport } = await import('../src/services/pushService.js');
const { signAccessToken, verifyAccessToken } = await import('../src/utils/customerTokens.js');

let server;
let root;
let folder;
const keys = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  root = `http://127.0.0.1:${server.address().port}`;
  folder = await mkdtemp(path.join(tmpdir(), 'fcm-test-'));
  await writeFile(
    path.join(folder, 'account.json'),
    JSON.stringify({ project_id: 'velsagro-56f61', client_email: 'sender@demo.test', private_key: keys.privateKey, private_key_id: 'k1' }),
  );
});

after(async () => {
  server.close();
  setPushTransport();
  await rm(folder, { recursive: true, force: true });
});

describe('customer API protection', () => {
  it('enforces deny-by-default 401 with request id and no-store on unknown customer URLs without a token', async () => {
    const response = await fetch(`${root}/api/v1/customer/nothing`, { headers: { 'X-Request-Id': 'abc-123' } });
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('x-request-id'), 'abc-123');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal((await response.json()).code, 'UNAUTHENTICATED');
  });

  it('replaces an unsafe request id', async () => {
    const response = await fetch(`${root}/api/v1/customer/nothing`, { headers: { 'X-Request-Id': 'bad id <x>' } });
    assert.match(response.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
  });

  it('is not limited by the shared admin limit', async () => {
    for (let i = 0; i < 3; i += 1) {
      assert.equal((await fetch(`${root}/api/v1/customer/nothing`)).status, 401);
    }
  });

  it('rejects broken and oversized JSON in the customer error shape', async () => {
    for (const body of ['{bad', JSON.stringify({ mobile: 'x'.repeat(200_000) })]) {
      const response = await fetch(`${root}/api/v1/customer/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      assert.equal(response.status, 422);
      assert.equal((await response.json()).code, 'VALIDATION_FAILED');
    }
  });

  it('allows the idempotency header from browsers', async () => {
    const response = await fetch(`${root}/api/v1/customer/addresses`, {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'POST' },
    });
    assert.match(response.headers.get('access-control-allow-headers'), /Idempotency-Key/);
  });

  it('accepts only tokens issued for the customer app', () => {
    assert.equal(verifyAccessToken(signAccessToken(1n, 's')).sessionId, 's');
    const foreign = jwt.sign({ tokenType: 'customer-access', sessionId: 's' }, 'test-customer-secret', { subject: '1' });
    assert.throws(() => verifyAccessToken(foreign));
  });
});

describe('push notifications', () => {
  let devices;
  let calls;
  let replies;

  const reply = (status, body = {}, headers = {}) => new Response(JSON.stringify(body), { status, headers });
  const fcmError = (status, errorCode) => reply(status, { error: { status: 'X', details: [{ errorCode }] } });

  beforeEach(() => {
    delete process.env.FCM_SERVICE_ACCOUNT_JSON;
    process.env.FCM_SERVICE_ACCOUNT_FILE = path.join(folder, 'account.json');
    devices = [{ id: 1n, customerId: 7n, pushToken: 'device-one', isActive: true }];
    calls = [];
    replies = [];
    setPrismaClient({
      customer: { findUnique: async ({ where }) => ({ id: where.id, status: where.id === 7n ? 'ACTIVE' : 'BLOCKED' }) },
      customerDevice: {
        findMany: async ({ where }) => devices.filter(device =>
          device.isActive && device.customerId === where.customerId && (!where.pushToken || device.pushToken === where.pushToken)),
        updateMany: async ({ where, data }) => Object.assign(devices.find((device) => device.id === where.id), data),
      },
    });
    setPushTransport({
      sleepImpl: async () => {},
      fetchImpl: async (url, options) => {
        calls.push({ url, options });
        if (url.includes('oauth2')) return reply(200, { access_token: 'access', expires_in: 3600 });
        const next = replies.shift();
        if (next instanceof Error) throw next;
        return next ?? reply(200, { name: 'projects/velsagro-56f61/messages/1' });
      },
    });
  });

  const message = { title: 'Offer', body: 'New offer', data: { offerId: 5 } };
  const sends = () => calls.filter((call) => call.url.includes('fcm'));

  function welcomeFixture() {
    devices.push({ id: 2n, customerId: 7n, pushToken: 'device-two', isActive: true });
    const row = { id: 31n, customerId: 7n, type: 'ACCOUNT', title: 'Welcome back!', body: 'Signed in',
      createdAt: new Date(), welcomeState: 'PENDING', welcomeSessionId: 'new-login', welcomeAttempts: 0 };
    const eligible = where => where.welcomeSessionId === row.welcomeSessionId &&
      where.OR.some(part => part.welcomeState === row.welcomeState &&
        (!part.welcomeDueAt || row.welcomeDueAt <= part.welcomeDueAt.lte));
    const db = {
      customerSession: { findFirst: async () => ({ id: 'new-login' }) },
      customerNotificationPreference: { findUnique: async () => null },
      customerNotification: {
        findFirst: async ({ where }) => eligible(where) ? { ...row } : null,
        updateMany: async ({ where, data }) => {
          if (where.welcomeAttempts !== row.welcomeAttempts ||
              !(where.OR ? eligible(where) : where.welcomeState === row.welcomeState)) return { count: 0 };
          Object.assign(row, data);
          return { count: 1 };
        },
      },
    };
    const register = () => deliverWelcome(db, 7n, 'new-login', 'device-two');
    return { db, row, register };
  }

  it('claims a welcome once on the phone registering that session', async () => {
    const { db, register, row } = welcomeFixture();
    await deliverWelcome(db, 7n, 'old-login', 'device-one');
    await Promise.all([register(), register()]);
    await register();
    assert.equal(sends().length, 1);
    assert.equal(JSON.parse(sends()[0].options.body).message.token, 'device-two');
    assert.equal(row.welcomeState, 'ACCEPTED');
    const { message } = JSON.parse(sends()[0].options.body);
    assert.equal(message.data.deepLink, 'velsagro://notifications');
    assert.equal(message.android.notification.tag, 'welcome-31');
    assert.equal(message.android.notification.sound, 'default');
    assert.equal(row.welcomeSessionId, 'new-login');
    assert.ok(row.welcomeAcceptedAt);
  });

  it('retries a rejected welcome after backoff and stops after acceptance', async () => {
    const { row, register } = welcomeFixture();
    replies.push(fcmError(403, 'PERMISSION_DENIED'));
    await register();
    assert.equal(row.welcomeState, 'RETRY');
    await register();
    assert.equal(sends().length, 1);
    row.welcomeDueAt = new Date(0);
    await Promise.all([register(), register()]);
    await register();
    assert.equal(sends().length, 2);
    assert.equal(row.welcomeState, 'ACCEPTED');
    assert.equal(row.welcomeAttempts, 2);
  });

  it('does not replay a welcome if the FCM response was lost', async () => {
    const { row, register } = welcomeFixture();
    replies.push(new Error('lost response'));
    await register();
    await register();
    assert.equal(row.welcomeState, 'UNKNOWN');
    assert.equal(sends().length, 1);
  });

  it('includes the Flutter order number, numeric reference and notification kind', async () => {
    const db = {
      customerNotificationPreference: { findUnique: async () => null },
      order: { findFirst: async ({ where }) => where.customerId === 7n && where.id === 42n ? { orderNumber: 'VA-42' } : null },
    };
    await pushStored({ id: 4n, customerId: 7n, type: 'PAYMENT', referenceType: 'ORDER',
      referenceId: 42n, title: 'Payment received', body: 'Order paid' }, db);
    assert.deepEqual(JSON.parse(sends()[0].options.body).message.data, {
      notificationId: '4', deepLink: 'velsagro://orders/42', type: 'PAYMENT', kind: 'payment', referenceType: 'ORDER',
      referenceId: '42', orderId: '42', orderNumber: 'VA-42',
    });
  });

  it('uses the same destinations for phone pushes and inbox entries', async () => {
    const rows = ['ACCOUNT', 'STOCK', 'ORDER'].map((type, i) => ({
      id: BigInt(i + 1), customerId: 7n, type, title: type, body: 'Update', createdAt: new Date(),
      referenceType: [null, 'PRODUCT', 'ORDER'][i], referenceId: [null, 32n, 42n][i],
    }));
    const db = {
      customerNotification: { count: async () => rows.length, findMany: async () => rows },
      customerNotificationPreference: { findUnique: async () => null },
      order: { findFirst: async () => ({ orderNumber: 'VA-42' }) },
    };
    const { items } = await listNotifications(7n, {}, db);
    assert.deepEqual(items.map(x => x.deepLink), ['velsagro://notifications', 'velsagro://products/32', 'velsagro://orders/42']);
    for (const row of rows) await pushStored(row, db);
    assert.deepEqual(sends().map(x => JSON.parse(x.options.body).message.data.deepLink), items.map(x => x.deepLink));
  });

  it('signs in with a signed assertion and sends string data', async () => {
    assert.deepEqual(await sendToCustomer(7, message), { configured: true, sent: 1, failed: 0, removed: 0 });
    const assertion = new URLSearchParams(calls[0].options.body).get('assertion');
    const claims = jwt.verify(assertion, keys.publicKey, { algorithms: ['RS256'], audience: 'https://oauth2.googleapis.com/token' });
    assert.equal(claims.iss, 'sender@demo.test');
    assert.equal(claims.scope, 'https://www.googleapis.com/auth/firebase.messaging');
    assert.equal(sends()[0].url, 'https://fcm.googleapis.com/v1/projects/velsagro-56f61/messages:send');
    assert.equal(sends()[0].options.headers.Authorization, 'Bearer access');
    assert.deepEqual(JSON.parse(sends()[0].options.body).message.data, { offerId: '5' });
  });

  it('turns off a device that is no longer registered', async () => {
    replies.push(fcmError(404, 'UNREGISTERED'));
    assert.equal((await sendToCustomer(7, message)).removed, 1);
    assert.equal(devices[0].isActive, false);
  });

  it('keeps the device on other errors', async () => {
    replies.push(reply(404, { error: { status: 'NOT_FOUND' } }));
    assert.equal((await sendToCustomer(7, message)).failed, 1);
    assert.equal(devices[0].isActive, true);
  });

  it('retries when Firebase is unavailable and gives up after three tries', async () => {
    replies.push(fcmError(503, 'UNAVAILABLE'));
    assert.equal((await sendToCustomer(7, message)).sent, 1);
    assert.equal(sends().length, 2);
    calls = [];
    replies.push(fcmError(500, 'INTERNAL'), fcmError(500, 'INTERNAL'), fcmError(500, 'INTERNAL'));
    assert.equal((await sendToCustomer(7, message)).failed, 1);
    assert.equal(sends().length, 3);
  });

  it('renews an expired access token once', async () => {
    replies.push(reply(401, { error: { status: 'UNAUTHENTICATED' } }));
    assert.equal((await sendToCustomer(7, message)).sent, 1);
    assert.equal(calls.filter((call) => call.url.includes('oauth2')).length, 2);
  });

  it('sends nothing to a blocked customer or without configuration, and never throws', async () => {
    assert.equal((await sendToCustomer(8, message)).sent, 0);
    delete process.env.FCM_SERVICE_ACCOUNT_FILE;
    assert.equal((await sendToCustomer(7, message)).configured, false);
    process.env.FCM_SERVICE_ACCOUNT_FILE = path.join(folder, 'missing.json');
    assert.equal((await sendToCustomer(7, message)).failed, 1);
    assert.equal(calls.length, 0);
  });

  it('rejects credentials for a different project before contacting Firebase', async () => {
    process.env.FCM_SERVICE_ACCOUNT_JSON = JSON.stringify({
      project_id: 'wrong-project', client_email: 'sender@demo.test', private_key: keys.privateKey,
    });
    try {
      assert.equal((await sendToCustomer(7, message)).failed, 1);
      assert.equal(calls.length, 0);
    } finally {
      delete process.env.FCM_SERVICE_ACCOUNT_JSON;
    }
  });

  it('supports inline FCM_SERVICE_ACCOUNT_JSON (raw JSON and base64-encoded) for Render env vars', async () => {
    delete process.env.FCM_SERVICE_ACCOUNT_FILE;
    const inlinePayload = JSON.stringify({
      project_id: 'velsagro-56f61',
      client_email: 'json-sender@demo.test',
      private_key: keys.privateKey,
    });
    try {
      process.env.FCM_SERVICE_ACCOUNT_JSON = inlinePayload;
      assert.deepEqual(await sendToCustomer(7, message), { configured: true, sent: 1, failed: 0, removed: 0 });
      assert.equal(sends()[0].url, 'https://fcm.googleapis.com/v1/projects/velsagro-56f61/messages:send');

      process.env.FCM_SERVICE_ACCOUNT_JSON = Buffer.from(inlinePayload, 'utf8').toString('base64');
      assert.deepEqual(await sendToCustomer(7, message), { configured: true, sent: 1, failed: 0, removed: 0 });
      assert.equal(sends().length, 2);
    } finally {
      delete process.env.FCM_SERVICE_ACCOUNT_JSON;
    }
  });
});
