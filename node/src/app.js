import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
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

const app = express();

// 1. Gzip/Brotli Payload Compression
app.use(compression());

// 2. Security Headers via Helmet
app.use(helmet());

// 3. Production CORS Configuration strictly from env
const allowedOrigins = env.CLIENT_URL.split(',').map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1 || !env.isProduction) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked access from origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// 4. Rate Limiting for Business API routes (/api/v1/*)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many requests from this IP, please try again after 15 minutes.'
  }
});

app.use('/api/v1/', apiLimiter);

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

app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    const conn = await pool.getConnection();
    conn.release();
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = `error: ${err.message}`;
  }

  return sendSuccess(res, 200, 'Health check passed', {
    status: 'healthy',
    database: {
      name: env.DB.NAME,
      status: dbStatus
    },
    uptime: process.uptime()
  });
});

// 7. API v1 Routes Mounting
// The portal auth router is mounted first so it owns /login, /refresh, /me,
// /sessions, /password and /logout. Unmatched legacy aliases such as
// /admin/login and /dashboard/login fall through to the existing router.
app.use('/api/v1/auth', portalAuthRoutes, portalErrorMiddleware);
app.use('/api/v1', portalSettingsRoutes, portalErrorMiddleware);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin/dashboard-users', dashboardUserRoutes);
app.use('/api/v1/admin/roles', roleRoutes);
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
