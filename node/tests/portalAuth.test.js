import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { once } from 'node:events';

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
process.env.SETTLEMENT_ENCRYPTION_KEY = 'portal-test-settlement-encryption-key';
process.env.RATE_LIMIT_MAX = '100000';
process.env.JWT_SECRET = 'portal-test-access-secret';
process.env.JWT_REFRESH_SECRET = 'portal-test-refresh-secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL_SESSION = '1d';
process.env.JWT_REFRESH_TTL_REMEMBER = '30d';
process.env.PASSWORD_RESET_TTL = '1h';
process.env.BCRYPT_ROUNDS = '4';
process.env.SUPERADMIN_DEFAULT_EMAIL = 'superadmin@test.local';
process.env.SUPERADMIN_DEFAULT_PASSWORD = 'Password@123';

const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { hashPassword } = await import('../src/utils/portalPassword.js');

function spy(implementation) {
  const calls = [];
  const fn = async (...args) => {
    calls.push(args);
    return implementation(...args);
  };
  fn.calls = calls;
  return fn;
}

let prismaMock;
let user;
let sessions;
let resets;
let sessionCounter;

async function resetMock() {
  sessions = [];
  resets = [];
  sessionCounter = 0;

  user = {
    id: 1,
    email: 'dealer.hub@velsagro.com',
    phone: '+919840233411',
    passwordHash: await hashPassword('Password@123'),
    fullName: 'Vels Partner',
    jobTitle: 'Regional Dealer',
    initials: 'VP',
    role: 'dealer',
    partnerProfile: { partnerType: 'DEALER', status: 'ACTIVE' },
    accountTier: 'Tier 1 Dealer Hub',
    securityProtocol: 'JWT Bearer + SHA-256 Auth Shield',
    dealershipId: 1,
  };

  const findUserByWhere = (where) => {
    if (where.email && where.email !== user.email) return null;
    if (where.phone && where.phone !== user.phone) return null;
    if (where.id && where.id !== user.id) return null;
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  };

  prismaMock = {
    user: {
      findFirst: spy(async ({ where }) => {
        const found = findUserByWhere(where);
        return found ? { ...found, passwordHash: user.passwordHash } : null;
      }),
      findUnique: spy(async ({ where }) => {
        const found = findUserByWhere(where);
        return found ? { ...found, passwordHash: user.passwordHash } : null;
      }),
      update: spy(async ({ data }) => {
        user = { ...user, ...data };
        return user;
      }),
    },
    userSession: {
      create: spy(async ({ data }) => {
        const id = `sess-${++sessionCounter}`;
        sessions.push({
          id,
          userId: data.userId,
          refreshTokenHash: data.refreshTokenHash,
          deviceLabel: data.deviceLabel,
          ipAddress: data.ipAddress,
          location: data.location,
          userAgent: data.userAgent,
          rememberMe: data.rememberMe,
          expiresAt: data.expiresAt,
          lastActiveAt: data.lastActiveAt,
          revokedAt: null,
          createdAt: new Date(),
        });
        return { id };
      }),
      findFirst: spy(async ({ where }) => {
        const session = sessions.find((item) => {
          if (where.id && item.id !== where.id) return false;
          if (where.userId && item.userId !== where.userId) return false;
          if (where.refreshTokenHash && item.refreshTokenHash !== where.refreshTokenHash) return false;
          if (where.revokedAt === null && item.revokedAt !== null) return false;
          if (where.expiresAt?.gt && item.expiresAt <= where.expiresAt.gt) return false;
          return true;
        });

        if (!session) return null;
        const { passwordHash, ...safeUser } = user;
        return {
          id: session.id,
          rememberMe: session.rememberMe,
          user: safeUser,
        };
      }),
      findUnique: spy(async ({ where }) => sessions.find((item) => item.id === where.id) ?? null),
      findMany: spy(async ({ where }) =>
        sessions.filter((item) => {
          if (where.userId && item.userId !== where.userId) return false;
          if (where.revokedAt === null && item.revokedAt !== null) return false;
          if (where.expiresAt?.gt && item.expiresAt <= where.expiresAt.gt) return false;
          return true;
        }),
      ),
      update: spy(async ({ where, data }) => {
        const session = sessions.find((item) => item.id === where.id);
        if (!session) return null;
        Object.assign(session, data);
        return session;
      }),
      updateMany: spy(async ({ where, data }) => {
        let count = 0;
        for (const session of sessions) {
          if (typeof where.id === 'string' && session.id !== where.id) continue;
          if (where.userId && session.userId !== where.userId) continue;
          if (where.id?.not && session.id === where.id.not) continue;
          if (where.revokedAt === null && session.revokedAt !== null) continue;
          Object.assign(session, data);
          count += 1;
        }
        return { count };
      }),
    },
    passwordResetRequest: {
      create: spy(async ({ data }) => {
        const record = {
          id: `reset-${resets.length + 1}`,
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          usedAt: null,
          createdAt: new Date(),
        };
        resets.push(record);
        return record;
      }),
      findFirst: spy(async ({ where }) =>
        resets.find((item) => {
          if (where.tokenHash && item.tokenHash !== where.tokenHash) return false;
          if (where.usedAt === null && item.usedAt !== null) return false;
          if (where.expiresAt?.gt && item.expiresAt <= where.expiresAt.gt) return false;
          return true;
        }) ?? null,
      ),
      update: spy(async ({ where, data }) => {
        const record = resets.find((item) => item.id === where.id);
        if (!record) return null;
        Object.assign(record, data);
        return record;
      }),
      updateMany: spy(async ({ where, data }) => {
        let count = 0;
        for (const item of resets) {
          if (where.id !== undefined && item.id !== where.id) continue;
          if (where.userId !== undefined && item.userId !== where.userId) continue;
          if (where.usedAt === null && item.usedAt !== null) continue;
          Object.assign(item, data);
          count += 1;
        }
        return { count };
      }),
    },
    $transaction: spy(async (argument) => {
      if (Array.isArray(argument)) {
        return Promise.all(argument);
      }
      return argument(prismaMock);
    }),
  };

  setPrismaClient(prismaMock);
}

