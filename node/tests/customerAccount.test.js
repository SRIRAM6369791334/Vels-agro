import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { once } from 'node:events';

// Port 1 is closed on purpose: these tests must never reach a real database.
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
});

const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { setSmsSender } = await import('../src/services/smsService.js');
const { default: app } = await import('../src/app.js');

// ---- Small in-memory stand-in for the Prisma calls used by the customer APIs ----
function matches(row, where = {}) {
  return Object.entries(where).every(([key, expected]) => {
    if (key === 'OR') return expected.some((part) => matches(row, part));
    if (key === 'scope_ownerId_idemKey') return matches(row, expected);
    const value = row[key];
    if (expected && typeof expected === 'object' && !(expected instanceof Date)) {
      if ('gt' in expected) return value > expected.gt;
      if ('gte' in expected) return value >= expected.gte;
      if ('lte' in expected) return value <= expected.lte;
      if ('lt' in expected) return value < expected.lt;
      if ('not' in expected) return value !== expected.not;
    }
    return value === expected;
  });
}

const tables = {};
let sequence = 0;

function model(name, defaults = {}, relations = {}) {
  const rows = (tables[name] = []);
  const withRelations = (row, include) => {
    if (!row) return null;
    const copy = { ...row };
    for (const key of Object.keys(include ?? {})) copy[key] = relations[key](row);
    return copy;
  };
  const apply = (row, data) => {
    for (const [key, value] of Object.entries(data)) {
      row[key] = value && typeof value === 'object' && 'increment' in value ? row[key] + value.increment : value;
    }
    return row;
  };
  const sorted = (where, orderBy) => {
    const found = rows.filter((row) => matches(row, where));
    for (const order of [orderBy ?? []].flat().reverse()) {
      const [[key, direction]] = Object.entries(order);
      found.sort((a, b) => (a[key] === b[key] ? 0 : (a[key] > b[key]) === (direction === 'asc') ? 1 : -1));
    }
    return found;
  };
  const create = (data) => {
    sequence += 1;
    const id = name === 'customerSession' ? `session-${sequence}` : BigInt(sequence);
    const row = { id, createdAt: new Date(), ...structuredClone(defaults), ...data };
    rows.push(row);
    return row;
  };

  return {
    create: async ({ data }) => ({ ...create(data) }),
    findUnique: async ({ where, include }) => withRelations(rows.find((row) => matches(row, where)), include),
    findFirst: async ({ where, orderBy, include }) => withRelations(sorted(where, orderBy)[0], include),
    findMany: async ({ where, orderBy }) => sorted(where, orderBy).map((row) => ({ ...row })),
    count: async ({ where }) => sorted(where).length,
    update: async ({ where, data }) => ({ ...apply(rows.find((row) => matches(row, where)), data) }),
    updateMany: async ({ where, data }) => {
      const found = sorted(where);
      found.forEach((row) => apply(row, data));
      return { count: found.length };
    },
    upsert: async ({ where, create: data, update }) => {
      const row = rows.find((item) => matches(item, where));
      return { ...(row ? apply(row, update) : create(data)) };
    },
    deleteMany: async ({ where }) => {
      const found = sorted(where);
      found.forEach((row) => rows.splice(rows.indexOf(row), 1));
      return { count: found.length };
    },
  };
}

const partner = () => tables.partnerProfile.find((row) => row.referralCode === 'MEC0102');
const prisma = {
  partnerProfile: model('partnerProfile', {}, { user: () => ({ fullName: 'Ravi' }) }),
  customer: model('customer', { status: 'ACTIVE', email: null, referrerPartnerId: null }, {
    referrer: (row) => (row.referrerPartnerId ? { ...partner(), user: { fullName: 'Ravi' } } : null),
  }),
  customerOtp: model('customerOtp', { attemptCount: 0, consumedAt: null }),
  customerSession: model('customerSession', { revokedAt: null, previousTokenHash: null }, {
    customer: (row) => tables.customer.find((item) => item.id === row.customerId),
  }),
  customerDevice: model('customerDevice'),
  customerNotification: model('customerNotification', { readAt: null, welcomeAttempts: 0 }),
  customerNotificationPreference: model('customerNotificationPreference'),
  customerAddress: model('customerAddress', { deletedAt: null }),
  idempotencyKey: model('idempotencyKey'),
  $transaction: async (work) => work(prisma),
  $queryRaw: async () => [],
};
// The database fills lastActiveAt by default.
const createSession = prisma.customerSession.create;
prisma.customerSession.create = ({ data }) => createSession({ data: { lastActiveAt: new Date(), ...data } });

