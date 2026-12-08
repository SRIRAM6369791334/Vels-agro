import express from 'express';
import { listPublicBanners, serveBannerImage } from '../controllers/bannerController.js';

const router = express.Router();

router.get('/', listPublicBanners);
router.get('/:id/image', serveBannerImage);

export default router;