const { default: app } = await import('../src/app.js');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(async () => {
  await resetMock();
});

async function api(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

async function login(overrides = {}) {
  return api('/api/v1/auth/login', {
    method: 'POST',
    body: {
      email: user.email,
      password: 'Password@123',
      rememberMe: true,
      ...overrides,
    },
  });
}

describe('portal auth module', () => {
  it('rejects an incorrect role, missing profile and non-active partner accounts', async () => {
    assert.equal((await login({ role: 'mechanic' })).status, 401);
    for (const status of ['PENDING', 'REJECTED', 'DEACTIVATED']) {
      user.partnerProfile.status = status;
      assert.equal((await login()).status, 401);
    }
    user.partnerProfile = null;
    assert.equal((await login()).status, 401);
  });

  it('restricts partner cookies to active accounts and invalidates signed-out sessions', async () => {
    const url = baseUrl + '/api/v1/auth/partner';
    const headers = { 'X-Requested-With': 'PartnerPortal', 'Content-Type': 'application/json' };
    const response = await fetch(url + '/login', { method:'POST', headers,
      body: JSON.stringify({ email:user.email, role:'dealer', password:'Password@123' }) });
    assert.equal(response.status, 200);
    const cookie = response.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Strict/);
    assert.equal((await response.json()).data.refreshToken, undefined);
    headers.Cookie = cookie.split(';')[0];
    const check = async () => (await fetch(url + '/session', { headers })).status;
    assert.equal(await check(), 200);
    user.partnerProfile.status = 'DEACTIVATED';
    assert.equal(await check(), 401);
    user.partnerProfile.status = 'ACTIVE';
    assert.equal((await fetch(url + '/logout', { method:'POST', headers })).status, 200);
    assert.equal(await check(), 401);
  });

  it('logs in using the DB role and returns standard response keys', async () => {
    const response = await login({ role: 'dealer' });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, 'Login successful');
    assert.equal(response.body.data.user.role, 'dealer');
    assert.equal(response.body.data.user.roleLabel, 'Dealer');
    assert.ok(response.body.data.accessToken);
    assert.ok(response.body.data.refreshToken);
    assert.equal(prismaMock.userSession.create.calls.length, 1);
  });

  it('rejects invalid credentials with 401', async () => {
    const response = await api('/api/v1/auth/login', {
      method: 'POST',
      body: { email: user.email, password: 'WrongPassword@123' },
    });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
    assert.equal(response.body.message, 'Invalid email or phone, or password');
  });

  it('returns 422 with field errors for invalid payload', async () => {
    const response = await api('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'not-an-email' },
    });

    assert.equal(response.status, 422);
    assert.equal(response.body.message, 'Validation failed');
    assert.ok(Array.isArray(response.body.errors.email));
    assert.ok(Array.isArray(response.body.errors.password));
  });

  it('rotates the refresh session on token refresh', async () => {
    const tokens = (await login()).body.data;
    const response = await api('/api/v1/auth/refresh', {
      method: 'POST',
      body: { refreshToken: tokens.refreshToken },
    });

    assert.equal(response.status, 200);
    assert.notEqual(response.body.data.refreshToken, tokens.refreshToken);
    assert.ok(sessions.find((session) => session.id === 'sess-1').revokedAt);
    assert.equal(sessions.find((session) => session.id === 'sess-2').revokedAt, null);
  });

  it('protects /auth/me and returns frontend-compatible permissions', async () => {
    const missingToken = await api('/api/v1/auth/me');
    assert.equal(missingToken.status, 401);

    const tokens = (await login()).body.data;
    const response = await api('/api/v1/auth/me', { token: tokens.accessToken });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.fullName, 'Vels Partner');
    assert.ok(response.body.data.permissions.includes('customers:write'));
  });

  it('changes the password and revokes other sessions', async () => {
    const first = (await login()).body.data;
    await login();

    const response = await api('/api/v1/auth/password', {
      method: 'PUT',
      token: first.accessToken,
      body: {
        currentPassword: 'Password@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'NewPassword@123',
      },
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.passwordChanged, true);
    assert.equal(sessions.find((session) => session.id === 'sess-1').revokedAt, null);
    assert.ok(sessions.find((session) => session.id === 'sess-2').revokedAt);
  });

  it('lists active sessions with the current session marked', async () => {
    const tokens = (await login()).body.data;
    const response = await api('/api/v1/auth/sessions', { token: tokens.accessToken });

    assert.equal(response.status, 200);
    assert.equal(response.body.data[0].id, 'sess-1');
    assert.equal(typeof response.body.data[0].device, 'string');
    assert.equal(response.body.data[0].isCurrent, true);
  });

  it('creates a reset request and resets the password', async () => {
    const forgot = await api('/api/v1/auth/forgot-password', {
      method: 'POST',
      body: { email: user.email },
    });

    assert.equal(forgot.status, 200);
    assert.ok(forgot.body.data.resetToken);

    const reset = await api('/api/v1/auth/reset-password', {
      method: 'POST',
      body: {
        token: forgot.body.data.resetToken,
        newPassword: 'ResetPassword@123',
        confirmPassword: 'ResetPassword@123',
      },
    });

    assert.equal(reset.status, 200);
    assert.equal(reset.body.data.passwordReset, true);
  });
});
