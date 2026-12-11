// Race-condition and edge-case scenarios: many users hitting the SAME thing at the SAME moment.
// Real server + TEST database only. Run:
//   TEST_DATABASE_URL=".../vels_customer_api_test" node tests/perf/raceScenarios.mjs
// Output: one line per scenario (PASS / FAIL), then a summary. Exit code 1 if anything failed.
import crypto from 'node:crypto';

process.env.PERF_EXTRA_ENV = JSON.stringify({ TRUST_PROXY: '1', REVIEW_AUTO_APPROVE: 'true', UNPAID_ORDER_SWEEP: 'off' });
process.env.UNPAID_ORDER_SWEEP = 'off';
process.env.PERF_PORT = process.env.PERF_PORT || '5198';
const { call, cleanup, closeDb, createFixtures, prisma, startServer, tag } = await import('./harness.mjs');
const { adminUpdateReturn } = await import('../../src/services/returnService.js');
const { adminModerateReview } = await import('../../src/services/reviewService.js');
const { adjustProductStock } = await import('../../src/controllers/productController.js');
const { expireUnpaidOrders } = await import('../../src/services/orderService.js');

// ---------------------------------------------------------------- helpers
const results = [];
let current = '';
function check(name, pass, detail = '') {
  results.push({ group: current, name, pass: Boolean(pass), detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  console.log(`${pass ? 'PASS' : 'FAIL'}  [${current}] ${name}${pass ? '' : `  ::  ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`}`);
}
const group = (g) => { current = g; console.log(`\n=== ${g}`); };
const race = (n, fn) => Promise.all(Array.from({ length: n }, (_, i) => fn(i)));
const codes = (rs) => rs.map((r) => r.status).join(',');
const count = (rs, s) => rs.filter((r) => r.status === s).length;
const no5xx = (rs) => rs.every((r) => r.status > 0 && r.status < 500);
const B = (v) => BigInt(v);

const server = await startServer();
const fx = await createFixtures(90);
const products = []; // every product made here, with its starting stock
const coupons = [];
let ui = 0;
const users = fx.customers.map((c, i) => ({ ...c, ip: `10.77.${i >> 8}.${i & 255}` }));
const nextUser = () => users[ui++ % users.length];
const takeUsers = (n) => Array.from({ length: n }, nextUser);

function api(user, method, path, { body, headers = {} } = {}) {
  return call(method, `/customer${path}`, {
    token: user?.token,
    body,
    headers: { 'X-Forwarded-For': user?.ip ?? '10.99.0.1', ...headers },
  });
}

let pn = 0;
async function mkProduct({ stock = 10, price = 500, mrp = 600, maxPerOrder = 50, cod = true, returnable = true, windowDays = 7 } = {}) {
  pn += 1;
  const p = await prisma.product.create({
    data: {
      categoryId: fx.category.id, sku: `SKU-${tag}-r${pn}`, name: `Race Part ${pn} ${tag}`, slug: `race-${pn}-${tag}`,
      searchText: `race part ${pn}`, mrp, sellingPrice: price, stockQty: stock, maxPerOrder, codAvailable: cod,
      isReturnable: returnable, returnWindowDays: windowDays, gstRate: 18,
    },
  });
  products.push({ id: p.id, start: stock });
  return p;
}
const stockOf = async (p) => Number((await prisma.product.findUnique({ where: { id: p.id }, select: { stockQty: true } })).stockQty);
async function ledgerOk(p) {
  const start = products.find((x) => x.id === p.id)?.start ?? 0;
  const agg = await prisma.stockMovement.aggregate({ where: { productId: p.id }, _sum: { quantityChange: true } });
  const now = await stockOf(p);
  return { ok: start + Number(agg._sum.quantityChange ?? 0) === now, start, moved: Number(agg._sum.quantityChange ?? 0), now };
}
async function setCart(user, lines) {
  await prisma.cartItem.deleteMany({ where: { customerId: B(user.id) } });
  if (lines.length) {
    await prisma.cartItem.createMany({
      data: lines.map(([p, qty]) => ({ customerId: B(user.id), productId: p.id, quantity: qty, unitPriceSnapshot: p.sellingPrice })),
    });
  }
}
const placeCod = (user, extra = {}, headers = {}) =>
  api(user, 'POST', '/orders', { body: { addressId: user.addressId, paymentMethod: 'COD', ...extra }, headers });
const ordersFor = (p) => prisma.orderItem.count({ where: { productId: p.id, order: { status: { not: 'CANCELLED' } } } });

let cn = 0;
async function mkCoupon(o = {}) {
  cn += 1;
  const c = await prisma.coupon.create({
    data: {
      code: `R${tag}${cn}`.toUpperCase().slice(0, 40), title: `Race coupon ${cn}`, discountType: o.type ?? 'FLAT',
      discountValue: o.value ?? 50, minOrderAmount: o.minOrder ?? 0, maxDiscountAmount: o.maxDiscount ?? null,
      usageLimitTotal: o.total ?? null, usageLimitPerCustomer: o.perCustomer ?? 1,
      startsAt: o.startsAt ?? new Date(Date.now() - 3600_000), endsAt: o.endsAt ?? new Date(Date.now() + 86400_000),
      isActive: o.active ?? true,
    },
  });
  coupons.push(c);
  return c;
}

let on = 0;
/** An order made straight in the DB (for states the API cannot reach quickly: delivered, online-pending). */
async function dbOrder(user, p, qty, { status = 'DELIVERED', method = 'COD', deliveredDaysAgo = 1, payStatus, gatewayOrderId, dueInMin = 15, lineTotal } = {}) {
  on += 1;
  await prisma.product.update({ where: { id: p.id }, data: { stockQty: { decrement: qty } } });
  await prisma.stockMovement.create({ data: { productId: p.id, movementType: 'ORDER_RESERVED', quantityChange: -qty, balanceBefore: 0, balanceAfter: 0, reason: 'race fixture', reference: `F-${tag}-${on}`, createdByType: 'SYSTEM' } });
  const unit = Number(p.sellingPrice);
  const total = lineTotal ?? unit * qty;
  return prisma.order.create({
    data: {
      orderNumber: `ORD-${tag}-${on}`, customerId: B(user.id), paymentMethod: method, status,
      itemsMrpTotal: Number(p.mrp) * qty, itemsTotal: total, grandTotal: total,
      shipName: 'Race', shipPhone: '+919800000001', shipAddressLine: 'x', shipArea: 'y', shipCityDistrict: 'Madurai', shipState: 'Tamil Nadu', shipPincode: '625001',
      placedAt: new Date(), deliveredAt: status === 'DELIVERED' ? new Date(Date.now() - deliveredDaysAgo * 86400_000) : null,
      paymentDueAt: method === 'ONLINE' ? new Date(Date.now() + dueInMin * 60_000) : null,
      items: { create: [{ productId: p.id, productName: p.name, sku: p.sku, mrp: Number(p.mrp), unitPrice: unit, quantity: qty, lineTotal: total, gstRate: 18, returnWindowDays: p.isReturnable ? p.returnWindowDays : null }] },
      payments: { create: [{ method, status: payStatus ?? (method === 'COD' ? 'COD_PENDING' : 'CREATED'), amount: total, gateway: method === 'COD' ? 'COD' : 'RAZORPAY', gatewayOrderId: gatewayOrderId ?? null }] },
    },
    include: { items: true, payments: true },
  });
}
const sign = (orderId, paymentId) => crypto.createHmac('sha256', 'perf-rzp-secret').update(`${orderId}|${paymentId}`).digest('hex');
function webhook(event, gatewayOrderId, paymentId) {
  const raw = JSON.stringify({ event, payload: { payment: { entity: { id: paymentId, order_id: gatewayOrderId, method: 'upi' } } } });
  const sig = crypto.createHmac('sha256', 'perf-rzp-webhook-secret').update(raw).digest('hex');
  return call('POST', '/webhooks/razorpay', { body: raw, raw: true, headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': sig } });
}
function adminAdjust(p, delta) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      status(c) { this.statusCode = c; return this; },
      json(b) { resolve({ status: this.statusCode, body: b }); return this; },
      set() { return this; }, setHeader() {},
    };
    adjustProductStock({ params: { id: String(p.id) }, body: { delta, reason: 'race test' }, user: { id: null }, headers: {}, ip: '127.0.0.1', get: () => undefined }, res)
      .catch((e) => resolve({ status: 500, body: { message: e.message } }));
  });
}
const settle = (p) => p.then((v) => ({ ok: true, v }), (e) => ({ ok: false, e }));

