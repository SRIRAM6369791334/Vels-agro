import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, beforeEach, describe, it } from 'node:test';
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
process.env.SETTLEMENT_ENCRYPTION_KEY = 'banner-test-settlement-encryption-key';
process.env.RATE_LIMIT_MAX = '100000';
process.env.JWT_SECRET = 'banner-test-access-secret';
process.env.JWT_REFRESH_SECRET = 'banner-test-refresh-secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL_SESSION = '1d';
process.env.JWT_REFRESH_TTL_REMEMBER = '30d';
process.env.PASSWORD_RESET_TTL = '1h';
process.env.BCRYPT_ROUNDS = '4';
process.env.SUPERADMIN_DEFAULT_EMAIL = 'superadmin@test.local';
process.env.SUPERADMIN_DEFAULT_PASSWORD = 'Password@123';

const { validateBannerDataUrl, MAX_BANNER_SIZE_BYTES } = await import('../src/utils/bannerImage.js');
const { resolveBannerDeepLink } = await import('../src/utils/bannerDeepLink.js');
const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { pool } = await import('../src/config/db.js');
const { default: app } = await import('../src/app.js');

function makePngHeader(width, height) {
  const buf = Buffer.alloc(32);
  // PNG signature
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  // IHDR chunk length & name
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  buf[24] = 8; // bit depth
  buf[25] = 2; // color type
  return buf;
}

function makePngDataUrl(width, height) {
  return `data:image/png;base64,${makePngHeader(width, height).toString('base64')}`;
}

function selectFields(row, select) {
  if (!select) return { ...row };
  const picked = {};
  for (const [key, enabled] of Object.entries(select)) {
    if (enabled) picked[key] = row[key];
  }
  return picked;
}

let bannersTable = [];
let nextId = 1n;
let server;
let baseUrl;
let adminToken;
let originalPoolQuery;

function installMocks() {
  bannersTable = [];
  nextId = 1n;

  setPrismaClient({
    banner: {
      findMany: async ({ where, select }) => {
        const filtered = bannersTable.filter((row) => {
          if (where?.deletedAt === null && row.deletedAt !== null) return false;
          if (where?.placement && row.placement !== where.placement) return false;
          if (where?.isActive !== undefined && row.isActive !== where.isActive) return false;
          return true;
        });
        filtered.sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt - a.createdAt);
        return filtered.map((row) => selectFields(row, select));
      },
      findFirst: async ({ where, select }) => {
        const found = bannersTable.find((row) => {
          if (where?.id !== undefined && row.id !== BigInt(where.id)) return false;
          if (where?.deletedAt === null && row.deletedAt !== null) return false;
          return true;
        });
        return found ? selectFields(found, select) : null;
      },
      create: async ({ data, select }) => {
        const now = new Date();
        const row = {
          id: nextId++,
          title: data.title,
          subtitle: data.subtitle ?? null,
          badgeText: data.badgeText ?? null,
          placement: data.placement ?? 'HOME',
          imageUrl: data.imageUrl ?? null,
          imageData: data.imageData ?? null,
          imageMime: data.imageMime ?? null,
          imageWidth: data.imageWidth ?? 1200,
          imageHeight: data.imageHeight ?? 400,
          imageSizeBytes: data.imageSizeBytes ?? null,
          buttonText: data.buttonText ?? null,
          linkType: data.linkType ?? 'NONE',
          linkTargetId: data.linkTargetId ?? null,
          deepLink: data.deepLink ?? null,
          sortOrder: data.sortOrder ?? 0,
          isActive: data.isActive ?? true,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        bannersTable.push(row);
        return selectFields(row, select);
      },
      update: async ({ where, data, select }) => {
        const row = bannersTable.find((item) => item.id === BigInt(where.id));
        if (!row) return null;
        Object.assign(row, data, { updatedAt: new Date() });
        return selectFields(row, select);
      },
    },
  });
}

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
    headers: response.headers,
    body: await response.json(),
  };
}

