import { randomUUID } from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import customerEnv from '../config/customerEnv.js';
import { ApiError, fail } from '../utils/customerResponse.js';

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (result.success) {
      // Express 5 exposes req.query as read only, so parsed values are kept apart.
      req.valid = { ...req.valid, [source]: result.data };
      return next();
    }

    const issues = result.error.issues;
    if (issues.some((issue) => issue.code === 'unrecognized_keys' && issue.keys.includes('mobile'))) {
      return next(new ApiError('FIELD_NOT_EDITABLE', [{ field: 'mobile', message: 'Mobile number cannot be changed' }]));
    }

    return next(
      new ApiError(
        'VALIDATION_FAILED',
        issues.map((issue) => ({ field: issue.path.join('.') || 'request', message: issue.message })),
      ),
    );
  };
}

export function limit(max, windowMinutes, keyGenerator) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: customerEnv.isTest ? 100000 : max,
    standardHeaders: true,
    legacyHeaders: false,
    ...(keyGenerator && { keyGenerator }),
    handler: (req, res) => fail(res, new ApiError('RATE_LIMITED')),
  });
}

const byCustomer = (req) => `customer:${req.customer.id}`;
const reads = limit(customerEnv.readsPerCustomerMinute, 1, byCustomer);
const writes = limit(customerEnv.writesPerCustomerMinute, 1, byCustomer);

/** Per customer limit for signed in requests, so users behind one carrier IP do not block each other. */
export const customerLimit = (req, res, next) => (req.method === 'GET' ? reads : writes)(req, res, next);

/** Request id, no caching of personal data, and one log line without bodies or tokens. */
function requestContext(req, res, next) {
  const given = req.get('X-Request-Id');
  req.requestId = /^[A-Za-z0-9._-]{1,64}$/.test(given ?? '') ? given : randomUUID();
  res.set('X-Request-Id', req.requestId);
  res.set('Cache-Control', 'no-store');
  if (!customerEnv.isTest) {
    const started = Date.now();
    const path = req.originalUrl.split('?')[0];
    res.on('finish', () => {
      console.log(
        `customer request=${req.requestId} ${req.method} ${path} status=${res.statusCode} ` +
          `ms=${Date.now() - started} customer=${req.customer?.id ?? '-'}`,
      );
    });
  }
  next();
}

/** Runs before the shared body parser, so customer requests get a small limit and the customer error shape. */
export const customerGate = [
  requestContext,
  limit(customerEnv.requestsPerIpMinute, 1),
  express.json({ limit: customerEnv.jsonBodyLimit }),
];

// Database overloaded (no free pool connection / transaction could not start / deadlock).
// The transaction was rolled back, so the app can safely retry (orders also carry Idempotency-Key).
const DB_BUSY_CODES = new Set(['P2024', 'P2028', 'P2034']);
const DB_BUSY_TEXT = /Unable to start a transaction|Timed out fetching a new connection|Transaction already closed|deadlock/i;
export function isDbBusyError(err) {
  return Boolean(err) && (DB_BUSY_CODES.has(err.code) || DB_BUSY_TEXT.test(String(err.message ?? '')));
}
export const DB_BUSY_RETRY_SECONDS = 3;

export function customerErrorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  if (err instanceof ApiError) {
    return fail(res, err);
  }
  if (err?.type === 'entity.parse.failed' || err?.type === 'entity.too.large') {
    const message = err.type === 'entity.too.large' ? 'Request body is too large' : 'Body is not valid JSON';
    return fail(res, new ApiError('VALIDATION_FAILED', [{ field: 'request', message }]));
  }
  if (err?.code === 'P2002') {
    return fail(res, new ApiError('ALREADY_EXISTS'));
  }
  if (isDbBusyError(err)) {
    console.warn(`Customer API busy request=${req.requestId} ${req.method} ${req.path}: ${err.code ?? ''} ${String(err.message).split('\n')[0].slice(0, 160)}`);
    return fail(res, new ApiError('SERVICE_BUSY', null, DB_BUSY_RETRY_SECONDS));
  }
  if (err?.statusCode === 403 && err?.message?.includes('CORS')) {
    return res.status(403).json({
      success: false,
      statusCode: 403,
      code: 'CORS_BLOCKED',
      message: err.message,
    });
  }
  // Request data is not logged: authentication bodies carry OTPs and tokens.
  console.error(`Customer API error request=${req.requestId} ${req.method} ${req.path}:`, err.message);
  return fail(res, new ApiError('INTERNAL_ERROR'));
}
