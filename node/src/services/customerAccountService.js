import { deliverWelcome } from './notificationService.js';
import { getPrisma } from '../config/prismaClient.js';
import customerEnv from '../config/customerEnv.js';
import { ApiError } from '../utils/customerResponse.js';
import { sha256 } from '../utils/customerTokens.js';
import { logAudit } from './auditService.js';
import { consumeOtp } from './customerAuthService.js';

const DAY = 24 * 60 * 60 * 1000;

export async function getProfile(customerId) {
  const prisma = getPrisma();
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: { referrer: { include: { user: { select: { fullName: true } } } } },
  });
  const counts = await accountCounts(prisma, customerId);
  return {
    id: Number(customer.id),
    fullName: customer.fullName,
    mobile: customer.mobile,
    email: customer.email,
    mobileVerified: Boolean(customer.mobileVerifiedAt),
    emailVerified: Boolean(customer.emailVerifiedAt),
    memberSince: customer.createdAt ? new Date(customer.createdAt).toISOString() : null,
    business: customer.gstin || customer.businessName || customer.pan || customer.businessType
      ? {
          businessName: customer.businessName ?? null,
          gstin: customer.gstin ?? null,
          pan: customer.pan ?? null,
          businessType: customer.businessType ?? null,
        }
      : null,
    counts,
    referredBy: customer.referrer?.user.fullName ?? null,
  };
}

/** Badges on the app's Account screen. Counts run in parallel and fall back to 0. */
async function accountCounts(prisma, customerId) {
  const safe = (fn) => (typeof fn === 'function' ? fn().catch(() => 0) : Promise.resolve(0));
  const id = BigInt(customerId);
  const [orders, wishlist, cart, addresses, unreadNotifications] = await Promise.all([
    safe(prisma.order?.count && (() => prisma.order.count({ where: { customerId: id } }))),
    safe(prisma.wishlistItem?.count && (() => prisma.wishlistItem.count({ where: { customerId: id } }))),
    safe(prisma.cartItem?.count && (() => prisma.cartItem.count({ where: { customerId: id } }))),
    safe(prisma.customerAddress?.count && (() => prisma.customerAddress.count({ where: { customerId: id, deletedAt: null } }))),
    safe(prisma.customerNotification?.count && (() => prisma.customerNotification.count({ where: { customerId: id, readAt: null } }))),
  ]);
  return { orders, wishlist, cart, addresses, unreadNotifications };
}

export async function updateProfile(customerId, changes) {
  const prisma = getPrisma();
  const data = { ...changes };
  if (Object.prototype.hasOwnProperty.call(data, 'email')) {
    if (data.email) {
      const taken = await prisma.customer.findFirst({
        where: { email: data.email, id: { not: customerId }, status: { not: 'DELETED' } },
        select: { id: true },
      });
      if (taken) {
        throw new ApiError('ALREADY_EXISTS', [{ field: 'email', message: 'Email is already registered to another account' }]);
      }
    }
    data.emailVerifiedAt = null;
  }
  await prisma.customer.update({ where: { id: customerId }, data });
  return getProfile(customerId);
}

const inFlightDeviceRegistrations = new Map();

export async function registerDevice(customerId, { pushToken, appVersion }, sessionId) {
  const inflightKey = `${pushToken}:${String(customerId)}:${sessionId ?? ''}`;
  const existingCall = inFlightDeviceRegistrations.get(inflightKey);
  if (existingCall) return existingCall;

  const task = (async () => {
    const data = { customerId, sessionId, appVersion: appVersion ?? null, isActive: true };
    const db = getPrisma();
    try {
      await db.customerDevice.upsert({
        where: { pushToken },
        create: { pushToken, ...data },
        update: data,
      });
    } catch (error) {
      // Concurrent first registrations can both try INSERT on MySQL.
      // Only accept a winning insert for this same active login.
      if (error.code !== 'P2002' || !sessionId) throw error;
      const existing = await db.customerDevice.findFirst({
        where: { pushToken, customerId, sessionId, isActive: true }, select: { id: true },
      });
      if (!existing) throw error;
    }
    void deliverWelcome(db, customerId, sessionId, pushToken);
    return null;
  })();

  inFlightDeviceRegistrations.set(inflightKey, task);
  try {
    return await task;
  } finally {
    if (inFlightDeviceRegistrations.get(inflightKey) === task) {
      inFlightDeviceRegistrations.delete(inflightKey);
    }
  }
}

/**
 * Checks whether the customer still has active in-flight orders before permitting account deletion.
 */
async function hasOpenOrders(customerId) {
  const prisma = getPrisma();
  if (typeof prisma.order?.count !== 'function') {
    return false;
  }
  const openCount = await prisma.order.count({
    where: {
      customerId,
      status: { in: ['PAYMENT_PENDING', 'PLACED', 'CONFIRMED', 'SHIPPED'] },
    },
  });
  return openCount > 0;
}

