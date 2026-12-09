import express from 'express';
import { customerAuthenticate, extractGuestSessionId, resolveCustomerOrGuest } from '../middlewares/customerAuth.js';
import { customerErrorMiddleware, customerLimit, limit, validate } from '../middlewares/customerHttp.js';
import * as auth from '../services/customerAuthService.js';
import * as account from '../services/customerAccountService.js';
import * as cartWishlist from '../services/cartWishlistService.js';
import * as orderService from '../services/orderService.js';
import { listPublicCoupons, validatePublicCoupon } from '../controllers/couponController.js';
import { ApiError, fail, ok } from '../utils/customerResponse.js';
import * as schema from '../validators/customerValidator.js';
import * as storeSchema from '../validators/cartWishlistCouponValidator.js';
import * as orderSchema from '../validators/orderInvoiceValidator.js';

// Express 5 forwards rejected promises to the error middleware.
const router = express.Router();
const signedIn = [customerAuthenticate, customerLimit];
const actorGuard = resolveCustomerOrGuest({ allowAnonymous: false });
const actorLimit = (req, res, next) => (req.customer ? customerLimit(req, res, next) : next());
const actorSession = [actorGuard, actorLimit];
const body = (req) => req.valid.body;
const id = (req) => req.valid.params.id;
const actor = (req) => cartWishlist.getActorFromRequest(req);
const reqMeta = (req) => ({ ipAddress: req.ip, userAgent: req.get('user-agent') });

// Login and registration (API-C002 to C007)
router.post('/auth/otp/request', validate(schema.otpRequestSchema), async (req, res) =>
  ok(res, await auth.requestOtp(body(req), req.ip)));
router.post('/auth/otp/verify', limit(30, 10), validate(schema.otpVerifySchema), async (req, res) => {
  const payload = body(req);
  const guestSessionId = payload.guestSessionId || extractGuestSessionId(req) || undefined;
  return ok(res, await auth.verifyOtp({ ...payload, ...(guestSessionId ? { guestSessionId } : {}) }));
});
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

// Cart (API-C028 to C031 + guest X-Guest-Session support, Direct Products only)
router.get('/cart', actorSession, async (req, res) => ok(res, await cartWishlist.getCart(actor(req))));
router.post('/cart/items', actorSession, validate(storeSchema.addCartItemSchema), async (req, res) =>
  ok(res, await cartWishlist.addCartItem(actor(req), body(req), reqMeta(req)), 201));
router.patch(
  '/cart/items/:id',
  actorSession,
  validate(storeSchema.cartItemIdParamSchema, 'params'),
  validate(storeSchema.updateCartItemSchema),
  async (req, res) => ok(res, await cartWishlist.updateCartItem(actor(req), id(req), body(req)))
);
router.delete('/cart/items/:id', actorSession, validate(storeSchema.cartItemIdParamSchema, 'params'), async (req, res) =>
  ok(res, await cartWishlist.removeCartItem(actor(req), id(req))));
router.delete('/cart', actorSession, async (req, res) => ok(res, await cartWishlist.clearCart(actor(req))));
router.post('/cart/validate-coupon', actorSession, validate(storeSchema.validateCouponSchema), validatePublicCoupon);

// Wishlist (Customer Bearer or Guest X-Guest-Session)
router.get('/wishlist', actorSession, async (req, res) => ok(res, await cartWishlist.getWishlist(actor(req))));
router.post('/wishlist/items', actorSession, validate(storeSchema.addWishlistItemSchema), async (req, res) =>
  ok(res, await cartWishlist.addWishlistItem(actor(req), body(req), reqMeta(req)), 201));
router.delete(
  '/wishlist/items/:productId',
  actorSession,
  validate(storeSchema.wishlistProductIdParamSchema, 'params'),
  async (req, res) => ok(res, await cartWishlist.removeWishlistItem(actor(req), req.valid.params.productId))
);
router.delete('/wishlist', actorSession, async (req, res) => ok(res, await cartWishlist.clearWishlist(actor(req))));

// Customer Coupons
router.get('/coupons', resolveCustomerOrGuest({ allowAnonymous: true }), listPublicCoupons);

// Checkout, Orders, Payments & Invoices (API-C038 to C047)
router.post('/checkout/quote', signedIn, validate(orderSchema.checkoutQuoteSchema), async (req, res) =>
  ok(res, await orderService.getCheckoutQuote(req.customer.id, body(req))));
router.post('/orders', signedIn, validate(orderSchema.placeOrderSchema), async (req, res) =>
  ok(res, await orderService.placeOrder(req.customer.id, body(req), req.get('Idempotency-Key')), 201));
router.post('/orders/:id/payment', signedIn, validate(orderSchema.orderIdParamSchema, 'params'), async (req, res) =>
  ok(res, await orderService.retryOrderPayment(req.customer.id, id(req))));
router.post(
  '/orders/:id/verify-payment',
  signedIn,
  validate(orderSchema.orderIdParamSchema, 'params'),
  validate(orderSchema.verifyPaymentSchema),
  async (req, res) => ok(res, await orderService.verifyOrderPayment(req.customer.id, id(req), body(req)))
);
router.get('/orders', signedIn, validate(orderSchema.customerOrdersQuerySchema, 'query'), async (req, res) =>
  ok(res, await orderService.listCustomerOrders(req.customer.id, req.valid.query)));
router.get('/orders/:id', signedIn, validate(orderSchema.orderIdParamSchema, 'params'), async (req, res) =>
  ok(res, await orderService.getCustomerOrderDetail(req.customer.id, id(req))));
router.post(
  '/orders/:id/cancel',
  signedIn,
  validate(orderSchema.orderIdParamSchema, 'params'),
  validate(orderSchema.cancelOrderSchema),
  async (req, res) => ok(res, await orderService.cancelCustomerOrder(req.customer.id, id(req), body(req).reason))
);
router.get('/orders/:id/invoice', signedIn, validate(orderSchema.orderIdParamSchema, 'params'), async (req, res) =>
  ok(res, await orderService.getCustomerOrderInvoice(req.customer.id, id(req))));
router.get('/orders/:id/invoice/html', signedIn, validate(orderSchema.orderIdParamSchema, 'params'), async (req, res) => {
  const inv = await orderService.getCustomerOrderInvoice(req.customer.id, id(req));
  res.type('text/html; charset=utf-8');
  return res.status(200).send(orderService.renderGstInvoiceHtml(inv));
});

// Unknown customer URLs end here instead of reaching the other routers.
router.use((req, res) => fail(res, new ApiError('NOT_FOUND')));
router.use(customerErrorMiddleware);

export default router;
