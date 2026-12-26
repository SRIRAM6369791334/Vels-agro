import { partnerAccessSelect, portalAccessAllowed } from '../utils/portalAccess.js';
import { getPrisma } from '../config/prismaClient.js';
import { portalForbidden, portalUnauthorized } from '../utils/portalErrors.js';
import { portalAsyncHandler } from '../utils/portalAsyncHandler.js';
import { verifyAccessToken } from '../utils/portalJwt.js';

const sessionUserSelect = {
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

export const portalAuthenticate = portalAsyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw portalUnauthorized('Bearer access token is required');
  }

  let payload;
  try {
    payload = verifyAccessToken(header.slice(7));
  } catch {
    throw portalUnauthorized('Access token is invalid or expired');
  }

  const prisma = getPrisma();
  const session = await prisma.userSession.findFirst({
    where: {
      id: payload.sessionId,
      userId: Number(payload.sub),
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });

  if (!session) {
    throw portalUnauthorized('Session is no longer active');
  }

  const user = await prisma.user.findUnique({
    where: { id: Number(payload.sub) },
    select: sessionUserSelect,
  });

  if (!portalAccessAllowed(user)) {
    throw portalUnauthorized('Authenticated user was not found');
  }

  req.user = {
    id: user.id,
    role: user.role,
    sessionId: session.id,
  };
  req.currentUser = user;

  next();
});

export function portalAuthorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(portalUnauthorized('Authentication is required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(portalForbidden('You do not have permission for this action'));
    }
    return next();
  };
}
