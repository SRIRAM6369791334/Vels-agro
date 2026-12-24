import { storeWelcome } from './notificationService.js';
import { randomInt, timingSafeEqual } from 'node:crypto';
import { getPrisma } from '../config/prismaClient.js';
import customerEnv, { hashOtp } from '../config/customerEnv.js';
import { ApiError } from '../utils/customerResponse.js';
import { newRefreshToken, sha256, signAccessToken } from '../utils/customerTokens.js';
import { logAudit } from './auditService.js';
import { sendOtpSms } from './smsService.js';
import { sendOtpEmail } from './mailService.js';
import { mergeGuestDataToCustomer } from './cartWishlistService.js';

const MINUTE = 60 * 1000;
// Targets with an OTP request in progress, so parallel requests cannot pass the limits together.
const requesting = new Set();

// Register form data is removed from an OTP row as soon as the row can no longer create the account.
const NO_PENDING = { pendingFullName: null, pendingMobile: null, pendingEmail: null, pendingReferrerId: null };

const publicCustomer = (customer) => ({ id: Number(customer.id), fullName: customer.fullName });

function resolveChannel(input) {
  const ch = input?.channel ?? (!input?.mobile && input?.email ? 'email' : 'sms');
  if (customerEnv.emailOnly && ch.toUpperCase() !== 'EMAIL') {
    throw new ApiError('VALIDATION_FAILED', [
      { field: 'channel', message: 'Choose email for OTP verification' },
    ], null, 'SMS is unavailable. Use email verification instead.');
  }
  return ch.toUpperCase() === 'EMAIL' ? 'EMAIL' : 'SMS';
}

