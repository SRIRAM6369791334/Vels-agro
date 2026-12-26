import { getPrisma } from '../config/prismaClient.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { logAudit } from '../services/auditService.js';
import {
  MAX_BANNER_SIZE_BYTES,
  REQUIRED_BANNER_HEIGHT,
  REQUIRED_BANNER_WIDTH,
  validateBannerDataUrl,
} from '../utils/bannerImage.js';
import { BANNER_PLACEMENTS, resolveBannerDeepLink } from '../utils/bannerDeepLink.js';
import { clearSharedCache } from '../middlewares/sharedCache.js';
import { clearHomeCache } from './storefrontHomeController.js';

function invalidateBannerCaches() {
  clearSharedCache();
  clearHomeCache();
}

export const bannerMetadataSelect = {
  id: true,
  title: true,
  subtitle: true,
  badgeText: true,
  placement: true,
  imageUrl: true,
  imageMime: true,
  imageWidth: true,
  imageHeight: true,
  imageSizeBytes: true,
  buttonText: true,
  linkType: true,
  linkTargetId: true,
  deepLink: true,
  sortOrder: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export function serializeBanner(row) {
  const numericId = Number(row.id);
  const hasUploadedImage = Boolean(row.imageMime);
  const version = row.updatedAt ? new Date(row.updatedAt).getTime() : Date.now();

  return {
    id: numericId,
    title: row.title,
    subtitle: row.subtitle ?? null,
    badgeText: row.badgeText ?? null,
    placement: row.placement,
    imageUrl: hasUploadedImage ? `/api/v1/banners/${numericId}/image?v=${version}` : row.imageUrl ?? null,
    hasUploadedImage,
    imageMime: row.imageMime ?? null,
    imageWidth: row.imageWidth,
    imageHeight: row.imageHeight,
    imageSizeBytes: row.imageSizeBytes ?? null,
    buttonText: row.buttonText ?? null,
    cta: row.buttonText ?? null, // app PromoBanner.cta
    linkType: row.linkType,
    linkTargetId: row.linkTargetId ?? null,
    deepLink: row.deepLink ?? null,
    sortOrder: row.sortOrder,
    isActive: Boolean(row.isActive),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

function validateExternalImageInput({ imageUrl, imageWidth, imageHeight, imageSizeBytes }) {
  if (!imageUrl) {
    return { ok: false, error: 'Banner image is required.' };
  }
  if (imageWidth !== REQUIRED_BANNER_WIDTH || imageHeight !== REQUIRED_BANNER_HEIGHT) {
    return {
      ok: false,
      error: `Banner image dimensions must be exactly ${REQUIRED_BANNER_WIDTH}×${REQUIRED_BANNER_HEIGHT} px.`,
    };
  }
  if (imageSizeBytes !== undefined && imageSizeBytes > MAX_BANNER_SIZE_BYTES) {
    return { ok: false, error: 'Banner image size must be 5 MB or less.' };
  }
  return {
    ok: true,
    imageUrl,
    imageData: null,
    imageMime: null,
    imageWidth: REQUIRED_BANNER_WIDTH,
    imageHeight: REQUIRED_BANNER_HEIGHT,
    imageSizeBytes: imageSizeBytes ?? null,
  };
}

function getActorMeta(req) {
  return {
    actorType: req.user?.user_type || 'SYSTEM',
    actorId: req.user?.id ?? null,
    ipAddress: req.ip || null,
    userAgent: req.get('user-agent') || null,
  };
}

export async function listAdminBanners(req, res) {
  try {
    const prisma = getPrisma();
    const { placement, isActive, search } = req.query;

    const where = { deletedAt: null };
    if (placement && BANNER_PLACEMENTS.includes(String(placement).toUpperCase())) {
      where.placement = String(placement).toUpperCase();
    }
    if (isActive === 'true' || isActive === 'false') {
      where.isActive = isActive === 'true';
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q } },
        { subtitle: { contains: q } },
        { buttonText: { contains: q } },
        { deepLink: { contains: q } },
        { linkTargetId: { contains: q } },
      ];
    }

    const rows = await prisma.banner.findMany({
      where,
      select: bannerMetadataSelect,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    return sendSuccess(res, 200, 'Banners fetched successfully.', rows.map(serializeBanner));
  } catch (err) {
    console.error('listAdminBanners error:', err);
    return sendError(res, 500, 'Failed to fetch banners.');
  }
}

export async function getAdminBannerById(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const row = await prisma.banner.findFirst({
      where: { id, deletedAt: null },
      select: bannerMetadataSelect,
    });

    if (!row) {
      return sendError(res, 404, 'Banner not found.');
    }

    return sendSuccess(res, 200, 'Banner fetched successfully.', serializeBanner(row));
  } catch (err) {
    console.error('getAdminBannerById error:', err);
    return sendError(res, 500, 'Failed to fetch banner.');
  }
}

export async function createBanner(req, res) {
  try {
    const prisma = getPrisma();
    const body = req.body;

    let imageFields;
    if (body.imageDataUrl) {
      const check = validateBannerDataUrl(body.imageDataUrl);
      if (!check.ok) {
        return sendError(res, 422, check.error);
      }
      imageFields = {
        imageUrl: null,
        imageData: check.buffer,
        imageMime: check.mime,
        imageWidth: check.width,
        imageHeight: check.height,
        imageSizeBytes: check.sizeBytes,
      };
    } else {
      const extCheck = validateExternalImageInput(body);
      if (!extCheck.ok) {
        return sendError(res, 422, extCheck.error);
      }
      imageFields = {
        imageUrl: extCheck.imageUrl,
        imageData: null,
        imageMime: null,
        imageWidth: extCheck.imageWidth,
        imageHeight: extCheck.imageHeight,
        imageSizeBytes: extCheck.imageSizeBytes,
      };
    }

    const linkResult = resolveBannerDeepLink({
      linkType: body.linkType,
      linkTargetId: body.linkTargetId,
      deepLink: body.deepLink,
    });
    if (!linkResult.ok) {
      return sendError(res, 422, linkResult.error);
    }

    const created = await prisma.banner.create({
      data: {
        title: body.title,
        subtitle: body.subtitle ?? null,
        badgeText: body.badgeText ?? null,
        placement: body.placement,
        buttonText: body.buttonText ?? null,
        linkType: linkResult.linkType,
        linkTargetId: linkResult.linkTargetId,
        deepLink: linkResult.deepLink,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
        ...imageFields,
      },
      select: bannerMetadataSelect,
    });

    const serialized = serializeBanner(created);
    invalidateBannerCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'CREATE',
      resource: 'banners',
      resourceId: serialized.id,
      payloadAfter: serialized,
    });

    return sendSuccess(res, 201, 'Banner created successfully.', serialized);
  } catch (err) {
    console.error('createBanner error:', err);
    return sendError(res, 500, 'Failed to create banner.');
  }
}

