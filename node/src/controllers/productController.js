import { Prisma } from '@prisma/client';
import { getPrisma } from '../config/prismaClient.js';
import { machineIdsOf } from '../utils/machineModels.js';
import { loadFitment } from '../services/machineFitment.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { logAudit } from '../services/auditService.js';
import { notifyBackInStock } from '../services/appCatalogService.js';
import { clearSharedCache } from '../middlewares/sharedCache.js';
import { clearHomeCache } from './storefrontHomeController.js';
import { deleteCachedImage, serveCachedDbImage } from '../utils/imageCache.js';
import {
  getActorMeta,
  resolveOptionalImageFields,
  slugify,
  streamImageRow,
} from './categoryController.js';

function invalidateProductCaches() {
  clearSharedCache();
  clearHomeCache();
}

export const productImageMetadataSelect = {
  id: true,
  productId: true,
  imageUrl: true,
  imageMime: true,
  imageWidth: true,
  imageHeight: true,
  imageSizeBytes: true,
  sortOrder: true,
  isPrimary: true,
  createdAt: true,
  updatedAt: true,
};

export const productMetadataSelect = {
  id: true,
  ratingAvg: true,
  ratingCount: true,
  discountPct: true,
  maxPerOrder: true,
  unit: true,
  highlights: true,
  warranty: true,
  isDealOfDay: true,
  dealEndsAt: true,
  codAvailable: true,
  brandId: true,
  brand: { select: { id: true, name: true, slug: true, code: true } },
  categoryId: true,
  category: { select: { id: true, name: true, slug: true, code: true } },
  subcategoryId: true,
  subcategory: { select: { id: true, name: true, slug: true, code: true } },
  sku: true,
  partNumber: true,
  modelCode: true,
  name: true,
  slug: true,
  description: true,
  specifications: true,
  compatibleModels: true,
  hsnCode: true,
  mrp: true,
  sellingPrice: true,
  wholesalePrice: true,
  costPrice: true,
  gstRate: true,
  stockQty: true,
  lowStockThreshold: true,
  weightKg: true,
  lengthCm: true,
  widthCm: true,
  heightCm: true,
  isReturnable: true,
  returnWindowDays: true,
  sortOrder: true,
  isFeatured: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  images: {
    select: productImageMetadataSelect,
    orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
  },
};

function buildSearchText(parts) {
  const joined = parts
    .filter((p) => p != null && String(p).trim() !== '')
    .map((p) => String(p).trim().toLowerCase())
    .join(' ');
  const compact = joined.replace(/\s+/g, '');
  return `${joined} ${compact}`.trim().slice(0, 4000);
}

export function serializeProductImage(img) {
  const numericId = Number(img.id);
  const hasUploadedImage = Boolean(img.imageMime);
  const version = img.updatedAt ? new Date(img.updatedAt).getTime() : Date.now();
  return {
    id: numericId,
    productId: Number(img.productId),
    imageUrl: hasUploadedImage ? `/api/v1/products/images/${numericId}?v=${version}` : img.imageUrl ?? null,
    hasUploadedImage,
    imageMime: img.imageMime ?? null,
    imageWidth: img.imageWidth ?? null,
    imageHeight: img.imageHeight ?? null,
    imageSizeBytes: img.imageSizeBytes ?? null,
    sortOrder: img.sortOrder ?? 0,
    isPrimary: Boolean(img.isPrimary),
  };
}

export function computeDiscountPct(mrp, sellingPrice) {
  const m = Number(mrp);
  const p = Number(sellingPrice);
  return m > 0 && m > p ? Math.round(((m - p) / m) * 10000) / 100 : 0;
}

/** A deal counts only while its end time (if any) is in the future. */
function isLiveDeal(row) {
  return Boolean(row.isDealOfDay) && (!row.dealEndsAt || new Date(row.dealEndsAt) > new Date());
}

function toNum(v) {
  return v == null ? null : Number(v);
}

function computeStockStatus(stockQty, threshold) {
  if (stockQty <= 0) return 'out_of_stock';
  if (stockQty <= threshold) return 'low_stock';
  return 'in_stock';
}