try {
  // ======================================================================== A. LAST-UNIT STOCK RACES
  group('A. Stock races');
  for (const [n, users_] of [[3, 3], [10, 10], [25, 25]]) {
    const p = await mkProduct({ stock: 1 });
    const us = takeUsers(users_);
    for (const u of us) await setCart(u, [[p, 1]]);
    const rs = await race(n, (i) => placeCod(us[i]));
    check(`stock 1, ${n} buyers at once -> exactly 1 order`, count(rs, 201) === 1, codes(rs));
    check(`stock 1, ${n} buyers -> nobody gets a 500`, no5xx(rs), codes(rs));
    check(`stock 1, ${n} buyers -> stock is 0, not negative`, (await stockOf(p)) === 0, await stockOf(p));
    check(`stock 1, ${n} buyers -> losers told OUT_OF_STOCK`, rs.filter((r) => r.status !== 201).every((r) => ['OUT_OF_STOCK', 'INSUFFICIENT_STOCK', 'QUOTE_CHANGED'].includes(r.body?.code)), rs.map((r) => r.body?.code).join(','));
    check(`stock 1, ${n} buyers -> stock ledger adds up`, (await ledgerOk(p)).ok, await ledgerOk(p));
  }
  {
    const p = await mkProduct({ stock: 1 });
    const us = takeUsers(3);
    for (const u of us) await setCart(u, [[p, 1]]);
    const rs = await race(3, (i) => placeCod(us[i]));
    const loser = us[rs.findIndex((r) => r.status !== 201)];
    const cart = await prisma.cartItem.count({ where: { customerId: B(loser.id) } });
    check('loser keeps the item in cart (not silently emptied)', cart === 1, cart);
  }
  for (const [stock, n, qty, expectWin] of [[5, 20, 1, 5], [5, 6, 2, 2], [7, 10, 3, 2], [10, 40, 1, 10]]) {
    const p = await mkProduct({ stock });
    const us = takeUsers(n);
    for (const u of us) await setCart(u, [[p, qty]]);
    const rs = await race(n, (i) => placeCod(us[i]));
    const left = await stockOf(p);
    check(`stock ${stock}, ${n} buyers x qty ${qty} -> exactly ${expectWin} orders`, count(rs, 201) === expectWin, codes(rs));
    check(`stock ${stock}, ${n} buyers x qty ${qty} -> stock left ${stock - expectWin * qty}`, left === stock - expectWin * qty, left);
    check(`stock ${stock}, ${n} buyers x qty ${qty} -> DB order lines = ${expectWin}`, (await ordersFor(p)) === expectWin, await ordersFor(p));
  }
  {
    const a = await mkProduct({ stock: 1 });
    const b = await mkProduct({ stock: 100 });
    const us = takeUsers(4);
    for (const u of us) await setCart(u, [[a, 1], [b, 2]]);
    const rs = await race(4, (i) => placeCod(us[i]));
    check('2-item cart (A last unit + B plenty), 4 buyers -> 1 order', count(rs, 201) === 1, codes(rs));
    check('2-item cart -> losers did NOT take B stock (full rollback)', (await stockOf(b)) === 98, await stockOf(b));
    check('2-item cart -> A is 0', (await stockOf(a)) === 0, await stockOf(a));
  }
  {
    const a = await mkProduct({ stock: 100 });
    const b = await mkProduct({ stock: 100 });
    const us = takeUsers(12);
    for (const [i, u] of us.entries()) await setCart(u, i % 2 ? [[a, 1], [b, 1]] : [[b, 1], [a, 1]]);
    const rs = await race(12, (i) => placeCod(us[i]));
    check('12 buyers, carts A+B and B+A (deadlock trap) -> all 12 succeed', count(rs, 201) === 12, codes(rs));
    check('A+B / B+A -> stock A and B both 88', (await stockOf(a)) === 88 && (await stockOf(b)) === 88, `${await stockOf(a)} ${await stockOf(b)}`);
  }

  // ======================================================================== B. SAME USER, TWO PHONES / DOUBLE TAP
  group('B. Same user double submit');
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 2]]);
    const rs = await race(2, () => placeCod(u));
    check('same user, 2 phones, same cart at once -> only 1 order', count(rs, 201) === 1, codes(rs));
    check('same user, 2 phones -> stock reduced once (8)', (await stockOf(p)) === 8, await stockOf(p));
    check('same user, 2 phones -> no 500', no5xx(rs), codes(rs));
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const rs = await race(5, () => placeCod(u));
    check('same user taps "Place order" 5 times -> 1 order', count(rs, 201) === 1, codes(rs));
    check('5 taps -> stock 9', (await stockOf(p)) === 9, await stockOf(p));
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const key = `idem-${tag}-1`;
    const r1 = await placeCod(u, {}, { 'Idempotency-Key': key });
    const r2 = await placeCod(u, {}, { 'Idempotency-Key': key });
    check('same Idempotency-Key twice -> same order replayed', r1.status === 201 && r2.status === 201 && r1.body?.data?.order?.orderNumber === r2.body?.data?.order?.orderNumber, `${r1.status} ${r2.status}`);
    check('same Idempotency-Key twice -> stock reduced once', (await stockOf(p)) === 9, await stockOf(p));
    const r3 = await placeCod(u, { notes: 'different' }, { 'Idempotency-Key': key });
    check('same key, different body -> 409 DUPLICATE_REQUEST', r3.status === 409 && r3.body?.code === 'DUPLICATE_REQUEST', `${r3.status} ${r3.body?.code}`);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const rs = await race(5, () => placeCod(u, {}, { 'Idempotency-Key': `idem-${tag}-par` }));
    const orders = await prisma.orderItem.count({ where: { productId: p.id } });
    check('same Idempotency-Key 5x in parallel -> 1 order in DB', orders === 1, `${orders} orders, ${codes(rs)}`);
    check('same key 5x parallel -> no 500', no5xx(rs), codes(rs));
  }
  {
    const u = nextUser();
    await setCart(u, []);
    const r = await placeCod(u);
    check('empty cart -> 409 CART_EMPTY', r.status === 409 && r.body?.code === 'CART_EMPTY', `${r.status} ${r.body?.code}`);
  }

  // ======================================================================== C. THINGS CHANGE BETWEEN CART AND PAY
  group('C. Changes during checkout');
  {
    const p = await mkProduct({ stock: 10, price: 500 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const q = await api(u, 'POST', '/checkout/quote', { body: { addressId: u.addressId, paymentMethod: 'COD' } });
    await prisma.product.update({ where: { id: p.id }, data: { sellingPrice: 450 } });
    const r = await placeCod(u, { quoteHash: q.body?.data?.quoteHash });
    check('price changed after quote -> 409 QUOTE_CHANGED', r.status === 409 && r.body?.code === 'QUOTE_CHANGED', `${r.status} ${r.body?.code}`);
    check('price changed -> stock untouched', (await stockOf(p)) === 10, await stockOf(p));
  }
  {
    const p = await mkProduct({ stock: 2 });
    const [u1, u2] = takeUsers(2);
    await setCart(u1, [[p, 2]]);
    await setCart(u2, [[p, 2]]);
    const q = await api(u2, 'POST', '/checkout/quote', { body: { addressId: u2.addressId, paymentMethod: 'COD' } });
    await placeCod(u1);
    const r = await placeCod(u2, { quoteHash: q.body?.data?.quoteHash });
    check('quote OK, then someone else buys all stock -> order refused', r.status !== 201 && r.status < 500, `${r.status} ${r.body?.code}`);
    check('-> stock 0 (not -2)', (await stockOf(p)) === 0, await stockOf(p));
  }
  for (const [label, data] of [['deactivated', { isActive: false }], ['deleted', { deletedAt: new Date() }]]) {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    await prisma.product.update({ where: { id: p.id }, data });
    const r = await placeCod(u);
    check(`product ${label} after add-to-cart -> order refused`, r.status !== 201 && r.status < 500, `${r.status} ${r.body?.code}`);
    check(`product ${label} -> stock untouched`, (await stockOf(p)) === 10, await stockOf(p));
    const cart = await api(u, 'GET', '/cart');
    check(`product ${label} -> GET cart still works`, cart.status === 200, cart.status);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 5]]);
    await prisma.product.update({ where: { id: p.id }, data: { stockQty: 3 } });
    products.find((x) => x.id === p.id).start = 3;
    const r = await placeCod(u);
    check('cart qty 5 but stock dropped to 3 -> refused', r.status !== 201 && r.status < 500, `${r.status} ${r.body?.code}`);
    check('-> stock still 3', (await stockOf(p)) === 3, await stockOf(p));
  }
  {
    const p = await mkProduct({ stock: 10, cod: false });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const r = await placeCod(u);
    check('COD on a no-COD product -> 422', r.status === 422, `${r.status} ${r.body?.code}`);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const [u, other] = takeUsers(2);
    await setCart(u, [[p, 1]]);
    const r = await api(u, 'POST', '/orders', { body: { addressId: other.addressId, paymentMethod: 'COD' } });
    check("order to someone else's address -> 404", r.status === 404, r.status);
    await prisma.customerAddress.update({ where: { id: B(u.addressId) }, data: { deletedAt: new Date() } });
    const r2 = await placeCod(u);
    check('order to a deleted address -> 404', r2.status === 404, r2.status);
    await prisma.customerAddress.update({ where: { id: B(u.addressId) }, data: { deletedAt: null, isDefault: true } });
  }

  // ======================================================================== D. ADMIN STOCK + CANCEL vs BUYERS
  group('D. Admin stock & cancel races');
  {
    const p = await mkProduct({ stock: 10 });
    const rs = await race(5, () => adminAdjust(p, -3));
    check('admin: 5 parallel "-3" on stock 10 -> exactly 3 succeed', rs.filter((r) => r.status === 200).length === 3, codes(rs));
    check('admin: -> stock 1, never negative', (await stockOf(p)) === 1, await stockOf(p));
    check('admin: -> ledger adds up', (await ledgerOk(p)).ok, await ledgerOk(p));
  }
  {
    const p = await mkProduct({ stock: 10 });
    const us = takeUsers(10);
    for (const u of us) await setCart(u, [[p, 1]]);
    const [adm, ...rs] = await Promise.all([adminAdjust(p, -5), ...us.map((u) => placeCod(u))]);
    const wins = count(rs, 201);
    const left = await stockOf(p);
    check('admin -5 while 10 buyers order (stock 10) -> stock never negative', left >= 0, left);
    check('admin -5 + buyers -> numbers add up', left === 10 - wins - (adm.status === 200 ? 5 : 0), `left ${left}, wins ${wins}, admin ${adm.status}`);
    check('admin -5 + buyers -> ledger adds up', (await ledgerOk(p)).ok, await ledgerOk(p));
  }
  for (let round = 1; round <= 3; round += 1) {
    const p = await mkProduct({ stock: 20 });
    const [canceller, ...buyers] = takeUsers(11);
    await setCart(canceller, [[p, 5]]);
    const placed = await placeCod(canceller);
    for (const u of buyers) await setCart(u, [[p, 1]]);
    const [c, ...rs] = await Promise.all([
      api(canceller, 'POST', `/orders/${placed.body?.data?.order?.id}/cancel`, { body: { reason: 'Changed my mind' } }),
      ...buyers.map((u) => placeCod(u)),
    ]);
    const wins = count(rs, 201);
    const left = await stockOf(p);
    check(`cancel (gives back 5) while 10 others buy, round ${round} -> stock exact`, c.status === 200 && left === 20 - wins, `cancel ${c.status}, left ${left}, expected ${20 - wins}`);
    check(`cancel vs buyers round ${round} -> ledger adds up`, (await ledgerOk(p)).ok, await ledgerOk(p));
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 4]]);
    const placed = await placeCod(u);
    const id = placed.body?.data?.order?.id;
    const rs = await race(5, () => api(u, 'POST', `/orders/${id}/cancel`, { body: { reason: 'Changed my mind' } }));
    check('cancel same order 5x at once -> 1 success', count(rs, 200) === 1, codes(rs));
    check('cancel 5x -> stock given back only once (10)', (await stockOf(p)) === 10, await stockOf(p));
    check('cancel 5x -> others told NOT_CANCELLABLE', rs.filter((r) => r.status !== 200).every((r) => r.body?.code === 'NOT_CANCELLABLE'), rs.map((r) => r.body?.code).join(','));
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const o = await dbOrder(u, p, 2, { status: 'DELIVERED' });
    const r = await api(u, 'POST', `/orders/${o.id}/cancel`, { body: { reason: 'Too late' } });
    check('cancel a delivered order -> 409', r.status === 409, `${r.status} ${r.body?.code}`);
    check('cancel delivered -> no stock back', (await stockOf(p)) === 8, await stockOf(p));
    const other = nextUser();
    const r2 = await api(other, 'POST', `/orders/${o.id}/cancel`, { body: { reason: 'Not mine' } });
    check("cancel someone else's order -> 404", r2.status === 404, r2.status);
  }

  // ======================================================================== E. ONLINE PAYMENT RACES
  group('E. Payment races');
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v1`;
    const o = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw });
    const body = { gatewayOrderId: gw, gatewayPaymentId: `pay_${tag}_1`, signature: sign(gw, `pay_${tag}_1`) };
    const rs = await race(5, () => api(u, 'POST', `/orders/${o.id}/verify-payment`, { body }));
    const inv = await prisma.invoice.count({ where: { orderId: o.id, status: 'ISSUED' } });
    const hist = await prisma.orderStatusHistory.count({ where: { orderId: o.id, toStatus: 'PLACED' } });
    check('verify payment 5x at once -> no 500', no5xx(rs), codes(rs));
    check('verify payment 5x -> exactly 1 invoice', inv === 1, inv);
    check('verify payment 5x -> PLACED written once', hist === 1, hist);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v2`;
    const o = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw });
    const body = { gatewayOrderId: gw, gatewayPaymentId: `pay_${tag}_2`, signature: sign(gw, `pay_${tag}_2`) };
    const rs = await Promise.all([api(u, 'POST', `/orders/${o.id}/verify-payment`, { body }), webhook('payment.captured', gw, `pay_${tag}_2`), webhook('order.paid', gw, `pay_${tag}_2`)]);
    const inv = await prisma.invoice.count({ where: { orderId: o.id, status: 'ISSUED' } });
    const ord = await prisma.order.findUnique({ where: { id: o.id } });
    check('app verify + 2 webhooks at once -> no 500', no5xx(rs), codes(rs));
    check('app verify + webhooks -> 1 invoice', inv === 1, inv);
    check('app verify + webhooks -> order PLACED', ord.status === 'PLACED', ord.status);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v3`;
    const o = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw });
    const rs = await race(6, () => webhook('payment.captured', gw, `pay_${tag}_3`));
    check('same webhook delivered 6x at once -> all 2xx', rs.every((r) => r.status === 200), codes(rs));
    check('same webhook 6x -> 1 invoice', (await prisma.invoice.count({ where: { orderId: o.id, status: 'ISSUED' } })) === 1);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v4`;
    const o = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw });
    const bad = await api(u, 'POST', `/orders/${o.id}/verify-payment`, { body: { gatewayOrderId: gw, gatewayPaymentId: 'pay_fake1', signature: 'a'.repeat(64) } });
    check('forged payment signature -> 400 PAYMENT_FAILED', bad.status === 400, `${bad.status} ${bad.body?.code}`);
    check('forged signature -> order still PAYMENT_PENDING', (await prisma.order.findUnique({ where: { id: o.id } })).status === 'PAYMENT_PENDING');
    const wrong = await api(u, 'POST', `/orders/${o.id}/verify-payment`, { body: { gatewayOrderId: 'order_other1', gatewayPaymentId: 'pay_x1', signature: sign('order_other1', 'pay_x1') } });
    check('valid signature for a DIFFERENT gateway order -> refused', wrong.status === 400, `${wrong.status} ${wrong.body?.code}`);
    const forged = await webhook('payment.captured', gw, 'pay_x2').then(() => call('POST', '/webhooks/razorpay', { body: { event: 'payment.captured' }, headers: { 'X-Razorpay-Signature': 'bad' } }));
    check('webhook with bad signature -> rejected', forged.status >= 400 && forged.status < 500, forged.status);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v5`;
    const o = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw, dueInMin: -1 });
    const r = await api(u, 'POST', `/orders/${o.id}/verify-payment`, { body: { gatewayOrderId: gw, gatewayPaymentId: `pay_${tag}_5`, signature: sign(gw, `pay_${tag}_5`) } });
    check('verify after the 15-min window -> 409 PAYMENT_LATE', r.status === 409 && r.body?.code === 'PAYMENT_LATE', `${r.status} ${r.body?.code}`);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v6`;
    const o = await dbOrder(u, p, 2, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw });
    const body = { gatewayOrderId: gw, gatewayPaymentId: `pay_${tag}_6`, signature: sign(gw, `pay_${tag}_6`) };
    const [c, v] = await Promise.all([api(u, 'POST', `/orders/${o.id}/cancel`, { body: { reason: 'Changed my mind' } }), api(u, 'POST', `/orders/${o.id}/verify-payment`, { body })]);
    const ord = await prisma.order.findUnique({ where: { id: o.id } });
    const inv = await prisma.invoice.count({ where: { orderId: o.id, status: 'ISSUED' } });
    const pay = await prisma.payment.findFirst({ where: { orderId: o.id } });
    // Valid endings: cancel first (pay refused) | pay first, then the PLACED order is cancelled and the money flagged REFUNDED.
    const okEnd = (c.status === 200 && v.status !== 200 && pay.status !== 'PAID')
      || (v.status === 200 && c.status !== 200 && ord.status === 'PLACED')
      || (v.status === 200 && c.status === 200 && ord.status === 'CANCELLED' && pay.status === 'REFUNDED');
    check('cancel + pay at the same moment -> a valid ending, money never lost', okEnd, `cancel ${c.status} verify ${v.status} order ${ord.status} pay ${pay.status}`);
    check('cancel + pay -> never "cancelled but invoiced"', !(ord.status === 'CANCELLED' && inv > 0), `${ord.status} inv ${inv}`);
    check('cancel + pay -> stock right for the winner', (await stockOf(p)) === (ord.status === 'CANCELLED' ? 10 : 8), `${ord.status} ${await stockOf(p)}`);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v7`;
    const o = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw });
    await api(u, 'POST', `/orders/${o.id}/cancel`, { body: { reason: 'Changed my mind' } });
    const w = await webhook('payment.captured', gw, `pay_${tag}_7`);
    const ord = await prisma.order.findUnique({ where: { id: o.id }, include: { payments: true } });
    const inv = await prisma.invoice.count({ where: { orderId: o.id, status: 'ISSUED' } });
    check('money captured AFTER customer cancelled -> no invoice issued', inv === 0, `inv ${inv}, webhook ${w.status}`);
    check('money captured after cancel -> order stays CANCELLED', ord.status === 'CANCELLED', ord.status);
    check('money captured after cancel -> payment marked for refund', ord.payments.some((pm) => pm.status === 'REFUNDED' || /refund/i.test(pm.failureReason ?? '')), ord.payments.map((pm) => `${pm.status}:${pm.failureReason}`).join('|'));
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_v8`;
    const o = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw });
    await webhook('payment.captured', gw, `pay_${tag}_8`);
    await webhook('payment.failed', gw, `pay_${tag}_8`);
    const pay = await prisma.payment.findFirst({ where: { orderId: o.id } });
    check('late "payment.failed" after capture -> payment stays PAID', pay.status === 'PAID', pay.status);
  }

  // ======================================================================== F. COUPON RACES
  group('F. Coupon races');
  for (const [limit, n] of [[1, 5], [3, 10], [1, 15]]) {
    const c = await mkCoupon({ total: limit, perCustomer: 1, value: 50 });
    const p = await mkProduct({ stock: 100 });
    const us = takeUsers(n);
    for (const u of us) await setCart(u, [[p, 1]]);
    const rs = await race(n, (i) => placeCod(us[i], { couponCode: c.code }));
    const used = await prisma.couponRedemption.count({ where: { couponId: c.id, releasedAt: null } });
    check(`coupon limit ${limit}, ${n} users at once -> exactly ${limit} used`, used === limit && count(rs, 201) === limit, `used ${used}, ${codes(rs)}`);
    check(`coupon limit ${limit} -> losers told COUPON_INVALID`, rs.filter((r) => r.status !== 201).every((r) => r.body?.code === 'COUPON_INVALID'), rs.map((r) => r.body?.code).join(','));
  }
  {
    const c = await mkCoupon({ total: 10, perCustomer: 1 });
    const p = await mkProduct({ stock: 100 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const r1 = await placeCod(u, { couponCode: c.code });
    await setCart(u, [[p, 1]]);
    const r2 = await placeCod(u, { couponCode: c.code });
    check('per-customer limit 1 -> second use refused', r1.status === 201 && r2.status === 422, `${r1.status} ${r2.status}`);
  }
  {
    const c = await mkCoupon({ total: 1 });
    const p = await mkProduct({ stock: 100 });
    const [a, b] = takeUsers(2);
    await setCart(a, [[p, 1]]);
    const r1 = await placeCod(a, { couponCode: c.code });
    await api(a, 'POST', `/orders/${r1.body?.data?.order?.id}/cancel`, { body: { reason: 'Changed my mind' } });
    await setCart(b, [[p, 1]]);
    const r2 = await placeCod(b, { couponCode: c.code });
    check('coupon comes back after the order is cancelled', r2.status === 201, `${r2.status} ${r2.body?.code}`);
  }
  for (const [label, o] of [
    ['expired', { endsAt: new Date(Date.now() - 60_000) }],
    ['not started yet', { startsAt: new Date(Date.now() + 3600_000) }],
    ['switched off', { active: false }],
    ['min order 10000 not met', { minOrder: 10000 }],
  ]) {
    const c = await mkCoupon(o);
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const r = await placeCod(u, { couponCode: c.code });
    check(`coupon ${label} -> 422 COUPON_INVALID`, r.status === 422 && r.body?.code === 'COUPON_INVALID', `${r.status} ${r.body?.code}`);
    check(`coupon ${label} -> stock untouched`, (await stockOf(p)) === 10, await stockOf(p));
  }
  {
    const c = await mkCoupon({ type: 'FLAT', value: 100000 });
    const p = await mkProduct({ stock: 10, price: 500 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const q = await api(u, 'POST', '/checkout/quote', { body: { addressId: u.addressId, paymentMethod: 'COD', couponCode: c.code } });
    check('flat 1,00,000 coupon on a 500 order -> total never below 0', q.status === 422 || (q.status === 200 && q.body.data.grandTotal >= 0), `${q.status} ${q.body?.data?.grandTotal}`);
  }
  {
    const c = await mkCoupon({ type: 'PERCENT', value: 50, maxDiscount: 100 });
    const p = await mkProduct({ stock: 10, price: 1000, mrp: 1200 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const q = await api(u, 'POST', '/checkout/quote', { body: { addressId: u.addressId, paymentMethod: 'COD', couponCode: c.code } });
    check('50% coupon capped at 100 -> discount is 100', q.status === 200 && q.body.data.couponDiscount === 100, `${q.status} ${q.body?.data?.couponDiscount}`);
  }
  {
    const c = await mkCoupon({ total: 5 });
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const q = await api(u, 'POST', '/checkout/quote', { body: { addressId: u.addressId, paymentMethod: 'COD', couponCode: c.code } });
    await prisma.coupon.update({ where: { id: c.id }, data: { isActive: false } });
    const r = await placeCod(u, { couponCode: c.code, quoteHash: q.body?.data?.quoteHash });
    check('coupon switched off between quote and pay -> refused', r.status === 422 || r.status === 409, `${r.status} ${r.body?.code}`);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const r = await placeCod(u, { couponCode: 'NOSUCHCODE1' });
    check('unknown coupon code -> 422, no 500', r.status === 422, `${r.status} ${r.body?.code}`);
  }

  // ======================================================================== G. CART & WISHLIST
  group('G. Cart & wishlist');
  {
    const p = await mkProduct({ stock: 100 });
    const u = nextUser();
    await setCart(u, []);
    const rs = await race(8, () => api(u, 'POST', '/cart/items', { body: { productId: Number(p.id), quantity: 1 } }));
    const rows = await prisma.cartItem.count({ where: { customerId: B(u.id), productId: p.id } });
    check('"Add to cart" tapped 8x at once -> no error shown to user', rs.every((r) => r.status === 201), codes(rs));
    check('8x add -> one cart row only', rows === 1, rows);
  }
  {
    const p = await mkProduct({ stock: 100, maxPerOrder: 5 });
    const u = nextUser();
    await setCart(u, [[p, 1]]);
    const rs = await race(10, () => api(u, 'POST', '/cart/items', { body: { productId: Number(p.id), quantity: 1 } }));
    const row = await prisma.cartItem.findFirst({ where: { customerId: B(u.id), productId: p.id } });
    check('max 5 per order, 10 parallel +1 -> cart qty never above 5', Number(row.quantity) <= 5, row.quantity);
    check('max 5 per order -> no 500', no5xx(rs), codes(rs));
  }
  {
    const p = await mkProduct({ stock: 3, maxPerOrder: 50 });
    const pMax = await mkProduct({ stock: 100, maxPerOrder: 2 });
    const p0 = await mkProduct({ stock: 0 });
    const pOff = await mkProduct({ stock: 10 });
    await prisma.product.update({ where: { id: pOff.id }, data: { isActive: false } });
    const u = nextUser();
    await setCart(u, []);
    const a = await api(u, 'POST', '/cart/items', { body: { productId: Number(p.id), quantity: 4 } });
    check('add qty 4 when stock 3 -> 422 INSUFFICIENT_STOCK', a.status === 422 && a.body?.code === 'INSUFFICIENT_STOCK', `${a.status} ${a.body?.code}`);
    const b = await api(u, 'POST', '/cart/items', { body: { productId: Number(pMax.id), quantity: 3 } });
    check('add 3 when max per order 2 -> 409 LIMIT_REACHED', b.status === 409 && b.body?.code === 'LIMIT_REACHED', `${b.status} ${b.body?.code}`);
    const c = await api(u, 'POST', '/cart/items', { body: { productId: Number(p0.id), quantity: 1 } });
    check('add an out-of-stock product -> 422 OUT_OF_STOCK', c.status === 422 && c.body?.code === 'OUT_OF_STOCK', `${c.status} ${c.body?.code}`);
    const d = await api(u, 'POST', '/cart/items', { body: { productId: Number(pOff.id), quantity: 1 } });
    check('add a switched-off product -> 404', d.status === 404, d.status);
    const e = await api(u, 'POST', '/cart/items', { body: { productId: 999999999, quantity: 1 } });
    check('add a product id that does not exist -> 404', e.status === 404, e.status);
    await api(u, 'POST', '/cart/items', { body: { productId: Number(p.id), quantity: 1 } });
    const item = await prisma.cartItem.findFirst({ where: { customerId: B(u.id), productId: p.id } });
    const f = await api(u, 'PATCH', `/cart/items/${item.id}`, { body: { quantity: 10 } });
    check('change cart qty above stock -> 422', f.status === 422, `${f.status} ${f.body?.code}`);
    const g = await api(u, 'PATCH', `/cart/items/${item.id}`, { body: { quantity: 0 } });
    check('change cart qty to 0 -> item removed', g.status === 200 && (await prisma.cartItem.count({ where: { id: item.id } })) === 0, g.status);
    await api(u, 'POST', '/cart/items', { body: { productId: Number(p.id), quantity: 1 } });
    const mine = await prisma.cartItem.findFirst({ where: { customerId: B(u.id) } });
    const other = nextUser();
    const h = await api(other, 'DELETE', `/cart/items/${mine.id}`);
    check("delete someone else's cart item -> 404", h.status === 404 && (await prisma.cartItem.count({ where: { id: mine.id } })) === 1, h.status);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const rs = await race(8, () => api(u, 'POST', '/wishlist/items', { body: { productId: Number(p.id) } }));
    const rows = await prisma.wishlistItem.count({ where: { customerId: B(u.id), productId: p.id } });
    check('wishlist heart tapped 8x at once -> no error shown', rs.every((r) => r.status === 200 || r.status === 201), codes(rs));
    check('wishlist 8x -> one row only', rows === 1, rows);
  }

  // ======================================================================== H. RETURNS
  group('H. Returns');
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const o = await dbOrder(u, p, 2);
    const rs = await race(5, () => api(u, 'POST', `/orders/${o.id}/returns`, { body: { action: 'RETURN', reason: 'Wrong item delivered' } }));
    const made = await prisma.returnRequest.count({ where: { orderId: o.id } });
    check('return requested 5x at once -> 1 return created', made === 1 && count(rs, 201) === 1, `${made}, ${codes(rs)}`);
    check('return 5x -> no 500', no5xx(rs), codes(rs));
    const ret = await prisma.returnRequest.findFirst({ where: { orderId: o.id } });
    const cs = await race(5, () => api(u, 'POST', `/returns/${ret.id}/cancel`));
    check('cancel the same return 5x at once -> 1 success', count(cs, 200) === 1, codes(cs));
    // fresh network IP: the 5 parallel attempts above used up this IP's return rate limit (5 / 15 min)
    const again = await api({ ...u, ip: '10.88.0.1' }, 'POST', `/orders/${o.id}/returns`, { body: { action: 'REPLACE', reason: 'Damaged item' } });
    check('after cancelling a return, a new one is allowed', again.status === 201, `${again.status} ${again.body?.code}`);
    const other = nextUser();
    const theirs = await api(other, 'POST', `/orders/${o.id}/returns`, { body: { action: 'RETURN', reason: 'Wrong item delivered' } });
    check("return on someone else's order -> 404", theirs.status === 404, theirs.status);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const placed = await dbOrder(u, p, 1, { status: 'PLACED' });
    const r1 = await api(u, 'POST', `/orders/${placed.id}/returns`, { body: { action: 'RETURN', reason: 'Wrong item delivered' } });
    check('return an order not yet delivered -> 409', r1.status === 409, `${r1.status} ${r1.body?.code}`);
    const old = await dbOrder(u, p, 1, { deliveredDaysAgo: 10 });
    const r2 = await api(u, 'POST', `/orders/${old.id}/returns`, { body: { action: 'RETURN', reason: 'Wrong item delivered' } });
    check('return after the 7-day window -> 409', r2.status === 409, `${r2.status} ${r2.body?.code}`);
    const o3 = await dbOrder(u, p, 2);
    const r3 = await api(u, 'POST', `/orders/${o3.id}/returns`, { body: { action: 'RETURN', reason: 'Wrong item delivered', items: [{ orderItemId: Number(o3.items[0].id), quantity: 5 }] } });
    check('return 5 when only 2 were bought -> 422', r3.status === 422, `${r3.status} ${r3.body?.code}`);
  }
  {
    const p = await mkProduct({ stock: 10, returnable: false, windowDays: 0 });
    const u = nextUser();
    const o = await dbOrder(u, p, 1);
    const r = await api(u, 'POST', `/orders/${o.id}/returns`, { body: { action: 'RETURN', reason: 'Wrong item delivered' } });
    check('return a non-returnable product -> 409', r.status === 409, `${r.status} ${r.body?.code}`);
  }
  {
    const p = await mkProduct({ stock: 10, price: 500 });
    const u = nextUser();
    const o = await dbOrder(u, p, 2, { lineTotal: 900 }); // 100 coupon discount was applied
    const r = await api(u, 'POST', `/orders/${o.id}/returns`, { body: { action: 'RETURN', reason: 'Wrong item delivered', items: [{ orderItemId: Number(o.items[0].id), quantity: 1 }] } });
    check('refund = what was really paid (450, not 500)', r.status === 201 && Number(r.body?.data?.refundAmount) === 450, `${r.status} ${r.body?.data?.refundAmount}`);
    const id = r.body?.data?.id;
    for (const s of ['APPROVED', 'PICKED_UP']) await adminUpdateReturn(id, { status: s }, { actorType: 'SYSTEM', actorId: null });
    const before = await stockOf(p);
    const rs = await Promise.all(Array.from({ length: 4 }, () => settle(adminUpdateReturn(id, { status: 'RECEIVED' }, { actorType: 'SYSTEM', actorId: null }))));
    check('admin marks RECEIVED 4x at once -> 1 success', rs.filter((x) => x.ok).length === 1, rs.map((x) => (x.ok ? 'ok' : x.e.code)).join(','));
    check('RECEIVED 4x -> stock back only once (+1)', (await stockOf(p)) === before + 1, `${before} -> ${await stockOf(p)}`);
    const skip = await settle(adminUpdateReturn(id, { status: 'REPLACED' }, { actorType: 'SYSTEM', actorId: null }));
    check('admin: REPLACED on a RETURN request -> refused', !skip.ok, skip.ok ? 'allowed' : skip.e.code);
  }

  // ======================================================================== I. REVIEWS
  group('I. Reviews');
  {
    const p = await mkProduct({ stock: 100 });
    const us = takeUsers(12);
    const orders = [];
    for (const u of us) orders.push(await dbOrder(u, p, 1));
    const rs = await race(12, (i) => api(us[i], 'POST', '/reviews', { body: { orderItemId: Number(orders[i].items[0].id), rating: (i % 5) + 1, comment: 'Good part' } }));
    const prod = await prisma.product.findUnique({ where: { id: p.id } });
    const approved = await prisma.productReview.count({ where: { productId: p.id, status: 'APPROVED' } });
    check('12 customers review the same product at once -> all saved', count(rs, 201) === 12, codes(rs));
    check('12 reviews at once -> product ratingCount is 12', prod.ratingCount === approved && approved === 12, `ratingCount ${prod.ratingCount}, approved ${approved}`);
    const avg = await prisma.productReview.aggregate({ where: { productId: p.id, status: 'APPROVED' }, _avg: { rating: true } });
    check('12 reviews at once -> ratingAvg matches', Math.abs(Number(prod.ratingAvg) - Number(avg._avg.rating)) < 0.01, `${prod.ratingAvg} vs ${avg._avg.rating}`);

    const dup = await race(4, () => api(us[0], 'POST', '/reviews', { body: { orderItemId: Number(orders[0].items[0].id), rating: 5 } }));
    check('review the same item again 4x -> none created', (await prisma.productReview.count({ where: { orderItemId: orders[0].items[0].id } })) === 1 && no5xx(dup), codes(dup));

    const review = await prisma.productReview.findFirst({ where: { customerId: B(us[0].id), productId: p.id } });
    const voters = takeUsers(10);
    const v1 = await race(5, () => api(voters[0], 'POST', `/reviews/${review.id}/helpful`));
    check('"Helpful" by one user 5x at once -> counted once', (await prisma.productReview.findUnique({ where: { id: review.id } })).helpfulCount === 1 && no5xx(v1), codes(v1));
    await race(9, (i) => api(voters[i + 1], 'POST', `/reviews/${review.id}/helpful`));
    check('"Helpful" by 10 users at once -> 10', (await prisma.productReview.findUnique({ where: { id: review.id } })).helpfulCount === 10);
    await race(5, () => api(voters[0], 'DELETE', `/reviews/${review.id}/helpful`));
    const hc = (await prisma.productReview.findUnique({ where: { id: review.id } })).helpfulCount;
    const votes = await prisma.reviewHelpfulVote.count({ where: { reviewId: review.id } });
    check('un-vote 5x at once -> 9, never negative, matches votes', hc === 9 && votes === 9, `${hc} / ${votes}`);
    const own = await api(us[0], 'POST', `/reviews/${review.id}/helpful`);
    check('vote "helpful" on your own review -> 403', own.status === 403, own.status);

    const pend = await mkProduct({ stock: 100 });
    const ids = [];
    for (const u of takeUsers(8)) {
      const o = await dbOrder(u, pend, 1);
      ids.push((await prisma.productReview.create({ data: { productId: pend.id, customerId: B(u.id), orderItemId: o.items[0].id, rating: 4, status: 'PENDING' } })).id);
    }
    await Promise.all(ids.map((id) => adminModerateReview(id, 'APPROVED')));
    const pp = await prisma.product.findUnique({ where: { id: pend.id } });
    check('admin approves 8 reviews at once -> ratingCount 8', pp.ratingCount === 8, pp.ratingCount);
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const o = await dbOrder(u, p, 1, { status: 'PLACED' });
    const r1 = await api(u, 'POST', '/reviews', { body: { orderItemId: Number(o.items[0].id), rating: 5 } });
    check('review before delivery -> 409 NOT_DELIVERED', r1.status === 409, `${r1.status} ${r1.body?.code}`);
    const other = await mkProduct({ stock: 10 });
    const r2 = await api(u, 'POST', '/reviews', { body: { productId: Number(other.id), rating: 5 } });
    check('review a product you never bought -> 403', r2.status === 403, `${r2.status} ${r2.body?.code}`);
    const d = await dbOrder(u, p, 1);
    const r3 = await api(u, 'POST', '/reviews', { body: { orderItemId: Number(d.items[0].id), rating: 6 } });
    check('rating 6 -> 422', r3.status === 422, r3.status);
  }

  // ======================================================================== J. ADDRESSES
  group('J. Addresses');
  {
    const u = nextUser();
    const made = [];
    for (let i = 0; i < 5; i += 1) {
      made.push(await prisma.customerAddress.create({ data: { customerId: B(u.id), fullName: `A${i}`, phone: '+919800000001', pincode: '625001', addressLine: 'x', area: 'y', cityDistrict: 'Madurai', state: 'Tamil Nadu', isDefault: false } }));
    }
    const rs = await Promise.all(made.map((a) => api(u, 'POST', `/addresses/${a.id}/default`)));
    const defaults = await prisma.customerAddress.count({ where: { customerId: B(u.id), isDefault: true, deletedAt: null } });
    check('5 "set default" taps on 5 addresses at once -> exactly 1 default', defaults === 1 && no5xx(rs), `${defaults}, ${codes(rs)}`);
    const def = await prisma.customerAddress.findFirst({ where: { customerId: B(u.id), isDefault: true } });
    const another = made.find((a) => a.id !== def.id);
    await Promise.all([api(u, 'DELETE', `/addresses/${def.id}`), api(u, 'POST', `/addresses/${another.id}/default`)]);
    const after = await prisma.customerAddress.count({ where: { customerId: B(u.id), isDefault: true, deletedAt: null } });
    check('delete the default + set another default at once -> still exactly 1', after === 1, after);
  }
  {
    const u = nextUser();
    const body = { fullName: 'Race Home', phone: '+919800000002', pincode: '625001', addressLine: '2 Main Rd', area: 'Town', cityDistrict: 'Madurai', state: 'Tamil Nadu' };
    const before = await prisma.customerAddress.count({ where: { customerId: B(u.id), deletedAt: null } });
    const rs = await race(5, () => api(u, 'POST', '/addresses', { body, headers: { 'Idempotency-Key': `addr-${tag}` } }));
    const after = await prisma.customerAddress.count({ where: { customerId: B(u.id), deletedAt: null } });
    check('"Save address" 5x at once (same key) -> 1 address', after - before === 1 && no5xx(rs), `+${after - before}, ${codes(rs)}`);
    const noKey = await api(u, 'POST', '/addresses', { body });
    check('save address without Idempotency-Key -> 422', noKey.status === 422, noKey.status);
    const rs2 = await race(25, (i) => api(u, 'POST', '/addresses', { body, headers: { 'Idempotency-Key': `addr-${tag}-${i}` } }));
    const total = await prisma.customerAddress.count({ where: { customerId: B(u.id), deletedAt: null } });
    check('25 different addresses at once -> never above the 20 limit', total <= 20 && no5xx(rs2), `${total}, ${codes(rs2)}`);
  }

  // ======================================================================== K. LOGIN / SESSIONS
  group('K. Login & sessions');
  {
    const u = nextUser();
    const cust = await prisma.customer.findUnique({ where: { id: B(u.id) } });
    const req = await api(u, 'POST', '/auth/otp/request', { body: { channel: 'sms', mobile: cust.mobile } });
    const rs = await race(5, () => api({ ip: u.ip }, 'POST', '/auth/otp/verify', { body: { channel: 'sms', mobile: cust.mobile, otp: '1234' } }));
    check('OTP request works', req.status === 200, `${req.status} ${req.body?.code}`);
    check('same OTP submitted 5x at once -> only 1 login', count(rs, 200) === 1, codes(rs));
    const ok = rs.find((r) => r.status === 200);
    const refreshToken = ok?.body?.data?.refreshToken;
    const rr = await race(5, () => api({ ip: u.ip }, 'POST', '/auth/refresh', { body: { refreshToken } }));
    check('same refresh token used 5x at once -> only 1 new token', count(rr, 200) === 1, codes(rr));
    // By design the previous token works again for 30 s (the app may have lost the reply). After that: 401 + session killed.
    const oldHash = crypto.createHash('sha256').update(String(refreshToken)).digest('hex');
    const sess = await prisma.customerSession.findFirst({ where: { OR: [{ previousTokenHash: oldHash }, { refreshTokenHash: oldHash }] } });
    await prisma.customerSession.update({ where: { id: sess.id }, data: { lastActiveAt: new Date(Date.now() - 60_000) } });
    const reuse = await api({ ip: '10.88.0.2' }, 'POST', '/auth/refresh', { body: { refreshToken } });
    const killed = await prisma.customerSession.findUnique({ where: { id: sess.id } });
    check('old refresh token reused after the 30 s grace -> 401', reuse.status === 401, reuse.status);
    check('reused old refresh token -> whole session revoked (stolen-token defence)', killed.revokedAt != null, killed.revokedAt);
    // fresh session (the one above was rightly revoked by the stolen-token defence)
    const { signAccessToken } = await import('../../src/utils/customerTokens.js');
    const s3 = await prisma.customerSession.create({ data: { customerId: B(u.id), refreshTokenHash: crypto.randomBytes(32).toString('hex'), expiresAt: new Date(Date.now() + 3600_000) } });
    const access = signAccessToken(u.id, s3.id);
    const lo = await api({ token: access, ip: u.ip }, 'POST', '/auth/logout', { body: {} });
    const me = await api({ token: access, ip: u.ip }, 'GET', '/me');
    check('after logout, old access token -> 401', lo.status === 200 && me.status === 401, `${lo.status} ${me.status}`);
  }
  {
    const u = nextUser();
    const s2 = await prisma.customerSession.create({ data: { customerId: B(u.id), refreshTokenHash: crypto.randomBytes(32).toString('hex'), expiresAt: new Date(Date.now() + 3600_000) } });
    const { signAccessToken } = await import('../../src/utils/customerTokens.js');
    const phone2 = signAccessToken(u.id, s2.id);
    const lo = await api(u, 'POST', '/auth/logout', { body: { allDevices: true } });
    const me2 = await api({ token: phone2, ip: u.ip }, 'GET', '/me');
    check('"logout from all devices" -> other phone kicked out', lo.status === 200 && me2.status === 401, `${lo.status} ${me2.status}`);
  }
  {
    const u = nextUser();
    await prisma.customer.update({ where: { id: B(u.id) }, data: { status: 'BLOCKED' } });
    const me = await api(u, 'GET', '/me');
    check('blocked customer -> 403 ACCOUNT_BLOCKED', me.status === 403, `${me.status} ${me.body?.code}`);
    const p = await mkProduct({ stock: 10 });
    await setCart(u, [[p, 1]]);
    const r = await placeCod(u);
    check('blocked customer cannot order', r.status === 403 && (await stockOf(p)) === 10, r.status);
  }

  // ======================================================================== M. UNPAID ONLINE ORDERS EXPIRE
  group('M. Unpaid order expiry');
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const c = await mkCoupon({ total: 1 });
    const old = await dbOrder(u, p, 3, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: `order_${tag}_x1`, dueInMin: -10 });
    await prisma.couponRedemption.create({ data: { couponId: c.id, customerId: B(u.id), orderId: old.id, discountAmount: 50 } });
    const grace = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: `order_${tag}_x2`, dueInMin: -2 });
    const fresh = await dbOrder(u, p, 1, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: `order_${tag}_x3`, dueInMin: 10 });
    const paid = await dbOrder(u, p, 1, { status: 'PLACED', method: 'ONLINE', gatewayOrderId: `order_${tag}_x4`, dueInMin: -30, payStatus: 'PAID' });
    const cod = await dbOrder(u, p, 1, { status: 'PLACED', method: 'COD' });
    const before = await stockOf(p); // 10 - 3 - 1 - 1 - 1 - 1 = 3
    const res = await expireUnpaidOrders();
    const st = async (o) => (await prisma.order.findUnique({ where: { id: o.id } })).status;
    check('unpaid order 10 min past due -> cancelled', (await st(old)) === 'CANCELLED', await st(old));
    check('-> its 3 units come back to stock', (await stockOf(p)) === before + 3, `${before} -> ${await stockOf(p)}`);
    check('-> payment row marked EXPIRED', (await prisma.payment.findFirst({ where: { orderId: old.id } })).status === 'EXPIRED');
    check('-> coupon released for others', (await prisma.couponRedemption.count({ where: { couponId: c.id, releasedAt: null } })) === 0);
    check('-> customer gets a notification', (await prisma.customerNotification.count({ where: { customerId: B(u.id), title: 'Order cancelled' } })) >= 1);
    check('-> cancel reason saved', (await prisma.order.findUnique({ where: { id: old.id } })).cancelReason === 'Payment not completed in time');
    check('2 min past due (inside 5-min grace) -> left alone', (await st(grace)) === 'PAYMENT_PENDING', await st(grace));
    check('not yet due -> left alone', (await st(fresh)) === 'PAYMENT_PENDING', await st(fresh));
    check('already paid online order -> left alone', (await st(paid)) === 'PLACED', await st(paid));
    check('COD order -> left alone', (await st(cod)) === 'PLACED', await st(cod));
    check('expiry run reports exactly what it cancelled', res.expired.length >= 1 && res.expired.includes(old.orderNumber), res);
    const detail = await api(u, 'GET', `/orders/${old.id}`);
    check('app sees the expired order as cancelled + payment failed', detail.status === 200 && detail.body?.data?.status === 'CANCELLED' && detail.body?.data?.payment?.appStatus === 'failed', `${detail.status} ${detail.body?.data?.status} ${detail.body?.data?.payment?.appStatus}`);
    const again = await expireUnpaidOrders();
    check('running the job again -> nothing more cancelled, stock unchanged', !again.expired.includes(old.orderNumber) && (await stockOf(p)) === before + 3, again);
    const late = await webhook('payment.captured', `order_${tag}_x1`, `pay_${tag}_x1`);
    const lateOrder = await prisma.order.findUnique({ where: { id: old.id }, include: { payments: true, invoices: true } });
    check('money arrives after expiry -> order stays cancelled, no invoice', late.status === 200 && lateOrder.status === 'CANCELLED' && lateOrder.invoices.length === 0, `${late.status} ${lateOrder.status} inv ${lateOrder.invoices.length}`);
    check('money after expiry -> flagged for refund', lateOrder.payments.some((pm) => pm.status === 'REFUNDED'), lateOrder.payments.map((pm) => pm.status).join(','));
    check('expiry -> stock ledger adds up', (await ledgerOk(p)).ok, await ledgerOk(p));
  }
  {
    const p = await mkProduct({ stock: 50 });
    const us = takeUsers(8);
    for (const [i, u] of us.entries()) await dbOrder(u, p, 2, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: `order_${tag}_y${i}`, dueInMin: -15 });
    const before = await stockOf(p); // 34
    const runs = await Promise.all([expireUnpaidOrders(), expireUnpaidOrders(), expireUnpaidOrders()]);
    const total = runs.reduce((n, r) => n + r.expired.filter((x) => x.startsWith(`ORD-${tag}`)).length, 0);
    check('3 servers run the job at the same moment -> each order cancelled once', total === 8, runs.map((r) => r.expired.length).join(','));
    check('3 parallel jobs -> stock back exactly once (34 + 16 = 50)', (await stockOf(p)) === before + 16, `${before} -> ${await stockOf(p)}`);
    check('3 parallel jobs -> ledger adds up', (await ledgerOk(p)).ok, await ledgerOk(p));
  }
  {
    const p = await mkProduct({ stock: 10 });
    const u = nextUser();
    const gw = `order_${tag}_z1`;
    // due 6 min ago: past the grace for the job, and the app's own 15-min check is moved back too
    const o = await dbOrder(u, p, 2, { status: 'PAYMENT_PENDING', method: 'ONLINE', gatewayOrderId: gw, dueInMin: -6 });
    const [job, hook] = await Promise.all([expireUnpaidOrders(), webhook('payment.captured', gw, `pay_${tag}_z1`)]);
    const fin = await prisma.order.findUnique({ where: { id: o.id }, include: { payments: true, invoices: true } });
    const pay = fin.payments[0].status;
    const okEnd = (fin.status === 'PLACED' && pay === 'PAID' && fin.invoices.length === 1 && (await stockOf(p)) === 8)
      || (fin.status === 'CANCELLED' && pay === 'REFUNDED' && !fin.invoices.some((i) => i.status === 'ISSUED') && (await stockOf(p)) === 10);
    check('job and payment webhook at the same moment -> valid ending, money never lost', okEnd && hook.status === 200, `${fin.status} ${pay} inv ${fin.invoices.length} stock ${await stockOf(p)} job ${job.expired.length}`);
  }

  // ======================================================================== L. WHOLE-DATABASE INVARIANTS
  group('L. Final consistency checks');
  const ids = products.map((p) => p.id);
  const neg = await prisma.product.count({ where: { id: { in: ids }, stockQty: { lt: 0 } } });
  check('no product anywhere has negative stock', neg === 0, neg);
  let badLedger = 0;
  for (const p of products) if (!(await ledgerOk(p)).ok) badLedger += 1;
  check('every product: start + stock movements = stock now', badLedger === 0, `${badLedger} products off`);
  const uid = users.map((u) => B(u.id));
  const allOrders = await prisma.order.findMany({ where: { customerId: { in: uid } }, include: { items: true, payments: true, invoices: true } });
  check(`every order (${allOrders.length}) has a payment row`, allOrders.every((o) => o.payments.length >= 1));
  check('no order with a negative total', allOrders.every((o) => Number(o.grandTotal) >= 0));
  check('cancelled orders have no live invoice', allOrders.filter((o) => o.status === 'CANCELLED').every((o) => !o.invoices.some((i) => i.status === 'ISSUED')));
  check('placed COD orders have exactly 1 invoice', allOrders.filter((o) => o.paymentMethod === 'COD' && o.status === 'PLACED' && !o.orderNumber.startsWith(`ORD-${tag}`)).every((o) => o.invoices.filter((i) => i.status === 'ISSUED').length === 1));
  check('order itemsTotal = sum(price x qty)', allOrders.every((o) => Math.abs(Number(o.itemsTotal) - o.items.reduce((s, i) => s + Number(i.unitPrice) * i.quantity, 0)) < 0.01 || o.orderNumber.startsWith(`ORD-${tag}`)));
  let overUsed = 0;
  for (const c of coupons) {
    const used = await prisma.couponRedemption.count({ where: { couponId: c.id, releasedAt: null } });
    if (c.usageLimitTotal != null && used > c.usageLimitTotal) overUsed += 1;
  }
  check('no coupon used more than its limit', overUsed === 0, overUsed);
  const multiDefault = await prisma.customerAddress.groupBy({ by: ['customerId'], where: { customerId: { in: uid }, isDefault: true, deletedAt: null }, _count: { _all: true } });
  check('no customer has 2 default addresses', multiDefault.every((g) => g._count._all <= 1));
  const dupCart = await prisma.cartItem.groupBy({ by: ['customerId', 'productId'], where: { customerId: { in: uid } }, _count: { _all: true } });
  check('no duplicate cart rows', dupCart.every((g) => g._count._all === 1));
  const reviews = await prisma.productReview.findMany({ where: { productId: { in: ids } }, select: { id: true, helpfulCount: true, _count: { select: { helpfulVotes: true } } } }).catch(() => null);
  if (reviews) check('every review: helpfulCount = number of votes', reviews.every((r) => r.helpfulCount === r._count.helpfulVotes));
  let badRating = 0;
  for (const p of products) {
    const prod = await prisma.product.findUnique({ where: { id: p.id }, select: { ratingCount: true } });
    const n = await prisma.productReview.count({ where: { productId: p.id, status: 'APPROVED' } });
    if (prod.ratingCount !== n) badRating += 1;
  }
  check('every product: ratingCount = approved reviews', badRating === 0, `${badRating} products off`);
  const log = server.getLog();
  const crashes = (log.match(/Customer API error/g) ?? []).length;
  check('server log: no unhandled 500 errors during all scenarios', crashes === 0, log.split('\n').filter((l) => l.includes('Customer API error')).slice(0, 5).join(' | '));
} catch (err) {
  check('runner crashed', false, err.stack);
} finally {
  const uid = users.map((u) => B(u.id));
  await prisma.reviewHelpfulVote.deleteMany({ where: { customerId: { in: uid } } }).catch(() => {});
  await prisma.productReview.deleteMany({ where: { customerId: { in: uid } } }).catch(() => {});
  await prisma.idempotencyKey.deleteMany({ where: { ownerId: { in: uid } } }).catch(() => {});
  await prisma.customerAddress.deleteMany({ where: { customerId: { in: uid } } }).catch(() => {});
  await prisma.customerSession.deleteMany({ where: { customerId: { in: uid } } }).catch(() => {});
  await prisma.customerNotification.deleteMany({ where: { customerId: { in: uid } } }).catch(() => {});
  await cleanup(fx).catch((e) => console.error('cleanup', e.message));
  await prisma.couponRedemption.deleteMany({ where: { couponId: { in: coupons.map((c) => c.id) } } }).catch(() => {});
  await prisma.coupon.deleteMany({ where: { id: { in: coupons.map((c) => c.id) } } }).catch((e) => console.error('coupon cleanup', e.message));
  await closeDb();
  server.child.kill();
}

const failed = results.filter((r) => !r.pass);
const byGroup = {};
for (const r of results) (byGroup[r.group] ??= { pass: 0, fail: 0 })[r.pass ? 'pass' : 'fail'] += 1;
console.log('');
console.table(byGroup);
console.log(`TOTAL ${results.length} scenarios, ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
