import { randomUUID } from 'node:crypto';
import { getPrisma } from '../config/prismaClient.js';
import { productMetadataSelect, serializeProduct } from '../controllers/productController.js';
import { ApiError } from '../utils/customerResponse.js';

const MAX_LINE_QTY = 99;

/** Per-line cap: stock, the product's "max per order" (mobile app), and the global 99. */
function lineCap(product) {
  const perOrder = Number(product.maxPerOrder ?? MAX_LINE_QTY) || MAX_LINE_QTY;
  return Math.min(MAX_LINE_QTY, perOrder, Number(product.stockQty));
}

function capError(product, cap) {
  const perOrder = Number(product.maxPerOrder ?? MAX_LINE_QTY);
  if (perOrder < Number(product.stockQty) && cap === Math.min(MAX_LINE_QTY, perOrder)) {
    return new ApiError('LIMIT_REACHED', [{ field: 'quantity', message: `Maximum ${perOrder} per order` }], null, `Maximum ${perOrder} per order for ${product.name}.`);
  }
  return new ApiError(
    'INSUFFICIENT_STOCK',
    [{ field: 'quantity', message: `Only ${product.stockQty} unit(s) available (max ${cap} allowed).` }],
    null,
    `Only ${product.stockQty} unit(s) available in stock for ${product.name}.`,
  );
}
const GUEST_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function getActorFromRequest(req) {
  if (req.customer?.id) {
    return { type: 'CUSTOMER', customerId: BigInt(req.customer.id), guestSessionId: null };
  }
  if (req.guestSessionId) {
    return { type: 'GUEST', customerId: null, guestSessionId: String(req.guestSessionId) };
  }
  return null;
}

function actorWhere(actor) {
  if (actor.customerId != null) {
    return { customerId: BigInt(actor.customerId) };
  }
  if (actor.guestSessionId) {
    return { guestSessionId: String(actor.guestSessionId) };
  }
  throw new ApiError('UNAUTHENTICATED');
}

export async function createOrTouchGuestSession(
  prisma = getPrisma(),
  { guestSessionId = null, ipAddress = null, userAgent = null } = {}
) {
  const id = guestSessionId || `gst_${randomUUID().replace(/-/g, '')}`;
  const expiresAt = new Date(Date.now() + GUEST_TTL_MS);

  const row = await prisma.guestSession.upsert({
    where: { id },
    update: {
      expiresAt,
      ...(ipAddress ? { ipAddress: String(ipAddress).slice(0, 64) } : {}),
      ...(userAgent ? { userAgent: String(userAgent).slice(0, 255) } : {}),
    },
    create: {
      id,
      ipAddress: ipAddress ? String(ipAddress).slice(0, 64) : null,
      userAgent: userAgent ? String(userAgent).slice(0, 255) : null,
      expiresAt,
    },
  });

  return {
    guestSessionId: row.id,
    expiresAt: new Date(row.expiresAt).toISOString(),
  };
}

function round2(n) {
  return Number(Number(n || 0).toFixed(2));
}