export function serializeProduct(row, { related = undefined, includeWholesale = true } = {}) {
  const numericId = Number(row.id);
  const images = Array.isArray(row.images) ? row.images.map(serializeProductImage) : [];
  const primaryImage = images.find((img) => img.isPrimary) || images[0] || null;
  const mrp = Number(row.mrp);
  const sellingPrice = Number(row.sellingPrice);
  const discountPct = mrp > 0 && mrp > sellingPrice ? Number((((mrp - sellingPrice) / mrp) * 100).toFixed(1)) : 0;
  const stockQty = Number(row.stockQty ?? 0);
  const lowStockThreshold = Number(row.lowStockThreshold ?? 5);

  return {
    id: numericId,
    brandId: row.brandId ? Number(row.brandId) : null,
    brandName: row.brand?.name ?? null,
    brandSlug: row.brand?.slug ?? null,
    categoryId: Number(row.categoryId),
    categoryName: row.category?.name ?? null,
    categorySlug: row.category?.slug ?? null,
    subcategoryId: row.subcategoryId ? Number(row.subcategoryId) : null,
    subcategoryName: row.subcategory?.name ?? null,
    subcategorySlug: row.subcategory?.slug ?? null,
    sku: row.sku,
    partNumber: row.partNumber ?? null,
    modelCode: row.modelCode ?? null,
    name: row.name,
    slug: row.slug,
    description: row.description ?? null,
    specifications: row.specifications ?? null,
    compatibleModels: row.compatibleModels ?? null,
    hsnCode: row.hsnCode ?? null,
    mrp,
    sellingPrice,
    price: sellingPrice,
    discountPct,
    ...(includeWholesale && {
      wholesalePrice: toNum(row.wholesalePrice),
      costPrice: toNum(row.costPrice),
    }),
    gstRate: Number(row.gstRate ?? 18),
    stockQty,
    inStock: stockQty > 0,
    stockStatus: computeStockStatus(stockQty, lowStockThreshold),
    lowStockThreshold,
    weightKg: Number(row.weightKg ?? 1),
    lengthCm: Number(row.lengthCm ?? 10),
    widthCm: Number(row.widthCm ?? 10),
    heightCm: Number(row.heightCm ?? 10),
    isReturnable: Boolean(row.isReturnable),
    returnWindowDays: row.returnWindowDays ?? 7,
    sortOrder: row.sortOrder ?? 0,
    isFeatured: Boolean(row.isFeatured),
    isActive: Boolean(row.isActive),
    rating: { average: Number(row.ratingAvg ?? 0), count: Number(row.ratingCount ?? 0) },
    maxPerOrder: Number(row.maxPerOrder ?? 10),
    unit: row.unit ?? 'Piece',
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    warranty: row.warranty ?? null,
    isDealOfDay: isLiveDeal(row),
    dealEndsAt: row.dealEndsAt ? new Date(row.dealEndsAt).toISOString() : null,
    codAvailable: row.codAvailable !== false,
    compatibleModelIds: machineIdsOf(row),
    imageUrl: primaryImage?.imageUrl ?? null,
    images,
    ...(related !== undefined && { related }),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

/**
 * Validates Brand -> Category -> Subcategory hierarchy integrity.
 * If brandId is omitted and category has a brandId, inherits category's brandId.
 */
async function resolveProductHierarchy(prisma, { brandId, categoryId, subcategoryId }) {
  const category = await prisma.category.findFirst({
    where: { id: BigInt(categoryId), deletedAt: null },
    select: {
      id: true,
      brandId: true,
      name: true,
      brand: { select: { id: true, name: true } },
    },
  });
  if (!category) {
    return { ok: false, status: 404, error: 'Selected category was not found.' };
  }

  let resolvedBrandId = brandId !== undefined ? (brandId === null ? null : BigInt(brandId)) : category.brandId ?? null;
  let resolvedBrandName = category.brand?.name ?? null;

  if (resolvedBrandId !== null) {
    const brand = await prisma.brand.findFirst({
      where: { id: resolvedBrandId, deletedAt: null },
      select: { id: true, name: true },
    });
    if (!brand) {
      return { ok: false, status: 404, error: 'Selected brand was not found.' };
    }
    if (category.brandId !== null && category.brandId !== resolvedBrandId) {
      return {
        ok: false,
        status: 422,
        error: `Category "${category.name}" belongs to a different brand.`,
      };
    }
    resolvedBrandName = brand.name;
  }

  let resolvedSubId = null;
  let resolvedSubName = null;
  if (subcategoryId !== undefined && subcategoryId !== null) {
    const sub = await prisma.subcategory.findFirst({
      where: { id: BigInt(subcategoryId), deletedAt: null },
      select: { id: true, categoryId: true, name: true },
    });
    if (!sub) {
      return { ok: false, status: 404, error: 'Selected sub-category was not found.' };
    }
    if (sub.categoryId !== category.id) {
      return {
        ok: false,
        status: 422,
        error: `Sub-category "${sub.name}" does not belong to category "${category.name}".`,
      };
    }
    resolvedSubId = sub.id;
    resolvedSubName = sub.name;
  }

  return {
    ok: true,
    brandId: resolvedBrandId,
    brandName: resolvedBrandName,
    categoryId: category.id,
    categoryName: category.name,
    subcategoryId: resolvedSubId,
    subcategoryName: resolvedSubName,
  };
}

function collectProductImagePayloads(body) {
  const rawList = [];
  if (Array.isArray(body.images) && body.images.length > 0) {
    rawList.push(...body.images);
  } else if (body.imageDataUrl || body.imageUrl) {
    rawList.push({
      imageDataUrl: body.imageDataUrl,
      imageUrl: body.imageUrl,
      isPrimary: true,
      sortOrder: 0,
    });
  }

  const prepared = [];
  let hasPrimary = false;
  for (let i = 0; i < rawList.length; i += 1) {
    const item = rawList[i];
    const resolved = resolveOptionalImageFields(item);
    if (!resolved.ok) return { ok: false, error: resolved.error };
    if (Object.keys(resolved.fields).length === 0) continue;
    const isPrimary = Boolean(item.isPrimary);
    if (isPrimary) hasPrimary = true;
    prepared.push({
      ...resolved.fields,
      sortOrder: item.sortOrder ?? i,
      isPrimary,
    });
  }

  if (prepared.length > 0 && !hasPrimary) {
    prepared[0].isPrimary = true;
  }
  return { ok: true, items: prepared };
}

// =========================================================================
// ADMIN PRODUCTS CRUD & STOCK / IMAGES
// =========================================================================

export async function listAdminProducts(req, res) {
  try {
    const prisma = getPrisma();
    const {
      brandId,
      categoryId,
      subcategoryId,
      isActive,
      isFeatured,
      stockStatus,
      search,
      sort = 'order',
    } = req.query;

    const where = { deletedAt: null };
    if (brandId && /^[1-9]\d{0,17}$/.test(String(brandId))) where.brandId = BigInt(brandId);
    if (categoryId && /^[1-9]\d{0,17}$/.test(String(categoryId))) where.categoryId = BigInt(categoryId);
    if (subcategoryId && /^[1-9]\d{0,17}$/.test(String(subcategoryId))) where.subcategoryId = BigInt(subcategoryId);
    if (isActive === 'true' || isActive === 'false') where.isActive = isActive === 'true';
    if (isFeatured === 'true' || isFeatured === 'false') where.isFeatured = isFeatured === 'true';

    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q } },
        { sku: { contains: q } },
        { partNumber: { contains: q } },
        { modelCode: { contains: q } },
        { searchText: { contains: q.toLowerCase() } },
      ];
    }

    const orderBy =
      sort === 'newest'
        ? [{ id: 'desc' }]
        : sort === 'price_asc'
          ? [{ sellingPrice: 'asc' }]
          : sort === 'price_desc'
            ? [{ sellingPrice: 'desc' }]
            : sort === 'stock_asc'
              ? [{ stockQty: 'asc' }]
              : sort === 'name'
                ? [{ name: 'asc' }]
                : [{ sortOrder: 'asc' }, { id: 'asc' }];

    let rows = await prisma.product.findMany({
      where,
      select: productMetadataSelect,
      orderBy,
    });

    if (stockStatus && ['in_stock', 'low_stock', 'out_of_stock'].includes(String(stockStatus))) {
      rows = rows.filter(
        (r) => computeStockStatus(Number(r.stockQty ?? 0), Number(r.lowStockThreshold ?? 5)) === stockStatus
      );
    }

    return sendSuccess(res, 200, 'Products fetched successfully.', rows.map((r) => serializeProduct(r)));
  } catch (err) {
    console.error('listAdminProducts error:', err);
    return sendError(res, 500, 'Failed to fetch products.');
  }
}

