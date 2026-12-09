import { getPrisma } from '../config/prismaClient.js';
import { ApiError } from '../utils/customerResponse.js';
import { verifyAccessToken } from '../utils/customerTokens.js';

function bearer(req) {
  const [scheme, token] = String(req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new ApiError('UNAUTHENTICATED');
  }
  return token;
}

function decode(verifier, token) {
  try {
    return verifier(token);
  } catch (error) {
    if (error.message?.includes('environment variable') || error.message?.includes('must differ') || error.message?.includes('is too short')) {
      throw error;
    }
    throw new ApiError('UNAUTHENTICATED');
  }
}

export async function customerAuthenticate(req, res, next) {
  const payload = decode(verifyAccessToken, bearer(req));
  const session = await getPrisma().customerSession.findFirst({
    where: {
      id: payload.sessionId,
      customerId: BigInt(payload.sub),
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: { customer: true },
  });

  if (!session) {
    throw new ApiError('UNAUTHENTICATED');
  }
  if (session.customer.status === 'BLOCKED') {
    throw new ApiError('ACCOUNT_BLOCKED');
  }
  if (session.customer.status !== 'ACTIVE') {
    throw new ApiError('UNAUTHENTICATED');
  }

  req.customer = {
    id: session.customer.id,
    sessionId: session.id,
    mobile: session.customer.mobile,
    email: session.customer.email,
  };
  next();
}

const GUEST_SESSION_RE = /^[A-Za-z0-9._-]{8,64}$/;

export function extractGuestSessionId(req) {
  const raw = req.get?.('X-Guest-Session') ?? req.headers?.['x-guest-session'];
  if (!raw) return null;
  const cleaned = String(raw).trim();
  return GUEST_SESSION_RE.test(cleaned) ? cleaned : null;
}

/**
 * Supports either authenticated Bearer customer token OR X-Guest-Session header.
 * If neither is supplied (unless allowAnonymous=true), throws UNAUTHENTICATED (401).
 */
export function resolveCustomerOrGuest({ allowAnonymous = false } = {}) {
  return async (req, res, next) => {
    const authHeader = req.headers?.authorization;
    if (authHeader) {
      return customerAuthenticate(req, res, next);
    }

    const guestId = extractGuestSessionId(req);
    if (guestId) {
      req.guestSessionId = guestId;
      return next();
    }

    if (allowAnonymous) {
      return next();
    }

    return next(new ApiError('UNAUTHENTICATED'));
  };
}
