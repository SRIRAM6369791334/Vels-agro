import { getPrisma } from '../config/prismaClient.js';
import { ApiError } from '../utils/customerResponse.js';
import { sendToCustomer } from './pushService.js';

/**
 * In-app notifications (bell screen) + FCM push for the mobile app.
 *
 * Every alert is stored, so the bell list is complete even when push is off or fails.
 * The customer's preferences only decide whether a push is sent.
 */

export const NOTIFICATION_TYPES = ['ORDER', 'PAYMENT', 'SHIPMENT', 'OFFER', 'STOCK', 'ACCOUNT'];

const PREF_FOR_TYPE = {
  ORDER: 'orderUpdates',
  PAYMENT: 'orderUpdates',
  SHIPMENT: 'orderUpdates',
  OFFER: 'offers',
  STOCK: 'stockAlerts',
  ACCOUNT: 'accountAlerts',
};

const DEFAULT_PREFS = { orderUpdates: true, offers: true, stockAlerts: true, accountAlerts: true };

// The app knows 5 kinds (NotificationKind: order, payment, shipment, offer, account).
const APP_KIND = { ORDER: 'order', PAYMENT: 'payment', SHIPMENT: 'shipment', OFFER: 'offer', STOCK: 'offer', ACCOUNT: 'account' };

function notificationLink(n) {
  if (n.referenceId != null) {
    if (n.referenceType === 'ORDER') return `velsagro://orders/${n.referenceId}`;
    if (n.referenceType === 'PRODUCT') return `velsagro://products/${n.referenceId}`;
  }
  return 'velsagro://notifications';
}

function serialize(n) {
  return {
    id: Number(n.id),
    deepLink: notificationLink(n),
    type: n.type,
    kind: APP_KIND[n.type] ?? 'account',
    orderId: n.referenceType === 'ORDER' && n.referenceId != null ? Number(n.referenceId) : null,
    title: n.title,
    body: n.body,
    referenceType: n.referenceType ?? null,
    referenceId: n.referenceId != null ? Number(n.referenceId) : null,
    read: Boolean(n.readAt),
    readAt: n.readAt ? n.readAt.toISOString() : null,
    createdAt: n.createdAt.toISOString(),
  };
}

function serializePrefs(row) {
  const p = row ?? DEFAULT_PREFS;
  return {
    orderUpdates: Boolean(p.orderUpdates),
    offers: Boolean(p.offers),
    stockAlerts: Boolean(p.stockAlerts),
    accountAlerts: Boolean(p.accountAlerts),
  };
}

/**
 * Stores an alert. Call inside a transaction with `db = tx` so the alert is only
 * saved when the business change commits; then call `pushStored()` after commit.
 */
export async function createNotification(db, customerId, { type, title, body, referenceType = null, referenceId = null, welcomeSessionId = null }) {
  return db.customerNotification.create({
    data: {
      customerId: BigInt(customerId),
      type,
      welcomeSessionId,
      ...(welcomeSessionId && { welcomeState: 'PENDING', welcomeDueAt: new Date(Date.now() + 60_000) }),
      title: String(title).slice(0, 150),
      body: String(body).slice(0, 500),
      referenceType,
      referenceId: referenceId != null ? BigInt(referenceId) : null,
    },
  });
}

/** Sends the push for a stored alert if the customer allows that type. Never throws. */
export async function pushStored(notification, prisma = getPrisma(), pushToken) {
  try {
    const prefs = await prisma.customerNotificationPreference.findUnique({
      where: { customerId: notification.customerId },
    });
    const key = PREF_FOR_TYPE[notification.type];
    if (key && !serializePrefs(prefs)[key]) return { skipped: true };
    const order = notification.referenceType === 'ORDER' && notification.referenceId != null
      ? await prisma.order.findFirst({
          where: { id: notification.referenceId, customerId: notification.customerId },
          select: { orderNumber: true },
        })
      : null;
    return await sendToCustomer(notification.customerId, {
      welcome: notification.welcomeSessionId,
      title: notification.title,
      body: notification.body,
      data: {
        notificationId: notification.id,
        deepLink: notificationLink(notification),
        type: notification.type,
        kind: APP_KIND[notification.type] ?? 'account',
        ...(order && { orderNumber: order.orderNumber, orderId: notification.referenceId }),
        ...(notification.referenceType && { referenceType: notification.referenceType }),
        ...(notification.referenceId != null && { referenceId: notification.referenceId }),
      },
    }, pushToken);
  } catch (error) {
    console.error('Push for notification failed:', error.message);
    return { failed: true };
  }
}