export async function deleteAccount(current, { otp, channel }, request) {
  const ch = (channel ?? (!current.mobile && current.email ? 'email' : 'sms')).toUpperCase();
  if (ch === 'EMAIL') {
    if (!current.email) throw new ApiError('OTP_INVALID');
    await consumeOtp({ channel: 'EMAIL', email: current.email }, otp);
  } else {
    if (!current.mobile) throw new ApiError('OTP_INVALID');
    await consumeOtp({ channel: 'SMS', mobile: current.mobile }, otp);
  }
  if (await hasOpenOrders(current.id)) {
    throw new ApiError('OPEN_ORDERS');
  }

  const now = new Date();
  await getPrisma().$transaction(async (tx) => {
    await tx.customerAddress.deleteMany({ where: { customerId: current.id } });
    await tx.customerDevice.deleteMany({ where: { customerId: current.id } });
    await tx.customerSession.deleteMany({ where: { customerId: current.id } });
    await tx.customer.update({
      where: { id: current.id },
      data: { fullName: 'Deleted customer', mobile: null, email: null, status: 'DELETED', deletedAt: now },
    });
  });

  await logAudit({
    actorType: 'CUSTOMER',
    actorId: Number(current.id),
    action: 'CUSTOMER_ACCOUNT_DELETED',
    resource: 'customers',
    resourceId: Number(current.id),
    ipAddress: request.ip,
    userAgent: request.userAgent,
  });
  return null;
}

// ---- Addresses ----

const publicAddress = (row) => ({
  id: Number(row.id),
  fullName: row.fullName,
  phone: row.phone,
  pincode: row.pincode,
  addressLine: row.addressLine,
  area: row.area,
  landmark: row.landmark,
  cityDistrict: row.cityDistrict,
  state: row.state,
  addressType: row.addressType,
  isDefault: row.isDefault,
});

/** One transaction per customer at a time, so there is always exactly one default address. */
function withCustomerLock(customerId, work) {
  return getPrisma().$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM customers WHERE id = ${customerId} FOR UPDATE`;
    return work(tx);
  });
}

async function ownAddress(tx, customerId, id) {
  const row = await tx.customerAddress.findFirst({ where: { id, customerId, deletedAt: null } });
  if (!row) {
    throw new ApiError('NOT_FOUND');
  }
  return row;
}

const clearDefault = (tx, customerId) =>
  tx.customerAddress.updateMany({ where: { customerId, isDefault: true }, data: { isDefault: false } });

export async function listAddresses(customerId) {
  const rows = await getPrisma().customerAddress.findMany({
    where: { customerId, deletedAt: null },
    orderBy: [{ isDefault: 'desc' }, { id: 'desc' }],
  });
  return rows.map(publicAddress);
}

export async function addAddress(customerId, input, idempotencyKey) {
  if (!idempotencyKey || idempotencyKey.length > 80) {
    throw new ApiError('VALIDATION_FAILED', [
      { field: 'Idempotency-Key', message: 'Header is required, up to 80 characters' },
    ]);
  }

  const requestHash = sha256(JSON.stringify(input));
  const key = { scope: 'ADD_ADDRESS', ownerId: customerId, idemKey: idempotencyKey };

  return withCustomerLock(customerId, async (tx) => {
    const earlier = await tx.idempotencyKey.findUnique({ where: { scope_ownerId_idemKey: key } });
    if (earlier && earlier.expiresAt > new Date()) {
      if (earlier.requestHash !== requestHash) {
        throw new ApiError('DUPLICATE_REQUEST');
      }
      return earlier.responseBody;
    }

    const count = await tx.customerAddress.count({ where: { customerId, deletedAt: null } });
    if (count >= customerEnv.maxAddresses) {
      throw new ApiError('LIMIT_REACHED');
    }

    const isDefault = count === 0 || input.isDefault === true;
    if (isDefault) {
      await clearDefault(tx, customerId);
    }
    const row = await tx.customerAddress.create({
      data: { ...input, landmark: input.landmark || null, customerId, isDefault },
    });

    const responseBody = { id: Number(row.id) };
    const stored = { requestHash, responseStatus: 201, responseBody, expiresAt: new Date(Date.now() + DAY) };
    await tx.idempotencyKey.upsert({
      where: { scope_ownerId_idemKey: key },
      create: { ...key, ...stored },
      update: stored,
    });
    return responseBody;
  });
}

export async function updateAddress(customerId, id, input) {
  return withCustomerLock(customerId, async (tx) => {
    const current = await ownAddress(tx, customerId, id);
    // The current default stays default; another address must be chosen to replace it.
    const isDefault = current.isDefault || input.isDefault === true;
    if (isDefault && !current.isDefault) {
      await clearDefault(tx, customerId);
    }
    await tx.customerAddress.update({ where: { id }, data: { ...input, landmark: input.landmark || null, isDefault } });
    return { id: Number(id) };
  });
}

export async function deleteAddress(customerId, id) {
  return withCustomerLock(customerId, async (tx) => {
    const current = await ownAddress(tx, customerId, id);
    await tx.customerAddress.update({ where: { id }, data: { deletedAt: new Date(), isDefault: false } });
    if (current.isDefault) {
      const newest = await tx.customerAddress.findFirst({
        where: { customerId, deletedAt: null },
        orderBy: { id: 'desc' },
      });
      if (newest) {
        await tx.customerAddress.update({ where: { id: newest.id }, data: { isDefault: true } });
      }
    }
    return null;
  });
}

export async function setDefaultAddress(customerId, id) {
  return withCustomerLock(customerId, async (tx) => {
    await ownAddress(tx, customerId, id);
    await clearDefault(tx, customerId);
    await tx.customerAddress.update({ where: { id }, data: { isDefault: true } });
    return null;
  });
}
