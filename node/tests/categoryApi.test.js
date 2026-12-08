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
process.env.SETTLEMENT_ENCRYPTION_KEY = 'category-test-settlement-key';
process.env.RATE_LIMIT_MAX = '100000';
process.env.JWT_SECRET = 'category-test-access-secret';
process.env.JWT_REFRESH_SECRET = 'category-test-refresh-secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL_SESSION = '1d';
process.env.JWT_REFRESH_TTL_REMEMBER = '30d';
process.env.PASSWORD_RESET_TTL = '1h';
process.env.BCRYPT_ROUNDS = '4';
process.env.SUPERADMIN_DEFAULT_EMAIL = 'superadmin@test.local';
process.env.SUPERADMIN_DEFAULT_PASSWORD = 'Password@123';

const { validateCategoryDataUrl, MAX_CATEGORY_IMAGE_BYTES } = await import('../src/utils/categoryImage.js');
const { setPrismaClient } = await import('../src/config/prismaClient.js');
const { pool } = await import('../src/config/db.js');
const { default: app } = await import('../src/app.js');

function makePngHeader(width, height) {
  const buf = Buffer.alloc(32);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  buf[24] = 8;
  buf[25] = 2;
  return buf;
}

function makePngDataUrl(width, height) {
  return `data:image/png;base64,${makePngHeader(width, height).toString('base64')}`;
}

function selectFields(row, select) {
  if (!select) return { ...row };
  const picked = {};
  for (const [key, spec] of Object.entries(select)) {
    if (spec === true) {
      picked[key] = row[key];
    } else if (spec && typeof spec === 'object' && key === 'subcategories') {
      const where = spec.where || {};
      const subs = subcategoriesTable
        .filter((s) => {
          if (s.categoryId !== row.id) return false;
          if (where.deletedAt === null && s.deletedAt !== null) return false;
          if (where.isActive !== undefined && s.isActive !== where.isActive) return false;
          return true;
        })
        .sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
      picked[key] = subs.map((s) => selectFields(s, spec.select));
    } else if (spec && typeof spec === 'object' && key === 'category') {
      const parent = categoriesTable.find((c) => c.id === row.categoryId);
      picked[key] = parent ? selectFields(parent, spec.select) : null;
    }
  }
  return picked;
}

let categoriesTable = [];
let subcategoriesTable = [];
let nextCatId = 1n;
let nextSubId = 1n;
let server;
let baseUrl;
let adminToken;
let originalPoolQuery;