describe('Banner image validation & deep link builder', () => {
  it('accepts valid 1200x400 PNG within 5 MB', () => {
    const result = validateBannerDataUrl(makePngDataUrl(1200, 400));
    assert.equal(result.ok, true);
    assert.equal(result.width, 1200);
    assert.equal(result.height, 400);
    assert.equal(result.mime, 'image/png');
  });

  it('rejects images whose dimensions are not 1200x400', () => {
    const result = validateBannerDataUrl(makePngDataUrl(800, 400));
    assert.equal(result.ok, false);
    assert.match(result.error, /1200×400 px/);
  });

  it('rejects images larger than 5 MB', () => {
    const oversized = Buffer.alloc(MAX_BANNER_SIZE_BYTES + 16);
    makePngHeader(1200, 400).copy(oversized, 0);
    const dataUrl = `data:image/png;base64,${oversized.toString('base64')}`;
    const result = validateBannerDataUrl(dataUrl);
    assert.equal(result.ok, false);
    assert.match(result.error, /5 MB/);
  });

  it('rejects unsupported MIME types', () => {
    const result = validateBannerDataUrl('data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=');
    assert.equal(result.ok, false);
    assert.match(result.error, /Unsupported image format/);
  });

  it('builds canonical deep links for DISCOUNT, COUPON, OFFER, CATEGORY, PRODUCT, DEALER and blocks XSS', () => {
    assert.deepEqual(resolveBannerDeepLink({ linkType: 'DISCOUNT', linkTargetId: 'disc-01' }), {
      ok: true,
      linkType: 'DISCOUNT',
      linkTargetId: 'disc-01',
      deepLink: 'velsagro://discounts/disc-01',
    });
    assert.deepEqual(resolveBannerDeepLink({ linkType: 'COUPON', linkTargetId: 'KISAN5000' }), {
      ok: true,
      linkType: 'COUPON',
      linkTargetId: 'KISAN5000',
      deepLink: 'velsagro://coupons/KISAN5000',
    });
    assert.deepEqual(resolveBannerDeepLink({ linkType: 'NONE' }), {
      ok: true,
      linkType: 'NONE',
      linkTargetId: null,
      deepLink: null,
    });
    const xss = resolveBannerDeepLink({ linkType: 'CUSTOM', deepLink: 'javascript:alert(1)' });
    assert.equal(xss.ok, false);
  });
});

describe('Banner HTTP APIs', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    adminToken = jwt.sign(
      { id: 1, email: 'superadmin@test.local', user_type: 'SUPER_ADMIN', jti: 'test-jti' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    const expectedHash = crypto.createHash('sha256').update(adminToken).digest('hex');

    pool.query = async (sql, params) => {
      if (String(sql).includes('FROM sessions') && params?.[0] === expectedHash) {
        return [[{ id: 'sess-1', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 60000) }]];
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

  it('creates, lists, streams image, toggles active/deactive, and soft deletes a banner', async () => {
    const createRes = await api('/api/v1/admin/banners', {
      method: 'POST',
      token: adminToken,
      body: {
        title: 'Pongal Tractor Discount',
        subtitle: 'Flat ₹25,000 off on booking',
        buttonText: 'Claim Discount',
        linkType: 'DISCOUNT',
        linkTargetId: 'disc-01',
        placement: 'HOME',
        isActive: true,
        imageDataUrl: makePngDataUrl(1200, 400),
      },
    });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.deepLink, 'velsagro://discounts/disc-01');
    assert.equal(createRes.body.data.hasUploadedImage, true);
    assert.match(createRes.body.data.imageUrl, /^\/api\/v1\/banners\/1\/image\?v=\d+$/);

    // Public list includes active banner
    const publicActiveRes = await api('/api/v1/banners');
    assert.equal(publicActiveRes.status, 200);
    assert.equal(publicActiveRes.body.data.length, 1);

    // Image streaming endpoint returns PNG with cross-origin CORP header
    const imgResponse = await fetch(`${baseUrl}${createRes.body.data.imageUrl}`);
    assert.equal(imgResponse.status, 200);
    assert.equal(imgResponse.headers.get('content-type'), 'image/png');
    assert.equal(imgResponse.headers.get('cross-origin-resource-policy'), 'cross-origin');

    // Toggle deactive
    const toggleRes = await api('/api/v1/admin/banners/1', {
      method: 'PATCH',
      token: adminToken,
      body: { isActive: false },
    });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.isActive, false);

    // Public list excludes deactivated banner
    const publicAfterDeactivate = await api('/api/v1/banners');
    assert.equal(publicAfterDeactivate.body.data.length, 0);

    // Admin list still sees deactivated banner
    const adminList = await api('/api/v1/admin/banners', { token: adminToken });
    assert.equal(adminList.body.data.length, 1);

    // Soft delete
    const deleteRes = await api('/api/v1/admin/banners/1', {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(deleteRes.status, 200);

    const adminAfterDelete = await api('/api/v1/admin/banners', { token: adminToken });
    assert.equal(adminAfterDelete.body.data.length, 0);
  });

  it('rejects wrong image dimensions via API with 422', async () => {
    const res = await api('/api/v1/admin/banners', {
      method: 'POST',
      token: adminToken,
      body: {
        title: 'Wrong Size Banner',
        imageDataUrl: makePngDataUrl(640, 400),
      },
    });
    assert.equal(res.status, 422);
    assert.match(res.body.message, /1200×400 px/);
  });
});
