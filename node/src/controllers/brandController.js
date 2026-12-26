import { getPrisma } from '../config/prismaClient.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { logAudit } from '../services/auditService.js';
import {
  categoryMetadataSelect,
  getActorMeta,
  loadCatalogProductCounts,
  resolveOptionalImageFields,
  serializeCategory,
  slugify,
  streamImageRow,
  subcategoryMetadataSelect,
} from './categoryController.js';
import { clearSharedCache } from '../middlewares/sharedCache.js';
import { clearHomeCache } from './storefrontHomeController.js';
import { deleteCachedImage, serveCachedDbImage } from '../utils/imageCache.js';

function invalidateBrandCaches() {
  clearSharedCache();
  clearHomeCache();
}

export const brandMetadataSelect = {
  id: true,
  name: true,
  slug: true,
  code: true,
  origin: true,
  tier: true,
  description: true,
  imageUrl: true,
  imageMime: true,
  imageWidth: true,
  imageHeight: true,
  imageSizeBytes: true,
  sortOrder: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

function formatBrandTagline(description, maxLen = 80) {
  if (!description) return null;
  const firstSentence = String(description).split(/(?<=[.!?])\s/)[0].trim();
  if (!firstSentence) return null;
  if (firstSentence.length <= maxLen) return firstSentence;
  const cut = firstSentence.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (lastSpace >= 20 ? cut.slice(0, lastSpace) : cut).replace(/[,:;.\s]+$/, '');
  return `${trimmed}…`;
}

export function serializeBrand(row, { includeCategories = false, productCounts = null } = {}) {

  const numericId = Number(row.id);
  const hasUploadedImage = Boolean(row.imageMime);
  const version = row.updatedAt ? new Date(row.updatedAt).getTime() : Date.now();
  const cats = Array.isArray(row.categories) ? row.categories : null;

  return {
    id: numericId,
    name: row.name,
    slug: row.slug,
    code: row.code ?? null,
    origin: row.origin ?? null,
    tier: row.tier || 'OEM',
    description: row.description ?? null,
    tagline: formatBrandTagline(row.description), // app Brand.tagline
    imageUrl: hasUploadedImage ? `/api/v1/brands/${numericId}/image?v=${version}` : row.imageUrl ?? null,
    hasUploadedImage,
    imageMime: row.imageMime ?? null,
    imageWidth: row.imageWidth ?? null,
    imageHeight: row.imageHeight ?? null,
    imageSizeBytes: row.imageSizeBytes ?? null,
    sortOrder: row.sortOrder,
    isActive: Boolean(row.isActive),
    categoryCount: cats ? cats.length : row._count?.categories ?? 0,
    productCount: productCounts?.byBrand?.get(numericId) ?? row._count?.products ?? 0,
    ...(includeCategories && {
      categories: (cats || []).map((c) => serializeCategory(c, { includeSubcategories: true, productCounts })),
    }),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

// =========================================================================
// ADMIN BRANDS CRUD
// =========================================================================

export async function listAdminBrands(req, res) {
  try {
    const prisma = getPrisma();
    const { isActive, tier, search } = req.query;

    const where = { deletedAt: null };
    if (isActive === 'true' || isActive === 'false') where.isActive = isActive === 'true';
    if (tier && ['OEM', 'PARTNER', 'COMPATIBLE'].includes(String(tier).toUpperCase())) {
      where.tier = String(tier).toUpperCase();
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q } },
        { slug: { contains: q } },
        { code: { contains: q } },
        { origin: { contains: q } },
      ];
    }

    const [rows, productCounts] = await Promise.all([
      prisma.brand.findMany({
        where,
        select: {
          ...brandMetadataSelect,
          categories: {
            where: { deletedAt: null },
            select: {
              ...categoryMetadataSelect,
              subcategories: {
                where: { deletedAt: null },
                select: subcategoryMetadataSelect,
                orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
              },
            },
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      loadCatalogProductCounts(prisma),
    ]);

    return sendSuccess(
      res,
      200,
      'Brands fetched successfully.',
      rows.map((r) => serializeBrand(r, { includeCategories: true, productCounts }))
    );
  } catch (err) {
    console.error('listAdminBrands error:', err);
    return sendError(res, 500, 'Failed to fetch brands.');
  }
}

export async function getAdminBrandById(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const [row, productCounts] = await Promise.all([
      prisma.brand.findFirst({
        where: { id, deletedAt: null },
        select: {
          ...brandMetadataSelect,
          categories: {
            where: { deletedAt: null },
            select: {
              ...categoryMetadataSelect,
              subcategories: {
                where: { deletedAt: null },
                select: subcategoryMetadataSelect,
                orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
              },
            },
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          },
        },
      }),
      loadCatalogProductCounts(prisma),
    ]);

    if (!row) return sendError(res, 404, 'Brand not found.');
    return sendSuccess(
      res,
      200,
      'Brand fetched successfully.',
      serializeBrand(row, { includeCategories: true, productCounts })
    );
  } catch (err) {
    console.error('getAdminBrandById error:', err);
    return sendError(res, 500, 'Failed to fetch brand.');
  }
}

export async function createBrand(req, res) {
  try {
    const prisma = getPrisma();
    const body = req.body;

    const img = resolveOptionalImageFields(body);
    if (!img.ok) return sendError(res, 422, img.error);

    const slug = body.slug || slugify(body.name, 'brand');
    const code = body.code ? body.code.toUpperCase() : null;

    const created = await prisma.brand.create({
      data: {
        name: body.name,
        slug,
        code,
        origin: body.origin ?? null,
        tier: body.tier ?? 'OEM',
        description: body.description ?? null,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
        ...img.fields,
      },
      select: brandMetadataSelect,
    });

    const serialized = serializeBrand(created);
    invalidateBrandCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'CREATE',
      resource: 'brands',
      resourceId: serialized.id,
      payloadAfter: serialized,
    });

    return sendSuccess(res, 201, 'Brand created successfully.', serialized);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A brand with this name, slug, or code already exists.');
    }
    console.error('createBrand error:', err);
    return sendError(res, 500, 'Failed to create brand.');
  }
}