function installMocks() {
  categoriesTable = [];
  subcategoriesTable = [];
  nextCatId = 1n;
  nextSubId = 1n;

  const prisma = {
    category: {
      findMany: async ({ where, select }) => {
        const filtered = categoriesTable.filter((row) => {
          if (where?.deletedAt === null && row.deletedAt !== null) return false;
          if (where?.isActive !== undefined && row.isActive !== where.isActive) return false;
          if (where?.isFeatured !== undefined && row.isFeatured !== where.isFeatured) return false;
          return true;
        });
        filtered.sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
        return filtered.map((row) => selectFields(row, select));
      },
      findFirst: async ({ where, select }) => {
        const found = categoriesTable.find((row) => {
          if (where?.id !== undefined && row.id !== BigInt(where.id)) return false;
          if (where?.slug !== undefined && row.slug !== where.slug) return false;
          if (where?.deletedAt === null && row.deletedAt !== null) return false;
          if (where?.isActive !== undefined && row.isActive !== where.isActive) return false;
          return true;
        });
        return found ? selectFields(found, select) : null;
      },
      create: async ({ data, select }) => {
        if (categoriesTable.some((c) => c.slug === data.slug || (data.code && c.code === data.code))) {
          const e = new Error('Unique constraint');
          e.code = 'P2002';
          throw e;
        }
        const now = new Date();
        const row = {
          id: nextCatId++,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
          ...data,
        };
        categoriesTable.push(row);
        return selectFields(row, select);
      },
      update: async ({ where, data, select }) => {
        const row = categoriesTable.find((c) => c.id === BigInt(where.id));
        if (!row) throw new Error('Not found');
        Object.assign(row, data, { updatedAt: new Date() });
        return selectFields(row, select);
      },
    },
    subcategory: {
      findMany: async ({ where, select }) => {
        const filtered = subcategoriesTable.filter((row) => {
          if (where?.deletedAt === null && row.deletedAt !== null) return false;
          if (where?.categoryId !== undefined && row.categoryId !== BigInt(where.categoryId)) return false;
          if (where?.isActive !== undefined && row.isActive !== where.isActive) return false;
          return true;
        });
        filtered.sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
        return filtered.map((row) => selectFields(row, select));
      },
      findFirst: async ({ where, select }) => {
        const found = subcategoriesTable.find((row) => {
          if (where?.id !== undefined && row.id !== BigInt(where.id)) return false;
          if (where?.deletedAt === null && row.deletedAt !== null) return false;
          return true;
        });
        return found ? selectFields(found, select) : null;
      },
      create: async ({ data, select }) => {
        const now = new Date();
        const row = {
          id: nextSubId++,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
          ...data,
        };
        subcategoriesTable.push(row);
        return selectFields(row, select);
      },
      update: async ({ where, data, select }) => {
        const row = subcategoriesTable.find((s) => s.id === BigInt(where.id));
        if (!row) throw new Error('Not found');
        Object.assign(row, data, { updatedAt: new Date() });
        return selectFields(row, select);
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const row of subcategoriesTable) {
          if (where?.categoryId !== undefined && row.categoryId !== BigInt(where.categoryId)) continue;
          if (where?.deletedAt === null && row.deletedAt !== null) continue;
          Object.assign(row, data, { updatedAt: new Date() });
          count += 1;
        }
        return { count };
      },
    },
    $transaction: async (fn) => fn(prisma),
  };

  setPrismaClient(prisma);
}

describe('Category 1:1 image validation', () => {
  it('accepts a valid 512x512 (1:1) PNG within 2 MB', () => {
    const res = validateCategoryDataUrl(makePngDataUrl(512, 512));
    assert.equal(res.ok, true);
    assert.equal(res.width, 512);
    assert.equal(res.height, 512);
    assert.equal(res.mime, 'image/png');
  });

  it('rejects non-square images (e.g. 600x400)', () => {
    const res = validateCategoryDataUrl(makePngDataUrl(600, 400));
    assert.equal(res.ok, false);
    assert.match(res.error, /1:1 square/i);
  });

  it('rejects square images smaller than 200x200', () => {
    const res = validateCategoryDataUrl(makePngDataUrl(128, 128));
    assert.equal(res.ok, false);
    assert.match(res.error, /200×200/);
  });

  it('rejects images larger than 2 MB', () => {
    const big = Buffer.alloc(MAX_CATEGORY_IMAGE_BYTES + 100);
    makePngHeader(512, 512).copy(big, 0);
    const res = validateCategoryDataUrl(`data:image/png;base64,${big.toString('base64')}`);
    assert.equal(res.ok, false);
    assert.match(res.error, /2 MB/);
  });

  it('rejects unsupported MIME types (e.g. image/gif)', () => {
    const res = validateCategoryDataUrl(`data:image/gif;base64,${Buffer.from('GIF89a').toString('base64')}`);
    assert.equal(res.ok, false);
    assert.match(res.error, /JPEG, PNG, and WEBP/);
  });
});