export async function updateBanner(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const existing = await prisma.banner.findFirst({
      where: { id, deletedAt: null },
      select: bannerMetadataSelect,
    });

    if (!existing) {
      return sendError(res, 404, 'Banner not found.');
    }

    const updateData = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.subtitle !== undefined) updateData.subtitle = body.subtitle;
    if (body.badgeText !== undefined) updateData.badgeText = body.badgeText;
    if (body.placement !== undefined) updateData.placement = body.placement;
    if (body.buttonText !== undefined) updateData.buttonText = body.buttonText;
    if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;

    if (body.imageDataUrl) {
      const check = validateBannerDataUrl(body.imageDataUrl);
      if (!check.ok) {
        return sendError(res, 422, check.error);
      }
      updateData.imageUrl = null;
      updateData.imageData = check.buffer;
      updateData.imageMime = check.mime;
      updateData.imageWidth = check.width;
      updateData.imageHeight = check.height;
      updateData.imageSizeBytes = check.sizeBytes;
    } else if (body.imageUrl !== undefined && body.imageUrl !== null) {
      const extCheck = validateExternalImageInput(body);
      if (!extCheck.ok) {
        return sendError(res, 422, extCheck.error);
      }
      updateData.imageUrl = extCheck.imageUrl;
      updateData.imageData = null;
      updateData.imageMime = null;
      updateData.imageWidth = extCheck.imageWidth;
      updateData.imageHeight = extCheck.imageHeight;
      updateData.imageSizeBytes = extCheck.imageSizeBytes;
    }

    const linkChanged =
      body.linkType !== undefined ||
      body.linkTargetId !== undefined ||
      body.deepLink !== undefined;

    if (linkChanged) {
      const nextLinkType = body.linkType !== undefined ? body.linkType : existing.linkType;
      const nextTargetId =
        body.linkTargetId !== undefined
          ? body.linkTargetId
          : body.linkType !== undefined && body.linkType !== existing.linkType
            ? null
            : existing.linkTargetId;
      const nextDeepLink =
        body.deepLink !== undefined
          ? body.deepLink
          : body.linkType !== undefined || body.linkTargetId !== undefined
            ? null
            : existing.deepLink;

      const linkResult = resolveBannerDeepLink({
        linkType: nextLinkType,
        linkTargetId: nextTargetId,
        deepLink: nextDeepLink,
      });
      if (!linkResult.ok) {
        return sendError(res, 422, linkResult.error);
      }

      updateData.linkType = linkResult.linkType;
      updateData.linkTargetId = linkResult.linkTargetId;
      updateData.deepLink = linkResult.deepLink;
    }

    const updated = await prisma.banner.update({
      where: { id },
      data: updateData,
      select: bannerMetadataSelect,
    });

    const beforeSerialized = serializeBanner(existing);
    const afterSerialized = serializeBanner(updated);
    invalidateBannerCaches();

    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'banners',
      resourceId: afterSerialized.id,
      payloadBefore: beforeSerialized,
      payloadAfter: afterSerialized,
    });

    return sendSuccess(res, 200, 'Banner updated successfully.', afterSerialized);
  } catch (err) {
    console.error('updateBanner error:', err);
    return sendError(res, 500, 'Failed to update banner.');
  }
}

