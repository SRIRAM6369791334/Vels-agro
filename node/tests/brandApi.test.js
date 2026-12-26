import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { once } from 'node:events';
import { after, before, beforeEach, describe, it } from 'node:test';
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
process.env.SETTLEMENT_ENCRYPTION_KEY = 'brand-test-settlement-encryption-key';
process.env.RATE_LIMIT_MAX = '100000';
process.env.JWT_SECRET = 'brand-test-access-secret';
process.env.JWT_REFRESH_SECRET = 'brand-test-refresh-secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL_SESSION = '1d';
process.env.JWT_REFRESH_TTL_REMEMBER = '30d';
process.env.PASSWORD_RESET_TTL = '1h';
process.env.BCRYPT_ROUNDS = '4';
process.env.SUPERADMIN_DEFAULT_EMAIL = 'superadmin@test.local';
process.env.SUPERADMIN_DEFAULT_PASSWORD = 'Password@123';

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

let brandsTable = [];
let categoriesTable = [];
let subcategoriesTable = [];
let nextBrandId = 1n;
let nextCategoryId = 1n;
let nextSubcategoryId = 1n;
let server;
let baseUrl;
let adminToken;
let originalPoolQuery;

function matchesWhere(row, where) {
  if (!where) return true;
  if (where.id !== undefined && row.id !== BigInt(where.id)) return false;
  if (where.slug !== undefined && row.slug !== where.slug) return false;
  if (where.brandId !== undefined) {
    if (where.brandId === null && row.brandId !== null) return false;
    if (where.brandId !== null && row.brandId !== BigInt(where.brandId)) return false;
  }
  if (where.categoryId !== undefined && row.categoryId !== BigInt(where.categoryId)) return false;
  if (where.deletedAt === null && row.deletedAt !== null) return false;
  if (where.isActive !== undefined && row.isActive !== where.isActive) return false;
  if (where.tier !== undefined && row.tier !== where.tier) return false;
  if (Array.isArray(where.OR) && where.OR.length > 0) {
    const matched = where.OR.some((clause) =>
      Object.entries(clause).some(([k, cond]) => {
        if (cond && typeof cond === 'object' && 'contains' in cond) {
          return String(row[k] || '').toLowerCase().includes(String(cond.contains).toLowerCase());
        }
        return row[k] === cond;
      })
    );
    if (!matched) return false;
  }
  return true;
}

function selectFields(row, select) {
  if (!select) return { ...row };
  const picked = {};
  for (const [key, spec] of Object.entries(select)) {
    if (!spec) continue;
    if (key === 'brand') {
      const parentBrand = row.brandId ? brandsTable.find((b) => b.id === row.brandId && b.deletedAt === null) : null;
      picked.brand = parentBrand ? selectFields(parentBrand, spec === true ? undefined : spec.select) : null;
    } else if (key === 'category') {
      const parentCat = row.categoryId
        ? categoriesTable.find((c) => c.id === row.categoryId && c.deletedAt === null)
        : null;
      picked.category = parentCat ? selectFields(parentCat, spec === true ? undefined : spec.select) : null;
    } else if (key === 'categories') {
      const childCats = categoriesTable
        .filter((c) => c.brandId === row.id && matchesWhere(c, spec.where))
        .sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
      picked.categories = childCats.map((c) => selectFields(c, spec === true ? undefined : spec.select));
    } else if (key === 'subcategories') {
      const childSubs = subcategoriesTable
        .filter((s) => s.categoryId === row.id && matchesWhere(s, spec.where))
        .sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
      picked.subcategories = childSubs.map((s) => selectFields(s, spec === true ? undefined : spec.select));
    } else if (key === '_count') {
      picked._count = {};
      if (spec.select?.categories) {
        picked._count.categories = categoriesTable.filter((c) => c.brandId === row.id && c.deletedAt === null).length;
      }
      if (spec.select?.subcategories) {
        picked._count.subcategories = subcategoriesTable.filter(
          (s) => s.categoryId === row.id && s.deletedAt === null
        ).length;
      }
    } else {
      picked[key] = row[key];
    }
  }
  return picked;
}

