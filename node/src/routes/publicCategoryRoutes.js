import express from 'express';
import { sharedCache } from '../middlewares/sharedCache.js';
import {
  listPublicCategories,
  getPublicCategorySubcategories,
  serveCategoryImage,
  serveSubcategoryImage,
} from '../controllers/categoryController.js';

const router = express.Router();

router.get('/', sharedCache(), listPublicCategories);
router.get('/subcategories/:id/image', serveSubcategoryImage);
router.get('/:id/image', serveCategoryImage);
router.get('/:slugOrId/subcategories', sharedCache(), getPublicCategorySubcategories);

export default router;
