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
const { signAccessToken } = await import('../src/utils/portalJwt.js');
const { encryptSecret } = await import('../src/utils/portalCrypto.js');

let user;
let session;
let dealership;
let settlementAccount;
let salesTargets;
let prismaMock;

function resetState() {
  user = {
    id: 7,
    email: 'dealer.hub@velsagro.com',
    phone: '+919840233411',
    fullName: 'Vels Partner',
    jobTitle: 'Regional Dealer & Service Hub Principal',
    initials: 'VP',
    role: 'dealer',
    partnerProfile: { partnerType: 'DEALER', status: 'ACTIVE' },
    accountTier: 'Tier 1 Dealer Hub (Full Spares, Orders & Commission Access)',
    securityProtocol: 'JWT Bearer + SHA-256 Auth Shield',
    dealershipId: 3,
  };

  session = {
    id: 'settings-sess-1',
    userId: user.id,
    revokedAt: null,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  };

  dealership = {
    id: 3,
    dealerCode: 'VELS-DLR-TN-042',
    tradeName: 'Vels Agro Machinery & Equipment Hub',
    legalName: 'Vels Agro Equipments Private Limited',
    gstin: '33AAAAA0000A1Z5',
    category: 'Grade-A 3S Facility (Sales, Service & Spares)',
    address: 'SF No. 402/1A, Pollachi Main Road, Kinathukadavu',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    postalPin: '642109',
    hubPhone: '+91 422 261 9000',
    hubEmail: 'dealership@velsagrohub.in',
    territory: 'Coimbatore, Tiruppur, Erode & Nilgiris Agri Belts',
    serviceBays: '6 Heavy Tractor Bays + 2 Harvester Lifts',
    sparesArea: '4,500 sq.ft High-Density Spare Parts Depot',
    certification: 'Vels Gold Partner 2026-2027',
    workingHours: 'Mon - Sat: 8:00 AM - 7:30 PM (Sun: Emergency breakdown)',
    emergencyHotline: '1800 425 9090',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  settlementAccount = {
    id: 1,
    userId: user.id,
    dealershipId: dealership.id,
    accountNumber: encryptSecret('982400192830114'),
    holderName: 'Vels Agro Equipments Pvt Ltd - Dealer Clearing',
    bankName: 'HDFC Bank Ltd',
    branch: 'Pollachi Main Road Branch, Coimbatore',
    ifsc: 'HDFC0001842',
    accountType: 'Current Account (Overdraft & Auto-Sweep Active)',
    upiId: 'velshub@hdfcbank',
    autoSchedule: 'Daily Instant Settlement (7:00 PM)',
    minThreshold: 500,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  salesTargets = [
    { id: 1, userId: user.id, period: '2026-11', targetAmount: 1000000 },
  ];

  prismaMock = {
    userSession: {
      findFirst: async ({ where }) => {
        if (where.id !== session.id) return null;
        if (where.userId !== session.userId) return null;
        if (where.revokedAt === null && session.revokedAt !== null) return null;
        if (where.expiresAt?.gt && session.expiresAt <= where.expiresAt.gt) return null;
        return { id: session.id };
      },
    },
    user: {
      findUnique: async ({ where }) => {
        if (where.id !== user.id) return null;
        return { ...user };
      },
    },
    dealership: {
      findUnique: async ({ where }) =>
        where.dealerCode === dealership.dealerCode ? { ...dealership } : null,
      update: async ({ where, data }) => {
        if (where.id !== dealership.id) return null;
        Object.assign(dealership, data);
        return { ...dealership };
      },
    },
    settlementAccount: {
      findUnique: async ({ where }) => (where.id === settlementAccount.id ? { ...settlementAccount } : null),
      update: async ({ where, data }) => {
        if (where.id !== settlementAccount.id) return null;
        Object.assign(settlementAccount, data);
        return { ...settlementAccount };
      },
    },
    salesTarget: {
      findMany: async ({ where }) =>
        salesTargets.filter((target) => !where.userId || target.userId === where.userId),
      upsert: async ({ where, create, update }) => {
        const existing = salesTargets.find(
          (target) =>
            target.userId === where.userId_period.userId && target.period === where.userId_period.period,
        );

        if (existing) {
          Object.assign(existing, update);
          return { ...existing };
        }

        const created = { id: salesTargets.length + 1, ...create };
        salesTargets.push(created);
        return { ...created };
      },
    },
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

beforeEach(() => {
  resetState();
});

function tokenFor(role = 'dealer') {
  user.role = role;
  user.partnerProfile.partnerType = role.toUpperCase();
  return signAccessToken(user, session.id);
}

async function api(path, { method = 'GET', body, role = 'dealer' } = {}) {
  const headers = {
    Authorization: `Bearer ${tokenFor(role)}`,
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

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

describe('portal dealership and settlement module', () => {
  it('loads dealership details with frontend-compatible keys', async () => {
    const response = await api('/api/v1/dealerships/VELS-DLR-TN-042');

    assert.equal(response.status, 200);
    assert.equal(response.body.data.dealerCode, 'VELS-DLR-TN-042');
    assert.equal(response.body.data.pin, '642109');
    assert.equal(response.body.data.serviceBays, '6 Heavy Tractor Bays + 2 Harvester Lifts');
  });

  it('saves dealership profile changes and uppercases GSTIN', async () => {
    const response = await api('/api/v1/dealerships/VELS-DLR-TN-042', {
      method: 'PATCH',
      body: { tradeName: 'Vels Agro Hub', pin: '642110', gstin: '33aaaaa0000a1z5' },
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.tradeName, 'Vels Agro Hub');
    assert.equal(response.body.data.pin, '642110');
    assert.equal(dealership.postalPin, '642110');
    assert.equal(dealership.gstin, '33AAAAA0000A1Z5');
  });

  it('decrypts the account number when loading settlement settings', async () => {
    const response = await api('/api/v1/settlement-accounts/1');

    assert.equal(response.status, 200);
    assert.equal(response.body.data.accountNumber, '982400192830114');
    assert.equal(response.body.data.minThreshold, 500);
  });

  it('encrypts account number and normalises IFSC on save', async () => {
    const response = await api('/api/v1/settlement-accounts/1', {
      method: 'PATCH',
      body: { accountNumber: '111222333', ifsc: 'hdfc0001842', minThreshold: 750 },
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.accountNumber, '111222333');
    assert.equal(response.body.data.ifsc, 'HDFC0001842');
    assert.equal(response.body.data.minThreshold, 750);
    assert.notEqual(settlementAccount.accountNumber, '111222333');
  });

  it('allows mechanics to read but not write dealership settings', async () => {
    const read = await api('/api/v1/dealerships/VELS-DLR-TN-042', { role: 'mechanic' });
    assert.equal(read.status, 200);

    const write = await api('/api/v1/dealerships/VELS-DLR-TN-042', {
      method: 'PATCH',
      role: 'mechanic',
      body: { tradeName: 'Forbidden Update' },
    });

    assert.equal(write.status, 403);
    assert.equal(write.body.success, false);

    const readSettlement = await api('/api/v1/settlement-accounts/1', { role: 'mechanic' });
    assert.equal(readSettlement.status, 403);
  });

  it('lists sales targets scoped to the current user', async () => {
    const response = await api('/api/v1/sales-targets');

    assert.equal(response.status, 200);
    assert.equal(response.body.data.length, 1);
    assert.equal(response.body.data[0].targetAmount, 1000000);
  });

  it('upserts a sales target with a numeric amount', async () => {
    const response = await api('/api/v1/sales-targets/2026-12', {
      method: 'PUT',
      body: { targetAmount: 1250000 },
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.period, '2026-12');
    assert.equal(response.body.data.targetAmount, 1250000);
  });

  it('returns 422 with field errors for an invalid settlement payload', async () => {
    const response = await api('/api/v1/settlement-accounts/1', {
      method: 'PATCH',
      body: { minThreshold: -10 },
    });

    assert.equal(response.status, 422);
    assert.equal(response.body.message, 'Validation failed');
    assert.ok(Array.isArray(response.body.errors.minThreshold));
  });
});
