import express from 'express';
import { sharedCache } from '../middlewares/sharedCache.js';
import {
  listPublicBrands,
  getPublicBrandCategories,
  serveBrandImage,
} from '../controllers/brandController.js';

const router = express.Router();

router.get('/', sharedCache(), listPublicBrands);
router.get('/:id/image', serveBrandImage);
router.get('/:slugOrId/categories', sharedCache(), getPublicBrandCategories);

export default router;
