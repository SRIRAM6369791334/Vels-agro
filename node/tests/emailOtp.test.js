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
  JWT_SECRET: 'email-otp-test-admin-secret',
  JWT_EXPIRES_IN: '15m',
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_SECRET: 'email-otp-test-refresh-secret',
  SETTLEMENT_ENCRYPTION_KEY: 'email-otp-test-settlement-key',
  SUPERADMIN_DEFAULT_EMAIL: 'superadmin@test.local',
  SUPERADMIN_DEFAULT_PASSWORD: 'Password@123',
  CUSTOMER_JWT_SECRET: 'email-otp-test-customer-secret',
  OTP_HASH_SECRET: 'email-otp-test-otp-secret',
  SMS_PROVIDER: 'console',
  DEV_DEFAULT_OTP: '1234',
  MAIL_MAILER: 'smtp',
  MAIL_HOST: 'smtp.gmail.com',
  MAIL_PORT: '587',
  MAIL_USERNAME: 'sender@gmail.com',
  MAIL_PASSWORD: 'app-password',
  MAIL_ENCRYPTION: 'tls',
});

const { default: customerEnv } = await import('../src/config/customerEnv.js');
const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { setMailSender, sendOtpEmail } = await import('../src/services/mailService.js');
const { setSmsSender } = await import('../src/services/smsService.js');
const { default: app } = await import('../src/app.js');

let customers = [];
let otps = [];
let sessions = [];
let seq = 0;
let sentEmails = [];
let sentSms = [];

function matches(row, where = {}) {
  return Object.entries(where).every(([key, expected]) => {
    const value = row[key];
    if (expected && typeof expected === 'object' && !(expected instanceof Date)) {
      if ('gt' in expected) return value > expected.gt;
      if ('lt' in expected) return value < expected.lt;
      if ('not' in expected) return value !== expected.not;
    }
    return value === expected;
  });
}

function installMocks() {
  customers = [];
  otps = [];
  sessions = [];
  seq = 0;
  sentEmails = [];
  sentSms = [];

  const prisma = {
    customer: {
      findUnique: async ({ where }) =>
        customers.find((c) => (where.mobile ? c.mobile === where.mobile : c.id === where.id)) ?? null,
      findFirst: async ({ where }) => customers.find((c) => matches(c, where)) ?? null,
      create: async ({ data }) => {
        seq += 1;
        const row = { id: BigInt(seq), status: 'ACTIVE', deletedAt: null, referrer: null, ...data };
        customers.push(row);
        return { ...row };
      },
      update: async ({ where, data }) => {
        const row = customers.find((c) => c.id === where.id);
        if (row) Object.assign(row, data);
        return { ...row };
      },
    },
    customerOtp: {
      count: async ({ where }) => otps.filter((r) => matches(r, where)).length,
      findFirst: async ({ where }) => {
        const found = otps
          .filter((r) => matches(r, where))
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
        const hits = otps.filter((r) => matches(r, where));
        for (const r of hits) {
          for (const [k, v] of Object.entries(data)) {
            r[k] = v && typeof v === 'object' && 'increment' in v ? r[k] + v.increment : v;
          }
        }
        return { count: hits.length };
      },
    },
    customerSession: {
      create: async ({ data }) => {
        seq += 1;
        const row = { id: `email-sess-${seq}`, revokedAt: null, ...data };
        sessions.push(row);
        return { ...row };
      },
      findFirst: async ({ where }) => {
        const row = sessions.find(
          (s) => s.id === where.id && s.customerId === where.customerId && s.revokedAt === null
        );
        if (!row) return null;
        return { ...row, customer: customers.find((c) => c.id === row.customerId) };
      },
      updateMany: async ({ where, data }) => {
        const hits = sessions.filter((s) => s.customerId === where.customerId);
        hits.forEach((s) => Object.assign(s, data));
        return { count: hits.length };
      },
      deleteMany: async ({ where }) => {
        const before = sessions.length;
        sessions = sessions.filter((s) => s.customerId !== where.customerId);
        return { count: before - sessions.length };
      },
    },
    customerAddress: { deleteMany: async () => ({ count: 0 }) },
    customerDevice: { deleteMany: async () => ({ count: 0 }) },
    $transaction: async (work) => work(prisma),
  };

  setPrismaClient(prisma);
}

