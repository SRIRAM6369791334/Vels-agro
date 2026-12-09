import express from 'express';
import { getStorefrontHome, initGuestSession } from '../controllers/storefrontHomeController.js';
import { extractGuestSessionId, resolveCustomerOrGuest } from '../middlewares/customerAuth.js';

const router = express.Router();

router.get('/home', resolveCustomerOrGuest({ allowAnonymous: true }), getStorefrontHome);

router.post('/guest-session', (req, res, next) => {
  req.guestSessionId = extractGuestSessionId(req);
  return initGuestSession(req, res, next);
});

export default router;
