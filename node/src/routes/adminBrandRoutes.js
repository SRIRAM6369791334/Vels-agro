import express from 'express';
import {
  listAdminBrands,
  getAdminBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../controllers/brandController.js';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  brandIdParamSchema,
  createBrandSchema,
  updateBrandSchema,
} from '../validators/brandValidator.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requirePermission('brands.read'), listAdminBrands);
router.get('/:id', requirePermission('brands.read'), validate(brandIdParamSchema, 'params'), getAdminBrandById);
router.post('/', requirePermission('brands.create'), validate(createBrandSchema), createBrand);
router.patch(
  '/:id',
  requirePermission('brands.update'),
  validate(brandIdParamSchema, 'params'),
  validate(updateBrandSchema),
  updateBrand
);
router.delete(
  '/:id',
  requirePermission('brands.delete'),
  validate(brandIdParamSchema, 'params'),
  deleteBrand
);

export default router;
