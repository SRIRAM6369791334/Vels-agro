import { partnerAccessSelect, portalAccessAllowed } from '../utils/portalAccess.js';
import { randomBytes } from 'node:crypto';
import { getPrisma } from '../config/prismaClient.js';
import portalEnv from '../config/portalEnv.js';
import { PortalError } from '../utils/portalErrors.js';
import { comparePassword, hashPassword } from '../utils/portalPassword.js';
import {
  generateRefreshToken,
  hashRefreshToken,
  hashResetToken,
  signAccessToken,
} from '../utils/portalJwt.js';
import { permissionsForRole } from '../utils/portalPermissions.js';

const ROLE_LABELS = {
  super_admin: 'Super Administrator',
  dealer: 'Dealer',
  mechanic: 'Mechanic',
};

const userSelect = {
  partnerProfile: partnerAccessSelect,
  id: true,
  email: true,
  phone: true,
  fullName: true,
  jobTitle: true,
  initials: true,
  role: true,
  accountTier: true,
  securityProtocol: true,
  dealershipId: true,
};

export function serializeUser(user) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    fullName: user.fullName,
    jobTitle: user.jobTitle,
    initials: user.initials,
    role: user.role,
    referralCode: user.partnerProfile?.referralCode ?? null,
    roleLabel: ROLE_LABELS[user.role] ?? user.role,
    accountTier: user.accountTier,
    securityProtocol: user.securityProtocol,
    permissions: permissionsForRole(user.role),
  };
}

function requestContext(req) {
  const userAgent = req?.headers?.['user-agent'] ?? null;

  return {
    deviceLabel: userAgent ? userAgent.slice(0, 180) : 'Unknown device',
    ipAddress: req?.ip ?? null,
    userAgent,
  };
}

function toIso(value) {
  if (!value) {
    return null;
  }
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

async function findUserByIdentifier({ email, phone }, client = getPrisma()) {
  if (email) {
    return client.user.findFirst({
      where: { email: email.toLowerCase() },
      select: { ...userSelect, passwordHash: true },
    });
  }

  return client.user.findFirst({
    where: { phone },
    select: { ...userSelect, passwordHash: true },
  });
}

async function issueSession(user, rememberMe, req, client) {
  const refreshToken = generateRefreshToken();
  const ttlMs = rememberMe ? portalEnv.refreshTtlRememberMs : portalEnv.refreshTtlSessionMs;
  const expiresAt = new Date(Date.now() + ttlMs);
  const context = requestContext(req);

  const session = await client.userSession.create({
    data: {
      userId: user.id,
      refreshTokenHash: hashRefreshToken(refreshToken),
      deviceLabel: context.deviceLabel,
      ipAddress: context.ipAddress,
      location: null,
      userAgent: context.userAgent,
      rememberMe,
      expiresAt,
      lastActiveAt: new Date(),
    },
    select: { id: true },
  });

  return {
    user: serializeUser(user),
    accessToken: signAccessToken(user, session.id),
    refreshToken,
    tokenType: 'Bearer',
    expiresIn: portalEnv.accessTtl,
    refreshTokenExpiresAt: expiresAt.toISOString(),
  };
}

export async function login(payload, req) {
  const prisma = getPrisma();
  const user = await findUserByIdentifier(payload, prisma);

  if (!portalAccessAllowed(user) || (payload.role && user.role !== payload.role) || !(await comparePassword(payload.password, user.passwordHash))) {
    throw new PortalError(401, 'Invalid email or phone, or password', 'INVALID_CREDENTIALS');
  }

  return issueSession(user, payload.rememberMe, req, prisma);
}

export async function refresh(payload, req) {
  const prisma = getPrisma();
  const tokenHash = hashRefreshToken(payload.refreshToken);

  const session = await prisma.userSession.findFirst({
    where: {
      refreshTokenHash: tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: {
      id: true,
      rememberMe: true,
      user: { select: userSelect },
    },
  });

  if (!portalAccessAllowed(session?.user)) {
    throw new PortalError(401, 'Refresh token is invalid or expired', 'INVALID_REFRESH_TOKEN');
  }

  return prisma.$transaction(async (tx) => {
    const claimed = await tx.userSession.updateMany({
      where: { id: session.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (claimed.count !== 1) {
      throw new PortalError(401, 'Refresh token is invalid or expired', 'INVALID_REFRESH_TOKEN');
    }

    return issueSession(session.user, session.rememberMe, req, tx);
  });
}

export async function logout(req) {
  const prisma = getPrisma();
  await prisma.userSession.updateMany({
    where: {
      id: req.user.sessionId,
      userId: req.user.id,
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });

  return { loggedOut: true };
}

export async function me(userId) {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });

  if (!portalAccessAllowed(user)) {
    throw new PortalError(401, 'Authenticated user was not found', 'USER_NOT_FOUND');
  }

  return serializeUser(user);
}

export async function changePassword(payload, req) {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { passwordHash: true },
  });

  if (!user || !(await comparePassword(payload.currentPassword, user.passwordHash))) {
    throw new PortalError(401, 'Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
  }

  const passwordHash = await hashPassword(payload.newPassword);
  const now = new Date();

  await prisma.$transaction([
    prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash },
    }),
    prisma.userSession.updateMany({
      where: {
        userId: req.user.id,
        id: { not: req.user.sessionId },
        revokedAt: null,
      },
      data: { revokedAt: now },
    }),
  ]);

  return { passwordChanged: true, otherSessionsRevoked: true };
}

