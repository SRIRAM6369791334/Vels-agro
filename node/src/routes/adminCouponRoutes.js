import express from 'express';
import {
  listAdminCoupons,
  getAdminCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getAdminCouponUsages,
} from '../controllers/couponController.js';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  couponIdParamSchema,
  createCouponSchema,
  updateCouponSchema,
} from '../validators/cartWishlistCouponValidator.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requirePermission('coupons.read'), listAdminCoupons);
router.get('/:id', requirePermission('coupons.read'), validate(couponIdParamSchema, 'params'), getAdminCouponById);
router.get('/:id/usages', requirePermission('coupons.read'), validate(couponIdParamSchema, 'params'), getAdminCouponUsages);
router.post('/', requirePermission('coupons.create'), validate(createCouponSchema), createCoupon);
router.patch(
  '/:id',
  requirePermission('coupons.update'),
  validate(couponIdParamSchema, 'params'),
  validate(updateCouponSchema),
  updateCoupon
);
router.delete('/:id', requirePermission('coupons.delete'), validate(couponIdParamSchema, 'params'), deleteCoupon);

export default router;
