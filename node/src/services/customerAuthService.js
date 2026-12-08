import { randomInt, timingSafeEqual } from 'node:crypto';
import { getPrisma } from '../config/prismaClient.js';
import customerEnv, { hashOtp } from '../config/customerEnv.js';
import { ApiError } from '../utils/customerResponse.js';
import { newRefreshToken, sha256, signAccessToken } from '../utils/customerTokens.js';
import { logAudit } from './auditService.js';
import { sendOtpSms } from './smsService.js';

const MINUTE = 60 * 1000;
// Mobiles with an OTP request in progress, so parallel requests cannot pass the limits together.
const requesting = new Set();

// Register form data is removed from an OTP row as soon as the row can no longer create the account.
const NO_PENDING = { pendingFullName: null, pendingEmail: null, pendingReferrerId: null };

const publicCustomer = (customer) => ({ id: Number(customer.id), fullName: customer.fullName });

export async function requestOtp({ mobile }, ip, pending = null) {
  if (requesting.has(mobile)) {
    throw new ApiError('OTP_LIMIT');
  }
  requesting.add(mobile);
  try {
    const prisma = getPrisma();
    const now = Date.now();
    const since = (ms) => ({ gt: new Date(now - ms) });

    const [resend, tenMinutes, day, fromIp, everyone] = await Promise.all([
      prisma.customerOtp.count({ where: { mobile, createdAt: since(customerEnv.otpResendSeconds * 1000) } }),
      prisma.customerOtp.count({ where: { mobile, createdAt: since(10 * MINUTE) } }),
      prisma.customerOtp.count({ where: { mobile, createdAt: since(24 * 60 * MINUTE) } }),
      prisma.customerOtp.count({ where: { ipAddress: ip, createdAt: since(60 * MINUTE) } }),
      prisma.customerOtp.count({ where: { createdAt: since(24 * 60 * MINUTE) } }),
    ]);

    // Longest wait first, so Retry-After is never too short for the limit that was hit.
    const ceiling = customerEnv.otpDailyCeiling;
    const wait =
      (everyone >= ceiling || day >= customerEnv.otpPerMobileDay ? 24 * 60 * 60 : 0) ||
      (fromIp >= customerEnv.otpPerIpHour ? 60 * 60 : 0) ||
      (tenMinutes >= customerEnv.otpPerMobile10Min ? 10 * 60 : 0) ||
      (resend > 0 ? customerEnv.otpResendSeconds : 0);

    if (everyone >= Math.floor(ceiling * 0.8)) {
      console.error(`ALERT: ${everyone} OTP requests in 24 hours; the daily ceiling is ${ceiling}`);
    }
    if (wait) {
      throw new ApiError('OTP_LIMIT', null, wait);
    }

    const otp =
      customerEnv.devDefaultOtp ||
      String(randomInt(0, 10 ** customerEnv.otpLength)).padStart(customerEnv.otpLength, '0');
    const existing = await prisma.customer.findUnique({ where: { mobile }, select: { id: true } });

    const row = await prisma.$transaction(async (tx) => {
      await tx.customerOtp.updateMany({
        where: { mobile, consumedAt: null },
        data: { consumedAt: new Date(now), ...NO_PENDING },
      });
      return tx.customerOtp.create({
        data: {
          mobile,
          otpHash: hashOtp(mobile, otp),
          purpose: existing ? 'LOGIN' : 'REGISTER',
          ipAddress: ip,
          expiresAt: new Date(now + customerEnv.otpTtlSeconds * 1000),
          createdAt: new Date(now),
          ...pending,
        },
      });
    });

    try {
      const sent = await sendOtpSms(mobile, otp);
      if (sent?.messageId) {
        await prisma.customerOtp.update({ where: { id: row.id }, data: { providerMessageId: sent.messageId } });
      }
    } catch (error) {
      console.error('OTP SMS failed:', error.message);
      await prisma.customerOtp.updateMany({ where: { id: row.id }, data: { consumedAt: new Date(), ...NO_PENDING } });
      throw new ApiError('PROVIDER_DOWN');
    }

    return {
      expiresInSeconds: customerEnv.otpTtlSeconds,
      resendAfterSeconds: customerEnv.otpResendSeconds,
      otpLength: customerEnv.otpLength,
    };
  } finally {
    requesting.delete(mobile);
  }
}

/** Checks the latest unused OTP of a mobile and consumes it. */
export async function consumeOtp(mobile, otp) {
  const prisma = getPrisma();
  const row = await prisma.customerOtp.findFirst({
    where: { mobile, consumedAt: null },
    orderBy: { id: 'desc' },
  });

  if (!row) {
    throw new ApiError('OTP_INVALID');
  }
  if (row.expiresAt <= new Date()) {
    throw new ApiError('OTP_EXPIRED');
  }

  // The attempt is claimed before comparing, so parallel guesses cannot exceed the limit.
  const claimed = await prisma.customerOtp.updateMany({
    where: { id: row.id, consumedAt: null, attemptCount: { lt: customerEnv.otpMaxAttempts } },
    data: { attemptCount: { increment: 1 } },
  });
  if (claimed.count !== 1) {
    throw new ApiError('OTP_LIMIT');
  }

  if (!timingSafeEqual(Buffer.from(row.otpHash), Buffer.from(hashOtp(mobile, otp)))) {
    throw new ApiError('OTP_INVALID');
  }

  const consumed = await prisma.customerOtp.updateMany({
    where: { id: row.id, consumedAt: null },
    data: { consumedAt: new Date(), ...NO_PENDING },
  });
  if (consumed.count !== 1) {
    throw new ApiError('OTP_INVALID');
  }

  return row;
}

