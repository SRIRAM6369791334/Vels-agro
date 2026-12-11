import express from 'express';
import { sharedCache } from '../middlewares/sharedCache.js';
import { listPublicBanners, serveBannerImage } from '../controllers/bannerController.js';

const router = express.Router();

router.get('/', sharedCache(), listPublicBanners);
router.get('/:id/image', serveBannerImage);

export default router;
