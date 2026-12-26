import { getPrisma } from '../config/prismaClient.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { logAudit } from '../services/auditService.js';
import { validateCategoryDataUrl } from '../utils/categoryImage.js';
import { deleteCachedImage, sendImageResponse, serveCachedDbImage } from '../utils/imageCache.js';
import { clearSharedCache } from '../middlewares/sharedCache.js';
import { clearHomeCache } from './storefrontHomeController.js';

function invalidateCategoryCaches() {
  clearSharedCache();
  clearHomeCache();
}

export const subcategoryMetadataSelect = {
  id: true,
  categoryId: true,
  name: true,
  slug: true,
  code: true,
  description: true,
  implementType: true,
  minHPRange: true,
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

export const categoryMetadataSelect = {
  id: true,
  brandId: true,
  brand: { select: { id: true, name: true, code: true } },
  name: true,
  slug: true,
  code: true,
  description: true,
  icon: true,
  accentColor: true,
  imageUrl: true,
  imageMime: true,
  imageWidth: true,
  imageHeight: true,
  imageSizeBytes: true,
  sortOrder: true,
  isFeatured: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export function slugify(value, fallbackPrefix = 'item') {
  const clean = String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return clean || `${fallbackPrefix}-${Date.now()}`;
}

export function getActorMeta(req) {
  return {
    actorType: req.user?.user_type || 'SYSTEM',
    actorId: req.user?.id ?? null,
    ipAddress: req.ip || null,
    userAgent: req.get('user-agent') || null,
  };
}

export async function loadCatalogProductCounts(prisma, { activeOnly = false } = {}) {
  const counts = {
    byBrand: new Map(),
    byCategory: new Map(),
    bySubcategory: new Map(),
  };
  if (typeof prisma?.product?.groupBy !== 'function') {
    return counts;
  }
  const baseWhere = {
    deletedAt: null,
    ...(activeOnly ? { isActive: true } : {}),
  };
  const [brandGroups, categoryGroups, subcategoryGroups] = await Promise.all([
    prisma.product.groupBy({
      by: ['brandId'],
      where: { ...baseWhere, brandId: { not: null } },
      _count: { _all: true },
    }),
    prisma.product.groupBy({
      by: ['categoryId'],
      where: baseWhere,
      _count: { _all: true },
    }),
    prisma.product.groupBy({
      by: ['subcategoryId'],
      where: { ...baseWhere, subcategoryId: { not: null } },
      _count: { _all: true },
    }),
  ]);
  for (const row of brandGroups || []) {
    if (row.brandId != null) counts.byBrand.set(Number(row.brandId), Number(row._count?._all ?? 0));
  }
  for (const row of categoryGroups || []) {
    if (row.categoryId != null) counts.byCategory.set(Number(row.categoryId), Number(row._count?._all ?? 0));
  }
  for (const row of subcategoryGroups || []) {
    if (row.subcategoryId != null) counts.bySubcategory.set(Number(row.subcategoryId), Number(row._count?._all ?? 0));
  }
  return counts;
}

export function serializeSubcategory(row, parentName = null, productCounts = null) {
  const numericId = Number(row.id);
  const hasUploadedImage = Boolean(row.imageMime);
  const version = row.updatedAt ? new Date(row.updatedAt).getTime() : Date.now();

  return {
    id: numericId,
    categoryId: Number(row.categoryId),
    parentName: parentName ?? row.category?.name ?? null,
    name: row.name,
    slug: row.slug,
    code: row.code ?? null,
    description: row.description ?? null,
    implementType: row.implementType ?? null,
    minHPRange: row.minHPRange ?? null,
    imageUrl: hasUploadedImage
      ? `/api/v1/categories/subcategories/${numericId}/image?v=${version}`
      : row.imageUrl ?? null,
    hasUploadedImage,
    imageMime: row.imageMime ?? null,
    imageWidth: row.imageWidth ?? null,
    imageHeight: row.imageHeight ?? null,
    imageSizeBytes: row.imageSizeBytes ?? null,
    sortOrder: row.sortOrder,
    isActive: Boolean(row.isActive),
    productCount: productCounts?.bySubcategory?.get(numericId) ?? row._count?.products ?? 0,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

export function serializeCategory(row, { includeSubcategories = false, productCounts = null } = {}) {
  const numericId = Number(row.id);
  const hasUploadedImage = Boolean(row.imageMime);
  const version = row.updatedAt ? new Date(row.updatedAt).getTime() : Date.now();
  const subs = Array.isArray(row.subcategories) ? row.subcategories : null;

  return {
    id: numericId,
    brandId: row.brandId ? Number(row.brandId) : null,
    brandName: row.brand?.name ?? null,
    name: row.name,
    slug: row.slug,
    code: row.code ?? null,
    description: row.description ?? null,
    icon: row.icon ?? null,
    accentColor: row.accentColor ?? '#009140',
    imageUrl: hasUploadedImage ? `/api/v1/categories/${numericId}/image?v=${version}` : row.imageUrl ?? null,
    hasUploadedImage,
    imageMime: row.imageMime ?? null,
    imageWidth: row.imageWidth ?? null,
    imageHeight: row.imageHeight ?? null,
    imageSizeBytes: row.imageSizeBytes ?? null,
    sortOrder: row.sortOrder,
    isFeatured: Boolean(row.isFeatured),
    isActive: Boolean(row.isActive),
    subCategoryCount: subs ? subs.length : row._count?.subcategories ?? 0,
    productCount: productCounts?.byCategory?.get(numericId) ?? row._count?.products ?? 0,
    ...(includeSubcategories && {
      subcategories: (subs || []).map((s) => serializeSubcategory(s, row.name, productCounts)),
    }),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

export function resolveOptionalImageFields(body) {
  if (body.imageDataUrl) {
    const check = validateCategoryDataUrl(body.imageDataUrl);
    if (!check.ok) return { ok: false, error: check.error };
    return {
      ok: true,
      fields: {
        imageUrl: null,
        imageData: check.buffer,
        imageMime: check.mime,
        imageWidth: check.width,
        imageHeight: check.height,
        imageSizeBytes: check.sizeBytes,
      },
    };
  }
  if (body.clearImage) {
    return {
      ok: true,
      fields: {
        imageUrl: null,
        imageData: null,
        imageMime: null,
        imageWidth: null,
        imageHeight: null,
        imageSizeBytes: null,
      },
    };
  }
  if (body.imageUrl !== undefined) {
    return {
      ok: true,
      fields: {
        imageUrl: body.imageUrl,
        imageData: null,
        imageMime: null,
        imageWidth: null,
        imageHeight: null,
        imageSizeBytes: null,
      },
    };
  }
  return { ok: true, fields: {} };
}

// =========================================================================
// ADMIN CATEGORIES CRUD
// =========================================================================

export async function listAdminCategories(req, res) {
  try {
    const prisma = getPrisma();
    const { brandId, isActive, isFeatured, search } = req.query;

    const where = { deletedAt: null };
    if (brandId && /^[1-9]\d{0,17}$/.test(String(brandId))) {
      where.brandId = BigInt(brandId);
    }
    if (isActive === 'true' || isActive === 'false') where.isActive = isActive === 'true';
    if (isFeatured === 'true' || isFeatured === 'false') where.isFeatured = isFeatured === 'true';
    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q } },
        { slug: { contains: q } },
        { code: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const [rows, productCounts] = await Promise.all([
      prisma.category.findMany({
        where,
        select: {
          ...categoryMetadataSelect,
          subcategories: {
            where: { deletedAt: null },
            select: subcategoryMetadataSelect,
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
      'Categories fetched successfully.',
      rows.map((r) => serializeCategory(r, { includeSubcategories: true, productCounts }))
    );
  } catch (err) {
    console.error('listAdminCategories error:', err);
    return sendError(res, 500, 'Failed to fetch categories.');
  }
}

export async function getAdminCategoryById(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const [row, productCounts] = await Promise.all([
      prisma.category.findFirst({
        where: { id, deletedAt: null },
        select: {
          ...categoryMetadataSelect,
          subcategories: {
            where: { deletedAt: null },
            select: subcategoryMetadataSelect,
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          },
        },
      }),
      loadCatalogProductCounts(prisma),
    ]);

    if (!row) return sendError(res, 404, 'Category not found.');
    return sendSuccess(
      res,
      200,
      'Category fetched successfully.',
      serializeCategory(row, { includeSubcategories: true, productCounts })
    );
  } catch (err) {
    console.error('getAdminCategoryById error:', err);
    return sendError(res, 500, 'Failed to fetch category.');
  }
}

export async function createCategory(req, res) {
  try {
    const prisma = getPrisma();
    const body = req.body;

    const img = resolveOptionalImageFields(body);
    if (!img.ok) return sendError(res, 422, img.error);

    const slug = body.slug || slugify(body.name, 'category');
    const code = body.code ? body.code.toUpperCase() : null;
    let resolvedBrandId = null;
    if (body.brandId !== undefined && body.brandId !== null) {
      resolvedBrandId = BigInt(body.brandId);
      const brandExists = await prisma.brand.findFirst({
        where: { id: resolvedBrandId, deletedAt: null },
        select: { id: true },
      });
      if (!brandExists) return sendError(res, 404, 'Parent brand not found.');
    }

    const created = await prisma.category.create({
      data: {
        brandId: resolvedBrandId,
        name: body.name,
        slug,
        code,
        description: body.description ?? null,
        icon: body.icon ?? null,
        accentColor: body.accentColor ?? '#009140',
        sortOrder: body.sortOrder ?? 0,
        isFeatured: body.isFeatured ?? false,
        isActive: body.isActive ?? true,
        ...img.fields,
      },
      select: categoryMetadataSelect,
    });

    const serialized = serializeCategory(created);
    invalidateCategoryCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'CREATE',
      resource: 'categories',
      resourceId: serialized.id,
      payloadAfter: serialized,
    });

    return sendSuccess(res, 201, 'Category created successfully.', serialized);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A category with this slug or code already exists.');
    }
    console.error('createCategory error:', err);
    return sendError(res, 500, 'Failed to create category.');
  }
}

export async function updateCategory(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const existing = await prisma.category.findFirst({
      where: { id, deletedAt: null },
      select: categoryMetadataSelect,
    });
    if (!existing) return sendError(res, 404, 'Category not found.');

    const img = resolveOptionalImageFields(body);
    if (!img.ok) return sendError(res, 422, img.error);

    const updateData = { ...img.fields };
    if (body.brandId !== undefined) {
      if (body.brandId === null) {
        updateData.brandId = null;
      } else {
        const bId = BigInt(body.brandId);
        const brandExists = await prisma.brand.findFirst({
          where: { id: bId, deletedAt: null },
          select: { id: true },
        });
        if (!brandExists) return sendError(res, 404, 'Parent brand not found.');
        updateData.brandId = bId;
      }
    }
    if (body.name !== undefined) updateData.name = body.name;
    if (body.slug !== undefined) updateData.slug = body.slug;
    if (body.code !== undefined) updateData.code = body.code ? body.code.toUpperCase() : null;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.icon !== undefined) updateData.icon = body.icon;
    if (body.accentColor !== undefined) updateData.accentColor = body.accentColor;
    if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder;
    if (body.isFeatured !== undefined) updateData.isFeatured = body.isFeatured;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;

    const updated = await prisma.category.update({
      where: { id },
      data: updateData,
      select: categoryMetadataSelect,
    });

    const before = serializeCategory(existing);
    const after = serializeCategory(updated);
    deleteCachedImage(`category:${after.id}`);
    invalidateCategoryCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'categories',
      resourceId: after.id,
      payloadBefore: before,
      payloadAfter: after,
    });

    return sendSuccess(res, 200, 'Category updated successfully.', after);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A category with this slug or code already exists.');
    }
    console.error('updateCategory error:', err);
    return sendError(res, 500, 'Failed to update category.');
  }
}

export async function deleteCategory(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const existing = await prisma.category.findFirst({
      where: { id, deletedAt: null },
      select: categoryMetadataSelect,
    });
    if (!existing) return sendError(res, 404, 'Category not found.');

    if (typeof prisma.product?.count === 'function') {
      const linkedProducts = await prisma.product.count({
        where: { categoryId: id, deletedAt: null },
      });
      if (linkedProducts > 0) {
        return sendError(
          res,
          409,
          `Cannot delete category while ${linkedProducts} product(s) belong to it. Move or delete linked products first.`
        );
      }
    }

    const now = new Date();
    await prisma.$transaction(async (tx) => {
      await tx.subcategory.updateMany({
        where: { categoryId: id, deletedAt: null },
        data: { deletedAt: now, isActive: false },
      });
      await tx.category.update({
        where: { id },
        data: { deletedAt: now, isActive: false },
      });
    });

    const before = serializeCategory(existing);
    deleteCachedImage(`category:${before.id}`);
    invalidateCategoryCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'DELETE',
      resource: 'categories',
      resourceId: before.id,
      payloadBefore: before,
    });

    return sendSuccess(res, 200, 'Category deleted successfully.', { id: before.id });
  } catch (err) {
    console.error('deleteCategory error:', err);
    return sendError(res, 500, 'Failed to delete category.');
  }
}

