import express from 'express';
import {
  listPublicCategories,
  getPublicCategorySubcategories,
  serveCategoryImage,
  serveSubcategoryImage,
} from '../controllers/categoryController.js';

const router = express.Router();

router.get('/', listPublicCategories);
router.get('/subcategories/:id/image', serveSubcategoryImage);
router.get('/:id/image', serveCategoryImage);
router.get('/:slugOrId/subcategories', getPublicCategorySubcategories);

export default router;
