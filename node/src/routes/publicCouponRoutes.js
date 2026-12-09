import express from 'express';
import { listPublicCoupons, validatePublicCoupon } from '../controllers/couponController.js';
import { customerAuthenticate, resolveCustomerOrGuest } from '../middlewares/customerAuth.js';
import { customerErrorMiddleware, customerLimit } from '../middlewares/customerHttp.js';
import { couponValidateLimiter } from '../middlewares/securityLimits.js';
import { validate } from '../middlewares/validate.js';
import { validateCouponSchema } from '../validators/cartWishlistCouponValidator.js';

const router = express.Router();

router.get('/', resolveCustomerOrGuest({ allowAnonymous: true }), listPublicCoupons);
router.post(
  '/validate',
  customerAuthenticate,
  customerLimit,
  couponValidateLimiter,
  validate(validateCouponSchema),
  validatePublicCoupon
);
router.use(customerErrorMiddleware);

export default router;