export async function requestOtp(input, ip, pending = null) {
  const mobile = input.mobile ?? pending?.pendingMobile ?? null;
  let email = input.email ?? pending?.pendingEmail ?? null;
  const mobileLogin = Boolean(customerEnv.emailOnly && !pending && mobile && input.channel !== 'email');
  if (mobileLogin) {
    // Never let the caller choose the delivery address for a phone lookup.
    const account = await getPrisma().customer.findUnique({
      where: { mobile }, select: { status: true, email: true, emailVerifiedAt: true },
    });
    if (account?.status !== 'ACTIVE' || !account.emailVerifiedAt || !account.email) {
      throw new ApiError('VALIDATION_FAILED', [
        { field: 'mobile', message: 'Mobile login unavailable. Try email verification.' },
      ], null, 'Mobile login unavailable. Try email verification.');
    }
    email = account.email;
  }
  const dual = Boolean(pending && mobile && email && !customerEnv.isProduction && customerEnv.smsProvider === 'console');
  const channel = dual || mobileLogin ? 'EMAIL' : resolveChannel(input);
  const paired = mobileLogin || dual || Boolean(customerEnv.emailOnly && pending && mobile && email);
  const target = channel === 'EMAIL' ? email : mobile;
  if (!target) {
    throw new ApiError('VALIDATION_FAILED', [
      { field: channel === 'EMAIL' ? 'email' : 'mobile', message: `${channel === 'EMAIL' ? 'Email' : 'Mobile number'} is required` },
    ]);
  }

  // One OTP row shares expiry, attempt budget and consumption across both channels.
  const targets = paired ? [{ email }, { mobile }] : [channel === 'EMAIL' ? { email } : { mobile }];
  const keys = paired ? [`EMAIL:${email}`, `SMS:${mobile}`] : [`${channel}:${target}`];
  if (keys.some(key => requesting.has(key))) {
    throw new ApiError('OTP_LIMIT');
  }
  keys.forEach(key => requesting.add(key));
  try {
    const prisma = getPrisma();
    const now = Date.now();
    const since = (ms) => ({ gt: new Date(now - ms) });
    const maxCount = async (ms) => Math.max(...await Promise.all(targets.map(filter =>
      prisma.customerOtp.count({ where: { ...filter, createdAt: since(ms) } })
    )));

    const [resend, tenMinutes, day, fromIp, everyone] = await Promise.all([
      maxCount(customerEnv.otpResendSeconds * 1000),
      maxCount(10 * MINUTE),
      maxCount(24 * 60 * MINUTE),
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

    const existing = channel === 'EMAIL'
      ? await prisma.customer.findFirst({
          where: mobileLogin ? { email, mobile, emailVerifiedAt: { not: null } } : { email, status: { not: 'DELETED' } },
          orderBy: { id: 'desc' }, select: { status: true },
        })
      : await prisma.customer.findUnique({ where: { mobile }, select: { status: true } });
    // Only the validated registration form can start or replace a registration.
    if (pending && existing) throw new ApiError('ALREADY_EXISTS');
    if (!pending && existing?.status !== 'ACTIVE') {
      const message = 'Login unavailable. Check your details or create an account.';
      throw new ApiError('VALIDATION_FAILED', [
        { field: channel === 'EMAIL' ? 'email' : 'mobile', message },
      ], null, message);
    }
    const useDevOtp =
      channel === 'SMS'
        ? customerEnv.devDefaultOtp
        : !customerEnv.mail.isConfigured && customerEnv.mail.mailer !== 'smtp'
          ? customerEnv.devDefaultOtp
          : null;
    const otp =
      (!dual && useDevOtp) ||
      String(randomInt(0, 10 ** customerEnv.otpLength)).padStart(customerEnv.otpLength, '0');

    const purpose = pending ? 'REGISTER' : 'LOGIN';
    const row = await prisma.$transaction(async (tx) => {
      for (const targetFilter of targets) await tx.customerOtp.updateMany({
        where: { ...targetFilter, consumedAt: null },
        data: { consumedAt: new Date(now), ...NO_PENDING },
      });
      return tx.customerOtp.create({
        data: {
          channel,
          mobile: paired || channel === 'SMS' ? mobile : null,
          email: channel === 'EMAIL' ? email : null,
          otpHash: hashOtp(target, otp),
          purpose,
          ipAddress: ip,
          expiresAt: new Date(now + customerEnv.otpTtlSeconds * 1000),
          createdAt: new Date(now),
          ...pending,
        },
      });
    });

    try {
      const [sent] = await Promise.all([
        channel === 'EMAIL' ? sendOtpEmail(email, otp, purpose) : sendOtpSms(mobile, otp),
        dual ? sendOtpSms(mobile, otp) : null,
      ]);
      if (sent?.messageId) {
        await prisma.customerOtp.update({ where: { id: row.id }, data: { providerMessageId: sent.messageId } });
      }
    } catch (error) {
      console.error(`OTP ${channel} failed:`, error.message);
      await prisma.customerOtp.updateMany({ where: { id: row.id }, data: { consumedAt: new Date(), ...NO_PENDING } });
      throw new ApiError('PROVIDER_DOWN');
    }

    return {
      channel: dual ? (input.channel ?? channel.toLowerCase()) : channel.toLowerCase(),
      expiresInSeconds: customerEnv.otpTtlSeconds,
      resendAfterSeconds: customerEnv.otpResendSeconds,
      otpLength: customerEnv.otpLength,
    };
  } finally {
    keys.forEach(key => requesting.delete(key));
  }
}

/** Checks the latest unused OTP of a mobile or email and consumes it. */
export async function consumeOtp(targetInput, otp) {
  const opts =
    typeof targetInput === 'string'
      ? { channel: resolveChannel({ mobile: targetInput }), mobile: targetInput }
      : {
          channel: resolveChannel(targetInput),
          mobile: targetInput?.mobile ?? null,
          email: targetInput?.email ?? null,
        };
  const target = opts.channel === 'EMAIL' ? opts.email : opts.mobile;
  if (!target) {
    throw new ApiError('OTP_INVALID');
  }
  const targetFilter = opts.channel === 'EMAIL' ? { email: target } : { mobile: target };

  const prisma = getPrisma();
  const row = await prisma.customerOtp.findFirst({
    where: { ...targetFilter, consumedAt: null },
    orderBy: { id: 'desc' },
  });

  if (!row) throw new ApiError('OTP_INVALID');
  const consolePhone = opts.channel === 'SMS' && row.channel === 'EMAIL';
  if (consolePhone && (row.purpose !== 'REGISTER' || customerEnv.isProduction || customerEnv.smsProvider !== 'console')) {
    throw new ApiError('OTP_INVALID');
  }
  return consumeChallenge(row, consolePhone ? row.email : target, otp);
}

async function consumeChallenge(row, target, otp) {
  const prisma = getPrisma();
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

  const actual = hashOtp(target, otp);
  if (!timingSafeEqual(Buffer.from(row.otpHash), Buffer.from(actual))) {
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
  await storeWelcome(db, customer.id, session.id, isNewCustomer);
  return { isNewCustomer, ...tokens(customer.id, session.id, refreshToken), customer: publicCustomer(customer) };
}

/** Logs in an existing customer, or creates the account when the OTP was sent by register. */
export async function verifyOtp(input) {
  const { mobile, otp, deviceLabel, guestSessionId } = input;
  const prisma = getPrisma();
  // Mobile identifies the paired challenge. Only the email proves ownership.
  let email = input.email;
  let row;
  const byPhone = customerEnv.emailOnly && mobile && !email;
  if (byPhone) {
    const challenge = await prisma.customerOtp.findFirst({
      where: { mobile, channel: 'EMAIL', consumedAt: null },
      orderBy: { id: 'desc' },
    });
    if (!challenge?.email) {
      throw new ApiError('VALIDATION_FAILED', [
        { field: 'mobile', message: 'Request a new code or use email verification.' },
      ], null, 'Request a new code or use email verification.');
    }
    if (challenge.purpose === 'REGISTER') {
      if (challenge.pendingMobile !== mobile || challenge.pendingEmail !== challenge.email) {
        throw new ApiError('OTP_INVALID');
      }
    } else if (challenge.purpose !== 'LOGIN') {
      throw new ApiError('OTP_INVALID');
    }
    email = challenge.email;
    row = await consumeChallenge(challenge, email, otp);
  }
  const channel = customerEnv.emailOnly && email ? 'EMAIL' : resolveChannel(input);
  row ??= await consumeOtp({ channel, mobile, email }, otp);
  const customer =
    channel === 'EMAIL'
      ? await prisma.customer.findFirst({ where: { email, status: { not: 'DELETED' } }, orderBy: { id: 'desc' } })
      : await prisma.customer.findUnique({ where: { mobile } });

  if (customer) {
    if (row.purpose !== 'LOGIN') throw new ApiError('OTP_INVALID');
    if (channel === 'EMAIL' && row.mobile && (customer.mobile !== row.mobile || !customer.emailVerifiedAt)) {
      throw new ApiError('OTP_INVALID');
    }
    if (customer.status !== 'ACTIVE') {
      throw new ApiError('ACCOUNT_BLOCKED');
    }
    if (channel === 'EMAIL' && !customer.emailVerifiedAt) {
      await prisma.customer.update({
        where: { id: customer.id, email, status: 'ACTIVE' },
        data: { emailVerifiedAt: new Date() },
      });
    }
    const authRes = await signedIn(prisma, customer, deviceLabel, false);
    if (guestSessionId) {
      const guestMerge = await mergeGuestDataToCustomer(prisma, guestSessionId, customer.id);
      return { ...authRes, guestMerge };
    }
    return authRes;
  }
  if (row.purpose !== 'REGISTER' || !row.pendingFullName) throw new ApiError('OTP_INVALID');

  const resolvedMobile = row.pendingMobile ?? null;
  const resolvedEmail = row.pendingEmail ?? null;
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const created = await tx.customer.create({
      data: {
        fullName: row.pendingFullName,
        mobile: resolvedMobile,
        email: resolvedEmail,
        referrerPartnerId: row.pendingReferrerId ?? null,
        mobileVerifiedAt: channel === 'SMS' ? now : null,
        emailVerifiedAt: channel === 'EMAIL' ? now : null,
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
      channel,
      termsAccepted: true,
      referrerPartnerId: row.pendingReferrerId ? Number(row.pendingReferrerId) : null,
    },
  });
  if (guestSessionId) {
    const guestMerge = await mergeGuestDataToCustomer(prisma, guestSessionId, result.customer.id);
    return { ...result, guestMerge };
  }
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

/** Checks the register form and sends the OTP via SMS or Email. The account is created when that OTP is verified. */
export async function register({ fullName, channel, mobile, email, referralCode }, ip) {
  const resolvedChannel = customerEnv.emailOnly && email ? 'EMAIL' : resolveChannel({ channel, mobile, email });
  const prisma = getPrisma();
  if (mobile && (await prisma.customer.findUnique({ where: { mobile }, select: { id: true } }))) {
    throw new ApiError('ALREADY_EXISTS');
  }
  if (email && (await prisma.customer.findFirst({ where: { email, status: { not: 'DELETED' } }, select: { id: true } }))) {
    throw new ApiError('ALREADY_EXISTS');
  }
  const referrer = referralCode ? await findActiveReferrer(prisma, referralCode) : null;

  return requestOtp({ channel: resolvedChannel.toLowerCase(), mobile, email }, ip, {
    pendingFullName: fullName,
    pendingMobile: mobile ?? null,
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

export async function logout(current, { pushToken, allDevices = false }) {
  await getPrisma().$transaction(async (tx) => {
    // allDevices: sign out every phone of this customer (all sessions revoked)
    await tx.customerSession.updateMany({
      where: allDevices
        ? { customerId: current.id, revokedAt: null }
        : { id: current.sessionId, customerId: current.id },
      data: { revokedAt: new Date() },
    });
    if (allDevices) {
      await tx.customerDevice.updateMany({ where: { customerId: current.id }, data: { isActive: false } });
    }
    if (!allDevices && current.sessionId) {
      await tx.customerDevice.updateMany({
        where: { sessionId: current.sessionId, customerId: current.id }, data: { isActive: false },
      });
    }
    if (pushToken) {
      await tx.customerDevice.updateMany({ where: { pushToken, customerId: current.id }, data: { isActive: false } });
    }
  });
  return null;
}