export async function deleteBanner(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);

    const existing = await prisma.banner.findFirst({
      where: { id, deletedAt: null },
      select: bannerMetadataSelect,
    });

    if (!existing) {
      return sendError(res, 404, 'Banner not found.');
    }

    await prisma.banner.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
      select: { id: true },
    });

    const beforeSerialized = serializeBanner(existing);
    invalidateBannerCaches();
    await logAudit({
      ...getActorMeta(req),
      action: 'DELETE',
      resource: 'banners',
      resourceId: beforeSerialized.id,
      payloadBefore: beforeSerialized,
    });

    return sendSuccess(res, 200, 'Banner deleted successfully.');
  } catch (err) {
    console.error('deleteBanner error:', err);
    return sendError(res, 500, 'Failed to delete banner.');
  }
}

export async function listPublicBanners(req, res) {
  try {
    const prisma = getPrisma();
    const { placement } = req.query;

    const where = { isActive: true, deletedAt: null };
    if (placement && BANNER_PLACEMENTS.includes(String(placement).toUpperCase())) {
      where.placement = String(placement).toUpperCase();
    }

    const rows = await prisma.banner.findMany({
      where,
      select: bannerMetadataSelect,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    return sendSuccess(res, 200, 'Active banners fetched successfully.', rows.map(serializeBanner));
  } catch (err) {
    console.error('listPublicBanners error:', err);
    return sendError(res, 500, 'Failed to fetch active banners.');
  }
}

export async function serveBannerImage(req, res) {
  try {
    const rawId = req.params.id;
    if (!/^\d+$/.test(String(rawId))) {
      return sendError(res, 400, 'Invalid banner ID.');
    }

    const prisma = getPrisma();
    const row = await prisma.banner.findFirst({
      where: { id: BigInt(rawId), deletedAt: null },
      select: {
        imageData: true,
        imageMime: true,
        imageUrl: true,
      },
    });

    if (!row) {
      return sendError(res, 404, 'Banner image not found.');
    }

    if (row.imageData && row.imageMime) {
      const buffer = Buffer.isBuffer(row.imageData) ? row.imageData : Buffer.from(row.imageData);
      res.set('Content-Type', row.imageMime);
      res.set('Cache-Control', 'public, max-age=86400');
      res.set('Cross-Origin-Resource-Policy', 'cross-origin');
      return res.status(200).send(buffer);
    }

    return sendError(res, 404, 'Banner image not available.');
  } catch (err) {
    console.error('serveBannerImage error:', err);
    return sendError(res, 500, 'Failed to serve banner image.');
  }
}
