// Security probe: runs real attacks against a local server on the TEST database.
// Run: TEST_DATABASE_URL=".../vels_customer_api_test" node tests/perf/securityProbe.mjs
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { call, cleanup, closeDb, createFixtures, prisma, startServer, tag } from './harness.mjs';

const results = [];
const check = (area, name, pass, detail = '') => results.push({ area, name, pass: Boolean(pass), detail });

const server = await startServer();
let fx;
try {
  fx = await createFixtures(3);
  const [alice, bob] = fx.customers;
  const product = fx.products[0];

  // Alice: order + address + review data to attack
  const order = await prisma.order.create({
    data: {
      orderNumber: `ORD-${tag}-SEC`, customerId: alice.id, paymentMethod: 'COD', status: 'DELIVERED', deliveredAt: new Date(),
      itemsMrpTotal: 600, itemsTotal: 500, grandTotal: 500, shipName: 'Alice', shipPhone: '+919800000001', shipAddressLine: 'x', shipArea: 'y',
      shipCityDistrict: 'Madurai', shipState: 'Tamil Nadu', shipPincode: '625001',
      items: { create: [{ productId: product.id, productName: product.name, sku: product.sku, mrp: 600, unitPrice: 500, quantity: 1, lineTotal: 500, returnWindowDays: 7 }] },
      payments: { create: [{ method: 'COD', status: 'COD_COLLECTED', amount: 500, gateway: 'COD' }] },
    },
    include: { items: true },
  });
  const ret = await call('POST', `/customer/orders/${order.id}/returns`, { token: alice.token, body: { action: 'RETURN', reason: 'Wrong item delivered' } });
  const notif = await prisma.customerNotification.create({ data: { customerId: alice.id, type: 'ORDER', title: 't', body: 'b' } });

  // 1. Authentication: every private route without / with bad token
  const privateRoutes = [
    ['GET', '/customer/me'], ['GET', '/customer/addresses'], ['GET', '/customer/orders'], [`GET`, `/customer/orders/${order.id}`],
    ['GET', '/customer/returns'], ['GET', '/customer/notifications'], ['GET', '/customer/reviews/mine'], ['POST', '/customer/checkout/quote'],
    ['GET', `/customer/orders/${order.id}/invoice/html`], ['GET', '/customer/wishlist'],
  ];
  for (const [m, p] of privateRoutes) {
    const r = await call(m, p, m === 'POST' ? { body: {} } : {});
    check('Auth', `No token ${m} ${p} -> 401`, r.status === 401, r.status);
  }
  const forged = jwt.sign({ sub: String(alice.id), sid: String(alice.sessionId), type: 'access' }, 'wrong-secret');
  check('Auth', 'Token signed with wrong secret -> 401', (await call('GET', '/customer/me', { token: forged })).status === 401);
  const [h, pl] = alice.token.split('.');
  const noneAlg = `${Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url')}.${pl}.`;
  check('Auth', 'alg:none token -> 401', (await call('GET', '/customer/me', { token: noneAlg })).status === 401);
  const tampered = `${h}.${Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(pl, 'base64url')), sub: String(bob.id) })).toString('base64url')}.${alice.token.split('.')[2]}`;
  check('Auth', 'Payload changed to another user -> 401', (await call('GET', '/customer/me', { token: tampered })).status === 401);
  const expired = jwt.sign({ ...JSON.parse(Buffer.from(pl, 'base64url')), exp: Math.floor(Date.now() / 1000) - 60 }, process.env.CUSTOMER_JWT_SECRET);
  check('Auth', 'Expired token -> 401', (await call('GET', '/customer/me', { token: expired })).status === 401);
  check('Auth', 'Garbage token -> 401', (await call('GET', '/customer/me', { token: 'abc.def.ghi' })).status === 401);
  check('Auth', 'Customer token on admin API -> 401/403', [401, 403].includes((await call('GET', '/admin/returns', { token: alice.token })).status));

  // 2. IDOR: Bob tries to read / change Alice's data
  const idor = [
    ['GET', `/customer/orders/${order.id}`], ['GET', `/customer/orders/${order.id}/invoice`], ['GET', `/customer/orders/${order.id}/invoice/html`],
    ['GET', `/customer/orders/${order.id}/tracking`], ['POST', `/customer/orders/${order.id}/cancel`, { reason: 'hack' }],
    ['POST', `/customer/orders/${order.id}/returns`, { action: 'RETURN', reason: 'Wrong item delivered' }],
    ['GET', `/customer/returns/${ret.body?.data?.id}`], ['POST', `/customer/returns/${ret.body?.data?.id}/cancel`],
    ['POST', `/customer/notifications/${notif.id}/read`], ['DELETE', `/customer/notifications/${notif.id}`],
    ['PUT', `/customer/addresses/${alice.addressId}`, { fullName: 'Hacker', phone: '+919800000009', pincode: '600001', addressLine: 'x', area: 'y', cityDistrict: 'Chennai', state: 'Tamil Nadu' }],
    ['DELETE', `/customer/addresses/${alice.addressId}`],
    ['POST', '/customer/checkout/quote', { addressId: alice.addressId }],
  ];
  for (const [m, p, body] of idor) {
    const r = await call(m, p, { token: bob.token, body });
    check('IDOR', `Bob -> Alice ${m} ${p}`, [403, 404, 409].includes(r.status) && r.status !== 200, r.status);
  }
  const stillAlice = await prisma.customerAddress.findUnique({ where: { id: BigInt(alice.addressId) } });
  check('IDOR', "Alice's address unchanged after Bob's attempts", stillAlice && !stillAlice.deletedAt && stillAlice.fullName !== 'Hacker');

  // 3. Injection: SQL / NoSQL-style payloads must never cause 500 or leak data
  const payloads = ["' OR '1'='1", "1; DROP TABLE products;--", "\" OR 1=1 --", "%' UNION SELECT password FROM users --", '${7*7}', '<script>alert(1)</script>', '../../etc/passwd', '\u0000', 'a'.repeat(5000)];
  for (const pay of payloads) {
    const e = encodeURIComponent(pay);
    for (const p of [`/products?q=${e}`, `/customer/search/suggestions?q=${e}`, `/products?machine=${e}`, `/products?brandIds=${e}`, `/customer/delivery/check?pincode=${e}`, `/products/${e}`]) {
      const r = await call('GET', p);
      check('Injection', `${p.split('?')[0]} payload ${JSON.stringify(pay).slice(0, 30)}`, r.status !== 500 && r.status !== 0, r.status);
    }
    const r = await call('GET', `/customer/orders?q=${e}`, { token: alice.token });
    check('Injection', `orders search payload ${JSON.stringify(pay).slice(0, 30)}`, r.status !== 500, r.status);
  }
  const all = await call('GET', `/products?q=${encodeURIComponent("' OR '1'='1")}&limit=50`);
  check('Injection', "q=' OR '1'='1 does not return every product", (all.body?.meta?.total ?? 0) === 0, all.body?.meta?.total);
  check('Injection', 'Products table still exists after DROP payload', (await prisma.product.count()) > 0);

  // 4. Mass assignment / tampering: extra fields must be rejected
  const ma = await call('PATCH', '/customer/me', { token: alice.token, body: { fullName: 'Alice', status: 'ADMIN', id: 1, referrerPartnerId: 1 } });
  check('Mass assignment', 'PATCH /me with status/id/referrer -> 422', ma.status === 422, ma.status);
  const priceTamper = await call('POST', '/customer/cart/items', { token: alice.token, body: { productId: Number(product.id), quantity: 1, price: 1 } });
  check('Mass assignment', 'Cart add with price field -> 422', priceTamper.status === 422, priceTamper.status);
  const ordTamper = await call('POST', '/customer/orders', { token: alice.token, body: { addressId: alice.addressId, paymentMethod: 'COD', grandTotal: 1 } });
  check('Mass assignment', 'Place order with grandTotal -> 422', ordTamper.status === 422, ordTamper.status);
  const retTamper = await call('POST', `/customer/orders/${order.id}/returns`, { token: alice.token, body: { action: 'RETURN', reason: 'x reason', refundAmount: 99999 } });
  check('Mass assignment', 'Return with refundAmount -> 422', retTamper.status === 422, retTamper.status);

  // 5. Input limits
  for (const q of [-1, 0, 100000, 1.5, '1e9']) {
    const r = await call('POST', '/customer/cart/items', { token: bob.token, body: { productId: Number(product.id), quantity: q } });
    check('Validation', `Cart quantity ${q} rejected`, r.status === 422, r.status);
  }
  const big = await call('POST', '/customer/reviews', { token: alice.token, body: 'x'.repeat(2_000_000), raw: true, headers: { 'Content-Type': 'application/json' } });
  check('Validation', '2 MB JSON body refused (413 or 422 "too large")', big.status === 413 || (big.status === 422 && /too large/i.test(JSON.stringify(big.body?.errors ?? ''))), `${big.status} ${JSON.stringify(big.body?.errors)}`);
  const badJson = await call('POST', '/customer/cart/items', { token: alice.token, body: '{"productId":', raw: true, headers: { 'Content-Type': 'application/json' } });
  check('Validation', 'Broken JSON -> 400/422 (not 500)', [400, 422].includes(badJson.status), badJson.status);
  check('Validation', 'Non-numeric order id -> 422/404', [404, 422].includes((await call('GET', '/customer/orders/abc', { token: alice.token })).status));
  check('Validation', 'Huge order id -> 422/404', [404, 422].includes((await call('GET', '/customer/orders/99999999999999999999999', { token: alice.token })).status));

  // 6. Webhook
  const wb = { awb: `AWB${tag}`, current_status: 'DELIVERED', current_timestamp: '11 12 2026 10:00:00' };
  check('Webhook', 'Courier webhook without token -> 400/401', [400, 401].includes((await call('POST', '/webhooks/courier', { body: wb })).status));
  check('Webhook', 'Courier webhook with wrong token -> 400/401', [400, 401].includes((await call('POST', '/webhooks/courier', { body: wb, headers: { 'x-api-key': 'guess' } })).status));
  const rzp = await call('POST', '/webhooks/razorpay', { body: { event: 'payment.captured' }, headers: { 'x-razorpay-signature': 'fake' } });
  check('Webhook', 'Razorpay webhook with fake signature rejected', rzp.status >= 400 && rzp.status !== 500, rzp.status);

  // 7. Information leaks + headers
  const err = await call('GET', '/customer/orders/1', { token: 'x' });
  check('Leaks', 'Error body has no stack trace', !/at \w+ \(|node_modules|\.js:\d+/.test(err.text ?? ''));
  const h1 = await call('GET', '/products?limit=1');
  check('Headers', 'No X-Powered-By', !h1.headers.get('x-powered-by'));
  check('Headers', 'X-Content-Type-Options nosniff', h1.headers.get('x-content-type-options') === 'nosniff');
  check('Headers', 'Frame protection (X-Frame-Options or CSP frame-ancestors)', Boolean(h1.headers.get('x-frame-options') || /frame-ancestors/.test(h1.headers.get('content-security-policy') ?? '')));
  check('Headers', 'Strict-Transport-Security present', Boolean(h1.headers.get('strict-transport-security')));
  const me = await call('GET', '/customer/me', { token: alice.token });
  check('Leaks', '/me returns no secrets (password, otp, token hash)', !/password|otpHash|refreshTokenHash|secret/i.test(me.text ?? ''));
  const rev = await call('GET', `/customer/products/${product.id}/reviews`);
  check('Leaks', 'Public reviews show no mobile / email', !/\+91\d{10}|@/.test(rev.text ?? ''));
  const cors = await call('GET', '/products?limit=1', { headers: { Origin: 'https://evil.example.com' } });
  check('CORS', 'Unknown website origin is blocked', cors.status === 403 || !cors.headers.get('access-control-allow-origin'), `${cors.status} ${cors.headers.get('access-control-allow-origin')}`);

  // 8. Brute force / rate limits (OTP)
  const mobile = '+919812345678';
  let limited = false;
  for (let i = 0; i < 12 && !limited; i += 1) {
    const r = await call('POST', '/customer/auth/otp/request', { body: { channel: 'sms', mobile } });
    if (r.status === 429) limited = true;
  }
  check('Rate limit', 'OTP request flood is stopped (429)', limited);
  let verifyLimited = false;
  for (let i = 0; i < 15 && !verifyLimited; i += 1) {
    const r = await call('POST', '/customer/auth/otp/verify', { body: { channel: 'sms', mobile, otp: String(1000 + i) } });
    if (r.status === 429 || r.body?.code === 'OTP_LOCKED' || r.body?.code === 'TOO_MANY_ATTEMPTS') verifyLimited = true;
  }
  check('Rate limit', 'OTP guessing is stopped', verifyLimited);
  let returnLimited = false;
  for (let i = 0; i < 8 && !returnLimited; i += 1) {
    const r = await call('POST', `/customer/orders/${order.id}/returns`, { token: alice.token, body: { action: 'RETURN', reason: 'Wrong item delivered' } });
    if (r.status === 429) returnLimited = true;
  }
  check('Rate limit', 'Return request spam is stopped (429)', returnLimited);

  let catalog429 = 0;
  for (let i = 0; i < 150; i += 1) if ((await call('GET', `/products?limit=1&page=${(i % 5) + 1}`)).status === 429) catalog429 += 1;
  check('Rate limit', '150 catalogue reads from one network IP are not blocked (CGNAT safe)', catalog429 === 0, catalog429);

  // 9. Business logic abuse
  const helpfulOwn = await call('POST', `/customer/reviews/999999999/helpful`, { token: alice.token });
  check('Logic', 'Helpful vote on unknown review -> 404', helpfulOwn.status === 404, helpfulOwn.status);
  const dupReturn = await call('POST', `/customer/orders/${order.id}/returns`, { token: alice.token, body: { action: 'REPLACE', reason: 'Wrong item delivered' } });
  check('Logic', 'Second return on same order blocked', [409, 429].includes(dupReturn.status), dupReturn.status);
  await prisma.product.update({ where: { id: product.id }, data: { stockQty: 1 } });
  const race = await Promise.all(fx.customers.map((c) => call('POST', '/customer/cart/items', { token: c.token, body: { productId: Number(product.id), quantity: 1 } })));
  check('Logic', 'Cart add works for several users on last unit (no 500)', race.every((r) => r.status !== 500), race.map((r) => r.status).join(','));
} catch (err) {
  check('Runner', 'probe crashed', false, err.stack);
} finally {
  await cleanup(fx).catch((e) => console.error('cleanup', e.message));
  await prisma.customerNotification.deleteMany({ where: { title: 't', body: 'b' } }).catch(() => {});
  await closeDb();
  server.child.kill();
}

const failed = results.filter((r) => !r.pass);
const byArea = {};
for (const r of results) (byArea[r.area] ??= { pass: 0, fail: 0 })[r.pass ? 'pass' : 'fail'] += 1;
console.table(byArea);
for (const f of failed) console.log(`FAIL [${f.area}] ${f.name} :: ${String(f.detail).slice(0, 300)}`);
console.log(`TOTAL ${results.length} checks, ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
