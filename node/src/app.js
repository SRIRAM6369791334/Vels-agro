import adminPartnerRoutes from './routes/adminPartnerRoutes.js';
import { randomUUID } from 'node:crypto';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import env from './config/env.js';
import { pool } from './config/db.js';
import { sendSuccess, sendError } from './utils/response.js';

// Route imports
import portalAuthRoutes from './routes/portalAuthRoutes.js';
import portalSettingsRoutes from './routes/portalSettingsRoutes.js';
import { portalErrorMiddleware } from './middlewares/portalError.js';
import authRoutes from './routes/authRoutes.js';
import dashboardUserRoutes from './routes/dashboardUserRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import adminBannerRoutes from './routes/adminBannerRoutes.js';
import publicBannerRoutes from './routes/publicBannerRoutes.js';
import adminCategoryRoutes from './routes/adminCategoryRoutes.js';
import adminSubcategoryRoutes from './routes/adminSubcategoryRoutes.js';
import publicCategoryRoutes from './routes/publicCategoryRoutes.js';
import adminBrandRoutes from './routes/adminBrandRoutes.js';
import publicBrandRoutes from './routes/publicBrandRoutes.js';
import adminProductRoutes from './routes/adminProductRoutes.js';
import publicProductRoutes from './routes/publicProductRoutes.js';
import adminCouponRoutes from './routes/adminCouponRoutes.js';
import publicCouponRoutes from './routes/publicCouponRoutes.js';
import publicStorefrontRoutes from './routes/publicStorefrontRoutes.js';
import adminOrderRoutes from './routes/adminOrderRoutes.js';
import publicOrderRoutes from './routes/publicOrderRoutes.js';
import { customerOpenApi } from './docs/customerOpenApi.js';
import { appOpenApi } from './docs/appOpenApi.js';
import { swaggerOtpSwitcherScript } from './docs/swaggerOtpSwitcher.js';
import { customerErrorMiddleware, customerGate } from './middlewares/customerHttp.js';
import { globalAuthGate } from './middlewares/globalAuthGate.js';
import { handleRazorpayWebhook } from './services/orderService.js';
import { handleCourierWebhook } from './services/courierService.js';
import adminReviewRoutes from './routes/adminReviewRoutes.js';
import adminReturnRoutes from './routes/adminReturnRoutes.js';
import { clearHomeCache } from './controllers/storefrontHomeController.js';
import { clearSharedCache } from './middlewares/sharedCache.js';
import adminCustomerRoutes from './routes/adminCustomerRoutes.js';
import adminCompatibilityRoutes from './routes/adminCompatibilityRoutes.js';
import adminMachineModelRoutes from './routes/adminMachineModelRoutes.js';

const app = express();

// Number of proxies in front of the server (for example 1 behind Nginx or Render), so that
// rate limits and logs use the real client IP.
const trustProxyRaw = process.env.TRUST_PROXY?.trim();
const proxyHops = trustProxyRaw ? Number(trustProxyRaw) : process.env.RENDER ? 1 : 0;
if (Number.isInteger(proxyHops) && proxyHops > 0) {
  app.set('trust proxy', proxyHops);
}

// Global Request-Id & security headers for all routes
app.disable('x-powered-by');
app.use((req, res, next) => {
  const given = req.get('X-Request-Id');
  const reqId = /^[A-Za-z0-9._-]{1,64}$/.test(given ?? '') ? given : randomUUID();
  req.requestId = reqId;
  res.set('X-Request-Id', reqId);
  res.set('Referrer-Policy', 'no-referrer');
  res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// 1. Gzip/Brotli Payload Compression
app.use(compression());

// 2. Security Headers via Helmet (allow blob: images so Swagger UI renders binary image previews)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        imgSrc: ["'self'", 'data:', 'blob:'],
      },
    },
  })
);

// 3. Production CORS Configuration strictly from env (FRONTEND_URL + optional CLIENT_URL)
const devOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
];
const allowedOrigins = new Set([
  ...env.ALLOWED_ORIGINS,
  ...(!env.isProduction ? devOrigins : [])
]);

const corsBaseOptions = {
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Idempotency-Key', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id', 'Retry-After']
};

function isSameOrigin(req, normalizedOrigin) {
  const host = req.get('host');
  if (host) {
    const reqOrigin = `${req.protocol || 'http'}://${host}`;
    if (normalizedOrigin === reqOrigin || normalizedOrigin === `https://${host}`) {
      return true;
    }
  }
  const renderExternalUrl = (process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
  return Boolean(renderExternalUrl && normalizedOrigin === renderExternalUrl);
}

app.use(
  cors((req, callback) => {
    const origin = req.get('origin');
    if (!origin) return callback(null, { ...corsBaseOptions, origin: true });
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (
      isSameOrigin(req, normalizedOrigin) ||
      allowedOrigins.has(normalizedOrigin) ||
      (!env.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin))
    ) {
      return callback(null, { ...corsBaseOptions, origin: true });
    }
    const corsErr = new Error(`CORS policy blocked access from origin: ${origin}`);
    corsErr.statusCode = 403;
    return callback(corsErr);
  })
);

