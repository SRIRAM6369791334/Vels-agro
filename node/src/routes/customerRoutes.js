import express from 'express';
import { customerAuthenticate } from '../middlewares/customerAuth.js';
import { customerErrorMiddleware, customerLimit, limit, validate } from '../middlewares/customerHttp.js';
import * as auth from '../services/customerAuthService.js';
import * as account from '../services/customerAccountService.js';
import { ApiError, fail, ok } from '../utils/customerResponse.js';
import * as schema from '../validators/customerValidator.js';

// Express 5 forwards rejected promises to the error middleware.
const router = express.Router();
const signedIn = [customerAuthenticate, customerLimit];
const body = (req) => req.valid.body;
const id = (req) => req.valid.params.id;

// Login and registration (API-C002 to C007)
router.post('/auth/otp/request', validate(schema.otpRequestSchema), async (req, res) =>
  ok(res, await auth.requestOtp(body(req), req.ip)));
router.post('/auth/otp/verify', limit(30, 10), validate(schema.otpVerifySchema), async (req, res) =>
  ok(res, await auth.verifyOtp(body(req))));
router.get('/auth/referral/:code', limit(20, 10), validate(schema.referralParamSchema, 'params'), async (req, res) =>
  ok(res, await auth.checkReferral(req.valid.params.code)));
router.post('/auth/register', limit(20, 10), validate(schema.registerSchema), async (req, res) =>
  ok(res, await auth.register(body(req), req.ip)));
router.post('/auth/refresh', limit(10, 15), validate(schema.refreshSchema), async (req, res) =>
  ok(res, await auth.refresh(body(req))));
router.post('/auth/logout', signedIn, validate(schema.logoutSchema), async (req, res) =>
  ok(res, await auth.logout(req.customer, body(req))));

// My account (API-C008 to C011)
router.get('/me', signedIn, async (req, res) => ok(res, await account.getProfile(req.customer.id)));
router.patch('/me', signedIn, validate(schema.profileUpdateSchema), async (req, res) =>
  ok(res, await account.updateProfile(req.customer.id, body(req))));
router.post('/me/deletion', limit(10, 15), signedIn, validate(schema.deletionSchema), async (req, res) =>
  ok(res, await account.deleteAccount(req.customer, body(req), { ip: req.ip, userAgent: req.get('user-agent') })));
router.put('/devices', signedIn, validate(schema.deviceSchema), async (req, res) =>
  ok(res, await account.registerDevice(req.customer.id, body(req))));

// Addresses (API-C012 to C016)
router.get('/addresses', signedIn, async (req, res) => ok(res, await account.listAddresses(req.customer.id)));
router.post('/addresses', signedIn, validate(schema.addressSchema), async (req, res) =>
  ok(res, await account.addAddress(req.customer.id, body(req), req.get('Idempotency-Key')), 201));
router.put('/addresses/:id', signedIn, validate(schema.idParamSchema, 'params'), validate(schema.addressSchema), async (req, res) =>
  ok(res, await account.updateAddress(req.customer.id, id(req), body(req))));
router.delete('/addresses/:id', signedIn, validate(schema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await account.deleteAddress(req.customer.id, id(req))));
router.post('/addresses/:id/default', signedIn, validate(schema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await account.setDefaultAddress(req.customer.id, id(req))));

// Unknown customer URLs end here instead of reaching the other routers.
router.use((req, res) => fail(res, new ApiError('NOT_FOUND')));
router.use(customerErrorMiddleware);

export default router;