export async function listSessions(req) {
  const prisma = getPrisma();
  const sessions = await prisma.userSession.findMany({
    where: {
      userId: req.user.id,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      deviceLabel: true,
      ipAddress: true,
      location: true,
      userAgent: true,
      rememberMe: true,
      expiresAt: true,
      lastActiveAt: true,
      createdAt: true,
    },
  });

  return sessions.map((session) => ({
    id: session.id,
    device: session.deviceLabel,
    ip: session.ipAddress,
    location: session.location,
    created: toIso(session.createdAt),
    isCurrent: session.id === req.user.sessionId,
    rememberMe: session.rememberMe,
    expiresAt: toIso(session.expiresAt),
    lastActiveAt: toIso(session.lastActiveAt),
  }));
}

export async function revokeSession(sessionId, req) {
  const prisma = getPrisma();
  const session = await prisma.userSession.findUnique({
    where: { id: sessionId },
    select: { id: true, userId: true, revokedAt: true },
  });

  if (!session || session.revokedAt) {
    throw new PortalError(404, 'Session was not found or is already revoked', 'SESSION_NOT_FOUND');
  }

  if (session.userId !== req.user.id && req.user.role !== 'super_admin') {
    throw new PortalError(403, 'You cannot revoke another user session', 'SESSION_FORBIDDEN');
  }

  await prisma.userSession.update({
    where: { id: sessionId },
    data: { revokedAt: new Date() },
  });

  return { revoked: true, id: sessionId };
}

export async function revokeOtherSessions(req) {
  const prisma = getPrisma();
  const result = await prisma.userSession.updateMany({
    where: {
      userId: req.user.id,
      id: { not: req.user.sessionId },
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });

  return { revokedCount: result.count };
}

export async function forgotPassword(payload) {
  const prisma = getPrisma();
  const user = await findUserByIdentifier(payload, prisma);
  const genericMessage = 'If the account exists, password reset instructions were queued.';

  if (!user) {
    return { queued: true, message: genericMessage };
  }

  const token = randomBytes(32).toString('hex');
  const now = new Date();

  await prisma.passwordResetRequest.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: now },
  });

  await prisma.passwordResetRequest.create({
    data: {
      userId: user.id,
      tokenHash: hashResetToken(token),
      expiresAt: new Date(now.getTime() + portalEnv.passwordResetTtlMs),
    },
  });

  const response = { queued: true, message: genericMessage };

  if (portalEnv.nodeEnv === 'test') {
    response.resetToken = token;
  }

  return response;
}

export async function resetPassword(payload) {
  const prisma = getPrisma();
  const tokenHash = hashResetToken(payload.token);

  const resetRequest = await prisma.passwordResetRequest.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: { id: true, userId: true },
  });

  if (!resetRequest) {
    throw new PortalError(400, 'Reset token is invalid or expired', 'INVALID_RESET_TOKEN');
  }

  const passwordHash = await hashPassword(payload.newPassword);
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const claimed = await tx.passwordResetRequest.updateMany({
      where: { id: resetRequest.id, usedAt: null },
      data: { usedAt: now },
    });
    if (claimed.count !== 1) {
      throw new PortalError(400, 'Reset token is invalid or expired', 'INVALID_RESET_TOKEN');
    }
    await tx.user.update({
      where: { id: resetRequest.userId },
      data: { passwordHash },
    });
    await tx.userSession.updateMany({
      where: { userId: resetRequest.userId, revokedAt: null },
      data: { revokedAt: now },
    });
  });

  return { passwordReset: true, sessionsRevoked: true };
}
