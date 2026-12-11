import { getPrisma } from '../config/prismaClient.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { bannerMetadataSelect, serializeBanner } from './bannerController.js';
import { brandMetadataSelect, serializeBrand } from './brandController.js';
import {
  categoryMetadataSelect,
  loadCatalogProductCounts,
  serializeCategory,
  subcategoryMetadataSelect,
} from './categoryController.js';
import { productMetadataSelect, serializeProduct } from './productController.js';
import { couponSelect, serializeCoupon } from './couponController.js';
import { createOrTouchGuestSession, getActorFromRequest } from '../services/cartWishlistService.js';

/**
 * Combined public Storefront Home feed (banners, brands, category tree with live product counts,
 * featured spare parts, new arrivals, active coupons, plus optional actor cart/wishlist counts).
 */
export async function getStorefrontHome(req, res) {
  try {
    const prisma = getPrisma();
    const now = new Date();
    const actor = getActorFromRequest(req);
    const customerId = actor?.customerId ?? null;

    const [
      banners,
      brands,
      categories,
      featuredProducts,
      newArrivals,
      coupons,
      productCounts,
      dealsOfDay,
    ] = await Promise.all([
      prisma.banner.findMany({
        where: { isActive: true, deletedAt: null },
        select: bannerMetadataSelect,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        take: 12,
      }),
      prisma.brand.findMany({
        where: { isActive: true, deletedAt: null },
        select: {
          ...brandMetadataSelect,
          _count: { select: { categories: true } },
        },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.category.findMany({
        where: { isActive: true, deletedAt: null },
        select: {
          ...categoryMetadataSelect,
          subcategories: {
            where: { isActive: true, deletedAt: null },
            select: subcategoryMetadataSelect,
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.product.findMany({
        where: { isActive: true, deletedAt: null, isFeatured: true },
        select: productMetadataSelect,
        orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
        take: 12,
      }),
      prisma.product.findMany({
        where: { isActive: true, deletedAt: null },
        select: productMetadataSelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: 12,
      }),
      prisma.coupon.findMany({
        where: {
          deletedAt: null,
          isActive: true,
          startsAt: { lte: now },
          endsAt: { gte: now },
          OR: [{ customerId: null }, ...(customerId ? [{ customerId }] : [])],
        },
        select: couponSelect,
        orderBy: [{ discountValue: 'desc' }, { id: 'desc' }],
        take: 10,
      }),
      loadCatalogProductCounts(prisma, { activeOnly: true }),
      // Home "Deals of the Day" (live deals only, biggest discount first)
      prisma.product.findMany({
        where: {
          isActive: true,
          deletedAt: null,
          isDealOfDay: true,
          OR: [{ dealEndsAt: null }, { dealEndsAt: { gt: now } }],
        },
        select: productMetadataSelect,
        orderBy: [{ discountPct: 'desc' }, { id: 'asc' }],
        take: 12,
      }),
    ]);

    let cartCount = 0;
    let wishlistCount = 0;
    if (actor && typeof prisma.cartItem?.count === 'function' && typeof prisma.wishlistItem?.count === 'function') {
      const ownerWhere = actor.customerId != null
        ? { customerId: actor.customerId }
        : { guestSessionId: actor.guestSessionId };
      const [cCount, wCount] = await Promise.all([
        prisma.cartItem.count({ where: ownerWhere }),
        prisma.wishlistItem.count({ where: ownerWhere }),
      ]);
      cartCount = cCount;
      wishlistCount = wCount;
    }

    return sendSuccess(res, 200, 'Storefront home feed fetched successfully.', {
      banners: banners.map(serializeBanner),
      brands: brands.map((b) => serializeBrand(b, { includeCategories: false, productCounts })),
      categories: categories.map((c) => serializeCategory(c, { includeSubcategories: true, productCounts })),
      featuredProducts: featuredProducts.map((p) => serializeProduct(p, { includeWholesale: false })),
      newArrivals: newArrivals.map((p) => serializeProduct(p, { includeWholesale: false })),
      dealsOfDay: (dealsOfDay ?? []).map((p) => serializeProduct(p, { includeWholesale: false })),
      dealsEndAt: (dealsOfDay ?? []).map((p) => p.dealEndsAt).filter(Boolean).sort((a, b) => a - b)[0]?.toISOString() ?? null,
      activeCoupons: coupons.map((c) => serializeCoupon(c)),
      summary: {
        cartCount,
        wishlistCount,
      },
    });
  } catch (err) {
    console.error('getStorefrontHome error:', err);
    return sendError(res, 500, 'Failed to fetch storefront home feed.');
  }
}

/**
 * Generates or refreshes an anonymous X-Guest-Session token for guest cart & wishlist.
 */
export async function initGuestSession(req, res) {
  try {
    const prisma = getPrisma();
    const existingHeader = req.guestSessionId || null;
    const session = await createOrTouchGuestSession(prisma, {
      guestSessionId: existingHeader,
      ipAddress: req.ip || null,
      userAgent: req.get('user-agent') || null,
    });
    return sendSuccess(res, 201, 'Guest session initialized.', session);
  } catch (err) {
    console.error('initGuestSession error:', err);
    return sendError(res, 500, 'Failed to initialize guest session.');
  }
}