async function createSession(db, customerId, deviceLabel) {
  const refreshToken = newRefreshToken();
  const session = await db.customerSession.create({
    data: {
      customerId,
      refreshTokenHash: sha256(refreshToken),
      deviceLabel: deviceLabel ?? null,
      expiresAt: new Date(Date.now() + customerEnv.refreshTtlMs),
    },
  });
  return { session, refreshToken };
}

function tokens(customerId, sessionId, refreshToken) {
  return {
    accessToken: signAccessToken(customerId, sessionId),
    refreshToken,
    expiresInSeconds: customerEnv.accessTtlSeconds,
  };
}

async function signedIn(db, customer, deviceLabel, isNewCustomer) {
  const { session, refreshToken } = await createSession(db, customer.id, deviceLabel);
  return { isNewCustomer, ...tokens(customer.id, session.id, refreshToken), customer: publicCustomer(customer) };
}

/** Logs in an existing customer, or creates the account when the OTP was sent by register. */
export async function verifyOtp({ mobile, otp, deviceLabel }) {
  const row = await consumeOtp(mobile, otp);
  const prisma = getPrisma();
  const customer = await prisma.customer.findUnique({ where: { mobile } });

  if (customer) {
    if (customer.status !== 'ACTIVE') {
      throw new ApiError('ACCOUNT_BLOCKED');
    }
    return signedIn(prisma, customer, deviceLabel, false);
  }
  if (!row.pendingFullName) {
    return { isNewCustomer: true, registrationRequired: true };
  }

  const result = await prisma.$transaction(async (tx) => {
    const created = await tx.customer.create({
      data: {
        fullName: row.pendingFullName,
        mobile,
        email: row.pendingEmail ?? null,
        referrerPartnerId: row.pendingReferrerId ?? null,
        mobileVerifiedAt: new Date(),
      },
    });
    return signedIn(tx, created, deviceLabel, true);
  });
  await logAudit({
    actorType: 'CUSTOMER',
    actorId: result.customer.id,
    action: 'CUSTOMER_REGISTERED',
    resource: 'customers',
    resourceId: result.customer.id,
    payloadAfter: {
      termsAccepted: true,
      referrerPartnerId: row.pendingReferrerId ? Number(row.pendingReferrerId) : null,
    },
  });
  return result;
}

async function findActiveReferrer(db, code) {
  const partner = await db.partnerProfile.findUnique({
    where: { referralCode: code },
    include: { user: { select: { fullName: true } } },
  });
  if (!partner || partner.status !== 'ACTIVE') {
    throw new ApiError('REFERRAL_INVALID');
  }
  return partner;
}

export async function checkReferral(code) {
  const partner = await findActiveReferrer(getPrisma(), code);
  return { valid: true, partnerType: partner.partnerType, partnerName: partner.user.fullName };
}

/** Checks the register form and sends the OTP. The account is created when that OTP is verified. */
export async function register({ fullName, mobile, email, referralCode }, ip) {
  const prisma = getPrisma();
  if (await prisma.customer.findUnique({ where: { mobile }, select: { id: true } })) {
    throw new ApiError('ALREADY_EXISTS');
  }
  const referrer = referralCode ? await findActiveReferrer(prisma, referralCode) : null;

  return requestOtp({ mobile }, ip, {
    pendingFullName: fullName,
    pendingEmail: email ?? null,
    pendingReferrerId: referrer?.id ?? null,
  });
}

export async function refresh({ refreshToken }) {
  const prisma = getPrisma();
  const hash = sha256(refreshToken);
  const session = await prisma.customerSession.findFirst({
    where: { OR: [{ refreshTokenHash: hash }, { previousTokenHash: hash }] },
    include: { customer: true },
  });

  const now = Date.now();
  if (!session || session.revokedAt || session.expiresAt.getTime() <= now) {
    throw new ApiError('SESSION_EXPIRED');
  }

  const reused = session.refreshTokenHash !== hash;
  if (reused && now - session.lastActiveAt.getTime() > customerEnv.refreshGraceMs) {
    await prisma.customerSession.updateMany({ where: { id: session.id }, data: { revokedAt: new Date(now) } });
    throw new ApiError('SESSION_EXPIRED');
  }
  if (session.customer.status === 'BLOCKED') {
    throw new ApiError('ACCOUNT_BLOCKED');
  }
  if (session.customer.status !== 'ACTIVE') {
    throw new ApiError('SESSION_EXPIRED');
  }

  const next = newRefreshToken();
  const rotated = await prisma.customerSession.updateMany({
    where: { id: session.id, refreshTokenHash: session.refreshTokenHash, revokedAt: null },
    data: {
      refreshTokenHash: sha256(next),
      previousTokenHash: hash,
      // A grace retry must not extend the grace period.
      lastActiveAt: reused ? session.lastActiveAt : new Date(now),
      expiresAt: new Date(now + customerEnv.refreshTtlMs),
    },
  });
  if (rotated.count !== 1) {
    throw new ApiError('SESSION_EXPIRED');
  }

  return tokens(session.customerId, session.id, next);
}

export async function logout(current, { pushToken }) {
  await getPrisma().$transaction(async (tx) => {
    await tx.customerSession.updateMany({
      where: { id: current.sessionId, customerId: current.id },
      data: { revokedAt: new Date() },
    });
    if (pushToken) {
      await tx.customerDevice.updateMany({ where: { pushToken, customerId: current.id }, data: { isActive: false } });
    }
  });
  return null;
}
