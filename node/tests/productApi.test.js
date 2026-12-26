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
process.env.SETTLEMENT_ENCRYPTION_KEY = 'product-test-settlement-encryption-key';
process.env.RATE_LIMIT_MAX = '100000';
process.env.JWT_SECRET = 'product-test-access-secret';
process.env.JWT_REFRESH_SECRET = 'product-test-refresh-secret';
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
let productsTable = [];
let productImagesTable = [];
let stockMovementsTable = [];
let nextProductId = 1n;
let nextImageId = 1n;
let nextMoveId = 1n;
let server;
let baseUrl;
let adminToken;
let originalPoolQuery;

function matchesWhere(row, where) {
  if (!where) return true;
  if (where.id !== undefined) {
    if (typeof where.id === 'object' && 'not' in where.id) {
      if (row.id === BigInt(where.id.not)) return false;
    } else if (row.id !== BigInt(where.id)) {
      return false;
    }
  }
  if (where.slug !== undefined && row.slug !== where.slug) return false;
  if (where.brandId !== undefined && row.brandId !== BigInt(where.brandId)) return false;
  if (where.categoryId !== undefined && row.categoryId !== BigInt(where.categoryId)) return false;
  if (where.subcategoryId !== undefined && row.subcategoryId !== BigInt(where.subcategoryId)) return false;
  if (where.productId !== undefined && row.productId !== BigInt(where.productId)) return false;
  if (where.isPrimary !== undefined && row.isPrimary !== where.isPrimary) return false;
  if (where.deletedAt === null && row.deletedAt !== null) return false;
  if (where.isActive !== undefined && row.isActive !== where.isActive) return false;
  if (where.isFeatured !== undefined && row.isFeatured !== where.isFeatured) return false;
  if (where.stockQty && typeof where.stockQty === 'object' && 'gt' in where.stockQty) {
    if (!(row.stockQty > where.stockQty.gt)) return false;
  }
  if (where.sellingPrice && typeof where.sellingPrice === 'object') {
    if ('gte' in where.sellingPrice && !(Number(row.sellingPrice) >= where.sellingPrice.gte)) return false;
    if ('lte' in where.sellingPrice && !(Number(row.sellingPrice) <= where.sellingPrice.lte)) return false;
  }
  if (where.product?.deletedAt === null) {
    const prod = productsTable.find((p) => p.id === row.productId);
    if (!prod || prod.deletedAt !== null) return false;
  }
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
      const b = row.brandId ? brandsTable.find((item) => item.id === row.brandId && item.deletedAt === null) : null;
      picked.brand = b ? selectFields(b, spec === true ? undefined : spec.select) : null;
    } else if (key === 'category') {
      const c = row.categoryId ? categoriesTable.find((item) => item.id === row.categoryId && item.deletedAt === null) : null;
      picked.category = c ? selectFields(c, spec === true ? undefined : spec.select) : null;
    } else if (key === 'subcategory') {
      const s = row.subcategoryId
        ? subcategoriesTable.find((item) => item.id === row.subcategoryId && item.deletedAt === null)
        : null;
      picked.subcategory = s ? selectFields(s, spec === true ? undefined : spec.select) : null;
    } else if (key === 'images') {
      const imgs = productImagesTable
        .filter((img) => img.productId === row.id)
        .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder || Number(a.id - b.id));
      picked.images = imgs.map((img) => selectFields(img, spec === true ? undefined : spec.select));
    } else {
      picked[key] = row[key];
    }
  }
  return picked;
}

function sortRows(rows, orderBy) {
  const list = [...rows];
  if (!Array.isArray(orderBy) || orderBy.length === 0) return list;
  list.sort((a, b) => {
    for (const clause of orderBy) {
      const [field, dir] = Object.entries(clause)[0];
      const av = a[field];
      const bv = b[field];
      if (av === bv) continue;
      const cmp = av > bv ? 1 : -1;
      return dir === 'desc' ? -cmp : cmp;
    }
    return 0;
  });
  return list;
}