export async function getAdminProductById(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const row = await prisma.product.findFirst({
      where: { id, deletedAt: null },
      select: productMetadataSelect,
    });
    if (!row) return sendError(res, 404, 'Product not found.');

    return sendSuccess(res, 200, 'Product fetched successfully.', serializeProduct(row));
  } catch (err) {
    console.error('getAdminProductById error:', err);
    return sendError(res, 500, 'Failed to fetch product.');
  }
}

export async function createProduct(req, res) {
  try {
    const prisma = getPrisma();
    const body = req.body;

    const hierarchy = await resolveProductHierarchy(prisma, {
      brandId: body.brandId,
      categoryId: body.categoryId,
      subcategoryId: body.subcategoryId,
    });
    if (!hierarchy.ok) return sendError(res, hierarchy.status, hierarchy.error);

    const imgPrep = collectProductImagePayloads(body);
    if (!imgPrep.ok) return sendError(res, 422, imgPrep.error);

    const slug = body.slug || slugify(`${body.name}-${body.sku}`, 'product');
    const searchText = buildSearchText([
      body.name,
      body.sku,
      body.partNumber,
      body.modelCode,
      body.compatibleModels,
      hierarchy.brandName,
      hierarchy.categoryName,
      hierarchy.subcategoryName,
    ]);

    const created = await prisma.product.create({
      data: {
        brandId: hierarchy.brandId,
        categoryId: hierarchy.categoryId,
        subcategoryId: hierarchy.subcategoryId,
        sku: body.sku,
        partNumber: body.partNumber ?? null,
        modelCode: body.modelCode ?? null,
        name: body.name,
        slug,
        description: body.description ?? null,
        specifications: body.specifications ?? null,
        compatibleModels: body.compatibleModels ?? null,
        searchText,
        hsnCode: body.hsnCode ?? null,
        mrp: body.mrp,
        sellingPrice: body.sellingPrice,
        wholesalePrice: body.wholesalePrice ?? null,
        costPrice: body.costPrice ?? null,
        gstRate: body.gstRate ?? 18,
        stockQty: body.stockQty ?? 0,
        lowStockThreshold: body.lowStockThreshold ?? 5,
        weightKg: body.weightKg ?? 1,
        lengthCm: body.lengthCm ?? 10,
        widthCm: body.widthCm ?? 10,
        heightCm: body.heightCm ?? 10,
        isReturnable: body.isReturnable ?? true,
        returnWindowDays: body.returnWindowDays ?? 7,
        sortOrder: body.sortOrder ?? 0,
        isFeatured: body.isFeatured ?? false,
        isActive: body.isActive ?? true,
        discountPct: computeDiscountPct(body.mrp, body.sellingPrice),
        maxPerOrder: body.maxPerOrder ?? 10,
        unit: body.unit ?? 'Piece',
        highlights: body.highlights ?? undefined,
        warranty: body.warranty ?? null,
        isDealOfDay: body.isDealOfDay ?? false,
        dealEndsAt: body.dealEndsAt ?? null,
        codAvailable: body.codAvailable ?? true,
        ...(imgPrep.items.length > 0 && {
          images: { create: imgPrep.items },
        }),
      },
      select: productMetadataSelect,
    });

    if ((body.stockQty ?? 0) > 0 && prisma.stockMovement?.create) {
      const actor = getActorMeta(req);
      await prisma.stockMovement.create({
        data: {
          productId: created.id,
          movementType: 'STOCK_IN',
          quantityChange: body.stockQty,
          balanceBefore: 0,
          balanceAfter: body.stockQty,
          reason: 'Initial opening stock on product creation',
          createdByType: actor.actorType,
          createdById: actor.actorId ? BigInt(actor.actorId) : null,
        },
      });
    }

    const serialized = serializeProduct(created);
    invalidateProductCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'CREATE',
      resource: 'products',
      resourceId: serialized.id,
      payloadAfter: serialized,
    });

    return sendSuccess(res, 201, 'Product created successfully.', serialized);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A product with this SKU or slug already exists.');
    }
    console.error('createProduct error:', err);
    return sendError(res, 500, 'Failed to create product.');
  }
}

