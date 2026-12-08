import express from 'express';
import {
  listAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  adjustProductStock,
  addProductImage,
  deleteProductImage,
  reorderProductImages,
  deleteProduct,
} from '../controllers/productController.js';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  addProductImageSchema,
  createProductSchema,
  productIdParamSchema,
  productImageParamSchema,
  reorderProductImagesSchema,
  stockAdjustSchema,
  updateProductSchema,
} from '../validators/productValidator.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requirePermission('products.read'), listAdminProducts);
router.get(
  '/:id',
  requirePermission('products.read'),
  validate(productIdParamSchema, 'params'),
  getAdminProductById
);
router.post('/', requirePermission('products.create'), validate(createProductSchema), createProduct);
router.patch(
  '/:id',
  requirePermission('products.update'),
  validate(productIdParamSchema, 'params'),
  validate(updateProductSchema),
  updateProduct
);
router.delete(
  '/:id',
  requirePermission('products.delete'),
  validate(productIdParamSchema, 'params'),
  deleteProduct
);

// Single-product stock adjust & gallery image management (No Variants)
router.post(
  '/:id/stock/adjust',
  requirePermission('products.update'),
  validate(productIdParamSchema, 'params'),
  validate(stockAdjustSchema),
  adjustProductStock
);
router.post(
  '/:id/images',
  requirePermission('products.update'),
  validate(productIdParamSchema, 'params'),
  validate(addProductImageSchema),
  addProductImage
);
router.delete(
  '/:id/images/:imageId',
  requirePermission('products.update'),
  validate(productImageParamSchema, 'params'),
  deleteProductImage
);
router.put(
  '/:id/images/reorder',
  requirePermission('products.update'),
  validate(productIdParamSchema, 'params'),
  validate(reorderProductImagesSchema),
  reorderProductImages
);

export default router;