function installMocks() {
  brandsTable = [];
  categoriesTable = [];
  subcategoriesTable = [];
  nextBrandId = 1n;
  nextCategoryId = 1n;
  nextSubcategoryId = 1n;

  setPrismaClient({
    compatibilityModel: { count: async () => 0 },
    brand: {
      findMany: async ({ where, select }) => {
        const filtered = brandsTable
          .filter((row) => matchesWhere(row, where))
          .sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
        return filtered.map((row) => selectFields(row, select));
      },
      findFirst: async ({ where, select }) => {
        const found = brandsTable.find((row) => matchesWhere(row, where));
        return found ? selectFields(found, select) : null;
      },
      create: async ({ data, select }) => {
        const dup = brandsTable.find(
          (b) =>
            b.deletedAt === null &&
            (b.name === data.name || b.slug === data.slug || (data.code && b.code === data.code))
        );
        if (dup) {
          const err = new Error('Unique constraint failed');
          err.code = 'P2002';
          throw err;
        }
        const now = new Date();
        const row = {
          id: nextBrandId++,
          name: data.name,
          slug: data.slug,
          code: data.code ?? null,
          origin: data.origin ?? null,
          tier: data.tier ?? 'OEM',
          description: data.description ?? null,
          imageUrl: data.imageUrl ?? null,
          imageData: data.imageData ?? null,
          imageMime: data.imageMime ?? null,
          imageWidth: data.imageWidth ?? null,
          imageHeight: data.imageHeight ?? null,
          imageSizeBytes: data.imageSizeBytes ?? null,
          sortOrder: data.sortOrder ?? 0,
          isActive: data.isActive ?? true,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        brandsTable.push(row);
        return selectFields(row, select);
      },
      update: async ({ where, data, select }) => {
        const row = brandsTable.find((b) => b.id === BigInt(where.id));
        if (!row) return null;
        Object.assign(row, data, { updatedAt: new Date() });
        return selectFields(row, select);
      },
    },
    category: {
      findMany: async ({ where, select }) => {
        const filtered = categoriesTable
          .filter((row) => matchesWhere(row, where))
          .sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
        return filtered.map((row) => selectFields(row, select));
      },
      findFirst: async ({ where, select }) => {
        const found = categoriesTable.find((row) => matchesWhere(row, where));
        return found ? selectFields(found, select) : null;
      },
      count: async ({ where }) => categoriesTable.filter((row) => matchesWhere(row, where)).length,
      create: async ({ data, select }) => {
        const now = new Date();
        const row = {
          id: nextCategoryId++,
          brandId: data.brandId !== undefined && data.brandId !== null ? BigInt(data.brandId) : null,
          name: data.name,
          slug: data.slug,
          code: data.code ?? null,
          description: data.description ?? null,
          icon: data.icon ?? 'box',
          accentColor: data.accentColor ?? '#009140',
          imageUrl: data.imageUrl ?? null,
          imageData: data.imageData ?? null,
          imageMime: data.imageMime ?? null,
          imageWidth: data.imageWidth ?? null,
          imageHeight: data.imageHeight ?? null,
          imageSizeBytes: data.imageSizeBytes ?? null,
          sortOrder: data.sortOrder ?? 0,
          isActive: data.isActive ?? true,
          isFeatured: data.isFeatured ?? false,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        categoriesTable.push(row);
        return selectFields(row, select);
      },
      update: async ({ where, data, select }) => {
        const row = categoriesTable.find((c) => c.id === BigInt(where.id));
        if (!row) return null;
        const normalized = { ...data };
        if (normalized.brandId !== undefined) {
          normalized.brandId = normalized.brandId === null ? null : BigInt(normalized.brandId);
        }
        Object.assign(row, normalized, { updatedAt: new Date() });
        return selectFields(row, select);
      },
    },
    subcategory: {
      findMany: async ({ where, select }) => {
        const filtered = subcategoriesTable
          .filter((row) => matchesWhere(row, where))
          .sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id - b.id));
        return filtered.map((row) => selectFields(row, select));
      },
      findFirst: async ({ where, select }) => {
        const found = subcategoriesTable.find((row) => matchesWhere(row, where));
        return found ? selectFields(found, select) : null;
      },
      count: async ({ where }) => subcategoriesTable.filter((row) => matchesWhere(row, where)).length,
      create: async ({ data, select }) => {
        const now = new Date();
        const row = {
          id: nextSubcategoryId++,
          categoryId: BigInt(data.categoryId),
          name: data.name,
          slug: data.slug,
          code: data.code ?? null,
          description: data.description ?? null,
          implementTypes: data.implementTypes ?? null,
          hpRange: data.hpRange ?? null,
          imageUrl: data.imageUrl ?? null,
          imageData: data.imageData ?? null,
          imageMime: data.imageMime ?? null,
          imageWidth: data.imageWidth ?? null,
          imageHeight: data.imageHeight ?? null,
          imageSizeBytes: data.imageSizeBytes ?? null,
          sortOrder: data.sortOrder ?? 0,
          isActive: data.isActive ?? true,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        subcategoriesTable.push(row);
        return selectFields(row, select);
      },
      update: async ({ where, data, select }) => {
        const row = subcategoriesTable.find((s) => s.id === BigInt(where.id));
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

describe('Brands -> Categories -> Subcategories HTTP APIs', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    adminToken = jwt.sign(
      { id: 1, email: 'superadmin@test.local', user_type: 'SUPER_ADMIN', jti: 'brand-test-jti' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    const expectedHash = crypto.createHash('sha256').update(adminToken).digest('hex');

    pool.query = async (sql, params) => {
      if (String(sql).includes('FROM sessions') && params?.[0] === expectedHash) {
        return [
          [{ id: 'sess-b1', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 60000) }],
        ];
      }
      if (String(sql).includes('FROM admin_users')) {
        return [
          [
            {
              id: 1,
              email: 'superadmin@test.local',
              first_name: 'Super',
              last_name: 'Admin',
              phone: null,
              job_title: null,
              is_active: 1,
            },
          ],
        ];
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

  it('requires authentication and rejects invalid compatibility data before a write', async () => {
    const base = '/api/v1/admin/compatibility';
    assert.equal((await api(base, { method: 'GET' })).status, 401);
    const model = {
      name: 'Example', modelCode: 'EX', brandId: '1', horsePower: 50, driveType: '4WD',
      ptoRPM: 540, hitchCategory: 'Cat-2', price: 100, imageUrl: null,
    };
    for (const invalid of [{ price: -1 }, { modelCode: ' ' }, { horsePower: 0 }, { driveType: 'X' }, { imageUrl: 'invalid' }]) {
      const result = await api(base + '/models', { method: 'POST', token: adminToken, body: { ...model, ...invalid } });
      assert.equal(result.status, 400);
    }
    const missing = await api(base + '/models', { method: 'POST', token: adminToken, body: model });
    assert.equal(missing.status, 404);
    const badRule = await api(base + '/rules/1/2', { method: 'PUT', token: adminToken, body: { status: 'unknown' } });
    assert.equal(badRule.status, 400);
  });

  it('creates brands with 1:1 logos, links categories & subcategories, and serves cascading hierarchy APIs', async () => {
    const brandRes = await api('/api/v1/admin/brands', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Kubota Agro',
        code: 'BRD-KUB',
        origin: 'Japan / India',
        tier: 'OEM',
        description: 'Transplanter and tractor spares',
        imageDataUrl: makePngDataUrl(512, 512),
        isActive: true,
        sortOrder: 1,
      },
    });
    assert.equal(brandRes.status, 201);
    assert.equal(brandRes.body.data.hasUploadedImage, true);
    assert.equal(brandRes.body.data.tier, 'OEM');
    assert.match(brandRes.body.data.imageUrl, /^\/api\/v1\/brands\/1\/image\?v=\d+$/);

    // Image streaming endpoint returns PNG + cross-origin CORP header
    const imgRes = await fetch(`${baseUrl}${brandRes.body.data.imageUrl}`);
    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.headers.get('content-type'), 'image/png');
    assert.equal(imgRes.headers.get('cross-origin-resource-policy'), 'cross-origin');

    // Create linked Category under Kubota Agro
    const catRes = await api('/api/v1/admin/categories', {
      method: 'POST',
      token: adminToken,
      body: {
        brandId: 1,
        name: 'Paddy Transplanters',
        code: 'CAT-TRANS',
        isActive: true,
        isFeatured: true,
      },
    });
    assert.equal(catRes.status, 201);
    assert.equal(catRes.body.data.brandId, 1);
    assert.equal(catRes.body.data.brandName, 'Kubota Agro');

    // Create Subcategory under Paddy Transplanters
    const subRes = await api('/api/v1/admin/subcategories', {
      method: 'POST',
      token: adminToken,
      body: {
        categoryId: 1,
        name: 'Planting Claws',
        code: 'SUB-CLAW',
        hpRange: '12 - 21 HP',
        isActive: true,
      },
    });
    assert.equal(subRes.status, 201);
    assert.equal(subRes.body.data.categoryId, 1);

    // Create a second unlinked Category to verify ?brandId filter
    const otherCatRes = await api('/api/v1/admin/categories', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Universal Oils',
        code: 'CAT-OIL',
        isActive: true,
      },
    });
    assert.equal(otherCatRes.status, 201);
    assert.equal(otherCatRes.body.data.brandId, null);

    // Public cascade API: GET /api/v1/brands?includeTree=true
    const treeRes = await api('/api/v1/brands?includeTree=true');
    assert.equal(treeRes.status, 200);
    assert.equal(treeRes.body.data.length, 1);
    assert.equal(treeRes.body.data[0].categories.length, 1);
    assert.equal(treeRes.body.data[0].categories[0].name, 'Paddy Transplanters');
    assert.equal(treeRes.body.data[0].categories[0].subcategories.length, 1);
    assert.equal(treeRes.body.data[0].categories[0].subcategories[0].name, 'Planting Claws');

    // Public single-brand categories by slug
    const bySlugRes = await api(`/api/v1/brands/${brandRes.body.data.slug}/categories`);
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.body.data.categories.length, 1);

    // Public category filter by ?brandId=1
    const filteredCatsRes = await api('/api/v1/categories?brandId=1');
    assert.equal(filteredCatsRes.status, 200);
    assert.equal(filteredCatsRes.body.data.length, 1);
    assert.equal(filteredCatsRes.body.data[0].code, 'CAT-TRANS');
  });

  it('rejects non-1:1 logos with 422 and enforces 409 delete guard while categories are linked', async () => {
    const badLogoRes = await api('/api/v1/admin/brands', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Rectangular Brand',
        imageDataUrl: makePngDataUrl(400, 200),
      },
    });
    assert.equal(badLogoRes.status, 422);

    const createdBrand = await api('/api/v1/admin/brands', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'VST Shakti',
        code: 'BRD-VST',
        tier: 'PARTNER',
      },
    });
    assert.equal(createdBrand.status, 201);

    const linkedCat = await api('/api/v1/admin/categories', {
      method: 'POST',
      token: adminToken,
      body: {
        brandId: 1,
        name: 'Power Tillers',
        code: 'CAT-TILL',
      },
    });
    assert.equal(linkedCat.status, 201);

    // Guarded delete returns 409 while linked category exists
    const blockedDelete = await api('/api/v1/admin/brands/1', {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(blockedDelete.status, 409);

    // Unlink category from brand
    const unlinkRes = await api('/api/v1/admin/categories/1', {
      method: 'PATCH',
      token: adminToken,
      body: { brandId: null },
    });
    assert.equal(unlinkRes.status, 200);
    assert.equal(unlinkRes.body.data.brandId, null);

    // Now delete succeeds cleanly
    const cleanDelete = await api('/api/v1/admin/brands/1', {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(cleanDelete.status, 200);

    const adminListAfter = await api('/api/v1/admin/brands', { token: adminToken });
    assert.equal(adminListAfter.status, 200);
    assert.equal(adminListAfter.body.data.length, 0);
  });
});