// =========================================================================
// ADMIN SUBCATEGORIES CRUD
// =========================================================================

export async function listAdminSubcategories(req, res) {
  try {
    const prisma = getPrisma();
    const { categoryId, isActive, search } = req.query;

    const where = { deletedAt: null, category: { deletedAt: null } };
    if (categoryId && /^[1-9]\d{0,17}$/.test(String(categoryId))) {
      where.categoryId = BigInt(categoryId);
    }
    if (isActive === 'true' || isActive === 'false') where.isActive = isActive === 'true';
    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q } },
        { slug: { contains: q } },
        { code: { contains: q } },
        { implementType: { contains: q } },
      ];
    }

    const [rows, productCounts] = await Promise.all([
      prisma.subcategory.findMany({
        where,
        select: {
          ...subcategoryMetadataSelect,
          category: { select: { name: true } },
        },
        orderBy: [{ categoryId: 'asc' }, { sortOrder: 'asc' }, { id: 'asc' }],
      }),
      loadCatalogProductCounts(prisma),
    ]);

    return sendSuccess(
      res,
      200,
      'Subcategories fetched successfully.',
      rows.map((r) => serializeSubcategory(r, r.category?.name ?? null, productCounts))
    );
  } catch (err) {
    console.error('listAdminSubcategories error:', err);
    return sendError(res, 500, 'Failed to fetch subcategories.');
  }
}