// Flutter registers the token after OTP verification. Keep the greeting in
// the inbox immediately and claim its push only for that login session.
export async function storeWelcome(db, customerId, welcomeSessionId, isNew) {
  try {
    await createNotification(db, customerId, {
      type: 'ACCOUNT', welcomeSessionId,
      title: isNew ? 'Welcome to Vels Agro!' : 'Welcome back!',
      body: isNew ? 'Your account is ready.' : 'You signed in to Vels Agro.',
    });
  } catch (err) {
    console.warn('[notifications] Welcome alert failed', err.code || err.name);
  }
}

const WINDOW_MS = 15 * 60_000;
const MAX_ATTEMPTS = 5;

export async function deliverWelcome(db, customerId, sessionId, pushToken) {
  if (!sessionId || !pushToken) return;
  try {
    const now = new Date();
    const where = { customerId, welcomeSessionId: sessionId, type: 'ACCOUNT', readAt: null,
      createdAt: { gte: new Date(now.getTime() - WINDOW_MS) },
      OR: [{ welcomeState: 'PENDING' }, { welcomeState: 'RETRY', welcomeDueAt: { lte: now } }] };
    const row = await db.customerNotification.findFirst({ where });
    if (!row) return;
    const session = await db.customerSession.findFirst({
      where: { id: sessionId, customerId, revokedAt: null, expiresAt: { gt: now } }, select: { id: true },
    });
    if (!session) return;
    const attempt = row.welcomeAttempts + 1;
    // Only the winner may submit to FCM. Never release a claim on an ambiguous response.
    const claim = await db.customerNotification.updateMany({
      where: { ...where, id: row.id, welcomeAttempts: row.welcomeAttempts },
      data: { welcomeState: 'SENDING', welcomeAttempts: attempt, welcomeDueAt: new Date(Date.now() + 180_000) },
    });
    if (!claim.count) return;
    const result = await pushStored(row, db, pushToken);
    const delay = Math.max(60_000 * 2 ** (attempt - 1), result.retryMs || 0);
    const retry = attempt < MAX_ATTEMPTS && Date.now() + delay < row.createdAt.getTime() + WINDOW_MS;
    let state = retry ? 'RETRY' : 'FAILED';
    if (result.sent) state = 'ACCEPTED';
    else if (result.unknown) state = 'UNKNOWN';
    else if (result.skipped) state = 'SKIPPED';
    await db.customerNotification.updateMany({
      where: { id: row.id, welcomeState: 'SENDING', welcomeAttempts: attempt },
      data: { welcomeState: state, welcomeDueAt: state === 'RETRY' ? new Date(Date.now() + delay) : null,
        welcomeAcceptedAt: result.sent ? new Date() : null },
    });
    console.info('[welcome]', String(row.id), state, 'attempt', attempt);
  } catch (err) {
    console.warn('[notifications] Welcome push failed', err.code || err.name);
  }
}

export async function retryWelcomes(db) {
  const now = new Date();
  const rows = await db.customerNotification.findMany({
    where: { welcomeState: { in: ['PENDING', 'RETRY', 'SENDING'] }, welcomeDueAt: { lte: now } },
    orderBy: { welcomeDueAt: 'asc' }, take: 50,
  });
  for (const row of rows) {
    const { id, customerId, welcomeSessionId: sessionId, welcomeState, welcomeDueAt } = row;
    const where = { id, welcomeState, welcomeDueAt };
    if (welcomeState === 'SENDING' || row.readAt || !sessionId || Date.now() - row.createdAt.getTime() >= WINDOW_MS) {
      await db.customerNotification.updateMany({ where,
        data: { welcomeState: welcomeState === 'SENDING' ? 'UNKNOWN' : 'EXPIRED', welcomeDueAt: null } });
      continue;
    }
    const device = await db.customerDevice.findFirst({
      where: { customerId, sessionId, isActive: true }, orderBy: { updatedAt: 'desc' }, select: { pushToken: true },
    });
    if (device) await deliverWelcome(db, customerId, sessionId, device.pushToken);
    // Defer rows still waiting for device registration or an active session.
    await db.customerNotification.updateMany({ where, data: { welcomeDueAt: new Date(Date.now() + 60_000) } });
  }
}

