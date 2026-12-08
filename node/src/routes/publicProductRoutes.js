import express from 'express';
import {
  listPublicProducts,
  getPublicProductDetail,
  serveProductImage,
} from '../controllers/productController.js';

const router = express.Router();

router.get('/', listPublicProducts);
router.get('/images/:imageId', serveProductImage);
router.get('/:slugOrId', getPublicProductDetail);

export default router;