export async function updateBrand(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const existing = await prisma.brand.findFirst({
      where: { id, deletedAt: null },
      select: brandMetadataSelect,
    });
    if (!existing) return sendError(res, 404, 'Brand not found.');

    const img = resolveOptionalImageFields(body);
    if (!img.ok) return sendError(res, 422, img.error);

    const updateData = { ...img.fields };
    if (body.name !== undefined) updateData.name = body.name;
    if (body.slug !== undefined) updateData.slug = body.slug;
    if (body.code !== undefined) updateData.code = body.code ? body.code.toUpperCase() : null;
    if (body.origin !== undefined) updateData.origin = body.origin;
    if (body.tier !== undefined) updateData.tier = body.tier;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;

    const updated = await prisma.brand.update({
      where: { id },
      data: updateData,
      select: brandMetadataSelect,
    });

    const before = serializeBrand(existing);
    const after = serializeBrand(updated);
    deleteCachedImage(`brand:${after.id}`);
    invalidateBrandCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'brands',
      resourceId: after.id,
      payloadBefore: before,
      payloadAfter: after,
    });

    return sendSuccess(res, 200, 'Brand updated successfully.', after);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A brand with this name, slug, or code already exists.');
    }
    console.error('updateBrand error:', err);
    return sendError(res, 500, 'Failed to update brand.');
  }
}

export async function deleteBrand(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const existing = await prisma.brand.findFirst({
      where: { id, deletedAt: null },
      select: brandMetadataSelect,
    });
    if (!existing) return sendError(res, 404, 'Brand not found.');

    if (await prisma.compatibilityModel.count({ where: { brandId: id } })) {
      return sendError(res, 409, 'Move or delete this brand’s compatibility models first.');
    }

    const activeChildCount = await prisma.category.count({
      where: { brandId: id, deletedAt: null },
    });
    if (activeChildCount > 0) {
      return sendError(
        res,
        409,
        `Cannot delete brand while ${activeChildCount} category/categories belong to it. Move or delete linked categories first.`
      );
    }

    await prisma.brand.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    const before = serializeBrand(existing);
    deleteCachedImage(`brand:${before.id}`);
    invalidateBrandCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'DELETE',
      resource: 'brands',
      resourceId: before.id,
      payloadBefore: before,
    });

    return sendSuccess(res, 200, 'Brand deleted successfully.', { id: before.id });
  } catch (err) {
    console.error('deleteBrand error:', err);
    return sendError(res, 500, 'Failed to delete brand.');
  }
}

