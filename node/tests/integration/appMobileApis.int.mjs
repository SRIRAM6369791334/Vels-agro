// Integration test of the mobile app APIs (courier, reviews, notifications, stock alerts)
// against a REAL test database. It never touches the main database.
//
// Run:  TEST_DATABASE_URL="mysql://user:pass@127.0.0.1:3306/vels_customer_api_test" npm run test:app-int
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { once } from 'node:events';
import { after, before, describe, it } from 'node:test';

const url = process.env.TEST_DATABASE_URL;
if (!url || !/vels_customer_api_test/.test(url)) {
  console.error('Set TEST_DATABASE_URL to the vels_customer_api_test database. Refusing to run on any other database.');
  process.exit(1);
}
const dbName = new URL(url).pathname.slice(1);

Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: url,
  DB_NAME: dbName,
  CUSTOMER_JWT_SECRET: 'integration-customer-secret-0123456789abcdef',
  OTP_HASH_SECRET: 'integration-otp-secret-0123456789abcdef',
  JWT_SECRET: 'integration-admin-secret-0123456789abcdef',
  SHIPROCKET_EMAIL: 'test@example.com',
  SHIPROCKET_PASSWORD: 'secret',
  SHIPROCKET_PICKUP_PINCODE: '641006',
  SHIPROCKET_WEBHOOK_TOKEN: 'webhook-token-for-tests',
  FCM_SERVICE_ACCOUNT_FILE: '',
  FCM_SERVICE_ACCOUNT_JSON: '',
  REVIEW_AUTO_APPROVE: 'false',
});

const { getPrisma, disconnectPrisma } = await import('../../src/config/prismaClient.js');
const { signAccessToken } = await import('../../src/utils/customerTokens.js');
const { setShiprocketTransport } = await import('../../src/services/shiprocketService.js');
const { adminModerateReview } = await import('../../src/services/reviewService.js');
const { adminUpdateReturn } = await import('../../src/services/returnService.js');
const { notifyBackInStock } = await import('../../src/services/appCatalogService.js');
const { closePool } = await import('../../src/config/db.js');
const { default: app } = await import('../../src/app.js');

const prisma = getPrisma();
const tag = `it${crypto.randomBytes(3).toString('hex')}`;
let server;
let base;
const ids = {};