let server;
let base;

async function call(method, path, { body, token } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, ...(await res.json()) };
}

const ageOtps = () => {
  otps.forEach((r) => {
    r.createdAt = new Date(r.createdAt.getTime() - 11 * 60 * 1000);
  });
};

describe('Customer Email OTP Auth (Login & Register)', () => {
  before(async () => {
    setMailSender(async (email, otp, purpose) => {
      sentEmails.push({ email, otp, purpose });
      return { messageId: `msg-${sentEmails.length}` };
    });
    setSmsSender(async (mobile, otp) => {
      sentSms.push({ mobile, otp });
      return { messageId: `sms-${sentSms.length}` };
    });
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = `http://127.0.0.1:${server.address().port}/api/v1/customer`;
  });

  after(() => {
    delete process.env.DEV_DEFAULT_OTP;
    setMailSender();
    setSmsSender();
    setPrismaClient(undefined);
    server.close();
  });

  beforeEach(() => {
    installMocks();
  });

  it('falls back to email for production signup with both contacts', async () => {
    const previous = customerEnv.isProduction;
    const secret = process.env.OTP_HASH_SECRET;
    try {
      process.env.OTP_HASH_SECRET = 'a'.repeat(64);
      customerEnv.isProduction = true;
      const reg = await call('POST', '/auth/register', {
        body: { fullName: 'Ravi Kumar', channel: 'sms', mobile: '9800000055', email: 'ravi.vels@gmail.com', acceptedTerms: true },
      });
      assert.equal(reg.status, 200, JSON.stringify(reg));
      assert.equal(reg.data.channel, 'email');
      assert.equal(sentEmails.length, 1);
      assert.equal(sentSms.length, 0);
      const contact = { mobile: '9800000055', email: 'ravi.vels@gmail.com' };
      const otp = sentEmails[0].otp;
      const wrong = await call('POST', '/auth/otp/verify', {
        body: { ...contact, otp: otp === '0000' ? '1111' : '0000' },
      });
      assert.equal(wrong.code, 'OTP_INVALID');
      assert.equal(otps[0].attemptCount, 1);
      assert.equal(otps[0].consumedAt, null);
      const retry = await call('POST', '/auth/otp/verify', {
        body: { ...contact, channel: 'sms', otp },
      });
      assert.equal(retry.status, 200, JSON.stringify(retry));
      assert.ok(customers[0].emailVerifiedAt);
      assert.equal(customers[0].mobileVerifiedAt, null);
    } finally {
      customerEnv.isProduction = previous;
      process.env.OTP_HASH_SECRET = secret;
    }
  });

  it('accepts an emailed signup code from a mobile-only client without verifying the phone', async () => {
    const previous = customerEnv.isProduction;
    try {
      customerEnv.isProduction = true;
      const mobile = '9800000055';
      const email = 'ravi.vels@gmail.com';
      const reg = await call('POST', '/auth/register', {
        body: { fullName: 'Ravi Kumar', channel: 'sms', mobile, email, acceptedTerms: true },
      });
      assert.equal(reg.status, 200);
      assert.equal(sentSms.length, 0);
      const otp = sentEmails[0].otp;
      const verify = body => call('POST', '/auth/otp/verify', { body });
      assert.equal((await verify({ mobile: '9800000056', otp })).status, 422);
      assert.equal(otps[0].attemptCount, 0);
      assert.equal((await verify({ mobile, otp: otp === '0000' ? '1111' : '0000' })).code, 'OTP_INVALID');
      assert.equal(otps[0].attemptCount, 1);
      const retry = await verify({ channel: 'sms', mobile, otp });
      assert.equal(retry.status, 200, JSON.stringify(retry));
      assert.ok(customers[0].emailVerifiedAt);
      assert.equal(customers[0].mobileVerifiedAt, null);
      assert.equal((await verify({ email, otp })).code, 'OTP_INVALID');
      assert.equal((await verify({ mobile, otp })).status, 422);
    } finally {
      customerEnv.isProduction = previous;
    }
  });

  it('sends mobile login and resend only to the verified inbox and accepts the newest code once', async () => {
    const previous = customerEnv.isProduction;
    try {
      customerEnv.isProduction = true;
      const mobile = '+919800000055';
      const email = 'ravi.vels@gmail.com';
      customers.push({ id: 100n, fullName: 'Ravi', mobile, email, emailVerifiedAt: new Date(), mobileVerifiedAt: null, status: 'ACTIVE' });
      const request = body => call('POST', '/auth/otp/request', { body });
      const verify = otp => call('POST', '/auth/otp/verify', { body: { channel: 'sms', mobile, otp } });
      const first = await request({ channel: 'sms', mobile, email: 'other@example.com' });
      assert.equal(first.status, 200, JSON.stringify(first));
      assert.equal(first.data.channel, 'email');
      assert.equal(JSON.stringify(first.data).includes(email), false);
      assert.equal((await request({ mobile })).status, 429);
      otps[0].createdAt = new Date(Date.now() - 31000);
      assert.equal((await request({ mobile })).status, 200);
      assert.deepEqual(sentEmails.map(m => m.email), [email, email]);
      assert.equal(sentSms.length, 0);
      assert.ok(otps[0].consumedAt);
      const latest = sentEmails[1].otp;
      if (sentEmails[0].otp !== latest) assert.equal((await verify(sentEmails[0].otp)).code, 'OTP_INVALID');
      const login = await verify(latest);
      assert.equal(login.status, 200, JSON.stringify(login));
      assert.equal(login.data.isNewCustomer, false);
      assert.equal(login.data.customer.id, 100);
      assert.equal(customers[0].mobileVerifiedAt, null);
      assert.notEqual((await verify(latest)).status, 200);
    } finally {
      customerEnv.isProduction = previous;
    }
  });

  it('refuses mobile login for unverified or blocked inboxes and rejects a changed phone binding', async () => {
    const previous = customerEnv.isProduction;
    try {
      customerEnv.isProduction = true;
      const mobile = '+919800000055';
      const account = { id: 100n, mobile, email: 'ravi.vels@gmail.com', status: 'ACTIVE', emailVerifiedAt: null };
      customers.push(account);
      const request = () => call('POST', '/auth/otp/request', { body: { mobile } });
      assert.equal((await request()).status, 422);
      account.emailVerifiedAt = new Date();
      account.status = 'BLOCKED';
      assert.equal((await request()).status, 422);
      assert.equal(sentEmails.length, 0);
      account.status = 'ACTIVE';
      assert.equal((await request()).status, 200);
      account.mobile = '+919800000056';
      const result = await call('POST', '/auth/otp/verify', { body: { mobile, otp: sentEmails[0].otp } });
      assert.equal(result.code, 'OTP_INVALID');
    } finally {
      customerEnv.isProduction = previous;
    }
  });

  it('disables console SMS and testing codes in production before issuing or accepting an OTP', async () => {
    const previous = customerEnv.isProduction;
    try {
      customerEnv.isProduction = true;
      assert.equal(customerEnv.devDefaultOtp, null);
      const mobile = '+919800000001';
      for (const [path, body] of [['request', { mobile }], ['verify', { mobile, otp: '1234' }]]) {
        const response = await call('POST', '/auth/otp/' + path, { body });
        assert.equal(response.status, 422);
        assert.match(response.message, /email verification/);
      }
      assert.equal(sentSms.length, 0);
    } finally {
      customerEnv.isProduction = previous;
    }
  });

  it('registers via email OTP, sends random 4-digit code to inbox, re-logins via email, and deletes via email OTP', async () => {
    const email = 'Farmer.Hari@gmail.com';
    const reg = await call('POST', '/auth/register', {
      body: {
        fullName: 'Harimaran H',
        channel: 'email',
        email,
        acceptedTerms: true,
      },
    });
    assert.equal(reg.status, 200, JSON.stringify(reg));
    assert.equal(reg.data.channel, 'email');
    assert.equal(reg.data.otpLength, 4);
    assert.equal(sentSms.length, 0);
    assert.equal(sentEmails.length, 1);
    assert.equal(sentEmails[0].email, 'farmer.hari@gmail.com');
    assert.match(sentEmails[0].otp, /^\d{4}$/);

    // Wrong OTP must fail
    const badVerify = await call('POST', '/auth/otp/verify', {
      body: { channel: 'email', email, otp: sentEmails[0].otp === '0000' ? '1111' : '0000' },
    });
    assert.equal(badVerify.status, 400);
    assert.equal(badVerify.code, 'OTP_INVALID');

    // Correct emailed OTP creates account
    const verify = await call('POST', '/auth/otp/verify', {
      body: { channel: 'email', email, otp: sentEmails[0].otp, deviceLabel: 'Pixel 8' },
    });
    assert.equal(verify.status, 200, JSON.stringify(verify));
    assert.equal(verify.data.isNewCustomer, true);
    assert.ok(verify.data.accessToken);
    assert.equal(customers[0].email, 'farmer.hari@gmail.com');
    assert.equal(customers[0].mobile, null);
    assert.ok(customers[0].emailVerifiedAt);

    // Re-login via Email OTP (auto-detected without explicit channel)
    customers[0].emailVerifiedAt = null;
    ageOtps();
    const loginReq = await call('POST', '/auth/otp/request', { body: { email } });
    assert.equal(loginReq.status, 200);
    assert.equal(loginReq.data.channel, 'email');
    assert.equal(sentEmails[1].purpose, 'LOGIN');

    const loginVerify = await call('POST', '/auth/otp/verify', {
      body: { email, otp: sentEmails[1].otp },
    });
    assert.equal(loginVerify.status, 200);
    assert.equal(loginVerify.data.isNewCustomer, false);
    assert.ok(customers[0].emailVerifiedAt);

    // Profile fetch works for email-registered customer
    const me = await call('GET', '/me', { token: loginVerify.data.accessToken });
    assert.equal(me.status, 200);
    assert.equal(me.data.email, 'farmer.hari@gmail.com');
    assert.equal(me.data.mobile, null);

    // Account deletion via Email OTP
    ageOtps();
    const delOtp = await call('POST', '/auth/otp/request', { body: { channel: 'email', email } });
    assert.equal(delOtp.status, 200);
    const del = await call('POST', '/me/deletion', {
      token: loginVerify.data.accessToken,
      body: { channel: 'email', otp: sentEmails[2].otp },
    });
    assert.equal(del.status, 200);
    assert.equal(customers[0].status, 'DELETED');
  });

  it('accepts the console code once and invalidates the paired email code', async () => {
    const mobile = '9800000055';
    const email = 'ravi.vels@gmail.com';
    const reg = await call('POST', '/auth/register', {
      body: { fullName: 'Ravi Kumar', mobile, email, acceptedTerms: true },
    });
    assert.equal(reg.status, 200);
    assert.equal(sentEmails.length, 1);
    assert.equal(sentSms[0].otp, sentEmails[0].otp);
    const verified = await call('POST', '/auth/otp/verify', { body: { mobile, otp: sentEmails[0].otp } });
    assert.equal(verified.status, 200);
    assert.equal(customers[0].emailVerifiedAt, null);
    const replay = await call('POST', '/auth/otp/verify', { body: { email, otp: sentEmails[0].otp } });
    assert.equal(replay.status, 400);
  });

  it('resends signup after cooldown and only accepts the latest email OTP', async () => {
    const email = 'ravi.vels@gmail.com';
    const body = { fullName: 'Ravi Kumar', email, mobile: '9800000055', channel: 'email', acceptedTerms: true };
    const signup = () => call('POST', '/auth/register', { body });
    assert.equal((await signup()).status, 200);
    assert.equal((await signup()).status, 429);
    assert.equal(sentEmails.length, 1);
    otps[0].createdAt = new Date(Date.now() - 31000);
    assert.equal((await call('POST', '/auth/otp/request', { body: { email } })).status, 422);
    assert.equal((await signup()).status, 200);
    assert.equal(sentEmails.length, 2);
    assert.equal(sentSms.length, 2);
    assert.deepEqual(sentSms.map(x => x.otp), sentEmails.map(x => x.otp));
    assert.ok(otps[0].consumedAt);
    assert.equal(otps[0].pendingFullName, null);
    const verify = otp => call('POST', '/auth/otp/verify', { body: { email, otp } });
    if (sentEmails[0].otp !== sentEmails[1].otp) {
      assert.equal((await verify(sentEmails[0].otp)).code, 'OTP_INVALID');
    }
    assert.equal((await verify(sentEmails[1].otp)).status, 200);
    assert.equal(customers[0].fullName, body.fullName);
  });

  it('supports Create Account with both mobile and email when channel is email', async () => {
    const reg = await call('POST', '/auth/register', {
      body: {
        fullName: 'Ravi Kumar',
        channel: 'email',
        mobile: '9800000055',
        email: 'ravi.vels@gmail.com',
        acceptedTerms: true,
      },
    });
    assert.equal(reg.status, 200, JSON.stringify(reg));
    assert.deepEqual(sentSms, [{ mobile: '+919800000055', otp: sentEmails[0].otp }]);
    assert.equal(sentEmails.length, 1);

    const verified = await call('POST', '/auth/otp/verify', {
      body: { channel: 'email', email: 'ravi.vels@gmail.com', otp: sentEmails[0].otp },
    });
    assert.equal(verified.status, 200);
    assert.equal(customers[0].mobile, '+919800000055');
    assert.equal(customers[0].email, 'ravi.vels@gmail.com');
  });

  it('asks unregistered email login to register first and validates channel fields', async () => {
    const missingEmail = await call('POST', '/auth/otp/request', { body: { channel: 'email', mobile: '9800000001' } });
    assert.equal(missingEmail.status, 422);
    assert.equal(missingEmail.code, 'VALIDATION_FAILED');

    const req = await call('POST', '/auth/otp/request', { body: { channel: 'email', email: 'newuser@gmail.com' } });
    assert.equal(req.status, 422);
    assert.equal(sentEmails.length, 0);
    assert.equal(customers.length, 0);
  });

  it('sends OTP email over HTTPS via Resend API when MAIL_MAILER=resend', async () => {
    const prevFetch = globalThis.fetch;
    const prevMailer = process.env.MAIL_MAILER;
    const prevKey = process.env.RESEND_API_KEY;
    const prevFrom = process.env.MAIL_FROM_ADDRESS;
    let capturedCall = null;

    setMailSender(null);
    process.env.MAIL_MAILER = 'resend';
    process.env.RESEND_API_KEY = 're_test_key_12345';
    process.env.MAIL_FROM_ADDRESS = 'onboarding@resend.dev';

    globalThis.fetch = async (url, init) => {
      capturedCall = {
        url,
        method: init.method,
        headers: init.headers,
        body: JSON.parse(init.body),
      };
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: 'resend_msg_001' }),
      };
    };

    try {
      const result = await sendOtpEmail('buyer@example.com', '4829', 'REGISTER');
      assert.equal(result.messageId, 'resend_msg_001');
      assert.equal(capturedCall.url, 'https://api.resend.com/emails');
      assert.equal(capturedCall.method, 'POST');
      assert.equal(capturedCall.headers.Authorization, 'Bearer re_test_key_12345');
      assert.deepEqual(capturedCall.body.to, ['buyer@example.com']);
      assert.match(capturedCall.body.from, /onboarding@resend\.dev/);
      assert.match(capturedCall.body.subject, /4829/);
    } finally {
      globalThis.fetch = prevFetch;
      if (prevMailer === undefined) delete process.env.MAIL_MAILER;
      else process.env.MAIL_MAILER = prevMailer;
      if (prevKey === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = prevKey;
      if (prevFrom === undefined) delete process.env.MAIL_FROM_ADDRESS;
      else process.env.MAIL_FROM_ADDRESS = prevFrom;
      setMailSender(async (email, otp, purpose) => {
        sentEmails.push({ email, otp, purpose });
        return { messageId: `msg-${sentEmails.length}` };
      });
    }
  });

  it('sends OTP email over HTTPS via Brevo API v3 when MAIL_MAILER=brevo', async () => {
    const prevFetch = globalThis.fetch;
    const prevMailer = process.env.MAIL_MAILER;
    const prevKey = process.env.BREVO_API_KEY;
    const prevFrom = process.env.MAIL_FROM_ADDRESS;
    let capturedCall = null;

    setMailSender(null);
    process.env.MAIL_MAILER = 'brevo';
    process.env.BREVO_API_KEY = 'xkeysib-test-brevo-key';
    process.env.MAIL_FROM_ADDRESS = 'verified-sender@gmail.com';

    globalThis.fetch = async (url, init) => {
      capturedCall = {
        url,
        method: init.method,
        headers: init.headers,
        body: JSON.parse(init.body),
      };
      return {
        ok: true,
        status: 201,
        json: async () => ({ messageId: '<brevo-msg-001@smtp-relay.mailin.fr>' }),
      };
    };

    try {
      const result = await sendOtpEmail('any-customer@gmail.com', '7391', 'LOGIN');
      assert.equal(result.messageId, '<brevo-msg-001@smtp-relay.mailin.fr>');
      assert.equal(capturedCall.url, 'https://api.brevo.com/v3/smtp/email');
      assert.equal(capturedCall.method, 'POST');
      assert.equal(capturedCall.headers['api-key'], 'xkeysib-test-brevo-key');
      assert.deepEqual(capturedCall.body.sender, { name: 'Vels Agro', email: 'verified-sender@gmail.com' });
      assert.deepEqual(capturedCall.body.to, [{ email: 'any-customer@gmail.com' }]);
      assert.match(capturedCall.body.subject, /7391/);
      assert.match(capturedCall.body.textContent, /7391/);
      assert.match(capturedCall.body.htmlContent, /7391/);
    } finally {
      globalThis.fetch = prevFetch;
      if (prevMailer === undefined) delete process.env.MAIL_MAILER;
      else process.env.MAIL_MAILER = prevMailer;
      if (prevKey === undefined) delete process.env.BREVO_API_KEY;
      else process.env.BREVO_API_KEY = prevKey;
      if (prevFrom === undefined) delete process.env.MAIL_FROM_ADDRESS;
      else process.env.MAIL_FROM_ADDRESS = prevFrom;
      setMailSender(async (email, otp, purpose) => {
        sentEmails.push({ email, otp, purpose });
        return { messageId: `msg-${sentEmails.length}` };
      });
    }
  });

  it('sends OTP email via Google Apps Script HTTPS webhook when MAIL_MAILER=gas', async () => {
    const prevFetch = globalThis.fetch;
    const prevMailer = process.env.MAIL_MAILER;
    const prevUrl = process.env.MAIL_WEBHOOK_URL;
    const prevSecret = process.env.MAIL_WEBHOOK_SECRET;
    let capturedCall = null;
    let nextResponse = { ok: true, status: 200, json: async () => ({ ok: true, messageId: 'gas-001' }) };

    setMailSender(null);
    process.env.MAIL_MAILER = 'gas';
    process.env.MAIL_WEBHOOK_URL = 'https://script.google.com/macros/s/test/exec';
    process.env.MAIL_WEBHOOK_SECRET = 'gas-shared-secret-key';

    globalThis.fetch = async (url, init) => {
      capturedCall = {
        url,
        method: init.method,
        redirect: init.redirect,
        body: JSON.parse(init.body),
      };
      return nextResponse;
    };

    try {
      const result = await sendOtpEmail('customer@example.com', '5184', 'REGISTER');
      assert.equal(result.messageId, 'gas-001');
      assert.equal(capturedCall.url, 'https://script.google.com/macros/s/test/exec');
      assert.equal(capturedCall.method, 'POST');
      assert.equal(capturedCall.redirect, 'follow');
      assert.equal(capturedCall.body.secret, 'gas-shared-secret-key');
      assert.equal(capturedCall.body.to, 'customer@example.com');
      assert.equal(capturedCall.body.fromName, 'Vels Agro');
      assert.match(capturedCall.body.subject, /5184/);
      assert.match(capturedCall.body.text, /5184/);
      assert.match(capturedCall.body.html, /5184/);

      nextResponse = { ok: true, status: 200, json: async () => ({ ok: false, error: 'Unauthorized' }) };
      await assert.rejects(() => sendOtpEmail('customer@example.com', '5184', 'LOGIN'), /Unauthorized/);
    } finally {
      globalThis.fetch = prevFetch;
      if (prevMailer === undefined) delete process.env.MAIL_MAILER;
      else process.env.MAIL_MAILER = prevMailer;
      if (prevUrl === undefined) delete process.env.MAIL_WEBHOOK_URL;
      else process.env.MAIL_WEBHOOK_URL = prevUrl;
      if (prevSecret === undefined) delete process.env.MAIL_WEBHOOK_SECRET;
      else process.env.MAIL_WEBHOOK_SECRET = prevSecret;
      setMailSender(async (email, otp, purpose) => {
        sentEmails.push({ email, otp, purpose });
        return { messageId: `msg-${sentEmails.length}` };
      });
    }
  });

  it('sends OTP email via Official Gmail REST API (OAuth2 HTTPS) when MAIL_MAILER=gmail_api', async () => {
    const prevFetch = globalThis.fetch;
    const prevMailer = process.env.MAIL_MAILER;
    const prevCid = process.env.GMAIL_CLIENT_ID;
    const prevCsec = process.env.GMAIL_CLIENT_SECRET;
    const prevRef = process.env.GMAIL_REFRESH_TOKEN;
    const prevFrom = process.env.MAIL_FROM_ADDRESS;
    const calls = [];

    setMailSender(null);
    process.env.MAIL_MAILER = 'gmail_api';
    process.env.GMAIL_CLIENT_ID = 'cid-test.apps.googleusercontent.com';
    process.env.GMAIL_CLIENT_SECRET = 'csec-test';
    process.env.GMAIL_REFRESH_TOKEN = '1//refresh-test';
    process.env.MAIL_FROM_ADDRESS = 'harimaranh@gmail.com';

    globalThis.fetch = async (url, init) => {
      calls.push({ url, method: init.method, headers: init.headers, body: init.body });
      if (url === 'https://oauth2.googleapis.com/token') {
        return {
          ok: true,
          status: 200,
          json: async () => ({ access_token: 'ya29.test_access', expires_in: 3600 }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: 'gmail-msg-991' }),
      };
    };

    try {
      const result = await sendOtpEmail('buyer@example.com', '8420', 'LOGIN');
      assert.equal(result.messageId, 'gmail-msg-991');
      assert.equal(calls.length, 2);
      assert.equal(calls[0].url, 'https://oauth2.googleapis.com/token');
      assert.match(calls[0].body, /grant_type=refresh_token/);
      assert.equal(calls[1].url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
      assert.equal(calls[1].headers.Authorization, 'Bearer ya29.test_access');
      const sentJson = JSON.parse(calls[1].body);
      const decodedMime = Buffer.from(sentJson.raw, 'base64url').toString('utf8');
      assert.match(decodedMime, /To: buyer@example\.com/);
      assert.match(decodedMime, /8420/);
    } finally {
      globalThis.fetch = prevFetch;
      if (prevMailer === undefined) delete process.env.MAIL_MAILER;
      else process.env.MAIL_MAILER = prevMailer;
      if (prevCid === undefined) delete process.env.GMAIL_CLIENT_ID;
      else process.env.GMAIL_CLIENT_ID = prevCid;
      if (prevCsec === undefined) delete process.env.GMAIL_CLIENT_SECRET;
      else process.env.GMAIL_CLIENT_SECRET = prevCsec;
      if (prevRef === undefined) delete process.env.GMAIL_REFRESH_TOKEN;
      else process.env.GMAIL_REFRESH_TOKEN = prevRef;
      if (prevFrom === undefined) delete process.env.MAIL_FROM_ADDRESS;
      else process.env.MAIL_FROM_ADDRESS = prevFrom;
      setMailSender(async (email, otp, purpose) => {
        sentEmails.push({ email, otp, purpose });
        return { messageId: `msg-${sentEmails.length}` };
      });
    }
  });

  it('sends OTP email via EmailJS HTTPS REST API when MAIL_MAILER=emailjs', async () => {
    const prevFetch = globalThis.fetch;
    const prevMailer = process.env.MAIL_MAILER;
    const prevSvc = process.env.EMAILJS_SERVICE_ID;
    const prevTpl = process.env.EMAILJS_TEMPLATE_ID;
    const prevPub = process.env.EMAILJS_PUBLIC_KEY;
    const prevPriv = process.env.EMAILJS_PRIVATE_KEY;
    let capturedCall = null;

    setMailSender(null);
    process.env.MAIL_MAILER = 'emailjs';
    process.env.EMAILJS_SERVICE_ID = 'service_test_01';
    process.env.EMAILJS_TEMPLATE_ID = 'template_test_01';
    process.env.EMAILJS_PUBLIC_KEY = 'pub_test_key';
    process.env.EMAILJS_PRIVATE_KEY = 'priv_test_key';

    globalThis.fetch = async (url, init) => {
      capturedCall = {
        url,
        method: init.method,
        headers: init.headers,
        body: JSON.parse(init.body),
      };
      return {
        ok: true,
        status: 200,
        text: async () => 'OK',
      };
    };

    try {
      const result = await sendOtpEmail('buyer@example.com', '6492', 'REGISTER');
      assert.match(result.messageId, /^emailjs-/);
      assert.equal(capturedCall.url, 'https://api.emailjs.com/api/v1.0/email/send');
      assert.equal(capturedCall.method, 'POST');
      assert.equal(capturedCall.body.service_id, 'service_test_01');
      assert.equal(capturedCall.body.template_id, 'template_test_01');
      assert.equal(capturedCall.body.user_id, 'pub_test_key');
      assert.equal(capturedCall.body.accessToken, 'priv_test_key');
      assert.equal(capturedCall.body.template_params.to_email, 'buyer@example.com');
      assert.equal(capturedCall.body.template_params.otp, '6492');
      assert.match(capturedCall.body.template_params.subject, /6492/);
      assert.match(capturedCall.body.template_params.html_body, /6492/);
    } finally {
      globalThis.fetch = prevFetch;
      if (prevMailer === undefined) delete process.env.MAIL_MAILER;
      else process.env.MAIL_MAILER = prevMailer;
      if (prevSvc === undefined) delete process.env.EMAILJS_SERVICE_ID;
      else process.env.EMAILJS_SERVICE_ID = prevSvc;
      if (prevTpl === undefined) delete process.env.EMAILJS_TEMPLATE_ID;
      else process.env.EMAILJS_TEMPLATE_ID = prevTpl;
      if (prevPub === undefined) delete process.env.EMAILJS_PUBLIC_KEY;
      else process.env.EMAILJS_PUBLIC_KEY = prevPub;
      if (prevPriv === undefined) delete process.env.EMAILJS_PRIVATE_KEY;
      else process.env.EMAILJS_PRIVATE_KEY = prevPriv;
      setMailSender(async (email, otp, purpose) => {
        sentEmails.push({ email, otp, purpose });
        return { messageId: `msg-${sentEmails.length}` };
      });
    }
  });
});
