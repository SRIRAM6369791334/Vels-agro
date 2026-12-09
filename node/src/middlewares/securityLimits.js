import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

function buildLimiter({ windowMs, max, message, useCustomerKey = false }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test' && process.env.ENABLE_TEST_RATE_LIMIT !== 'true',
    keyGenerator: (req) => {
      if (useCustomerKey && req.customer?.id) {
        return `customer:${req.customer.id}`;
      }
      return `ip:${ipKeyGenerator(req.ip || '127.0.0.1')}`;
    },
    handler: (req, res) => {
      return res.status(429).json({
        success: false,
        statusCode: 429,
        message
      });
    }
  });
}

export const authTightLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.'
});

export const trackOrderLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many order tracking requests from this IP. Please try again later.'
});

export const couponValidateLimiter = buildLimiter({
  windowMs: 10 * 60 * 1000,
  max: 20,
  useCustomerKey: true,
  message: 'Too many coupon validation attempts. Please wait a few minutes.'
});

export const checkoutOrderLimiter = buildLimiter({
  windowMs: 10 * 60 * 1000,
  max: 10,
  useCustomerKey: true,
  message: 'Too many order or payment attempts. Please wait a few minutes and try again.'
});