export async function getAdminSubcategoryById(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const [row, productCounts] = await Promise.all([
      prisma.subcategory.findFirst({
        where: { id, deletedAt: null },
        select: {
          ...subcategoryMetadataSelect,
          category: { select: { name: true } },
        },
      }),
      loadCatalogProductCounts(prisma),
    ]);
    if (!row) return sendError(res, 404, 'Subcategory not found.');
    return sendSuccess(
      res,
      200,
      'Subcategory fetched successfully.',
      serializeSubcategory(row, row.category?.name ?? null, productCounts)
    );
  } catch (err) {
    console.error('getAdminSubcategoryById error:', err);
    return sendError(res, 500, 'Failed to fetch subcategory.');
  }
}

export async function createSubcategory(req, res) {
  try {
    const prisma = getPrisma();
    const body = req.body;
    const parentId = BigInt(body.categoryId);

    const parent = await prisma.category.findFirst({
      where: { id: parentId, deletedAt: null },
      select: { id: true, name: true },
    });
    if (!parent) return sendError(res, 404, 'Parent category not found.');

    const img = resolveOptionalImageFields(body);
    if (!img.ok) return sendError(res, 422, img.error);

    const slug = body.slug || slugify(body.name, 'subcategory');
    const code = body.code ? body.code.toUpperCase() : null;

    const created = await prisma.subcategory.create({
      data: {
        categoryId: parentId,
        name: body.name,
        slug,
        code,
        description: body.description ?? null,
        implementType: body.implementType ?? null,
        minHPRange: body.minHPRange ?? null,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
        ...img.fields,
      },
      select: subcategoryMetadataSelect,
    });

    const serialized = serializeSubcategory(created, parent.name);
    invalidateCategoryCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'CREATE',
      resource: 'subcategories',
      resourceId: serialized.id,
      payloadAfter: serialized,
    });

    return sendSuccess(res, 201, 'Subcategory created successfully.', serialized);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A subcategory with this name, slug, or code already exists.');
    }
    console.error('createSubcategory error:', err);
    return sendError(res, 500, 'Failed to create subcategory.');
  }
}