// =========================================================================
// PUBLIC / MOBILE APP BRANDS & CASCADING TREE (API-C019)
// =========================================================================

export async function listPublicBrands(req, res) {
  try {
    const prisma = getPrisma();
    const includeTree = req.query.includeTree === 'true';
    const where = { deletedAt: null, isActive: true };
    if (req.query.tier && ['OEM', 'PARTNER', 'COMPATIBLE'].includes(String(req.query.tier).toUpperCase())) {
      where.tier = String(req.query.tier).toUpperCase();
    }

    const select = {
      ...brandMetadataSelect,
      ...(includeTree
        ? {
            categories: {
              where: { deletedAt: null, isActive: true },
              select: {
                ...categoryMetadataSelect,
                subcategories: {
                  where: { deletedAt: null, isActive: true },
                  select: subcategoryMetadataSelect,
                  orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
                },
              },
              orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
            },
          }
        : {
            _count: { select: { categories: true } },
          }),
    };

    const [rows, productCounts] = await Promise.all([
      prisma.brand.findMany({
        where,
        select,
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      loadCatalogProductCounts(prisma, { activeOnly: true }),
    ]);

    return sendSuccess(
      res,
      200,
      'Active brands fetched successfully.',
      rows.map((r) => serializeBrand(r, { includeCategories: includeTree, productCounts }))
    );
  } catch (err) {
    console.error('listPublicBrands error:', err);
    return sendError(res, 500, 'Failed to fetch active brands.');
  }
}

export async function getPublicBrandCategories(req, res) {
  try {
    const prisma = getPrisma();
    const raw = String(req.params.slugOrId || '').trim();
    if (!raw) return sendError(res, 404, 'Brand not found.');

    const where = /^[1-9]\d{0,17}$/.test(raw)
      ? { id: BigInt(raw), deletedAt: null, isActive: true }
      : { slug: raw.toLowerCase(), deletedAt: null, isActive: true };

    const [row, productCounts] = await Promise.all([
      prisma.brand.findFirst({
        where,
        select: {
          ...brandMetadataSelect,
          categories: {
            where: { deletedAt: null, isActive: true },
            select: {
              ...categoryMetadataSelect,
              subcategories: {
                where: { deletedAt: null, isActive: true },
                select: subcategoryMetadataSelect,
                orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
              },
            },
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          },
        },
      }),
      loadCatalogProductCounts(prisma, { activeOnly: true }),
    ]);

    if (!row) return sendError(res, 404, 'Brand not found.');
    return sendSuccess(
      res,
      200,
      'Brand categories fetched successfully.',
      serializeBrand(row, { includeCategories: true, productCounts })
    );
  } catch (err) {
    console.error('getPublicBrandCategories error:', err);
    return sendError(res, 500, 'Failed to fetch brand categories.');
  }
}

export async function serveBrandImage(req, res) {
  try {
    const rawId = req.params.id;
    if (!/^[1-9]\d{0,17}$/.test(String(rawId || ''))) {
      return sendError(res, 404, 'Brand image not found.');
    }
    const served = await serveCachedDbImage(req, res, {
      keyPrefix: 'brand',
      id: rawId,
      label: 'Brand',
      loader: () =>
        getPrisma().brand.findFirst({
          where: { id: BigInt(rawId), deletedAt: null },
          select: { id: true, imageData: true, imageMime: true, updatedAt: true },
        }),
    });
    if (!served) return sendError(res, 404, 'Brand image not found.');
    return served;
  } catch (err) {
    console.error('serveBrandImage error:', err);
    return sendError(res, 500, 'Failed to load brand image.');
  }
}