function formatCartState(rows) {
  const warnings = [];
  const items = [];

  let mrpTotal = 0;
  let itemsTotal = 0;
  let totalQuantity = 0;
  let unavailableCount = 0;

  for (const row of rows) {
    const prod = row.product;
    if (!prod || prod.deletedAt || !prod.isActive) {
      unavailableCount += 1;
      warnings.push({
        itemId: Number(row.id),
        productId: Number(row.productId),
        code: 'UNAVAILABLE',
        message: `${prod?.name || 'Item'} is no longer available and is excluded from the payable total.`,
      });
      items.push({
        id: Number(row.id),
        productId: Number(row.productId),
        quantity: Number(row.quantity),
        effectiveQuantity: 0,
        unitPriceSnapshot: round2(row.unitPriceSnapshot),
        currentPrice: prod ? round2(prod.sellingPrice) : round2(row.unitPriceSnapshot),
        lineMrpTotal: 0,
        lineTotal: 0,
        isAvailable: false,
        product: prod ? serializeProduct(prod, { includeWholesale: false }) : null,
      });
      continue;
    }

    const stockQty = Number(prod.stockQty ?? 0);
    const currentPrice = round2(prod.sellingPrice);
    const unitMrp = round2(prod.mrp);
    const snapshotPrice = round2(row.unitPriceSnapshot);

    if (snapshotPrice !== currentPrice) {
      warnings.push({
        itemId: Number(row.id),
        productId: Number(prod.id),
        code: 'PRICE_CHANGED',
        previousPrice: snapshotPrice,
        currentPrice,
        message: `Price for ${prod.name} updated from ₹${snapshotPrice.toFixed(2)} to ₹${currentPrice.toFixed(2)}.`,
      });
    }

    if (stockQty <= 0) {
      unavailableCount += 1;
      warnings.push({
        itemId: Number(row.id),
        productId: Number(prod.id),
        code: 'OUT_OF_STOCK',
        message: `${prod.name} is currently out of stock.`,
      });
      items.push({
        id: Number(row.id),
        productId: Number(prod.id),
        quantity: Number(row.quantity),
        effectiveQuantity: 0,
        unitPriceSnapshot: snapshotPrice,
        currentPrice,
        lineMrpTotal: 0,
        lineTotal: 0,
        isAvailable: false,
        product: serializeProduct(prod, { includeWholesale: false }),
      });
      continue;
    }

    const requestedQty = Number(row.quantity);
    const effectiveQty = Math.min(requestedQty, stockQty);
    if (requestedQty > stockQty) {
      warnings.push({
        itemId: Number(row.id),
        productId: Number(prod.id),
        code: 'QUANTITY_REDUCED',
        requestedQuantity: requestedQty,
        availableQuantity: stockQty,
        message: `Only ${stockQty} unit(s) of ${prod.name} available in stock.`,
      });
    }

    const lineMrp = round2(unitMrp * effectiveQty);
    const lineTotal = round2(currentPrice * effectiveQty);
    mrpTotal = round2(mrpTotal + lineMrp);
    itemsTotal = round2(itemsTotal + lineTotal);
    totalQuantity += effectiveQty;

    items.push({
      id: Number(row.id),
      productId: Number(prod.id),
      quantity: requestedQty,
      effectiveQuantity: effectiveQty,
      unitPriceSnapshot: snapshotPrice,
      currentPrice,
      lineMrpTotal: lineMrp,
      lineTotal,
      isAvailable: true,
      product: serializeProduct(prod, { includeWholesale: false }),
    });
  }

  return {
    itemCount: items.length,
    totalQuantity,
    unavailableCount,
    mrpTotal,
    itemsTotal,
    productSavings: round2(Math.max(0, mrpTotal - itemsTotal)),
    warnings,
    items,
  };
}