export async function updateSubcategory(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const existing = await prisma.subcategory.findFirst({
      where: { id, deletedAt: null },
      select: {
        ...subcategoryMetadataSelect,
        category: { select: { name: true } },
      },
    });
    if (!existing) return sendError(res, 404, 'Subcategory not found.');

    let parentName = existing.category?.name ?? null;
    const updateData = {};
    if (body.categoryId !== undefined) {
      const parentId = BigInt(body.categoryId);
      const parent = await prisma.category.findFirst({
        where: { id: parentId, deletedAt: null },
        select: { id: true, name: true },
      });
      if (!parent) return sendError(res, 404, 'Parent category not found.');
      updateData.categoryId = parentId;
      parentName = parent.name;
    }

    const img = resolveOptionalImageFields(body);
    if (!img.ok) return sendError(res, 422, img.error);
    Object.assign(updateData, img.fields);

    if (body.name !== undefined) updateData.name = body.name;
    if (body.slug !== undefined) updateData.slug = body.slug;
    if (body.code !== undefined) updateData.code = body.code ? body.code.toUpperCase() : null;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.implementType !== undefined) updateData.implementType = body.implementType;
    if (body.minHPRange !== undefined) updateData.minHPRange = body.minHPRange;
    if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;

    const updated = await prisma.subcategory.update({
      where: { id },
      data: updateData,
      select: subcategoryMetadataSelect,
    });

    const before = serializeSubcategory(existing, existing.category?.name ?? null);
    const after = serializeSubcategory(updated, parentName);
    deleteCachedImage(`subcategory:${after.id}`);
    invalidateCategoryCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'subcategories',
      resourceId: after.id,
      payloadBefore: before,
      payloadAfter: after,
    });

    return sendSuccess(res, 200, 'Subcategory updated successfully.', after);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A subcategory with this name, slug, or code already exists.');
    }
    console.error('updateSubcategory error:', err);
    return sendError(res, 500, 'Failed to update subcategory.');
  }
}

