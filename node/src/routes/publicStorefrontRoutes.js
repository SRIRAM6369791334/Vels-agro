import express from 'express';
import { getStorefrontHome } from '../controllers/storefrontHomeController.js';
import { resolveCustomerOrGuest } from '../middlewares/customerAuth.js';

const router = express.Router();

router.get('/home', resolveCustomerOrGuest({ allowAnonymous: true }), getStorefrontHome);

export default router;