async function api(method, path, { token, body, headers = {} } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

async function makeCustomer(name, mobile) {
  const c = await prisma.customer.create({ data: { fullName: name, mobile, mobileVerifiedAt: new Date() } });
  const s = await prisma.customerSession.create({
    data: {
      customerId: c.id,
      refreshTokenHash: crypto.randomBytes(32).toString('hex'),
      expiresAt: new Date(Date.now() + 3600_000),
    },
  });
  return { id: c.id, token: signAccessToken(c.id, s.id) };
}

async function makeOrder(customerId, product, status) {
  return prisma.order.create({
    data: {
      orderNumber: `ORD-${tag}-${status.slice(0, 3)}-${crypto.randomBytes(2).toString('hex')}`,
      customerId,
      paymentMethod: 'COD',
      status,
      itemsMrpTotal: 500, itemsTotal: 450, grandTotal: 450,
      shipName: 'Kumar Raja', shipPhone: '+919800000001', shipAddressLine: '12 North St', shipArea: 'Anna Nagar',
      shipCityDistrict: 'Madurai', shipState: 'Tamil Nadu', shipPincode: '625001',
      ...(status === 'DELIVERED' && { deliveredAt: new Date() }),
      items: { create: [{ productId: product.id, productName: product.name, sku: product.sku, mrp: 500, unitPrice: 450, quantity: 1, lineTotal: 450 }] },
      payments: { create: [{ method: 'COD', status: 'COD_PENDING', amount: 450, gateway: 'COD' }] },
    },
    include: { items: true },
  });
}

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api/v1`;

  const cat = await prisma.category.create({ data: { name: `Cat ${tag}`, slug: `cat-${tag}` } });
  ids.category = cat.id;
  const product = (name, extra) =>
    prisma.product.create({
      data: {
        categoryId: cat.id, sku: `SKU-${tag}-${name}`, name: `Planting Claw ${name} ${tag}`, slug: `claw-${name}-${tag}`.toLowerCase(),
        searchText: `planting claw ${name} ${tag}`.toLowerCase(), mrp: 500, sellingPrice: 450, partNumber: `PC-${tag}-${name}`,
        modelCode: `KUBOTA-${tag}`, compatibleModels: `KUBOTA-${tag}, YANMAR-${tag}`, ...extra,
      },
    });
  ids.inStock = await product('RH', { stockQty: 10 });
  ids.outOfStock = await product('LH', { stockQty: 0 });

  ids.kumar = await makeCustomer('Kumar Raja', `+9198${Date.now().toString().slice(-8)}`);
  ids.other = await makeCustomer('Other Person', `+9197${Date.now().toString().slice(-8)}`);
  ids.delivered = await makeOrder(ids.kumar.id, ids.inStock, 'DELIVERED');
  ids.confirmed = await makeOrder(ids.kumar.id, ids.inStock, 'CONFIRMED');
  ids.shipment = await prisma.shipment.create({
    data: { orderId: ids.confirmed.id, awb: `AWB${tag}`, courierName: 'Delhivery Surface', status: 'AWB_ASSIGNED', statusRank: 1, lastSyncedAt: new Date() },
  });
});

after(async () => {
  try {
    const customers = [ids.kumar?.id, ids.other?.id].filter(Boolean);
    await prisma.webhookEvent.deleteMany({ where: { reference: { startsWith: `AWB${tag}` } } });
    const orderFilter = { order: { customerId: { in: customers } } };
    await prisma.returnRequest.deleteMany({ where: { customerId: { in: customers } } }); // cascades return items
    await prisma.stockMovement.deleteMany({ where: { product: { sku: { startsWith: `SKU-${tag}` } } } });
    await prisma.invoiceItem.deleteMany({ where: { invoice: orderFilter } }); // invoices are issued on delivery
    await prisma.invoice.deleteMany({ where: orderFilter });
    await prisma.order.deleteMany({ where: { customerId: { in: customers } } }); // cascades items, shipments, events
    await prisma.customer.deleteMany({ where: { id: { in: customers } } }); // cascades sessions, reviews, alerts, notifications
    await prisma.couponRedemption.deleteMany({ where: { coupon: { code: { startsWith: `FS${tag}`.toUpperCase() } } } });
    await prisma.coupon.deleteMany({ where: { code: { startsWith: `FS${tag}`.toUpperCase() } } });
    await prisma.machineModel.deleteMany({ where: { slug: { contains: tag } } });
    await prisma.cartItem.deleteMany({ where: { customerId: { in: customers } } });
    await prisma.customerAddress.deleteMany({ where: { customerId: { in: customers } } });
    await prisma.product.deleteMany({ where: { sku: { startsWith: `SKU-${tag}` } } });
    await prisma.category.deleteMany({ where: { id: ids.category } });
  } finally {
    server?.close();
    await disconnectPrisma();
    await closePool().catch(() => {});
  }
});

describe('mobile app APIs on the real test database', () => {
  it('search suggestions and machine list are public', async () => {
    const s = await api('GET', `/customer/search/suggestions?q=${encodeURIComponent(`PC-${tag}`)}`);
    assert.equal(s.status, 200);
    assert.equal(s.body.data.products.length, 2);
    const m = await api('GET', '/customer/catalog/machines');
    assert.equal(m.status, 200);
    assert.ok(m.body.data.some((x) => x.name === `KUBOTA-${tag}` && x.productCount === 2));
    const byMachine = await api('GET', `/products?machine=${encodeURIComponent(`YANMAR-${tag}`)}`);
    assert.equal(byMachine.body.meta.total, 2);
  });

  it('notify-me: subscribe, then restock sends one STOCK alert', async () => {
    const r = await api('POST', `/customer/products/${ids.outOfStock.id}/stock-alert`, { token: ids.kumar.token });
    assert.equal(r.status, 200);
    assert.equal(r.body.data.subscribed, true);
    const inStock = await api('POST', `/customer/products/${ids.inStock.id}/stock-alert`, { token: ids.kumar.token });
    assert.equal(inStock.body.data.subscribed, false);

    await prisma.product.update({ where: { id: ids.outOfStock.id }, data: { stockQty: 5 } });
    assert.equal((await notifyBackInStock(ids.outOfStock.id)).notified, 1);
    assert.equal((await notifyBackInStock(ids.outOfStock.id)).notified, 0, 'only once');
  });

  it('reviews: verified buyer, pending until approved, rating kept on product', async () => {
    const notBought = await api('POST', '/customer/reviews', { token: ids.kumar.token, body: { productId: Number(ids.outOfStock.id), rating: 5 } });
    assert.equal(notBought.status, 403);

    const add = await api('POST', '/customer/reviews', { token: ids.kumar.token, body: { productId: Number(ids.inStock.id), rating: 4, title: 'Perfect fit', comment: 'Good <b>quality</b>' } });
    assert.equal(add.status, 201, JSON.stringify(add.body));
    assert.equal(add.body.data.status, 'PENDING');

    const again = await api('POST', '/customer/reviews', { token: ids.kumar.token, body: { orderItemId: Number(ids.delivered.items[0].id), rating: 3 } });
    assert.equal(again.status, 409);
    const notDelivered = await api('POST', '/customer/reviews', { token: ids.kumar.token, body: { orderItemId: Number(ids.confirmed.items[0].id), rating: 3 } });
    assert.equal(notDelivered.body.code, 'NOT_DELIVERED');
    const foreign = await api('POST', '/customer/reviews', { token: ids.other.token, body: { orderItemId: Number(ids.delivered.items[0].id), rating: 1 } });
    assert.equal(foreign.status, 404);

    let list = await api('GET', `/customer/products/${ids.inStock.id}/reviews`);
    assert.equal(list.body.data.items.length, 0, 'pending review hidden');

    await adminModerateReview(add.body.data.id, 'APPROVED');
    list = await api('GET', `/customer/products/${ids.inStock.id}/reviews`);
    assert.equal(list.body.data.summary.average, 4);
    assert.equal(list.body.data.items[0].author, 'Kumar', 'first name only');
    const product = await api('GET', `/products/${ids.inStock.id}`);
    assert.deepEqual(product.body.data.rating, { average: 4, count: 1 });

    const mine = await api('GET', '/customer/reviews/mine', { token: ids.kumar.token });
    assert.equal(mine.body.data.items[0].review.status, 'APPROVED');

    const edit = await api('PUT', `/customer/reviews/${add.body.data.id}`, { token: ids.kumar.token, body: { rating: 2 } });
    assert.equal(edit.body.data.status, 'PENDING');
    const after = await api('GET', `/products/${ids.inStock.id}`);
    assert.deepEqual(after.body.data.rating, { average: 0, count: 0 }, 'edited review leaves the average until approved again');

    const otherDelete = await api('DELETE', `/customer/reviews/${add.body.data.id}`, { token: ids.other.token });
    assert.equal(otherDelete.status, 404);
    const del = await api('DELETE', `/customer/reviews/${add.body.data.id}`, { token: ids.kumar.token });
    assert.equal(del.status, 200);
  });

  it('courier webhook: token check, forward-only status, order sync, idempotent', async () => {
    const bad = await api('POST', '/webhooks/courier', { body: { awb: ids.shipment.awb, current_status: 'DELIVERED' }, headers: { 'x-api-key': 'wrong' } });
    assert.equal(bad.status, 400);

    const key = { 'x-api-key': 'webhook-token-for-tests' };
    const transit = {
      awb: ids.shipment.awb, courier_name: 'Delhivery Surface', current_status: 'IN TRANSIT', current_timestamp: '12 12 2026 10:00:00', etd: '2026-12-15 18:00:00',
      scans: [
        { date: '2026-12-12 08:00:00', activity: 'Shipment picked up', location: 'Coimbatore', 'sr-status-label': 'PICKED UP' },
        { date: '2026-12-12 10:00:00', activity: 'Reached hub', location: 'Madurai Hub', 'sr-status-label': 'IN TRANSIT' },
      ],
    };
    assert.equal((await api('POST', '/webhooks/courier', { body: transit, headers: key })).status, 200);
    assert.equal((await api('POST', '/webhooks/courier', { body: transit, headers: key })).body.data.duplicate, true);

    let order = await prisma.order.findUnique({ where: { id: ids.confirmed.id } });
    assert.equal(order.status, 'SHIPPED');
    assert.equal(order.trackingNumber, ids.shipment.awb);

    const delivered = { ...transit, current_status: 'DELIVERED', current_timestamp: '14 12 2026 12:00:00', scans: [...transit.scans, { date: '2026-12-14 12:00:00', activity: 'Delivered', location: 'Madurai', 'sr-status-label': 'DELIVERED' }] };
    await api('POST', '/webhooks/courier', { body: delivered, headers: key });
    const late = { ...transit, current_timestamp: '13 12 2026 09:00:00' };
    await api('POST', '/webhooks/courier', { body: late, headers: key });

    order = await prisma.order.findUnique({ where: { id: ids.confirmed.id }, include: { payments: true } });
    assert.equal(order.status, 'DELIVERED');
    assert.equal(order.payments[0].status, 'COD_COLLECTED');
    const shipment = await prisma.shipment.findUnique({ where: { id: ids.shipment.id } });
    assert.equal(shipment.status, 'DELIVERED', 'late IN TRANSIT webhook did not move it back');

    const unknown = await api('POST', '/webhooks/courier', { body: { awb: `AWB${tag}X`, current_status: 'IN TRANSIT' }, headers: key });
    assert.equal(unknown.body.data.matched, false);
  });

  it('tracking API: own order only, events newest first', async () => {
    const t = await api('GET', `/customer/orders/${ids.confirmed.id}/tracking`, { token: ids.kumar.token });
    assert.equal(t.status, 200);
    const s = t.body.data.shipments[0];
    assert.equal(s.status, 'DELIVERED');
    assert.equal(s.events.length, 3);
    assert.equal(s.events[0].label, 'DELIVERED');
    assert.equal(s.estimatedDeliveryDate, '2026-12-15');
    const foreign = await api('GET', `/customer/orders/${ids.confirmed.id}/tracking`, { token: ids.other.token });
    assert.equal(foreign.status, 404);
  });

  it('notifications: list, badge, read, read-all, delete, preferences', async () => {
    const list = await api('GET', '/customer/notifications', { token: ids.kumar.token });
    const types = list.body.data.items.map((n) => n.type).sort();
    assert.deepEqual(types, ['SHIPMENT', 'SHIPMENT', 'STOCK']); // picked up + delivered + back in stock
    assert.equal((await api('GET', '/customer/notifications/unread-count', { token: ids.kumar.token })).body.data.count, 3);

    const first = list.body.data.items[0].id;
    assert.equal((await api('POST', `/customer/notifications/${first}/read`, { token: ids.other.token })).status, 404);
    await api('POST', `/customer/notifications/${first}/read`, { token: ids.kumar.token });
    assert.equal((await api('GET', '/customer/notifications/unread-count', { token: ids.kumar.token })).body.data.count, 2);
    await api('POST', '/customer/notifications/read-all', { token: ids.kumar.token });
    assert.equal((await api('GET', '/customer/notifications?unreadOnly=true', { token: ids.kumar.token })).body.data.items.length, 0);
    assert.equal((await api('DELETE', `/customer/notifications/${first}`, { token: ids.kumar.token })).status, 200);

    assert.equal((await api('GET', '/customer/notification-preferences', { token: ids.kumar.token })).body.data.offers, true);
    const p = await api('PATCH', '/customer/notification-preferences', { token: ids.kumar.token, body: { offers: false } });
    assert.equal(p.body.data.offers, false);
    assert.equal((await api('PATCH', '/customer/notification-preferences', { token: ids.kumar.token, body: {} })).status, 422);
    assert.equal((await api('GET', '/customer/notifications')).status, 401);
  });

  it('delivery check: courier answer, cache, provider down = unknown', async () => {
    let calls = 0;
    setShiprocketTransport(async (u) => {
      calls += 1;
      if (String(u).endsWith('/auth/login')) return new Response(JSON.stringify({ token: 'tkn' }), { status: 200 });
      return new Response(JSON.stringify({
        data: {
          recommended_courier_company_id: 2,
          available_courier_companies: [
            { courier_company_id: 1, courier_name: 'Slow', estimated_delivery_days: '7', etd: 'Dec 20, 2026', cod: 0 },
            { courier_company_id: 2, courier_name: 'Delhivery Surface', estimated_delivery_days: '4', etd: '2026-12-15 18:00:00', cod: 1 },
          ],
        },
      }), { status: 200 });
    });
    const r = await api('GET', `/customer/products/${ids.inStock.id}/delivery?pincode=625001&quantity=2`);
    assert.equal(r.status, 200);
    assert.equal(r.body.data.serviceable, true);
    assert.equal(r.body.data.courierName, 'Delhivery Surface');
    assert.equal(r.body.data.estimatedDeliveryDate, '2026-12-15');
    await api('GET', `/customer/products/${ids.inStock.id}/delivery?pincode=625001&quantity=2`);
    assert.equal(calls, 2, 'login + one serviceability call; second answer from cache');

    assert.equal((await api('GET', '/customer/delivery/check?pincode=12345')).status, 422);

    setShiprocketTransport(async () => { throw new TypeError('fetch failed'); });
    const down = await api('GET', '/customer/delivery/check?pincode=600001');
    assert.equal(down.status, 200);
    assert.equal(down.body.data.serviceable, null);
    setShiprocketTransport(null);
  });
  it('product: app fields, deals / rating / discount / brands filters, home deals', async () => {
    await prisma.product.update({
      where: { id: ids.inStock.id },
      data: { isDealOfDay: true, discountPct: 10, highlights: ['Genuine part', 'Fits RH side'], warranty: '6 Months Warranty', maxPerOrder: 2, unit: 'Piece' },
    });
    const r = await api('GET', `/products?dealsOnly=true&minDiscount=5&q=${encodeURIComponent(tag)}&sort=discount`);
    assert.equal(r.status, 200);
    assert.equal(r.body.meta.total, 1);
    const p = r.body.data[0];
    assert.equal(p.isDealOfDay, true);
    assert.equal(p.maxPerOrder, 2);
    assert.deepEqual(p.highlights, ['Genuine part', 'Fits RH side']);
    assert.equal(p.warranty, '6 Months Warranty');
    assert.equal(p.codAvailable, true);
    assert.ok(p.compatibleModelIds.includes(`yanmar-${tag}`));

    const rated = await api('GET', `/products?minRating=4&q=${encodeURIComponent(tag)}`);
    assert.ok(rated.body.data.every((x) => x.rating.average >= 4));
    const byMachineId = await api('GET', `/products?machineId=yanmar-${tag}`);
    assert.equal(byMachineId.body.meta.total, 2);

    const home = await api('GET', '/storefront/home');
    assert.equal(home.status, 200);
    assert.ok(home.body.data.dealsOfDay.some((d) => d.id === Number(ids.inStock.id)));
  });

  it('cart: max per order is enforced', async () => {
    const ok2 = await api('POST', '/customer/cart/items', { token: ids.other.token, body: { productId: Number(ids.inStock.id), quantity: 2 } });
    assert.equal(ok2.status, 201);
    const over = await api('POST', '/customer/cart/items', { token: ids.other.token, body: { productId: Number(ids.inStock.id), quantity: 1 } });
    assert.equal(over.status, 409);
    assert.equal(over.body.code, 'LIMIT_REACHED');
    await prisma.cartItem.deleteMany({ where: { customerId: ids.other.id } });
  });

  it('profile: business details (GSTIN / PAN), member since, counts', async () => {
    const bad = await api('PATCH', '/customer/me', { token: ids.kumar.token, body: { gstin: 'ABC' } });
    assert.equal(bad.status, 422);
    const r = await api('PATCH', '/customer/me', {
      token: ids.kumar.token,
      body: { businessName: 'Raja Agro Works', gstin: '33aabcr1234f1z5', pan: 'AABCR1234F', businessType: 'WORKSHOP' },
    });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.data.business, { businessName: 'Raja Agro Works', gstin: '33AABCR1234F1Z5', pan: 'AABCR1234F', businessType: 'WORKSHOP' });
    assert.ok(r.body.data.memberSince);
    assert.equal(r.body.data.mobileVerified, true);
    assert.ok(r.body.data.counts.orders >= 2);
  });

  it('returns: request, duplicate blocked, admin flow restocks and refunds, app status follows', async () => {
    const order = await makeOrder(ids.kumar.id, ids.inStock, 'DELIVERED');
    await prisma.orderItem.updateMany({ where: { orderId: order.id }, data: { returnWindowDays: 7 } });

    const before = await api('GET', `/customer/orders/${order.id}`, { token: ids.kumar.token });
    assert.equal(before.body.data.appStatus, 'delivered');
    assert.equal(before.body.data.canReturn, true);
    assert.equal(before.body.data.timeline.filter((t) => t.done).length, 7);

    assert.equal((await api('POST', `/customer/orders/${order.id}/returns`, { token: ids.other.token, body: { action: 'RETURN', reason: 'Wrong item delivered' } })).status, 404);
    assert.equal((await api('POST', `/customer/orders/${ids.confirmed.id}/returns`, { token: ids.kumar.token, body: { action: 'RETURN', reason: 'Wrong item delivered' } })).status, 409);

    const created = await api('POST', `/customer/orders/${order.id}/returns`, { token: ids.kumar.token, body: { action: 'RETURN', reason: 'Received damaged product' } });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.status, 'REQUESTED');
    assert.equal(created.body.data.refundAmount, 450);
    const dup = await api('POST', `/customer/orders/${order.id}/returns`, { token: ids.kumar.token, body: { action: 'REPLACE', reason: 'Wrong item delivered' } });
    assert.equal(dup.status, 409);

    const mid = await api('GET', `/customer/orders/${order.id}`, { token: ids.kumar.token });
    assert.equal(mid.body.data.appStatus, 'returnRequested');
    assert.equal(mid.body.data.canReturn, false);

    const rid = BigInt(created.body.data.id);
    await assert.rejects(adminUpdateReturn(rid, { status: 'REFUNDED', refundReference: 'rfnd_x' }), /Cannot move/);
    const stockBefore = (await prisma.product.findUnique({ where: { id: ids.inStock.id } })).stockQty;
    await adminUpdateReturn(rid, { status: 'APPROVED' });
    await adminUpdateReturn(rid, { status: 'PICKED_UP' });
    await adminUpdateReturn(rid, { status: 'RECEIVED' });
    const stockAfter = (await prisma.product.findUnique({ where: { id: ids.inStock.id } })).stockQty;
    assert.equal(stockAfter, stockBefore + 1, 'returned unit goes back to stock');
    const done = await adminUpdateReturn(rid, { status: 'REFUNDED', refundReference: 'rfnd_TEST123' });
    assert.equal(done.refundStatus, 'REFUNDED');

    const after = await api('GET', `/customer/orders/${order.id}`, { token: ids.kumar.token });
    assert.equal(after.body.data.appStatus, 'returned');
    const mine = await api('GET', '/customer/returns', { token: ids.kumar.token });
    assert.equal(mine.body.data.items[0].status, 'REFUNDED');
    assert.equal((await api('GET', `/customer/returns/${rid}`, { token: ids.other.token })).status, 404);
  });

  it('reviews: helpful vote once per customer, not on own review', async () => {
    const order = await makeOrder(ids.kumar.id, ids.inStock, 'DELIVERED');
    const review = await prisma.productReview.create({
      data: { productId: ids.inStock.id, customerId: ids.kumar.id, orderItemId: order.items[0].id, rating: 5, comment: 'Good', status: 'APPROVED' },
    });
    const v1 = await api('POST', `/customer/reviews/${review.id}/helpful`, { token: ids.other.token });
    assert.equal(v1.status, 200);
    assert.equal(v1.body.data.helpful, 1);
    assert.equal((await api('POST', `/customer/reviews/${review.id}/helpful`, { token: ids.other.token })).body.data.helpful, 1);
    assert.equal((await api('POST', `/customer/reviews/${review.id}/helpful`, { token: ids.kumar.token })).status, 403);
    const list = await api('GET', `/customer/products/${review.productId}/reviews`);
    assert.equal(list.body.data.items.find((x) => x.id === Number(review.id)).helpful, 1);
    assert.equal((await api('DELETE', `/customer/reviews/${review.id}/helpful`, { token: ids.other.token })).body.data.helpful, 0);
  });

  it('app-config is public', async () => {
    const r = await api('GET', '/customer/app-config');
    assert.equal(r.status, 200);
    assert.ok(r.body.data.faqs.length >= 5);
    assert.ok(r.body.data.returns.reasons.includes('Wrong item delivered'));
  });
  it('free-shipping coupon: shipping becomes 0 in the quote, coupon has app names', async () => {
    const addr = await prisma.customerAddress.create({
      data: { customerId: ids.other.id, fullName: 'Other Person', phone: '+919800000002', pincode: '625001', addressLine: '1 Main Rd', area: 'Town', cityDistrict: 'Madurai', state: 'Tamil Nadu' },
    });
    const code = `FS${tag}`.toUpperCase();
    await prisma.coupon.create({
      data: { code, title: 'Free delivery', discountType: 'FREE_SHIPPING', discountValue: 0, startsAt: new Date(Date.now() - 60000), endsAt: new Date(Date.now() + 86400000) },
    });
    await prisma.product.update({ where: { id: ids.inStock.id }, data: { maxPerOrder: 10 } });
    assert.equal((await api('POST', '/customer/cart/items', { token: ids.other.token, body: { productId: Number(ids.inStock.id), quantity: 1 } })).status, 201);

    const plain = await api('POST', '/customer/checkout/quote', { token: ids.other.token, body: { addressId: Number(addr.id) } });
    assert.equal(plain.status, 200);
    assert.ok(plain.body.data.shippingCharge > 0, 'normal shipping below 2000');
    const free = await api('POST', '/customer/checkout/quote', { token: ids.other.token, body: { addressId: Number(addr.id), couponCode: code } });
    assert.equal(free.status, 200);
    assert.equal(free.body.data.shippingCharge, 0);
    assert.equal(free.body.data.shippingDiscount, plain.body.data.shippingCharge);
    assert.equal(free.body.data.couponDiscount, 0);
    assert.equal(free.body.data.grandTotal, plain.body.data.grandTotal - plain.body.data.shippingCharge);

    const list = await api('GET', '/customer/coupons', { token: ids.other.token });
    const c = (list.body.data.items ?? list.body.data).find((x) => x.code === code);
    assert.equal(c.type, 'freeShipping');
    assert.ok(c.validTill);
  });

  it('machine finder: admin details (make / type / years) merge into the list', async () => {
    const { adminSaveMachineModel, clearMachineCache } = await import('../../src/services/appCatalogService.js');
    await prisma.product.update({ where: { id: ids.inStock.id }, data: { compatibleModels: `Kubota NSP${tag}` } });
    clearMachineCache();
    await adminSaveMachineModel(null, { make: 'Kubota', model: `NSP${tag}`, type: 'Rice Transplanter', years: '2015–2024' });
    const m = await api('GET', '/customer/catalog/machines');
    const hit = m.body.data.find((x) => x.id === `kubota-nsp${tag}`);
    assert.deepEqual([hit.make, hit.type, hit.years], ['Kubota', 'Rice Transplanter', '2015–2024']);
  });

  it('order detail: app payment status / method and price summary', async () => {
    const r = await api('GET', `/customer/orders/${ids.delivered.id}`, { token: ids.kumar.token });
    assert.equal(r.status, 200);
    assert.equal(r.body.data.payment.appMethod, 'cod');
    assert.ok(['pending', 'success'].includes(r.body.data.payment.appStatus));
    assert.equal(r.body.data.summary.total, 450);
    assert.equal(r.body.data.summary.codFee, 0);
  });
  it('orders list: app tabs and search', async () => {
    const all = await api('GET', '/customer/orders?filter=all', { token: ids.kumar.token });
    assert.equal(all.status, 200);
    const closed = await api('GET', '/customer/orders?filter=closed', { token: ids.kumar.token });
    assert.ok(closed.body.data.items.every((o) => ['cancelled', 'returned', 'returnRequested', 'deliveryFailed'].includes(o.appStatus)));
    assert.ok(closed.body.data.items.some((o) => o.appStatus === 'returned'), 'refunded return shows in Closed');
    const delivered = await api('GET', '/customer/orders?filter=delivered', { token: ids.kumar.token });
    assert.ok(delivered.body.data.items.every((o) => o.appStatus === 'delivered'));
    const byName = await api('GET', `/customer/orders?q=${encodeURIComponent(`Claw RH ${tag}`)}`, { token: ids.kumar.token });
    assert.equal(byName.body.data.meta.total, all.body.data.meta.total, 'every kumar order has the RH claw');
    const byNumber = await api('GET', `/customer/orders?q=${ids.delivered.orderNumber.slice(-8)}`, { token: ids.kumar.token });
    assert.equal(byNumber.body.data.meta.total, 1);
  });

  it('logout from all devices revokes every session', async () => {
    const extra = await prisma.customerSession.create({
      data: { customerId: ids.other.id, refreshTokenHash: crypto.randomBytes(32).toString('hex'), expiresAt: new Date(Date.now() + 3600_000) },
    });
    const r = await api('POST', '/customer/auth/logout', { token: ids.other.token, body: { allDevices: true } });
    assert.equal(r.status, 200);
    const live = await prisma.customerSession.count({ where: { customerId: ids.other.id, revokedAt: null } });
    assert.equal(live, 0);
    assert.ok(extra.id);
  });
});
