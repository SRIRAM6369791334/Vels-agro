/**
 * Short in-memory cache for public GET APIs whose answer is the same for every user
 * (product list / detail, categories, brands, banners, reviews).
 *
 * - Only 200 JSON answers are stored, keyed by the full URL (path + query).
 * - Single flight: when 500 phones ask for the same URL at once, the database runs ONE
 *   query and the other 499 requests wait for that answer.
 * - Bounded size (oldest entry dropped first) so a bot sending random query strings cannot
 *   fill the memory.
 * - TTL is short (default 30 s): admin edits show up in the app within that time.
 *   Call clearSharedCache() after a write to show them at once.
 */
const store = new Map(); // key -> { status, body, expiresAt }
const inflight = new Map(); // key -> Promise<{ status, body } | null>
const MAX_ENTRIES = Number(process.env.SHARED_CACHE_MAX || 2000);
const disabled = () => process.env.SHARED_CACHE === 'off' || process.env.NODE_ENV === 'test';

export function clearSharedCache() {
  store.clear();
  inflight.clear();
}

export function sharedCache(ttlMs = Number(process.env.SHARED_CACHE_TTL_MS || 300_000)) {
  return async function sharedCacheMiddleware(req, res, next) {
    if (req.method !== 'GET' || disabled()) return next();
    const key = req.originalUrl;

    const hit = store.get(key);
    if (hit && hit.expiresAt > Date.now()) {
      res.set('X-Cache', 'HIT');
      return res.status(hit.status).json(hit.body);
    }
    if (hit) store.delete(key);

    const pending = inflight.get(key);
    if (pending) {
      const shared = await pending;
      if (shared) {
        res.set('X-Cache', 'SHARED');
        return res.status(shared.status).json(shared.body);
      }
      return next(); // the first request failed; run this one on its own
    }

    let resolve;
    const mine = new Promise((r) => { resolve = r; });
    inflight.set(key, mine);
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      if (inflight.get(key) === mine) inflight.delete(key);
      resolve(value);
    };

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200 && inflight.get(key) === mine) {
        if (store.size >= MAX_ENTRIES) store.delete(store.keys().next().value);
        store.set(key, { status: 200, body, expiresAt: Date.now() + ttlMs });
        finish({ status: 200, body });
      } else {
        finish(null);
      }
      res.set('X-Cache', 'MISS');
      return originalJson(body);
    };
    res.on('close', () => finish(null)); // no-op when already finished
    return next();
  };
}
