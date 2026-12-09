import express from 'express';
import { listPublicCoupons, validatePublicCoupon } from '../controllers/couponController.js';
import { resolveCustomerOrGuest } from '../middlewares/customerAuth.js';
import { validate } from '../middlewares/validate.js';
import { validateCouponSchema } from '../validators/cartWishlistCouponValidator.js';

const router = express.Router();

router.get('/', resolveCustomerOrGuest({ allowAnonymous: true }), listPublicCoupons);
router.post(
  '/validate',
  resolveCustomerOrGuest({ allowAnonymous: true }),
  validate(validateCouponSchema),
  validatePublicCoupon
);

export default router;