let server;
let base;
const sent = new Map();
const MOBILE = '+919800000001';

async function call(method, path, { body, token, headers = {} } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, ...(await response.json()) };
}

/** Moves earlier OTP requests into the past so the resend limit does not block the next step. */
const age = (ms = 11 * 60 * 1000) =>
  tables.customerOtp.forEach((row) => { row.createdAt = new Date(row.createdAt.getTime() - ms); });

async function requestOtp(mobile = MOBILE) {
  age();
  const response = await call('POST', '/auth/otp/request', { body: { mobile } });
  assert.equal(response.status, 200, JSON.stringify(response));
  return sent.get(mobile);
}

const wrong = (otp) => (otp === '0000' ? '1111' : '0000');

const address = (extra = {}) => ({
  fullName: 'Kumar S', phone: MOBILE, pincode: '625001', addressLine: '12, North Street', area: 'Melur',
  cityDistrict: 'Madurai', state: 'Tamil Nadu', addressType: 'FARM', ...extra,
});

before(async () => {
  setPrismaClient(prisma);
  setSmsSender(async (mobile, otp) => { sent.set(mobile, otp); return { messageId: 'test' }; });
  await prisma.partnerProfile.create({ data: { referralCode: 'MEC0102', status: 'ACTIVE', partnerType: 'MECHANIC' } });
  await prisma.partnerProfile.create({ data: { referralCode: 'MEC0999', status: 'DEACTIVATED', partnerType: 'MECHANIC' } });
  server = app.listen(0);
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api/v1/customer`;
});

after(() => server.close());

describe('customer login and registration', () => {
  let tokens;

  it('rejects a bad mobile and unknown fields', async () => {
    const response = await call('POST', '/auth/otp/request', { body: { mobile: '9800000001', extra: 1 } });
    assert.equal(response.status, 422);
    assert.equal(response.code, 'VALIDATION_FAILED');
    const shortMobile = await call('POST', '/auth/otp/request', { body: { mobile: '12345' } });
    assert.equal(shortMobile.status, 422);
    assert.equal(shortMobile.code, 'VALIDATION_FAILED');
  });

  it('sends an OTP, stores only its hash and blocks an immediate resend', async () => {
    tables.customer.push({ id: 900n, status: 'ACTIVE', mobile: MOBILE });
    const otp = await requestOtp();
    assert.match(otp, /^\d{4}$/);
    assert.notEqual(tables.customerOtp.at(-1).otpHash, otp);
    const again = await call('POST', '/auth/otp/request', { body: { mobile: MOBILE } });
    assert.equal(again.code, 'OTP_LIMIT');
  });

  it('locks the OTP after five wrong attempts', async () => {
    const otp = await requestOtp();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await call('POST', '/auth/otp/verify', { body: { mobile: MOBILE, otp: wrong(otp) } });
      assert.equal(response.code, 'OTP_INVALID');
    }
    const locked = await call('POST', '/auth/otp/verify', { body: { mobile: MOBILE, otp } });
    assert.equal(locked.code, 'OTP_LIMIT');
  });

  it('rejects an expired OTP', async () => {
    const otp = await requestOtp();
    tables.customerOtp.at(-1).expiresAt = new Date(Date.now() - 1000);
    const response = await call('POST', '/auth/otp/verify', { body: { mobile: MOBILE, otp } });
    assert.equal(response.code, 'OTP_EXPIRED');
  });

  it('rejects blocked and missing accounts before issuing a code', async () => {
    age();
    const count = tables.customerOtp.length;
    tables.customer[0].status = 'BLOCKED';
    const blocked = await call('POST', '/auth/otp/request', { body: { mobile: MOBILE } });
    tables.customer.pop();
    const missing = await call('POST', '/auth/otp/request', { body: { mobile: MOBILE } });
    assert.equal(blocked.status, 422);
    assert.equal(missing.status, 422);
    assert.equal(tables.customerOtp.length, count);
  });

  it('checks referral codes', async () => {
    const good = await call('GET', '/auth/referral/mec0102');
    assert.deepEqual(good.data, { valid: true, partnerType: 'MECHANIC', partnerName: 'Ravi' });
    assert.equal((await call('GET', '/auth/referral/MEC0999')).code, 'REFERRAL_INVALID');
  });

  it('registers first and creates the account when the OTP is verified', async () => {
    const form = {
      fullName: 'Kumar S',
      mobile: MOBILE,
      email: 'kumar@example.com',
      referralCode: 'MEC0102',
      acceptedTerms: true,
    };
    age();
    assert.equal((await call('POST', '/auth/register', { body: { fullName: 'Kumar S', mobile: MOBILE } })).code, 'VALIDATION_FAILED');
    const unaccepted = await call('POST', '/auth/register', { body: { ...form, acceptedTerms: false } });
    assert.equal(unaccepted.code, 'VALIDATION_FAILED');
    assert.ok(unaccepted.errors.some((e) => e.field === 'acceptedTerms'));
    assert.equal((await call('POST', '/auth/register', { body: { ...form, referralCode: 'NOPE' } })).code, 'REFERRAL_INVALID');
    const sentForm = await call('POST', '/auth/register', { body: form });
    assert.deepEqual(sentForm.data, { channel: 'sms', expiresInSeconds: 300, resendAfterSeconds: 30, otpLength: 4 });
    assert.equal(tables.customer.length, 0);

    const response = await call('POST', '/auth/otp/verify', { body: { mobile: MOBILE, otp: sent.get(MOBILE) } });
    assert.equal(response.data.isNewCustomer, true, JSON.stringify(response));
    assert.equal(response.data.customer.fullName, 'Kumar S');
    assert.equal(tables.customer.length, 1);
    assert.equal(tables.customerOtp.at(-1).pendingFullName, null);
    tokens = response.data;

    age();
    assert.equal((await call('POST', '/auth/register', { body: form })).code, 'ALREADY_EXISTS');
  });

  it('accepts 10-digit mobile and empty optional email/referralCode on register', async () => {
    const rawMobile = '9800000088';
    const normalized = `+91${rawMobile}`;
    age();
    const sentForm = await call('POST', '/auth/register', {
      body: {
        fullName: 'Suresh Kumar',
        mobile: rawMobile,
        email: '',
        referralCode: '',
        acceptedTerms: true,
      },
    });
    assert.equal(sentForm.status, 200, JSON.stringify(sentForm));
    assert.equal(sentForm.data.otpLength, 4);

    const verified = await call('POST', '/auth/otp/verify', {
      body: { mobile: rawMobile, otp: sent.get(normalized) },
    });
    assert.equal(verified.status, 200, JSON.stringify(verified));
    assert.equal(verified.data.isNewCustomer, true);
    const created = tables.customer.find((c) => c.mobile === normalized);
    assert.ok(created);
    assert.equal(created.email, null);
    assert.equal(created.referrerPartnerId, null);
  });

  it('keeps pending registration intact when a login is rejected', async () => {
    const mobile = '+919800000077';
    age();
    await call('POST', '/auth/register', { body: { fullName: 'Someone Else', mobile, acceptedTerms: true } });
    age();
    const response = await call('POST', '/auth/otp/request', { body: { mobile } });
    assert.equal(response.status, 422);
    assert.equal(tables.customerOtp.at(-1).pendingFullName, 'Someone Else');
  });

  it('rotates refresh tokens and revokes the session on late reuse', async () => {
    const first = await call('POST', '/auth/refresh', { body: { refreshToken: tokens.refreshToken } });
    assert.equal(first.status, 200, JSON.stringify(first));
    const retry = await call('POST', '/auth/refresh', { body: { refreshToken: tokens.refreshToken } });
    assert.equal(retry.status, 200, 'a retry inside the grace period works');
    tables.customerSession[0].lastActiveAt = new Date(Date.now() - 60 * 1000);
    const reuse = await call('POST', '/auth/refresh', { body: { refreshToken: tokens.refreshToken } });
    assert.equal(reuse.code, 'SESSION_EXPIRED');
    assert.equal((await call('GET', '/me', { token: retry.data.accessToken })).status, 401);
  });

  it('logs an existing customer in and out', async () => {
    const otp = await requestOtp();
    const login = await call('POST', '/auth/otp/verify', { body: { mobile: MOBILE, otp, deviceLabel: 'Redmi' } });
    assert.equal(login.data.isNewCustomer, false);
    const token = login.data.accessToken;
    assert.equal((await call('POST', '/auth/logout', { token, body: {} })).status, 200);
    assert.equal((await call('GET', '/me', { token })).status, 401);
  });
});

describe('my account', () => {
  let token;

  before(async () => {
    const otp = await requestOtp();
    token = (await call('POST', '/auth/otp/verify', { body: { mobile: MOBILE, otp } })).data.accessToken;
  });

  it('shows and updates the profile but never the mobile', async () => {
    const profile = await call('GET', '/me', { token });
    assert.equal(profile.data.referredBy, 'Ravi');
    const blocked = await call('PATCH', '/me', { token, body: { mobile: '+919800000002' } });
    assert.equal(blocked.code, 'FIELD_NOT_EDITABLE');
    const updated = await call('PATCH', '/me', { token, body: { fullName: 'Kumar Selvam', email: null, businessType: 'FARMER' } });
    assert.equal(updated.data.fullName, 'Kumar Selvam');
    assert.equal(updated.data.email, null);
    assert.deepEqual(updated.data.business, { businessName: null, gstin: null, pan: null, businessType: 'FARMER' });
    const meWithBusinessType = await call('GET', '/me', { token });
    assert.deepEqual(meWithBusinessType.data.business, { businessName: null, gstin: null, pan: null, businessType: 'FARMER' });
  });

  it('registers a push token', async () => {
    await call('PUT', '/devices', { token, body: { pushToken: 'fcm_abc' } });
    const response = await call('PUT', '/devices', { token, body: { pushToken: 'fcm_abc', appVersion: '1.0.0' } });
    assert.equal(response.status, 200);
    assert.equal(tables.customerDevice.length, 1);
  });

  it('accepts a concurrent token insert only for the same session', async (t) => {
    const upsert = prisma.customerDevice.upsert;
    t.mock.method(prisma.customerDevice, 'upsert', async (args) => {
      await upsert(args);
      throw Object.assign(new Error('duplicate'), { code: 'P2002' });
    });
    const body = { pushToken: 'fcm_race' };
    assert.equal((await call('PUT', '/devices', { token, body })).status, 200);
    const row = tables.customerDevice.find(d => d.pushToken === body.pushToken);
    row.sessionId = 'different';
    prisma.customerDevice.upsert.mock.mockImplementation(async () => {
      throw Object.assign(new Error('duplicate'), { code: 'P2002' });
    });
    assert.equal((await call('PUT', '/devices', { token, body })).status, 409);
  });

  it('keeps exactly one default address and repeats safely', async () => {
    const add = (key, extra) => call('POST', '/addresses', { token, body: address(extra), headers: { 'Idempotency-Key': key } });
    assert.equal((await call('POST', '/addresses', { token, body: address() })).status, 422);
    const first = await add('k1');
    assert.equal(first.status, 201, JSON.stringify(first));
    assert.equal((await add('k1')).data.id, first.data.id);
    assert.equal((await add('k1', { area: 'Other' })).code, 'DUPLICATE_REQUEST');
    const second = await add('k2', { isDefault: true });
    let list = await call('GET', '/addresses', { token });
    assert.deepEqual(list.data.map((item) => [item.id, item.isDefault]), [[second.data.id, true], [first.data.id, false]]);
    await call('POST', `/addresses/${first.data.id}/default`, { token });
    assert.equal((await call('DELETE', `/addresses/${first.data.id}`, { token })).status, 200);
    list = await call('GET', '/addresses', { token });
    assert.deepEqual(list.data.map((item) => [item.id, item.isDefault]), [[second.data.id, true]]);
    const edited = await call('PUT', `/addresses/${second.data.id}`, { token, body: address({ area: 'Thirumangalam' }) });
    assert.equal(edited.status, 200);
    assert.equal((await call('GET', '/addresses', { token })).data[0].isDefault, true);
  });

  it('validates the address and hides other customers records', async () => {
    const invalid = await call('POST', '/addresses', { token, body: address({ pincode: '12', state: 'Nowhere' }), headers: { 'Idempotency-Key': 'k3' } });
    assert.deepEqual(invalid.errors.map((item) => item.field).sort(), ['pincode', 'state']);
    const foreign = await prisma.customerAddress.create({ data: { customerId: 999999n, isDefault: true } });
    for (const [method, path] of [['PUT', ''], ['DELETE', ''], ['POST', '/default']]) {
      const response = await call(method, `/addresses/${foreign.id}${path}`, { token, body: method === 'PUT' ? address() : undefined });
      assert.equal(response.status, 404, `${method} ${path}`);
    }
  });

  it('deletes the account after an OTP and removes personal data', async () => {
    const otp = await requestOtp();
    const refused = await call('POST', '/me/deletion', { token, body: { otp: wrong(otp) } });
    assert.equal(refused.code, 'OTP_INVALID');
    assert.equal((await call('POST', '/me/deletion', { token, body: { otp } })).status, 200);
    const row = tables.customer[0];
    assert.deepEqual([row.mobile, row.email, row.status], [null, null, 'DELETED']);
    assert.equal((await call('GET', '/me', { token })).status, 401);
  });
});