describe('Categories & Subcategories HTTP APIs', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    adminToken = jwt.sign(
      {
        id: 1,
        email: 'superadmin@test.local',
        user_type: 'SUPER_ADMIN',
        jti: 'test-cat-jti',
      },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    const expectedHash = crypto.createHash('sha256').update(adminToken).digest('hex');

    pool.query = async (sql, params) => {
      if (String(sql).includes('FROM sessions') && params?.[0] === expectedHash) {
        return [[{ id: 'sess-cat-1', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 60_000) }]];
      }
      if (String(sql).includes('FROM admin_users')) {
        return [[{ id: 1, email: 'superadmin@test.local', first_name: 'Super', last_name: 'Admin', phone: null, job_title: null, is_active: 1 }]];
      }
      return [[{ insertId: 1 }]];
    };

    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(() => {
    pool.query = originalPoolQuery;
    setPrismaClient(undefined);
    server.close();
  });

  beforeEach(() => {
    installMocks();
  });

  it('creates category with 1:1 image, creates subcategories, serves mobile API and streams image', async () => {
    // 1. Create Category with valid 512x512 (1:1) image
    const createRes = await fetch(`${baseUrl}/api/v1/admin/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Planting Claws',
        code: 'CAT-CLAW',
        accentColor: '#009140',
        imageDataUrl: makePngDataUrl(512, 512),
        sortOrder: 1,
        isFeatured: true,
        isActive: true,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()).data;
    assert.equal(created.slug, 'planting-claws');
    assert.equal(created.imageWidth, 512);
    assert.equal(created.imageHeight, 512);
    assert.match(created.imageUrl, /^\/api\/v1\/categories\/1\/image\?v=/);

    // 2. Create active + inactive subcategories
    const sub1Res = await fetch(`${baseUrl}/api/v1/admin/subcategories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        categoryId: created.id,
        name: 'RH Assy Claws',
        code: 'SUB-CLAW-RH',
        imageDataUrl: makePngDataUrl(256, 256),
        sortOrder: 1,
        isActive: true,
      }),
    });
    assert.equal(sub1Res.status, 201);
    const sub1 = (await sub1Res.json()).data;
    assert.match(sub1.imageUrl, /^\/api\/v1\/categories\/subcategories\/1\/image\?v=/);

    const sub2Res = await fetch(`${baseUrl}/api/v1/admin/subcategories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        categoryId: created.id,
        name: 'Hidden Draft Claw',
        sortOrder: 2,
        isActive: false,
      }),
    });
    assert.equal(sub2Res.status, 201);

    // 3. Mobile public API returns active category + ONLY active subcategory
    const pubRes = await fetch(`${baseUrl}/api/v1/categories?featured=true`);
    assert.equal(pubRes.status, 200);
    const pubData = (await pubRes.json()).data;
    assert.equal(pubData.length, 1);
    assert.equal(pubData[0].subcategories.length, 1);
    assert.equal(pubData[0].subcategories[0].name, 'RH Assy Claws');

    // 4. Lookup by slug
    const bySlugRes = await fetch(`${baseUrl}/api/v1/categories/planting-claws/subcategories`);
    assert.equal(bySlugRes.status, 200);
    const bySlug = (await bySlugRes.json()).data;
    assert.equal(bySlug.name, 'Planting Claws');
    assert.equal(bySlug.subcategories.length, 1);

    // 5. Stream 1:1 category & subcategory images with cross-origin header
    const catImg = await fetch(`${baseUrl}/api/v1/categories/${created.id}/image`);
    assert.equal(catImg.status, 200);
    assert.equal(catImg.headers.get('content-type'), 'image/png');
    assert.equal(catImg.headers.get('cross-origin-resource-policy'), 'cross-origin');

    const subImg = await fetch(`${baseUrl}/api/v1/categories/subcategories/${sub1.id}/image`);
    assert.equal(subImg.status, 200);
    assert.equal(subImg.headers.get('content-type'), 'image/png');
    assert.equal(subImg.headers.get('cross-origin-resource-policy'), 'cross-origin');

    // 6. Soft delete category cascades to subcategories
    const delRes = await fetch(`${baseUrl}/api/v1/admin/categories/${created.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delRes.status, 200);

    const afterPub = await fetch(`${baseUrl}/api/v1/categories`);
    assert.equal((await afterPub.json()).data.length, 0);
  });

  it('rejects non-1:1 category image with 422', async () => {
    const res = await fetch(`${baseUrl}/api/v1/admin/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Bad Ratio Category',
        imageDataUrl: makePngDataUrl(800, 400),
      }),
    });
    assert.equal(res.status, 422);
    const json = await res.json();
    assert.match(json.message, /1:1 square/i);
  });
});
