import express from 'express';
import { sharedCache } from '../middlewares/sharedCache.js';
import {
  listPublicProducts,
  getPublicProductDetail,
  serveProductImage,
} from '../controllers/productController.js';

const router = express.Router();

router.get('/', sharedCache(), listPublicProducts);
router.get('/images/:imageId', serveProductImage);
router.get('/:slugOrId', sharedCache(), getPublicProductDetail);

export default router;