export async function updateProduct(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const existing = await prisma.product.findFirst({
      where: { id, deletedAt: null },
      select: productMetadataSelect,
    });
    if (!existing) return sendError(res, 404, 'Product not found.');

    const effectiveMrp = body.mrp !== undefined ? Number(body.mrp) : Number(existing.mrp);
    const effectiveSelling =
      body.sellingPrice !== undefined ? Number(body.sellingPrice) : Number(existing.sellingPrice);
    if (effectiveSelling > effectiveMrp) {
      return sendError(res, 422, 'Selling price cannot exceed MRP.');
    }

    const nextCategoryId = body.categoryId !== undefined ? body.categoryId : Number(existing.categoryId);
    const nextBrandId =
      body.brandId !== undefined ? body.brandId : existing.brandId ? Number(existing.brandId) : null;
    const nextSubId =
      body.subcategoryId !== undefined
        ? body.subcategoryId
        : existing.subcategoryId
          ? Number(existing.subcategoryId)
          : null;

    const hierarchy = await resolveProductHierarchy(prisma, {
      brandId: nextBrandId,
      categoryId: nextCategoryId,
      subcategoryId: nextSubId,
    });
    if (!hierarchy.ok) return sendError(res, hierarchy.status, hierarchy.error);

    const updateData = {
      brandId: hierarchy.brandId,
      categoryId: hierarchy.categoryId,
      subcategoryId: hierarchy.subcategoryId,
    };

    const directFields = [
      'sku',
      'partNumber',
      'modelCode',
      'name',
      'slug',
      'description',
      'specifications',
      'compatibleModels',
      'hsnCode',
      'mrp',
      'sellingPrice',
      'wholesalePrice',
      'costPrice',
      'gstRate',
      'lowStockThreshold',
      'weightKg',
      'lengthCm',
      'widthCm',
      'heightCm',
      'isReturnable',
      'returnWindowDays',
      'sortOrder',
      'isFeatured',
      'isActive',
      'maxPerOrder',
      'unit',
      'warranty',
      'isDealOfDay',
      'dealEndsAt',
      'codAvailable',
    ];
    for (const key of directFields) {
      if (body[key] !== undefined) updateData[key] = body[key];
    }
    if (body.highlights !== undefined) updateData.highlights = body.highlights ?? Prisma.DbNull;
    if (body.mrp !== undefined || body.sellingPrice !== undefined) {
      updateData.discountPct = computeDiscountPct(effectiveMrp, effectiveSelling);
    }

    updateData.searchText = buildSearchText([
      updateData.name ?? existing.name,
      updateData.sku ?? existing.sku,
      updateData.partNumber !== undefined ? updateData.partNumber : existing.partNumber,
      updateData.modelCode !== undefined ? updateData.modelCode : existing.modelCode,
      updateData.compatibleModels !== undefined ? updateData.compatibleModels : existing.compatibleModels,
      hierarchy.brandName,
      hierarchy.categoryName,
      hierarchy.subcategoryName,
    ]);

    if (body.imageDataUrl || body.imageUrl) {
      const resolvedImg = resolveOptionalImageFields({
        imageDataUrl: body.imageDataUrl,
        imageUrl: body.imageUrl,
      });
      if (!resolvedImg.ok) return sendError(res, 422, resolvedImg.error);

      if (Object.keys(resolvedImg.fields).length > 0 && prisma.productImage) {
        await prisma.productImage.updateMany({
          where: { productId: id, isPrimary: true },
          data: { isPrimary: false },
        });
        await prisma.productImage.create({
          data: {
            productId: id,
            ...resolvedImg.fields,
            isPrimary: true,
            sortOrder: 0,
          },
        });
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      select: productMetadataSelect,
    });

    const before = serializeProduct(existing);
    const after = serializeProduct(updated);
    invalidateProductCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'products',
      resourceId: after.id,
      payloadBefore: before,
      payloadAfter: after,
    });

    return sendSuccess(res, 200, 'Product updated successfully.', after);
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, 409, 'A product with this SKU or slug already exists.');
    }
    console.error('updateProduct error:', err);
    return sendError(res, 500, 'Failed to update product.');
  }
}