// 4. Rate Limiting for Business API routes (/api/v1/*)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  // Customer routes enforce granular limits in customerHttp.js; payment webhooks must never be dropped by IP caps.
  skip: (req) =>
    req.originalUrl.startsWith('/api/v1/customer') ||
    req.originalUrl.startsWith('/api/v1/webhooks/'),
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many requests from this IP, please try again after 15 minutes.'
  }
});

// Public catalogue reads (cached, same for everyone) get a higher per-IP limit: on Indian mobile
// networks (CGNAT) hundreds of phones can share one IP, and 100 per 15 min would block real users.
const CATALOG_READ = /^\/api\/v1\/(products|categories|brands|banners|storefront\/home)(\/|\?|$)/;
const catalogLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.CATALOG_RATE_LIMIT_MAX) || 3000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, statusCode: 429, message: 'Too many requests from this network, please try again shortly.' },
});
const isCatalogRead = (req) => req.method === 'GET' && CATALOG_READ.test(req.originalUrl);
app.use('/api/v1/', (req, res, next) => (isCatalogRead(req) ? catalogLimiter(req, res, next) : apiLimiter(req, res, next)));
app.use('/api/v1/customer', customerGate, customerErrorMiddleware);

// 5. Body Parsers: 10mb strictly for admin base64 image-upload endpoints; 256kb everywhere else
const uploadJsonParser = express.json({ limit: '10mb' });
app.use(
  [
    '/api/v1/admin/banners',
    '/api/v1/admin/brands',
    '/api/v1/admin/categories',
    '/api/v1/admin/subcategories',
    '/api/v1/admin/products',
  ],
  uploadJsonParser
);
app.use(
  express.json({
    limit: '256kb',
    verify: (req, res, buf) => {
      if (req.originalUrl && req.originalUrl.startsWith('/api/v1/webhooks/')) {
        req.rawBody = buf;
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '256kb' }));

// 6. Base Health & Root Routes
app.get('/', (req, res) => {
  return sendSuccess(res, 200, 'API Server is up and running!', {
    environment: env.NODE_ENV,
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  let healthy = false;
  let conn = null;
  try {
    conn = await pool.getConnection();
    // Verify the mobile schema without reading any customer rows.
    await conn.query('SELECT d.session_id, n.welcome_session_id, n.welcome_state, n.welcome_attempts, n.welcome_due_at, n.welcome_accepted_at FROM customer_devices d CROSS JOIN customer_notifications n WHERE 1=0');
    dbStatus = 'connected';
    healthy = true;
  } catch (err) {
    dbStatus = env.isProduction ? 'error' : `error: ${err.message}`;
  } finally {
    conn?.release();
  }

  const payload = {
    status: healthy ? 'healthy' : 'degraded',
    database: {
      ...(!env.isProduction && { name: env.DB.NAME }),
      status: dbStatus
    },
    ...(process.env.RENDER_GIT_COMMIT && { revision: process.env.RENDER_GIT_COMMIT.slice(0, 12) }),
    uptime: process.uptime()
  };

  if (!healthy) {
    return res.status(503).json({
      success: false,
      statusCode: 503,
      message: 'Service degraded: database unreachable',
      data: payload
    });
  }

  return sendSuccess(res, 200, 'Health check passed', payload);
});

// Interactive Swagger UI strictly for E-Commerce App / Storefront APIs. Off in production unless SWAGGER_ENABLED=true.
if (!env.isProduction || process.env.SWAGGER_ENABLED === 'true') {
  app.get('/api/docs.json', (req, res) => res.json(appOpenApi));
  app.get('/api/docs/otp-switcher.js', (req, res) => {
    res.type('application/javascript; charset=utf-8').send(swaggerOtpSwitcherScript);
  });
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(appOpenApi, {
      customSiteTitle: 'Vels Agro E-Commerce App API',
      customJs: '/api/docs/otp-switcher.js',
      customCss: `
        .vels-otp-channel-bar {
          display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
          margin: 10px 0 12px; padding: 10px 14px;
          background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px;
          font-family: inherit;
        }
        .vels-otp-channel-label { font-weight: 700; font-size: 13px; color: #14532d; margin-right: 4px; }
        .vels-otp-pill {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 999px; cursor: pointer;
          border: 1px solid #cbd5e1; background: #ffffff; color: #1e293b;
          font-size: 13px; font-weight: 600; transition: all .15s ease;
        }
        .vels-otp-pill input { accent-color: #009140; cursor: pointer; margin: 0; }
        .vels-otp-pill.is-active {
          background: #009140; border-color: #007a35; color: #ffffff;
        }
        .vels-otp-pill.is-active input { accent-color: #ffffff; }
        .vels-otp-hint { font-size: 12px; color: #15803d; margin-left: auto; }
      `,
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
      },
    })
  );
}

// 7. Global Deny-by-Default Authentication Gate + API v1 Routers
// Portal auth owns /api/v1/auth/*; Admin/Staff auth lives exclusively under /api/v1/admin/auth/*.
app.use('/api/v1', globalAuthGate);
app.use('/api/v1/customer', customerRoutes);
app.use('/api/v1/banners', publicBannerRoutes);
app.use('/api/v1/brands', publicBrandRoutes);
app.use('/api/v1/categories', publicCategoryRoutes);
app.use('/api/v1/products', publicProductRoutes);
app.use('/api/v1/storefront', publicStorefrontRoutes);
app.use('/api/v1/coupons', publicCouponRoutes);
app.use('/api/v1/orders', publicOrderRoutes);
app.post('/api/v1/webhooks/razorpay', async (req, res) => {
  try {
    const result = await handleRazorpayWebhook(req.rawBody, req.get('X-Razorpay-Signature'), req.body);
    return sendSuccess(res, 200, 'Webhook processed.', result);
  } catch (err) {
    return sendError(res, err.statusCode || 400, err.message || 'Invalid Razorpay webhook.');
  }
});
// Courier partner (Shiprocket) tracking webhook (API-W002). Path avoids the provider name, as Shiprocket requires.
app.post('/api/v1/webhooks/courier', async (req, res) => {
  try {
    const result = await handleCourierWebhook(req.get('x-api-key'), req.body);
    return sendSuccess(res, 200, 'Webhook processed.', result);
  } catch (err) {
    if (err?.code === 'SIGNATURE_INVALID' || err?.code === 'VALIDATION_FAILED') {
      return res.status(err.statusCode).json({ success: false, statusCode: err.statusCode, code: err.code, message: err.message });
    }
    console.error('Courier webhook failed:', err.message);
    return sendError(res, 500, 'Internal Server Error');
  }
});
app.use('/api/v1/auth', portalAuthRoutes, portalErrorMiddleware);
app.use('/api/v1', portalSettingsRoutes, portalErrorMiddleware);
app.use('/api/v1/admin/auth', authRoutes);
app.use('/api/v1/admin/dashboard-users', dashboardUserRoutes);
app.use('/api/v1/admin/roles', roleRoutes);
app.use('/api/v1/admin/banners', adminBannerRoutes);
// Finder counts, filtered listings and product details must change together.
app.use(/^\/api\/v1\/admin\/(banners|brands|categories|subcategories|products|machine-models|compatibility)\b/, (req, res, next) => {
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
    res.once('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        clearSharedCache();
        clearHomeCache();
      }
    });
  }
  next();
});
app.use('/api/v1/admin/brands', adminBrandRoutes);
app.use('/api/v1/admin/categories', adminCategoryRoutes);
app.use('/api/v1/admin/subcategories', adminSubcategoryRoutes);
app.use('/api/v1/admin/products', adminProductRoutes);
app.use('/api/v1/admin/coupons', adminCouponRoutes);
app.use('/api/v1/admin/reviews', adminReviewRoutes);
app.use('/api/v1/admin/returns', adminReturnRoutes);
app.use('/api/v1/admin/partners', adminPartnerRoutes);
app.use('/api/v1/admin/customers', adminCustomerRoutes);
app.use('/api/v1/admin/compatibility', adminCompatibilityRoutes);
app.use('/api/v1/admin/machine-models', adminMachineModelRoutes);
app.use('/api/v1/admin', adminOrderRoutes);
app.use('/api/v1/admin', auditRoutes);

// 8. 404 Route Not Found Handler
app.use((req, res) => {
  return sendError(res, 404, `Resource not found at: ${req.method} ${req.originalUrl}`);
});

// 9. Global Error Handler Middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'Invalid JSON format in request body.');
  }

  console.error('Unhandled Application Error:', err);

  const statusCode = err.statusCode || (err.message && err.message.includes('CORS') ? 403 : 500);
  const safeMessage =
    env.isProduction && statusCode >= 500 ? 'Internal Server Error' : err.message || 'Internal Server Error';
  return sendError(res, statusCode, safeMessage);
});

export default app;