export function startWelcomeWorker() {
  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      await retryWelcomes(getPrisma());
    } catch (err) {
      console.warn('[welcome] Retry scan failed', err.code || err.name);
    } finally {
      running = false;
    }
  }, 30_000);
  timer.unref();
  return () => clearInterval(timer);
}

/** Store + push in one call, for code that is not inside a transaction. */
export async function notifyCustomer(customerId, payload, prisma = getPrisma()) {
  const row = await createNotification(prisma, customerId, payload);
  pushStored(row, prisma); // fire and forget: a slow FCM must not slow the API response
  return row;
}

// Called after commit. A failed alert must not turn a completed checkout into an API error.
export async function notifyEvent(prisma, customerId, type, title, body, orderId) {
  try {
    await notifyCustomer(customerId, {
      type, title, body,
      ...(orderId != null && { referenceType: 'ORDER', referenceId: orderId }),
    }, prisma);
  } catch (err) {
    console.warn('[notifications] Could not store alert', type, err.code || err.name);
  }
}

export async function listNotifications(customerId, { page = 1, limit = 20, unreadOnly = false } = {}, prisma = getPrisma()) {
  const where = { customerId: BigInt(customerId), ...(unreadOnly && { readAt: null }) };
  const [total, unread, rows] = await Promise.all([
    prisma.customerNotification.count({ where }),
    prisma.customerNotification.count({ where: { customerId: BigInt(customerId), readAt: null } }),
    prisma.customerNotification.findMany({
      where,
      orderBy: { id: 'desc' }, // served by index (customer_id, id)
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return {
    items: rows.map(serialize),
    unreadCount: unread,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function unreadCount(customerId, prisma = getPrisma()) {
  const count = await prisma.customerNotification.count({ where: { customerId: BigInt(customerId), readAt: null } });
  return { count };
}

async function assertOwn(prisma, customerId, id) {
  const row = await prisma.customerNotification.findFirst({
    where: { id: BigInt(id), customerId: BigInt(customerId) },
    select: { id: true },
  });
  if (!row) throw new ApiError('NOT_FOUND');
}

export async function markRead(customerId, id, prisma = getPrisma()) {
  const { count } = await prisma.customerNotification.updateMany({
    where: { id: BigInt(id), customerId: BigInt(customerId), readAt: null },
    data: { readAt: new Date() },
  });
  if (count === 0) await assertOwn(prisma, customerId, id); // already read is fine, foreign/unknown is 404
  return null;
}

export async function markAllRead(customerId, prisma = getPrisma()) {
  const { count } = await prisma.customerNotification.updateMany({
    where: { customerId: BigInt(customerId), readAt: null },
    data: { readAt: new Date() },
  });
  return { updated: count };
}

export async function deleteNotification(customerId, id, prisma = getPrisma()) {
  const { count } = await prisma.customerNotification.deleteMany({
    where: { id: BigInt(id), customerId: BigInt(customerId) },
  });
  if (count === 0) throw new ApiError('NOT_FOUND');
  return null;
}

export async function getPreferences(customerId, prisma = getPrisma()) {
  const row = await prisma.customerNotificationPreference.findUnique({ where: { customerId: BigInt(customerId) } });
  return serializePrefs(row);
}

export async function updatePreferences(customerId, input, prisma = getPrisma()) {
  const row = await prisma.customerNotificationPreference.upsert({
    where: { customerId: BigInt(customerId) },
    create: { customerId: BigInt(customerId), ...DEFAULT_PREFS, ...input },
    update: input,
  });
  return serializePrefs(row);
}
