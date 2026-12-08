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
import { customerOpenApi } from './docs/customerOpenApi.js';
import { fullOpenApi } from './docs/fullOpenApi.js';
import { customerErrorMiddleware, customerGate } from './middlewares/customerHttp.js';

const app = express();

// Number of proxies in front of the server (for example 1 behind Nginx or Render), so that
// rate limits and logs use the real client IP.
const trustProxyRaw = process.env.TRUST_PROXY?.trim();
const proxyHops = trustProxyRaw ? Number(trustProxyRaw) : process.env.RENDER ? 1 : 0;
if (Number.isInteger(proxyHops) && proxyHops > 0) {
  app.set('trust proxy', proxyHops);
}

// 1. Gzip/Brotli Payload Compression
app.use(compression());

// 2. Security Headers via Helmet
app.use(helmet());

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

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (
        allowedOrigins.has(normalizedOrigin) ||
        (!env.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin))
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked access from origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Idempotency-Key', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id', 'Retry-After']
  })
);

// 4. Rate Limiting for Business API routes (/api/v1/*)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  // The customer app has its own limits (see customerHttp.js).
  skip: (req) => req.originalUrl.startsWith('/api/v1/customer'),
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many requests from this IP, please try again after 15 minutes.'
  }
});

app.use('/api/v1/', apiLimiter);
app.use('/api/v1/customer', customerGate, customerErrorMiddleware);

// 5. Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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
  try {
    const conn = await pool.getConnection();
    conn.release();
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = env.isProduction ? 'error' : `error: ${err.message}`;
  }

  return sendSuccess(res, 200, 'Health check passed', {
    status: 'healthy',
    database: {
      ...(!env.isProduction && { name: env.DB.NAME }),
      status: dbStatus
    },
    uptime: process.uptime()
  });
});

// Interactive Swagger UI for all APIs (plus Customer-only spec). Off in production unless SWAGGER_ENABLED=true.
if (!env.isProduction || process.env.SWAGGER_ENABLED === 'true') {
  app.get('/api/docs.json', (req, res) => res.json(fullOpenApi));
  app.get('/api/docs/customer.json', (req, res) => res.json(customerOpenApi));
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(null, {
      explorer: true,
      customSiteTitle: 'Vels Agro Enterprise API Docs',
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        urls: [
          { url: '/api/docs.json', name: 'Full Vels Agro API (All Modules)' },
          { url: '/api/docs/customer.json', name: 'Customer App API Only' },
        ],
      },
    })
  );
}

// 7. API v1 Routes Mounting
// The portal auth router is mounted first so it owns /login, /refresh, /me,
// /sessions, /password and /logout. Unmatched legacy aliases such as
// /admin/login and /dashboard/login fall through to the existing router.
app.use('/api/v1/customer', customerRoutes);
app.use('/api/v1/banners', publicBannerRoutes);
app.use('/api/v1/auth', portalAuthRoutes, portalErrorMiddleware);
app.use('/api/v1', portalSettingsRoutes, portalErrorMiddleware);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin/auth', authRoutes);
app.use('/api/v1/admin/dashboard-users', dashboardUserRoutes);
app.use('/api/v1/admin/roles', roleRoutes);
app.use('/api/v1/admin/banners', adminBannerRoutes);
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
  return sendError(res, statusCode, err.message || 'Internal Server Error');
});

export default app;
