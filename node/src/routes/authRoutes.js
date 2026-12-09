import express from 'express';
import {
  adminLogin,
  dashboardLogin,
  unifiedLogin,
  logout,
  getMe,
  updateMe,
  getMySessions,
  revokeOtherSessions
} from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { authTightLimiter } from '../middlewares/securityLimits.js';
import { loginSchema, updateProfileSchema } from '../validators/authValidator.js';

const router = express.Router();

router.post('/login', authTightLimiter, validate(loginSchema), unifiedLogin);
router.post('/admin/login', authTightLimiter, validate(loginSchema), adminLogin);
router.post('/dashboard/login', authTightLimiter, validate(loginSchema), dashboardLogin);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);
router.put('/me', authenticate, validate(updateProfileSchema), updateMe);
router.get('/sessions', authenticate, getMySessions);
router.post('/sessions/revoke-others', authenticate, revokeOtherSessions);

export default router;
