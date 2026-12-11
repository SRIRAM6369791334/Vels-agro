// Load test: N virtual app users at the same time, each running a real shopping session.
// Every user gets its own client IP (X-Forwarded-For with TRUST_PROXY=1), like real phones.
// Run: TEST_DATABASE_URL=".../vels_customer_api_test" USERS=1000 DURATION=60 node tests/perf/loadTest.mjs
const USERS = Number(process.env.USERS || 1000);
const DURATION_S = Number(process.env.DURATION || 60);
const THINK_MS = [Number(process.env.THINK_MIN || 500), Number(process.env.THINK_MAX || 2000)];

process.env.PERF_EXTRA_ENV = JSON.stringify({ TRUST_PROXY: '1', ...(process.env.PERF_EXTRA_ENV ? JSON.parse(process.env.PERF_EXTRA_ENV) : {}) });
const { call, cleanup, closeDb, createFixtures, startServer } = await import('./harness.mjs');

const stats = new Map(); // name -> { ms: [], codes: {} }
const netErrors = new Map();
function record(name, r) {
  const s = stats.get(name) ?? { ms: [], codes: {} };
  s.ms.push(r.ms);
  s.codes[r.status] = (s.codes[r.status] ?? 0) + 1;
  if (r.error) netErrors.set(r.error, (netErrors.get(r.error) ?? 0) + 1);
  stats.set(name, s);
  return r;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const think = () => sleep(THINK_MS[0] + Math.random() * (THINK_MS[1] - THINK_MS[0]));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))] ?? 0;

const server = await startServer();
let fx;
const t0 = Date.now();
try {
  console.log(`Creating ${USERS} test customers...`);
  fx = await createFixtures(Math.min(USERS, 1000));
  console.log(`Ready in ${((Date.now() - t0) / 1000).toFixed(1)}s. Starting ${USERS} users for ${DURATION_S}s`);

  const endAt = Date.now() + DURATION_S * 1000;
  let sessions = 0;
  let orders = 0;

  async function user(i) {
    const me = fx.customers[i % fx.customers.length];
    const ip = `10.${(i >> 16) & 255}.${(i >> 8) & 255}.${i & 255}`;
    const opt = (extra = {}) => ({ token: me.token, headers: { 'X-Forwarded-For': ip }, ...extra });
    while (Date.now() < endAt) {
      const p = pick(fx.products);
      record('GET storefront/home', await call('GET', '/storefront/home', opt()));
      await think();
      record('GET products (filters)', await call('GET', `/products?dealsOnly=${Math.random() < 0.3}&minDiscount=5&sort=${pick(['discount', 'rating', 'newest', 'relevance'])}&limit=20`, opt()));
      record('GET search suggestions', await call('GET', `/customer/search/suggestions?q=perf`, opt()));
      await think();
      record('GET product detail', await call('GET', `/products/${p.id}`, opt()));
      record('GET product reviews', await call('GET', `/customer/products/${p.id}/reviews`, opt()));
      record('GET delivery check', await call('GET', `/customer/products/${p.id}/delivery?pincode=625001`, opt()));
      await think();
      record('POST cart add', await call('POST', '/customer/cart/items', opt({ body: { productId: Number(p.id), quantity: 1 } })));
      record('GET cart', await call('GET', '/customer/cart', opt()));
      await think();
      const quote = record('POST checkout quote', await call('POST', '/customer/checkout/quote', opt({ body: { addressId: me.addressId, paymentMethod: 'COD' } })));
      if (quote.status === 200 && Math.random() < 0.5) {
        const placed = record('POST place order (COD)', await call('POST', '/customer/orders', opt({ body: { addressId: me.addressId, paymentMethod: 'COD', quoteHash: quote.body.data.quoteHash } })));
        if (placed.status === 201) orders += 1;
      } else {
        record('DELETE cart', await call('DELETE', '/customer/cart', opt()));
      }
      await think();
      record('GET my orders', await call('GET', '/customer/orders?filter=all&limit=10', opt()));
      record('GET unread count', await call('GET', '/customer/notifications/unread-count', opt()));
      record('GET me', await call('GET', '/customer/me', opt()));
      sessions += 1;
    }
  }

  // Everyone starts within 5 seconds (spike), like a sale notification going out
  await Promise.all(Array.from({ length: USERS }, (_, i) => sleep(Math.random() * 5000).then(() => user(i))));
  const secs = (Date.now() - t0) / 1000;

  let total = 0;
  let errors = 0;
  const rows = [];
  for (const [name, s] of stats) {
    const sorted = [...s.ms].sort((a, b) => a - b);
    const bad = Object.entries(s.codes).filter(([c]) => Number(c) >= 500 || Number(c) === 0 || Number(c) === 429).reduce((n, [, v]) => n + v, 0);
    total += s.ms.length;
    errors += bad;
    rows.push({ api: name, requests: s.ms.length, 'p50 ms': Math.round(pct(sorted, 50)), 'p95 ms': Math.round(pct(sorted, 95)), 'p99 ms': Math.round(pct(sorted, 99)), 'max ms': Math.round(sorted.at(-1) ?? 0), errors: bad, codes: JSON.stringify(s.codes) });
  }
  console.table(rows);
  if (netErrors.size) console.log('network errors:', JSON.stringify(Object.fromEntries(netErrors)));
  console.log(JSON.stringify({ users: USERS, durationS: DURATION_S, totalRequests: total, errors, errorRatePct: +((errors / Math.max(1, total)) * 100).toFixed(2), rps: Math.round(total / DURATION_S), sessions, codOrders: orders, wallS: Math.round(secs) }));
} finally {
  const log = server.getLog();
  const crashes = (log.match(/Error|ECONN|Timed out|pool/gi) ?? []).length;
  console.log(`server log error-like lines: ${crashes}`);
  if (crashes) console.log(log.split('\n').filter((l) => /Error|ECONN|Timed out|pool/i.test(l)).slice(0, 15).join('\n'));
  server.child.kill();
  await cleanup(fx).catch((e) => console.error('cleanup', e.message));
  await closeDb();
}
