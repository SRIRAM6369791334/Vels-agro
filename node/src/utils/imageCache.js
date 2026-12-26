/**
 * Bounded in-memory LRU cache for binary images served from DB BLOBs.
 *
 * Cuts repeat cross-region TiDB reads dramatically on Render while keeping
 * memory strictly capped for Free/Starter containers (512 MB RAM).
 */

const MAX_CACHE_BYTES = Math.max(4, Number(process.env.IMAGE_CACHE_MAX_MB || 32)) * 1024 * 1024;
const MAX_ENTRY_BYTES = Math.max(256 * 1024, Number(process.env.IMAGE_CACHE_MAX_ENTRY_BYTES || 2 * 1024 * 1024));
const disabled = () => process.env.IMAGE_CACHE === 'off' || process.env.NODE_ENV === 'test';

const cache = new Map(); // key -> { buffer, mime, etag, bytes }
let totalBytes = 0;

function evictOverflow() {
  while (totalBytes > MAX_CACHE_BYTES && cache.size > 0) {
    const oldestKey = cache.keys().next().value;
    const oldest = cache.get(oldestKey);
    cache.delete(oldestKey);
    if (oldest) totalBytes -= oldest.bytes;
  }
}

export function getCachedImage(key) {
  if (disabled()) return null;
  const hit = cache.get(key);
  if (!hit) return null;
  // Refresh recency for LRU ordering.
  cache.delete(key);
  cache.set(key, hit);
  return hit;
}

export function setCachedImage(key, { buffer, mime, etag }) {
  if (disabled() || !buffer || !mime) return;
  const bytes = buffer.length;
  if (bytes <= 0 || bytes > MAX_ENTRY_BYTES) return;
  const existing = cache.get(key);
  if (existing) {
    cache.delete(key);
    totalBytes -= existing.bytes;
  }
  cache.set(key, { buffer, mime, etag, bytes });
  totalBytes += bytes;
  evictOverflow();
}

export function deleteCachedImage(key) {
  const existing = cache.get(key);
  if (!existing) return;
  cache.delete(key);
  totalBytes -= existing.bytes;
}

export function clearImageCache() {
  cache.clear();
  totalBytes = 0;
}

export function sendImageResponse(req, res, { buffer, mime, etag }) {
  const hasVersion = Boolean(req?.query?.v);
  const cacheControl = hasVersion
    ? 'public, max-age=31536000, immutable'
    : 'public, max-age=86400';

  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Length', buffer.length);
  res.setHeader('Cache-Control', cacheControl);
  if (etag) res.setHeader('ETag', etag);
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

  const ifNoneMatch = req?.get?.('if-none-match');
  if (etag && ifNoneMatch && ifNoneMatch.split(',').map((s) => s.trim()).includes(etag)) {
    return res.status(304).end();
  }

  if (req?.method === 'HEAD') {
    return res.status(200).end();
  }

  return res.status(200).send(buffer);
}

/**
 * Checks cache first, loads from DB via `loader()` only on miss, and sends
 * with ETag/304 + immutable caching when `?v=` is present.
 */
export async function serveCachedDbImage(req, res, { keyPrefix, id, label, loader }) {
  const cacheKey = `${keyPrefix}:${id}`;
  const cached = getCachedImage(cacheKey);
  if (cached) {
    res.setHeader('X-Image-Cache', 'HIT');
    return sendImageResponse(req, res, cached);
  }

  const row = await loader();
  if (!row || !row.imageData || !row.imageMime) {
    return null;
  }

  const buffer = Buffer.isBuffer(row.imageData) ? row.imageData : Buffer.from(row.imageData);
  const version = row.updatedAt ? new Date(row.updatedAt).getTime() : buffer.length;
  const etag = `"${keyPrefix}-${id}-${version}"`;
  const entry = { buffer, mime: row.imageMime, etag };
  setCachedImage(cacheKey, entry);

  res.setHeader('X-Image-Cache', 'MISS');
  return sendImageResponse(req, res, entry);
}