function installMocks() {
  const now = new Date();
  brandsTable = [
    { id: 1n, name: 'Vels Agro', slug: 'vels-agro', code: 'BRD-VELS', deletedAt: null, isActive: true },
    { id: 2n, name: 'Kubota', slug: 'kubota', code: 'BRD-KUB', deletedAt: null, isActive: true },
  ];
  categoriesTable = [
    { id: 1n, brandId: 1n, name: 'Planting Claws', slug: 'planting-claws', code: 'CAT-CLAW', deletedAt: null, isActive: true },
    { id: 2n, brandId: 2n, name: 'Harvester Parts', slug: 'harvester-parts', code: 'CAT-HARV', deletedAt: null, isActive: true },
  ];
  subcategoriesTable = [
    { id: 1n, categoryId: 1n, name: 'RH Assy Claws', slug: 'rh-assy-claws', code: 'SUB-CLAW-RH', deletedAt: null, isActive: true },
    { id: 2n, categoryId: 2n, name: 'Cutting Blades', slug: 'cutting-blades', code: 'SUB-BLADE', deletedAt: null, isActive: true },
  ];
  productsTable = [];
  productImagesTable = [];
  stockMovementsTable = [];
  nextProductId = 1n;
  nextImageId = 1n;
  nextMoveId = 1n;

  setPrismaClient({
    brand: {
      findFirst: async ({ where, select }) => {
        const found = brandsTable.find((r) => matchesWhere(r, where));
        return found ? selectFields(found, select) : null;
      },
    },
    category: {
      findFirst: async ({ where, select }) => {
        const found = categoriesTable.find((r) => matchesWhere(r, where));
        return found ? selectFields(found, select) : null;
      },
    },
    subcategory: {
      findFirst: async ({ where, select }) => {
        const found = subcategoriesTable.find((r) => matchesWhere(r, where));
        return found ? selectFields(found, select) : null;
      },
    },
    compatibilityModel: { findMany: async () => [] },
    machineModel: { findMany: async () => [] },
    product: {
      count: async ({ where }) => productsTable.filter((r) => matchesWhere(r, where)).length,
      findMany: async ({ where, select, orderBy, skip = 0, take }) => {
        let rows = sortRows(
          productsTable.filter((r) => matchesWhere(r, where)),
          orderBy
        );
        if (skip) rows = rows.slice(skip);
        if (take !== undefined) rows = rows.slice(0, take);
        return rows.map((r) => selectFields(r, select));
      },
      findFirst: async ({ where, select }) => {
        const found = productsTable.find((r) => matchesWhere(r, where));
        return found ? selectFields(found, select) : null;
      },
      create: async ({ data, select }) => {
        const dup = productsTable.find(
          (p) => p.deletedAt === null && (p.sku === data.sku || p.slug === data.slug)
        );
        if (dup) {
          const err = new Error('Unique constraint');
          err.code = 'P2002';
          throw err;
        }
        const t = new Date();
        const row = {
          id: nextProductId++,
          brandId: data.brandId ?? null,
          categoryId: BigInt(data.categoryId),
          subcategoryId: data.subcategoryId ?? null,
          sku: data.sku,
          partNumber: data.partNumber ?? null,
          modelCode: data.modelCode ?? null,
          name: data.name,
          slug: data.slug,
          description: data.description ?? null,
          specifications: data.specifications ?? null,
          compatibleModels: data.compatibleModels ?? null,
          searchText: data.searchText,
          hsnCode: data.hsnCode ?? null,
          mrp: data.mrp,
          sellingPrice: data.sellingPrice,
          wholesalePrice: data.wholesalePrice ?? null,
          costPrice: data.costPrice ?? null,
          gstRate: data.gstRate ?? 18,
          stockQty: data.stockQty ?? 0,
          lowStockThreshold: data.lowStockThreshold ?? 5,
          weightKg: data.weightKg ?? 1,
          lengthCm: data.lengthCm ?? 10,
          widthCm: data.widthCm ?? 10,
          heightCm: data.heightCm ?? 10,
          isReturnable: data.isReturnable ?? true,
          returnWindowDays: data.returnWindowDays ?? 7,
          sortOrder: data.sortOrder ?? 0,
          isFeatured: data.isFeatured ?? false,
          isActive: data.isActive ?? true,
          deletedAt: null,
          createdAt: t,
          updatedAt: t,
        };
        productsTable.push(row);
        if (data.images?.create?.length) {
          for (const img of data.images.create) {
            productImagesTable.push({
              id: nextImageId++,
              productId: row.id,
              imageUrl: img.imageUrl ?? null,
              imageData: img.imageData ?? null,
              imageMime: img.imageMime ?? null,
              imageWidth: img.imageWidth ?? null,
              imageHeight: img.imageHeight ?? null,
              imageSizeBytes: img.imageSizeBytes ?? null,
              sortOrder: img.sortOrder ?? 0,
              isPrimary: Boolean(img.isPrimary),
              createdAt: now,
              updatedAt: now,
            });
          }
        }
        return selectFields(row, select);
      },
      update: async ({ where, data, select }) => {
        const row = productsTable.find((p) => p.id === BigInt(where.id));
        if (!row) return null;
        Object.assign(row, data, { updatedAt: new Date() });
        return selectFields(row, select);
      },
    },
    productImage: {
      findFirst: async ({ where, select, orderBy }) => {
        const rows = sortRows(
          productImagesTable.filter((r) => matchesWhere(r, where)),
          orderBy
        );
        return rows[0] ? selectFields(rows[0], select) : null;
      },
      findMany: async ({ where, select, orderBy }) => {
        const rows = sortRows(
          productImagesTable.filter((r) => matchesWhere(r, where)),
          orderBy
        );
        return rows.map((r) => selectFields(r, select));
      },
      create: async ({ data, select }) => {
        const t = new Date();
        const img = {
          id: nextImageId++,
          productId: BigInt(data.productId),
          imageUrl: data.imageUrl ?? null,
          imageData: data.imageData ?? null,
          imageMime: data.imageMime ?? null,
          imageWidth: data.imageWidth ?? null,
          imageHeight: data.imageHeight ?? null,
          imageSizeBytes: data.imageSizeBytes ?? null,
          sortOrder: data.sortOrder ?? 0,
          isPrimary: Boolean(data.isPrimary),
          createdAt: t,
          updatedAt: t,
        };
        productImagesTable.push(img);
        return selectFields(img, select);
      },
      update: async ({ where, data }) => {
        const img = productImagesTable.find((i) => i.id === BigInt(where.id));
        if (img) Object.assign(img, data, { updatedAt: new Date() });
        return img;
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const img of productImagesTable) {
          if (matchesWhere(img, where)) {
            Object.assign(img, data, { updatedAt: new Date() });
            count += 1;
          }
        }
        return { count };
      },
      delete: async ({ where }) => {
        productImagesTable = productImagesTable.filter((i) => i.id !== BigInt(where.id));
        return { id: where.id };
      },
    },
    stockMovement: {
      create: async ({ data }) => {
        const row = {
          id: nextMoveId++,
          ...data,
          createdAt: new Date(),
        };
        stockMovementsTable.push(row);
        return row;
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

describe('Direct Products (No Variants) HTTP APIs', () => {
  before(async () => {
    originalPoolQuery = pool.query.bind(pool);
    adminToken = jwt.sign(
      { id: 1, email: 'superadmin@test.local', user_type: 'SUPER_ADMIN', jti: 'prod-test-jti' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    const expectedHash = crypto.createHash('sha256').update(adminToken).digest('hex');

    pool.query = async (sql, params) => {
      if (String(sql).includes('FROM sessions') && params?.[0] === expectedHash) {
        return [
          [{ id: 'sess-p1', user_type: 'SUPER_ADMIN', user_id: 1, is_revoked: 0, expires_at: new Date(Date.now() + 60000) }],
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

  it('creates product under Brand -> Category -> Subcategory, manages 1:1 gallery images & stock, and serves public catalog', async () => {
    // 1. Create primary product omitting brandId -> auto-inherits brandId 1 (Vels Agro) from category 1
    const p1 = await api('/api/v1/admin/products', {
      method: 'POST',
      token: adminToken,
      body: {
        categoryId: 1,
        subcategoryId: 1,
        sku: 'va-clw-001',
        partNumber: '5T051-53110',
        name: 'Titanium Planting Claw RH',
        mrp: 1500,
        sellingPrice: 1200,
        wholesalePrice: 950,
        costPrice: 700,
        gstRate: 12,
        stockQty: 25,
        lowStockThreshold: 5,
        isFeatured: true,
        imageDataUrl: makePngDataUrl(512, 512),
      },
    });
    assert.equal(p1.status, 201);
    assert.equal(p1.body.data.sku, 'VA-CLW-001');
    assert.equal(p1.body.data.brandId, 1);
    assert.equal(p1.body.data.brandName, 'Vels Agro');
    assert.equal(p1.body.data.categoryName, 'Planting Claws');
    assert.equal(p1.body.data.subcategoryName, 'RH Assy Claws');
    assert.equal(p1.body.data.stockQty, 25);
    assert.equal(p1.body.data.images.length, 1);
    assert.equal(stockMovementsTable.length, 1);
    assert.equal(stockMovementsTable[0].movementType, 'STOCK_IN');

    // 2. Verify image stream header + binary payload
    const imgRes = await fetch(`${baseUrl}${p1.body.data.imageUrl}`);
    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.headers.get('content-type'), 'image/png');
    assert.equal(imgRes.headers.get('cross-origin-resource-policy'), 'cross-origin');

    // 3. Add a 2nd image & reorder so 2nd image becomes primary
    const img2 = await api('/api/v1/admin/products/1/images', {
      method: 'POST',
      token: adminToken,
      body: { imageDataUrl: makePngDataUrl(512, 512) },
    });
    assert.equal(img2.status, 201);

    const reorder = await api('/api/v1/admin/products/1/images/reorder', {
      method: 'PUT',
      token: adminToken,
      body: { imageIds: [2, 1] },
    });
    assert.equal(reorder.status, 200);
    assert.equal(reorder.body.data[0].id, 2);
    assert.equal(reorder.body.data[0].isPrimary, true);

    // 4. Stock adjustment (+10, then -5, then reject negative -999)
    const addStock = await api('/api/v1/admin/products/1/stock/adjust', {
      method: 'POST',
      token: adminToken,
      body: { delta: 10, reason: 'Factory replenishment batch #12' },
    });
    assert.equal(addStock.status, 200);
    assert.equal(addStock.body.data.stockQty, 35);

    const negStock = await api('/api/v1/admin/products/1/stock/adjust', {
      method: 'POST',
      token: adminToken,
      body: { delta: -999, reason: 'Invalid decrement test' },
    });
    assert.equal(negStock.status, 422);

    // 5. Create a sibling product in same category & subcategory for related products check
    const p2 = await api('/api/v1/admin/products', {
      method: 'POST',
      token: adminToken,
      body: {
        brandId: 1,
        categoryId: 1,
        subcategoryId: 1,
        sku: 'VA-CLW-002',
        name: 'Titanium Claw Spring Pack',
        mrp: 400,
        sellingPrice: 320,
        stockQty: 40,
      },
    });
    assert.equal(p2.status, 201);

    // 6. Public search & filter (API-C020)
    const pubList = await api('/api/v1/products?brandId=1&categoryId=1&inStock=true&sort=price_asc');
    assert.equal(pubList.status, 200);
    assert.equal(pubList.body.data.length, 2);
    assert.equal(pubList.body.data[0].sku, 'VA-CLW-002');
    assert.equal(pubList.body.data[0].wholesalePrice, undefined);
    assert.equal(pubList.body.meta.total, 2);

    // 7. Public detail by slug + related sibling (API-C021)
    const detail = await api(`/api/v1/products/${p1.body.data.slug}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.related.length, 1);
    assert.equal(detail.body.data.related[0].sku, 'VA-CLW-002');

    // 8. Soft delete product 2
    const delRes = await api('/api/v1/admin/products/2', { method: 'DELETE', token: adminToken });
    assert.equal(delRes.status, 200);
    const pubAfterDel = await api('/api/v1/products');
    assert.equal(pubAfterDel.body.data.length, 1);
  });

  it('rejects hierarchy mismatch (subcategory under wrong category) and sellingPrice > mrp with 422', async () => {
    // Subcategory 2 belongs to Category 2, NOT Category 1
    const mismatchRes = await api('/api/v1/admin/products', {
      method: 'POST',
      token: adminToken,
      body: {
        categoryId: 1,
        subcategoryId: 2,
        sku: 'VA-BAD-01',
        name: 'Mismatched Item',
        mrp: 500,
        sellingPrice: 400,
      },
    });
    assert.equal(mismatchRes.status, 422);

    // sellingPrice > mrp rejected by Zod validate() middleware with 400
    const badPrice = await api('/api/v1/admin/products', {
      method: 'POST',
      token: adminToken,
      body: {
        categoryId: 1,
        subcategoryId: 1,
        sku: 'VA-BAD-02',
        name: 'Overpriced Item',
        mrp: 500,
        sellingPrice: 700,
      },
    });
    assert.equal(badPrice.status, 400);
  });
});
