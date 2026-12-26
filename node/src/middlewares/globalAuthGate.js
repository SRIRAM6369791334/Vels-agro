/**
 * Global Deny-by-Default Authentication Gate for /api/v1/*
 *
 * Every request under /api/v1 MUST present an `Authorization: Bearer <token>` header
 * unless it explicitly matches PUBLIC_ALLOWLIST below.
 *
 * Downstream routers then perform full cryptographic signature verification (HS256),
 * DB session revocation checks, active status checks, and RBAC / ownership authorization.
 */
export const PUBLIC_ALLOWLIST = [
  // Customer Auth Entrypoints
  { method: 'POST', pattern: /^\/api\/v1\/customer\/auth\/otp\/request$/ },
  { method: 'POST', pattern: /^\/api\/v1\/customer\/auth\/otp\/verify$/ },
  { method: 'POST', pattern: /^\/api\/v1\/customer\/auth\/register$/ },
  { method: 'POST', pattern: /^\/api\/v1\/customer\/auth\/refresh$/ },
  { method: 'GET', pattern: /^\/api\/v1\/customer\/auth\/referral\/[^/]+$/ },

  // Partner browser sessions are authenticated by the scoped HttpOnly cookie router.
  { method: 'POST', pattern: /^\/api\/v1\/auth\/partner\/(login|logout)$/ },
  // Portal Auth Entrypoints
  { method: 'POST', pattern: /^\/api\/v1\/auth\/login$/ },
  { method: 'POST', pattern: /^\/api\/v1\/auth\/refresh$/ },
  { method: 'POST', pattern: /^\/api\/v1\/auth\/forgot-password$/ },
  { method: 'POST', pattern: /^\/api\/v1\/auth\/reset-password$/ },

  // Admin & Dashboard Staff Login Entrypoints
  { method: 'POST', pattern: /^\/api\/v1\/admin\/auth\/login$/ },
  { method: 'POST', pattern: /^\/api\/v1\/admin\/auth\/admin\/login$/ },
  { method: 'POST', pattern: /^\/api\/v1\/admin\/auth\/dashboard\/login$/ },

  // Signature-Verified External Webhooks
  { method: 'POST', pattern: /^\/api\/v1\/webhooks\/razorpay$/ },
  { method: 'POST', pattern: /^\/api\/v1\/webhooks\/courier$/ },

  // Read-Only Public Storefront Catalog, Images & Public Order Tracking
  { method: 'GET', pattern: /^\/api\/v1\/banners$/ },
  { method: 'GET', pattern: /^\/api\/v1\/banners\/[^/]+\/image$/ },
  { method: 'HEAD', pattern: /^\/api\/v1\/banners\/[^/]+\/image$/ },
  { method: 'GET', pattern: /^\/api\/v1\/brands$/ },
  { method: 'GET', pattern: /^\/api\/v1\/brands\/[^/]+\/image$/ },
  { method: 'HEAD', pattern: /^\/api\/v1\/brands\/[^/]+\/image$/ },
  { method: 'GET', pattern: /^\/api\/v1\/brands\/[^/]+\/categories$/ },
  { method: 'GET', pattern: /^\/api\/v1\/categories$/ },
  { method: 'GET', pattern: /^\/api\/v1\/categories\/[^/]+\/image$/ },
  { method: 'HEAD', pattern: /^\/api\/v1\/categories\/[^/]+\/image$/ },
  { method: 'GET', pattern: /^\/api\/v1\/categories\/subcategories\/[^/]+\/image$/ },
  { method: 'HEAD', pattern: /^\/api\/v1\/categories\/subcategories\/[^/]+\/image$/ },
  { method: 'GET', pattern: /^\/api\/v1\/categories\/[^/]+\/subcategories$/ },
  { method: 'GET', pattern: /^\/api\/v1\/products$/ },
  { method: 'GET', pattern: /^\/api\/v1\/products\/images\/[^/]+$/ },
  { method: 'HEAD', pattern: /^\/api\/v1\/products\/images\/[^/]+$/ },
  { method: 'GET', pattern: /^\/api\/v1\/products\/[^/]+$/ },
  { method: 'GET', pattern: /^\/api\/v1\/storefront\/home$/ },
  { method: 'GET', pattern: /^\/api\/v1\/coupons$/ },
  { method: 'GET', pattern: /^\/api\/v1\/customer\/coupons$/ },
  // Mobile app read-only catalogue extras (IP rate limited in customerRoutes)
  { method: 'GET', pattern: /^\/api\/v1\/customer\/search\/suggestions$/ },
  { method: 'GET', pattern: /^\/api\/v1\/customer\/catalog\/machines$/ },
  { method: 'GET', pattern: /^\/api\/v1\/customer\/products\/[^/]+\/reviews$/ },
  { method: 'GET', pattern: /^\/api\/v1\/customer\/products\/[^/]+\/delivery$/ },
  { method: 'GET', pattern: /^\/api\/v1\/customer\/delivery\/check$/ },
  { method: 'GET', pattern: /^\/api\/v1\/customer\/app-config$/ },
  { method: 'GET', pattern: /^\/api\/v1\/orders\/track$/ },
];

export function normalizeApiPath(req) {
  const raw = `/api/v1${req.path === '/' ? '' : req.path}`;
  return raw.length > 1 && raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

export function isPublicAllowlisted(method, fullPath) {
  const m = String(method || '').toUpperCase();
  return PUBLIC_ALLOWLIST.some((rule) => rule.method === m && rule.pattern.test(fullPath));
}

export function globalAuthGate(req, res, next) {
  if (req.method === 'OPTIONS') {
    return next();
  }

  const fullPath = normalizeApiPath(req);
  const cookieRoute = (req.method === 'POST' && fullPath === '/api/v1/auth/partner/fulfilment')
    || (req.method === 'GET' && /^\/api\/v1\/auth\/partner\/(sessions?|dashboard)$/.test(fullPath))
    || (req.method === 'PUT' && /^\/api\/v1\/auth\/partner\/(password|targets\/\d{4}-\d{2})$/.test(fullPath))
    || (req.method === 'DELETE' && /^\/api\/v1\/auth\/partner\/sessions\/[^/]+$/.test(fullPath));
  if (cookieRoute && req.get('X-Requested-With') === 'PartnerPortal'
      && /(?:^|;\s*)vels_partner=[a-f0-9]{96}(?:;|$)/.test(req.headers.cookie || '')) return next();
  if (isPublicAllowlisted(req.method, fullPath)) {
    return next();
  }

  const authHeader = String(req.headers.authorization || '');
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    if (fullPath.startsWith('/api/v1/customer')) {
      return res.status(401).json({
        success: false,
        statusCode: 401,
        code: 'UNAUTHENTICATED',
        message: 'Authentication is required or has expired',
      });
    }
    return res.status(401).json({
      success: false,
      statusCode: 401,
      message: 'Authentication token missing or invalid format.',
    });
  }

  return next();
}

export default globalAuthGate;