export async function deleteSubcategory(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const existing = await prisma.subcategory.findFirst({
      where: { id, deletedAt: null },
      select: subcategoryMetadataSelect,
    });
    if (!existing) return sendError(res, 404, 'Subcategory not found.');

    if (typeof prisma.product?.count === 'function') {
      const linkedProducts = await prisma.product.count({
        where: { subcategoryId: id, deletedAt: null },
      });
      if (linkedProducts > 0) {
        return sendError(
          res,
          409,
          `Cannot delete subcategory while ${linkedProducts} product(s) belong to it. Move or delete linked products first.`
        );
      }
    }

    await prisma.subcategory.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    const before = serializeSubcategory(existing);
    deleteCachedImage(`subcategory:${before.id}`);
    invalidateCategoryCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'DELETE',
      resource: 'subcategories',
      resourceId: before.id,
      payloadBefore: before,
    });

    return sendSuccess(res, 200, 'Subcategory deleted successfully.', { id: before.id });
  } catch (err) {
    console.error('deleteSubcategory error:', err);
    return sendError(res, 500, 'Failed to delete subcategory.');
  }
}

// =========================================================================
// PUBLIC / MOBILE APP CATEGORIES (API-C018)
// =========================================================================

export async function listPublicCategories(req, res) {
  try {
    const prisma = getPrisma();
    const where = { deletedAt: null, isActive: true };
    if (req.query.featured === 'true') {
      where.isFeatured = true;
    }
    if (req.query.brandId && /^[1-9]\d{0,17}$/.test(String(req.query.brandId))) {
      where.brandId = BigInt(req.query.brandId);
    }

    const [rows, productCounts] = await Promise.all([
      prisma.category.findMany({
        where,
        select: {
          ...categoryMetadataSelect,
          subcategories: {
            where: { deletedAt: null, isActive: true },
            select: subcategoryMetadataSelect,
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      loadCatalogProductCounts(prisma, { activeOnly: true }),
    ]);

    return sendSuccess(
      res,
      200,
      'Active categories fetched successfully.',
      rows.map((r) => serializeCategory(r, { includeSubcategories: true, productCounts }))
    );
  } catch (err) {
    console.error('listPublicCategories error:', err);
    return sendError(res, 500, 'Failed to fetch active categories.');
  }
}

export async function getPublicCategorySubcategories(req, res) {
  try {
    const prisma = getPrisma();
    const raw = String(req.params.slugOrId || '').trim();
    if (!raw) return sendError(res, 404, 'Category not found.');

    const where = /^[1-9]\d{0,17}$/.test(raw)
      ? { id: BigInt(raw), deletedAt: null, isActive: true }
      : { slug: raw.toLowerCase(), deletedAt: null, isActive: true };

    const [row, productCounts] = await Promise.all([
      prisma.category.findFirst({
        where,
        select: {
          ...categoryMetadataSelect,
          subcategories: {
            where: { deletedAt: null, isActive: true },
            select: subcategoryMetadataSelect,
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          },
        },
      }),
      loadCatalogProductCounts(prisma, { activeOnly: true }),
    ]);

    if (!row) return sendError(res, 404, 'Category not found.');
    return sendSuccess(
      res,
      200,
      'Category subcategories fetched successfully.',
      serializeCategory(row, { includeSubcategories: true, productCounts })
    );
  } catch (err) {
    console.error('getPublicCategorySubcategories error:', err);
    return sendError(res, 500, 'Failed to fetch subcategories.');
  }
}

export async function streamImageRow(res, row, etagPrefix, notFoundLabel, req = null) {
  if (!row || !row.imageData || !row.imageMime) {
    return sendError(res, 404, `${notFoundLabel} image not found.`);
  }
  const buffer = Buffer.isBuffer(row.imageData) ? row.imageData : Buffer.from(row.imageData);
  const etag = `"${etagPrefix}-${row.id}-${row.updatedAt ? new Date(row.updatedAt).getTime() : buffer.length}"`;
  return sendImageResponse(req, res, { buffer, mime: row.imageMime, etag });
}

export async function serveCategoryImage(req, res) {
  try {
    const rawId = req.params.id;
    if (!/^[1-9]\d{0,17}$/.test(String(rawId || ''))) {
      return sendError(res, 404, 'Category image not found.');
    }
    const served = await serveCachedDbImage(req, res, {
      keyPrefix: 'category',
      id: rawId,
      label: 'Category',
      loader: () =>
        getPrisma().category.findFirst({
          where: { id: BigInt(rawId), deletedAt: null },
          select: { id: true, imageData: true, imageMime: true, updatedAt: true },
        }),
    });
    if (!served) return sendError(res, 404, 'Category image not found.');
    return served;
  } catch (err) {
    console.error('serveCategoryImage error:', err);
    return sendError(res, 500, 'Failed to load category image.');
  }
}

export async function serveSubcategoryImage(req, res) {
  try {
    const rawId = req.params.id;
    if (!/^[1-9]\d{0,17}$/.test(String(rawId || ''))) {
      return sendError(res, 404, 'Subcategory image not found.');
    }
    const served = await serveCachedDbImage(req, res, {
      keyPrefix: 'subcategory',
      id: rawId,
      label: 'Subcategory',
      loader: () =>
        getPrisma().subcategory.findFirst({
          where: { id: BigInt(rawId), deletedAt: null },
          select: { id: true, imageData: true, imageMime: true, updatedAt: true },
        }),
    });
    if (!served) return sendError(res, 404, 'Subcategory image not found.');
    return served;
  } catch (err) {
    console.error('serveSubcategoryImage error:', err);
    return sendError(res, 500, 'Failed to load subcategory image.');
  }
}
