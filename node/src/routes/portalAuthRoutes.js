import partnerSessions from './partnerSessionRoutes.js';
import express from 'express';
import { portalAuthenticate } from '../middlewares/portalAuth.js';
import { portalValidate } from '../middlewares/portalValidate.js';
import { authTightLimiter } from '../middlewares/securityLimits.js';
import * as portalAuthController from '../controllers/portalAuthController.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  resetPasswordSchema,
  sessionIdParamSchema,
} from '../validators/portalAuthValidator.js';

const router = express.Router();
router.use('/partner', partnerSessions);

router.post('/login', authTightLimiter, portalValidate(loginSchema), portalAuthController.login);
router.post('/refresh', portalValidate(refreshSchema), portalAuthController.refresh);
router.post('/forgot-password', authTightLimiter, portalValidate(forgotPasswordSchema), portalAuthController.forgotPassword);
router.post('/reset-password', authTightLimiter, portalValidate(resetPasswordSchema), portalAuthController.resetPassword);

router.get('/me', portalAuthenticate, portalAuthController.me);
router.put('/password', portalAuthenticate, portalValidate(changePasswordSchema), portalAuthController.changePassword);
router.get('/sessions', portalAuthenticate, portalAuthController.listSessions);
router.delete('/sessions/others', portalAuthenticate, portalAuthController.revokeOtherSessions);
router.post('/sessions/revoke-others', portalAuthenticate, portalAuthController.revokeOtherSessions);
router.delete('/sessions/:id', portalAuthenticate, portalValidate(sessionIdParamSchema, 'params'), portalAuthController.revokeSession);
router.post('/logout', portalAuthenticate, portalAuthController.logout);

export default router;
