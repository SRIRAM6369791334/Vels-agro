import { getPrisma } from '../config/prismaClient.js';
import { ApiError } from '../utils/customerResponse.js';
import { createNotification, pushStored } from './notificationService.js';
import { machineNamesOf, parseMachine } from '../utils/machineModels.js';

/**
 * Small catalogue helpers that only the mobile app needs:
 * search suggestions, machine model list, and "Notify me when back in stock".
 */

const SUGGEST_CACHE_TTL_MS = 60 * 1000;
const suggestCache = new Map();

/**
 * Type-ahead for the search box. Prefix match on name / part number / SKU first
 * (index-friendly `LIKE 'x%'`), then falls back to a contains match. Max 8 results.
 */
export async function searchSuggestions(q, prisma = getPrisma()) {
  const text = String(q ?? '').trim().slice(0, 60);
  if (text.length < 2) return { query: text, products: [] };

  const key = text.toLowerCase();
  const hit = suggestCache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value;

  const select = { id: true, name: true, slug: true, partNumber: true, sku: true };
  const base = { deletedAt: null, isActive: true };
  const prefix = await prisma.product.findMany({
    where: { ...base, OR: [{ name: { startsWith: text } }, { partNumber: { startsWith: text } }, { sku: { startsWith: text } }] },
    select,
    orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }],
    take: 8,
  });
  let rows = prefix;
  if (rows.length < 8) {
    const more = await prisma.product.findMany({
      where: { ...base, id: { notIn: rows.map((r) => r.id) }, searchText: { contains: key } },
      select,
      orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }],
      take: 8 - rows.length,
    });
    rows = rows.concat(more);
  }

  const value = {
    query: text,
    products: rows.map((r) => ({ id: Number(r.id), name: r.name, slug: r.slug, partNumber: r.partNumber ?? null, sku: r.sku })),
  };
  if (suggestCache.size > 500) suggestCache.clear();
  suggestCache.set(key, { value, expiresAt: Date.now() + SUGGEST_CACHE_TTL_MS });
  return value;
}

const MACHINE_CACHE_TTL_MS = 5 * 60 * 1000;
const machineCache = { value: null, expiresAt: 0 };

/** Machine models for the Machine Finder screen (cached 5 minutes). */
export async function listMachineModels(prisma = getPrisma()) {
  if (machineCache.value && machineCache.expiresAt > Date.now()) return machineCache.value;
  const rows = await prisma.product.findMany({
    where: { deletedAt: null, isActive: true },
    select: { modelCode: true, compatibleModels: true },
  });
  const counts = new Map();
  for (const r of rows) for (const n of machineNamesOf(r)) counts.set(n, (counts.get(n) ?? 0) + 1);
  const value = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, productCount]) => ({ ...parseMachine(name), type: null, years: null, productCount }));
  machineCache.value = value;
  machineCache.expiresAt = Date.now() + MACHINE_CACHE_TTL_MS;
  return value;
}

/** Accepts a machine id ("kubota-spv-6md") or name and returns the stored name, or null. */
export async function resolveMachineName(idOrName, prisma = getPrisma()) {
  const text = String(idOrName ?? '').trim();
  if (!text) return null;
  const list = await listMachineModels(prisma);
  const hit = list.find((m) => m.id === text || m.name.toLowerCase() === text.toLowerCase());
  return hit ? hit.name : text;
}

// ---------------------------------------------------------------------------
// Notify me when back in stock
// ---------------------------------------------------------------------------

export async function subscribeStockAlert(customerId, productId, prisma = getPrisma()) {
  const product = await prisma.product.findFirst({
    where: { id: BigInt(productId), deletedAt: null, isActive: true },
    select: { id: true, stockQty: true },
  });
  if (!product) throw new ApiError('NOT_FOUND');
  if (product.stockQty > 0) {
    return { productId: Number(product.id), subscribed: false, inStock: true };
  }
  await prisma.stockAlert.upsert({
    where: { customerId_productId: { customerId: BigInt(customerId), productId: product.id } },
    create: { customerId: BigInt(customerId), productId: product.id },
    update: { notifiedAt: null, createdAt: new Date() },
  });
  return { productId: Number(product.id), subscribed: true, inStock: false };
}

export async function unsubscribeStockAlert(customerId, productId, prisma = getPrisma()) {
  await prisma.stockAlert.deleteMany({ where: { customerId: BigInt(customerId), productId: BigInt(productId) } });
  return { productId: Number(productId), subscribed: false };
}

/**
 * Call after stock goes from 0 to more than 0. Sends each waiting customer one alert
 * and marks them notified. Never throws (stock update must not fail because of alerts).
 */
export async function notifyBackInStock(productId, prisma = getPrisma()) {
  try {
    const product = await prisma.product.findFirst({ where: { id: BigInt(productId) }, select: { id: true, name: true } });
    if (!product) return { notified: 0 };
    const waiting = await prisma.stockAlert.findMany({
      where: { productId: product.id, notifiedAt: null },
      select: { id: true, customerId: true },
      take: 1000,
    });
    if (!waiting.length) return { notified: 0 };

    const created = await prisma.$transaction(async (tx) => {
      const rows = [];
      for (const w of waiting) {
        rows.push(await createNotification(tx, w.customerId, {
          type: 'STOCK',
          title: 'Back in stock',
          body: `${product.name} is available again. Order before it runs out.`,
          referenceType: 'PRODUCT',
          referenceId: product.id,
        }));
      }
      await tx.stockAlert.updateMany({ where: { id: { in: waiting.map((w) => w.id) } }, data: { notifiedAt: new Date() } });
      return rows;
    });
    created.forEach((n) => pushStored(n, prisma));
    return { notified: created.length };
  } catch (error) {
    console.error(`Back-in-stock alerts failed for product ${productId}: ${error.message}`);
    return { notified: 0, failed: true };
  }
}
