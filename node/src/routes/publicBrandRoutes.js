import express from 'express';
import {
  listPublicBrands,
  getPublicBrandCategories,
  serveBrandImage,
} from '../controllers/brandController.js';

const router = express.Router();

router.get('/', listPublicBrands);
router.get('/:id/image', serveBrandImage);
router.get('/:slugOrId/categories', getPublicBrandCategories);

export default router;
