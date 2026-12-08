import express from 'express';
import {
  listAdminSubcategories,
  getAdminSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from '../controllers/categoryController.js';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  subcategoryIdParamSchema,
  createSubcategorySchema,
  updateSubcategorySchema,
} from '../validators/categoryValidator.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requirePermission('categories.read'), listAdminSubcategories);
router.get('/:id', requirePermission('categories.read'), validate(subcategoryIdParamSchema, 'params'), getAdminSubcategoryById);
router.post('/', requirePermission('categories.create'), validate(createSubcategorySchema), createSubcategory);
router.patch(
  '/:id',
  requirePermission('categories.update'),
  validate(subcategoryIdParamSchema, 'params'),
  validate(updateSubcategorySchema),
  updateSubcategory
);
router.delete(
  '/:id',
  requirePermission('categories.delete'),
  validate(subcategoryIdParamSchema, 'params'),
  deleteSubcategory
);

export default router;