export async function getCart(actor, prisma = getPrisma()) {
  const rows = await prisma.cartItem.findMany({
    where: actorWhere(actor),
    include: {
      product: {
        select: {
          ...productMetadataSelect,
          deletedAt: true,
        },
      },
    },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  return formatCartState(rows);
}

const isUniqueClash = (err) => err?.code === 'P2002';

/**
 * "Add to cart" tapped twice at the same moment: both requests try to create the row and the
 * second hits the unique (customer, product) key. Run it once more; it then updates that row.
 */
export async function addCartItem(actor, input, meta = {}, prisma = getPrisma()) {
  try {
    return await addCartItemOnce(actor, input, meta, prisma);
  } catch (err) {
    if (!isUniqueClash(err)) throw err;
    return addCartItemOnce(actor, input, meta, prisma);
  }
}

async function addCartItemOnce(actor, { productId, quantity = 1 }, meta = {}, prisma = getPrisma()) {
  const prod = await prisma.product.findFirst({
    where: { id: BigInt(productId), deletedAt: null, isActive: true },
    select: { id: true, name: true, sellingPrice: true, stockQty: true, maxPerOrder: true },
  });
  if (!prod) {
    throw new ApiError('NOT_FOUND', null, null, 'Product not found or inactive.');
  }
  if (prod.stockQty <= 0) {
    throw new ApiError('OUT_OF_STOCK', [{ field: 'productId', message: `${prod.name} is out of stock.` }]);
  }

  if (actor.type === 'GUEST') {
    await createOrTouchGuestSession(prisma, {
      guestSessionId: actor.guestSessionId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }

  const ownerFilter = actorWhere(actor);
  const existing = await prisma.cartItem.findFirst({
    where: { ...ownerFilter, productId: prod.id },
  });

  const targetQty = (existing ? Number(existing.quantity) : 0) + Number(quantity);
  const maxAllowed = lineCap(prod);
  if (targetQty > maxAllowed) {
    throw capError(prod, maxAllowed);
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: {
        quantity: targetQty,
        unitPriceSnapshot: prod.sellingPrice,
      },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        ...ownerFilter,
        productId: prod.id,
        quantity: targetQty,
        unitPriceSnapshot: prod.sellingPrice,
      },
    });
  }

  return getCart(actor, prisma);
}

export async function updateCartItem(actor, itemId, { quantity }, prisma = getPrisma()) {
  const existing = await prisma.cartItem.findFirst({
    where: { id: BigInt(itemId), ...actorWhere(actor) },
    include: {
      product: { select: { id: true, name: true, sellingPrice: true, stockQty: true, maxPerOrder: true, isActive: true, deletedAt: true } },
    },
  });
  if (!existing) {
    throw new ApiError('NOT_FOUND', null, null, 'Cart item not found.');
  }

  if (Number(quantity) === 0) {
    await prisma.cartItem.delete({ where: { id: existing.id } });
    return getCart(actor, prisma);
  }

  if (!existing.product || existing.product.deletedAt || !existing.product.isActive) {
    throw new ApiError('PRODUCT_UNAVAILABLE', null, null, 'Product is no longer available.');
  }
  if (existing.product.stockQty <= 0) {
    throw new ApiError('OUT_OF_STOCK', null, null, `${existing.product.name} is out of stock.`);
  }
  const maxAllowed = lineCap(existing.product);
  if (Number(quantity) > maxAllowed) {
    throw capError(existing.product, maxAllowed);
  }

  await prisma.cartItem.update({
    where: { id: existing.id },
    data: {
      quantity: Number(quantity),
      unitPriceSnapshot: existing.product.sellingPrice,
    },
  });

  return getCart(actor, prisma);
}

export async function removeCartItem(actor, itemId, prisma = getPrisma()) {
  const existing = await prisma.cartItem.findFirst({
    where: { id: BigInt(itemId), ...actorWhere(actor) },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError('NOT_FOUND', null, null, 'Cart item not found.');
  }
  await prisma.cartItem.delete({ where: { id: existing.id } });
  return getCart(actor, prisma);
}

export async function clearCart(actor, prisma = getPrisma()) {
  await prisma.cartItem.deleteMany({ where: actorWhere(actor) });
  return getCart(actor, prisma);
}

// =========================================================================
// WISHLIST
// =========================================================================

function serializeWishlistRow(row) {
  return {
    id: Number(row.id),
    productId: Number(row.productId),
    addedAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    product: row.product ? serializeProduct(row.product, { includeWholesale: false }) : null,
  };
}

export async function getWishlist(actor, prisma = getPrisma()) {
  const rows = await prisma.wishlistItem.findMany({
    where: {
      ...actorWhere(actor),
      product: { deletedAt: null, isActive: true },
    },
    include: {
      product: { select: productMetadataSelect },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });

  return {
    count: rows.length,
    items: rows.map(serializeWishlistRow),
  };
}

export async function addWishlistItem(actor, { productId }, meta = {}, prisma = getPrisma()) {
  const prod = await prisma.product.findFirst({
    where: { id: BigInt(productId), deletedAt: null, isActive: true },
    select: { id: true },
  });
  if (!prod) {
    throw new ApiError('NOT_FOUND', null, null, 'Product not found or inactive.');
  }

  if (actor.type === 'GUEST') {
    await createOrTouchGuestSession(prisma, {
      guestSessionId: actor.guestSessionId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }

  const ownerFilter = actorWhere(actor);
  const existing = await prisma.wishlistItem.findFirst({
    where: { ...ownerFilter, productId: prod.id },
    select: { id: true },
  });

  let created = false;
  if (!existing) {
    try {
      await prisma.wishlistItem.create({
        data: {
          ...ownerFilter,
          productId: prod.id,
        },
      });
      created = true;
    } catch (err) {
      if (!isUniqueClash(err)) throw err; // tapped twice at once: it is already in the wishlist
    }
  }

  const list = await getWishlist(actor, prisma);
  return { added: created, ...list };
}

export async function removeWishlistItem(actor, productId, prisma = getPrisma()) {
  const deleted = await prisma.wishlistItem.deleteMany({
    where: {
      ...actorWhere(actor),
      productId: BigInt(productId),
    },
  });
  if (deleted.count === 0) {
    throw new ApiError('NOT_FOUND', null, null, 'Product not found in wishlist.');
  }
  const list = await getWishlist(actor, prisma);
  return { removed: true, ...list };
}

export async function clearWishlist(actor, prisma = getPrisma()) {
  await prisma.wishlistItem.deleteMany({ where: actorWhere(actor) });
  return { count: 0, items: [] };
}

// =========================================================================
// GUEST -> CUSTOMER MERGE ON LOGIN / OTP VERIFY
// =========================================================================

export async function mergeGuestDataToCustomer(prisma, guestSessionId, customerId) {
  if (!guestSessionId || !customerId) {
    return { cartMergedCount: 0, wishlistMergedCount: 0 };
  }
  const cleanedGuestId = String(guestSessionId).trim();
  const targetCustomerId = BigInt(customerId);

  if (typeof prisma.cartItem?.findMany !== 'function' || typeof prisma.wishlistItem?.findMany !== 'function') {
    return { cartMergedCount: 0, wishlistMergedCount: 0 };
  }

  const [guestCartRows, guestWishlistRows] = await Promise.all([
    prisma.cartItem.findMany({
      where: { guestSessionId: cleanedGuestId },
      include: { product: { select: { id: true, sellingPrice: true, stockQty: true, maxPerOrder: true, isActive: true, deletedAt: true } } },
    }),
    prisma.wishlistItem.findMany({
      where: { guestSessionId: cleanedGuestId },
    }),
  ]);

  let cartMergedCount = 0;
  for (const row of guestCartRows) {
    if (!row.product || row.product.deletedAt || !row.product.isActive || row.product.stockQty <= 0) {
      await prisma.cartItem.delete({ where: { id: row.id } });
      continue;
    }

    const existingCustomerRow = await prisma.cartItem.findFirst({
      where: { customerId: targetCustomerId, productId: row.productId },
    });
    const maxCap = Math.max(1, lineCap(row.product));

    if (existingCustomerRow) {
      const mergedQty = Math.min(maxCap, Number(existingCustomerRow.quantity) + Number(row.quantity));
      await prisma.cartItem.update({
        where: { id: existingCustomerRow.id },
        data: {
          quantity: mergedQty,
          unitPriceSnapshot: row.product.sellingPrice,
        },
      });
      await prisma.cartItem.delete({ where: { id: row.id } });
    } else {
      const safeQty = Math.min(maxCap, Number(row.quantity));
      await prisma.cartItem.update({
        where: { id: row.id },
        data: {
          customerId: targetCustomerId,
          guestSessionId: null,
          quantity: safeQty,
          unitPriceSnapshot: row.product.sellingPrice,
        },
      });
    }
    cartMergedCount += 1;
  }

  let wishlistMergedCount = 0;
  for (const row of guestWishlistRows) {
    const existingCustomerWish = await prisma.wishlistItem.findFirst({
      where: { customerId: targetCustomerId, productId: row.productId },
    });
    if (existingCustomerWish) {
      await prisma.wishlistItem.delete({ where: { id: row.id } });
    } else {
      await prisma.wishlistItem.update({
        where: { id: row.id },
        data: {
          customerId: targetCustomerId,
          guestSessionId: null,
        },
      });
      wishlistMergedCount += 1;
    }
  }

  await prisma.guestSession?.updateMany?.({
    where: { id: cleanedGuestId },
    data: { mergedIntoCustomerId: targetCustomerId, mergedAt: new Date() },
  });

  return { cartMergedCount, wishlistMergedCount };
}
