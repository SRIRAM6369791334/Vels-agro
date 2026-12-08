import express from 'express';
import {
  listAdminBanners,
  getAdminBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../controllers/bannerController.js';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  bannerIdParamSchema,
  createBannerSchema,
  updateBannerSchema,
} from '../validators/bannerValidator.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requirePermission('banners.read'), listAdminBanners);
router.get('/:id', requirePermission('banners.read'), validate(bannerIdParamSchema, 'params'), getAdminBannerById);
router.post('/', requirePermission('banners.create'), validate(createBannerSchema), createBanner);
router.patch(
  '/:id',
  requirePermission('banners.update'),
  validate(bannerIdParamSchema, 'params'),
  validate(updateBannerSchema),
  updateBanner
);
router.delete(
  '/:id',
  requirePermission('banners.delete'),
  validate(bannerIdParamSchema, 'params'),
  deleteBanner
);

export default router;
