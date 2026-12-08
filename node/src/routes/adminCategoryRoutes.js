import express from 'express';
import {
  listAdminCategories,
  getAdminCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
} from '../validators/categoryValidator.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requirePermission('categories.read'), listAdminCategories);
router.get('/:id', requirePermission('categories.read'), validate(categoryIdParamSchema, 'params'), getAdminCategoryById);
router.post('/', requirePermission('categories.create'), validate(createCategorySchema), createCategory);
router.patch(
  '/:id',
  requirePermission('categories.update'),
  validate(categoryIdParamSchema, 'params'),
  validate(updateCategorySchema),
  updateCategory
);
router.delete(
  '/:id',
  requirePermission('categories.delete'),
  validate(categoryIdParamSchema, 'params'),
  deleteCategory
);

export default router;