export async function adjustProductStock(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const { delta, reason, reference } = req.body;
    const actor = getActorMeta(req);

    const runTx = typeof prisma.$transaction === 'function'
      ? (fn) => prisma.$transaction(fn)
      : (fn) => fn(prisma);

    const txOutcome = await runTx(async (tx) => {
      if (typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT id FROM products WHERE id = ${id} FOR UPDATE`;
      }
      const existing = await tx.product.findFirst({
        where: { id, deletedAt: null },
        select: { id: true, name: true, sku: true, stockQty: true, lowStockThreshold: true },
      });
      if (!existing) return { errorStatus: 404, errorMessage: 'Product not found.' };

      const balanceBefore = Number(existing.stockQty ?? 0);
      const balanceAfter = balanceBefore + Number(delta);
      if (balanceAfter < 0) {
        return {
          errorStatus: 422,
          errorMessage: `Insufficient stock. Current stock is ${balanceBefore}, cannot adjust by ${delta}.`,
        };
      }

      const updated = await tx.product.update({
        where: { id },
        data: { stockQty: balanceAfter },
        select: productMetadataSelect,
      });

      if (tx.stockMovement?.create) {
        await tx.stockMovement.create({
          data: {
            productId: id,
            movementType: delta > 0 ? 'STOCK_IN' : 'ADJUSTMENT',
            quantityChange: delta,
            balanceBefore,
            balanceAfter,
            reason,
            reference: reference ?? null,
            createdByType: actor.actorType,
            createdById: actor.actorId ? BigInt(actor.actorId) : null,
          },
        });
      }

      return { balanceBefore, balanceAfter, updated };
    });

    if (txOutcome.errorStatus) {
      return sendError(res, txOutcome.errorStatus, txOutcome.errorMessage);
    }

    const after = serializeProduct(txOutcome.updated);
    await logAudit({
      ...actor,
      action: 'UPDATE',
      resource: 'products',
      resourceId: after.id,
      payloadBefore: { stockQty: txOutcome.balanceBefore },
      payloadAfter: { stockQty: txOutcome.balanceAfter, delta, reason, reference: reference ?? null },
    });

    if (txOutcome.balanceBefore <= 0 && txOutcome.balanceAfter > 0) {
      notifyBackInStock(id); // mobile app "Notify me" subscribers; runs in background
    }

    return sendSuccess(res, 200, 'Product stock adjusted successfully.', after);
  } catch (err) {
    console.error('adjustProductStock error:', err);
    return sendError(res, 500, 'Failed to adjust product stock.');
  }
}

export async function addProductImage(req, res) {
  try {
    const prisma = getPrisma();
    const productId = BigInt(req.params.id);
    const product = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
      select: { id: true, images: { select: { id: true } } },
    });
    if (!product) return sendError(res, 404, 'Product not found.');
    if ((product.images?.length ?? 0) >= 8) {
      return sendError(res, 422, 'Maximum 8 images allowed per product.');
    }

    const img = resolveOptionalImageFields(req.body);
    if (!img.ok) return sendError(res, 422, img.error);
    if (Object.keys(img.fields).length === 0) {
      return sendError(res, 422, 'Provide a valid 1:1 square imageDataUrl or imageUrl.');
    }

    const isPrimary = req.body.isPrimary || (product.images?.length ?? 0) === 0;
    if (isPrimary) {
      await prisma.productImage.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const created = await prisma.productImage.create({
      data: {
        productId,
        ...img.fields,
        sortOrder: req.body.sortOrder ?? (product.images?.length ?? 0),
        isPrimary,
      },
      select: productImageMetadataSelect,
    });

    return sendSuccess(res, 201, 'Product image added successfully.', serializeProductImage(created));
  } catch (err) {
    console.error('addProductImage error:', err);
    return sendError(res, 500, 'Failed to upload product image.');
  }
}

export async function deleteProductImage(req, res) {
  try {
    const prisma = getPrisma();
    const productId = BigInt(req.params.id);
    const imageId = BigInt(req.params.imageId);

    const existing = await prisma.productImage.findFirst({
      where: { id: imageId, productId },
      select: { id: true, isPrimary: true },
    });
    if (!existing) return sendError(res, 404, 'Product image not found.');

    await prisma.productImage.delete({ where: { id: imageId } });
    deleteCachedImage(`product-image:${String(imageId)}`);
    invalidateProductCaches();

    if (existing.isPrimary) {
      const nextImg = await prisma.productImage.findFirst({
        where: { productId },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        select: { id: true },
      });
      if (nextImg) {
        await prisma.productImage.update({
          where: { id: nextImg.id },
          data: { isPrimary: true },
        });
      }
    }

    return sendSuccess(res, 200, 'Product image deleted successfully.', { id: Number(imageId) });
  } catch (err) {
    console.error('deleteProductImage error:', err);
    return sendError(res, 500, 'Failed to delete product image.');
  }
}

export async function reorderProductImages(req, res) {
  try {
    const prisma = getPrisma();
    const productId = BigInt(req.params.id);
    const product = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
      select: { id: true },
    });
    if (!product) return sendError(res, 404, 'Product not found.');

    const { imageIds } = req.body;
    for (let i = 0; i < imageIds.length; i += 1) {
      await prisma.productImage.updateMany({
        where: { id: BigInt(imageIds[i]), productId },
        data: { sortOrder: i, isPrimary: i === 0 },
      });
    }

    const updated = await prisma.productImage.findMany({
      where: { productId },
      select: productImageMetadataSelect,
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });

    return sendSuccess(
      res,
      200,
      'Product images reordered successfully.',
      updated.map(serializeProductImage)
    );
  } catch (err) {
    console.error('reorderProductImages error:', err);
    return sendError(res, 500, 'Failed to reorder product images.');
  }
}

export async function deleteProduct(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const existing = await prisma.product.findFirst({
      where: { id, deletedAt: null },
      select: productMetadataSelect,
    });
    if (!existing) return sendError(res, 404, 'Product not found.');

    await prisma.product.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    const before = serializeProduct(existing);
    invalidateProductCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'DELETE',
      resource: 'products',
      resourceId: before.id,
      payloadBefore: before,
    });

    return sendSuccess(res, 200, 'Product deleted successfully.', { id: before.id });
  } catch (err) {
    console.error('deleteProduct error:', err);
    return sendError(res, 500, 'Failed to delete product.');
  }
}

// =========================================================================
// PUBLIC / MOBILE APP PRODUCTS APIs (API-C020 & API-C021)
// =========================================================================

export async function listPublicProducts(req, res) {
  try {
    const prisma = getPrisma();
    const {
      q,
      brandId,
      categoryId,
      subcategoryId,
      minPrice,
      maxPrice,
      inStock,
      featured,
      brandIds,
      machine,
      machineId,
      dealsOnly,
      minRating,
      minDiscount,
      sort = 'relevance',
      page = '1',
      limit = '20',
    } = req.query;

    const pageNum = Math.max(1, Number.parseInt(String(page), 10) || 1);
    const limitNum = Math.min(50, Math.max(1, Number.parseInt(String(limit), 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const where = { deletedAt: null, isActive: true };
    if (brandId && /^[1-9]\d{0,17}$/.test(String(brandId))) where.brandId = BigInt(brandId);
    // App filter sheet: several brands at once (?brandIds=1,4,7)
    const brandList = String(brandIds ?? '')
      .split(',')
      .map((b) => b.trim())
      .filter((b) => /^[1-9]\d{0,17}$/.test(b))
      .slice(0, 20);
    if (brandList.length > 0) where.brandId = { in: brandList.map((b) => BigInt(b)) };
    if (categoryId && /^[1-9]\d{0,17}$/.test(String(categoryId))) where.categoryId = BigInt(categoryId);
    if (subcategoryId && /^[1-9]\d{0,17}$/.test(String(subcategoryId))) where.subcategoryId = BigInt(subcategoryId);
    if (featured === 'true') where.isFeatured = true;
    if (inStock === 'true') where.stockQty = { gt: 0 };
    const machineInput = String(machineId || machine || '').trim().slice(0, 80);
    const fitment = await loadFitment(prisma);
    if (machineInput) where.AND = [await fitment.productFilter(machineInput)];
    if (dealsOnly === 'true') {
      where.isDealOfDay = true;
      where.AND = [...(where.AND ?? []), { OR: [{ dealEndsAt: null }, { dealEndsAt: { gt: new Date() } }] }];
    }
    const minRatingNum = Number(minRating);
    if (Number.isFinite(minRatingNum) && minRatingNum > 0) where.ratingAvg = { gte: Math.min(5, minRatingNum) };
    const minDiscountNum = Number(minDiscount);
    if (Number.isFinite(minDiscountNum) && minDiscountNum > 0) where.discountPct = { gte: Math.min(100, minDiscountNum) };

    const minP = minPrice !== undefined && minPrice !== '' ? Number(minPrice) : NaN;
    const maxP = maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : NaN;
    if (Number.isFinite(minP) || Number.isFinite(maxP)) {
      where.sellingPrice = {};
      if (Number.isFinite(minP)) where.sellingPrice.gte = minP;
      if (Number.isFinite(maxP)) where.sellingPrice.lte = maxP;
    }

    if (q && String(q).trim()) {
      const cleaned = String(q).trim().slice(0, 100).toLowerCase();
      const spaceFree = cleaned.replace(/\s+/g, '');
      where.OR = [
        { searchText: { contains: cleaned } },
        { searchText: { contains: spaceFree } },
        { name: { contains: String(q).trim().slice(0, 100) } },
        { sku: { contains: String(q).trim().slice(0, 60) } },
      ];
    }

    const orderBy =
      sort === 'price_asc'
        ? [{ sellingPrice: 'asc' }, { id: 'asc' }]
        : sort === 'price_desc'
          ? [{ sellingPrice: 'desc' }, { id: 'desc' }]
          : sort === 'newest'
            ? [{ id: 'desc' }]
            : sort === 'rating'
              ? [{ ratingAvg: 'desc' }, { ratingCount: 'desc' }, { id: 'asc' }]
              : sort === 'discount'
                ? [{ discountPct: 'desc' }, { id: 'asc' }]
              : [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }];

    const [total, rows] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        select: productMetadataSelect,
        orderBy,
        skip,
        take: limitNum,
      }),
    ]);

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Active products fetched successfully.',
      data: rows.map((r) => ({ ...serializeProduct(r, { includeWholesale: false }), ...fitment.fields(r) })),
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    console.error('listPublicProducts error:', err);
    return sendError(res, 500, 'Failed to fetch products.');
  }
}

export async function getPublicProductDetail(req, res) {
  try {
    const prisma = getPrisma();
    const raw = String(req.params.slugOrId || '').trim();
    if (!raw) return sendError(res, 404, 'Product not found.');

    const where = /^[1-9]\d{0,17}$/.test(raw)
      ? { id: BigInt(raw), deletedAt: null, isActive: true }
      : { slug: raw.toLowerCase(), deletedAt: null, isActive: true };

    const row = await prisma.product.findFirst({
      where,
      select: productMetadataSelect,
    });
    if (!row) return sendError(res, 404, 'Product not found.');

    const baseRelatedWhere = {
      deletedAt: null,
      isActive: true,
      id: { not: row.id },
    };
    const relatedOrderBy = [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }];
    const relatedRows = await prisma.product.findMany({
      where: {
        ...baseRelatedWhere,
        ...(row.subcategoryId ? { subcategoryId: row.subcategoryId } : { categoryId: row.categoryId }),
      },
      select: productMetadataSelect,
      orderBy: relatedOrderBy,
      take: 6,
    });

    if (relatedRows.length < 6) {
      const seenIds = new Set([String(row.id), ...relatedRows.map((r) => String(r.id))]);
      const appendUnique = (candidates) => {
        for (const item of candidates) {
          if (relatedRows.length >= 6) break;
          const key = String(item.id);
          if (!seenIds.has(key)) {
            seenIds.add(key);
            relatedRows.push(item);
          }
        }
      };
      if (row.subcategoryId && row.categoryId) {
        const sameCategory = await prisma.product.findMany({
          where: { ...baseRelatedWhere, categoryId: row.categoryId },
          select: productMetadataSelect,
          orderBy: relatedOrderBy,
          take: 6,
        });
        appendUnique(sameCategory);
      }
      if (relatedRows.length < 6) {
        const fallback = await prisma.product.findMany({
          where: baseRelatedWhere,
          select: productMetadataSelect,
          orderBy: relatedOrderBy,
          take: 6,
        });
        appendUnique(fallback);
      }
    }

    const fitment = await loadFitment(prisma);
    const related = relatedRows.map((r) => ({ ...serializeProduct(r, { includeWholesale: false }), ...fitment.fields(r) }));
    return sendSuccess(
      res,
      200,
      'Product detail fetched successfully.',
      { ...serializeProduct(row, { related, includeWholesale: false }), ...fitment.fields(row) }
    );
  } catch (err) {
    console.error('getPublicProductDetail error:', err);
    return sendError(res, 500, 'Failed to fetch product detail.');
  }
}

export async function serveProductImage(req, res) {
  try {
    const rawId = req.params.imageId;
    if (!/^[1-9]\d{0,17}$/.test(String(rawId || ''))) {
      return sendError(res, 404, 'Product image not found.');
    }
    const served = await serveCachedDbImage(req, res, {
      keyPrefix: 'product-image',
      id: rawId,
      label: 'Product',
      loader: () =>
        getPrisma().productImage.findFirst({
          where: { id: BigInt(rawId), product: { deletedAt: null } },
          select: { id: true, imageData: true, imageMime: true, updatedAt: true },
        }),
    });
    if (!served) return sendError(res, 404, 'Product image not found.');
    return served;
  } catch (err) {
    console.error('serveProductImage error:', err);
    return sendError(res, 500, 'Failed to load product image.');
  }
}
