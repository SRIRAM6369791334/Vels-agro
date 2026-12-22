import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { once } from 'node:events';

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
  SMS_PROVIDER: 'console',
});

const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { setSmsSender } = await import('../src/services/smsService.js');
const { default: app } = await import('../src/app.js');

let customers = [];
let otps = [];
let sessions = [];
let seq = 0;
let lastSentOtp = null;

function installPrismaMock() {
  customers = [];
  otps = [];
  sessions = [];
  seq = 0;
  lastSentOtp = null;

  const prisma = {
    customer: {
      findUnique: async ({ where }) =>
        customers.find((c) => (where.mobile ? c.mobile === where.mobile : c.id === where.id)) ?? null,
      create: async ({ data }) => {
        seq += 1;
        const row = { id: BigInt(seq), status: 'ACTIVE', ...data };
        customers.push(row);
        return { ...row };
      },
    },
    customerOtp: {
      count: async () => 0,
      findFirst: async ({ where }) => {
        const found = otps
          .filter((r) => r.mobile === where.mobile && r.consumedAt === null)
          .sort((a, b) => Number(b.id - a.id))[0];
        return found ? { ...found } : null;
      },
      create: async ({ data }) => {
        seq += 1;
        const row = { id: BigInt(seq), attemptCount: 0, consumedAt: null, ...data };
        otps.push(row);
        return { ...row };
      },
      update: async ({ where, data }) => {
        const row = otps.find((r) => r.id === where.id);
        if (row) Object.assign(row, data);
        return row;
      },
      updateMany: async ({ where, data }) => {
        const matches = otps.filter((r) => {
          if (where.id && r.id !== where.id) return false;
          if (where.mobile && r.mobile !== where.mobile) return false;
          if (where.consumedAt === null && r.consumedAt !== null) return false;
          if (where.attemptCount?.lt !== undefined && r.attemptCount >= where.attemptCount.lt) return false;
          return true;
        });
        for (const row of matches) {
          for (const [k, v] of Object.entries(data)) {
            row[k] = v && typeof v === 'object' && 'increment' in v ? row[k] + v.increment : v;
          }
        }
        return { count: matches.length };
      },
    },
    customerSession: {
      create: async ({ data }) => {
        seq += 1;
        const row = { id: `sess-${seq}`, ...data };
        sessions.push(row);
        return { ...row };
      },
    },
    $transaction: async (work) => work(prisma),
  };

  setPrismaClient(prisma);
}

let server;
let base;

async function call(method, path, body) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, ...(await res.json()) };
}

describe('Customer Auth Default Dev OTP (1234)', () => {
  before(async () => {
    installPrismaMock();
    setSmsSender(async (_mobile, otp) => {
      lastSentOtp = otp;
      return { messageId: 'dev-test' };
    });
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = `http://127.0.0.1:${server.address().port}/api/v1/customer`;
  });

  after(() => {
    delete process.env.DEV_DEFAULT_OTP;
    setSmsSender();
    setPrismaClient(undefined);
    server.close();
  });

  beforeEach(() => {
    installPrismaMock();
  });

  it('registers and verifies using default OTP 1234 when DEV_DEFAULT_OTP=1234', async () => {
    process.env.DEV_DEFAULT_OTP = '1234';
    const mobile = '+919800000011';

    const reg = await call('POST', '/auth/register', {
      fullName: 'Sriram Dev',
      mobile,
      acceptedTerms: true,
    });
    assert.equal(reg.status, 200);
    assert.equal(lastSentOtp, '1234');

    const verify = await call('POST', '/auth/otp/verify', { mobile, otp: '1234', deviceLabel: 'Swagger' });
    assert.equal(verify.status, 200);
    assert.equal(verify.data.isNewCustomer, true);
    assert.ok(verify.data.accessToken);
    assert.equal(verify.data.customer.fullName, 'Sriram Dev');
  });

  it('rejects wrong 4-digit OTP (9999) even when DEV_DEFAULT_OTP=1234', async () => {
    process.env.DEV_DEFAULT_OTP = '1234';
    const mobile = '+919800000012';

    await call('POST', '/auth/register', { fullName: 'Sriram Dev', mobile, acceptedTerms: true });
    const bad = await call('POST', '/auth/otp/verify', { mobile, otp: '9999' });
    assert.equal(bad.status, 400);
    assert.equal(bad.code, 'OTP_INVALID');
  });

  it('generates a random 4-digit OTP when DEV_DEFAULT_OTP=off and rejects 6-digit OTPs', async () => {
    process.env.DEV_DEFAULT_OTP = 'off';
    const mobile = '+919800000013';

    const req = await call('POST', '/auth/register', { mobile, fullName: 'Test User', acceptedTerms: true });
    assert.equal(req.status, 200);
    assert.equal(req.data.otpLength, 4);
    assert.match(lastSentOtp, /^\d{4}$/);

    const sixDigit = await call('POST', '/auth/otp/verify', { mobile, otp: '123456' });
    assert.equal(sixDigit.status, 422);
    assert.equal(sixDigit.code, 'VALIDATION_FAILED');
  });
});
