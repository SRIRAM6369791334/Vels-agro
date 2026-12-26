import express from 'express';
import { sharedCache } from '../middlewares/sharedCache.js';
import { customerAuthenticate, extractGuestSessionId, resolveCustomerOrGuest } from '../middlewares/customerAuth.js';
import { customerErrorMiddleware, customerLimit, limit, validate } from '../middlewares/customerHttp.js';
import { checkoutOrderLimiter, couponValidateLimiter } from '../middlewares/securityLimits.js';
import * as auth from '../services/customerAuthService.js';
import * as account from '../services/customerAccountService.js';
import * as cartWishlist from '../services/cartWishlistService.js';
import * as orderService from '../services/orderService.js';
import { listPublicCoupons, validatePublicCoupon } from '../controllers/couponController.js';
import { ApiError, fail, ok } from '../utils/customerResponse.js';
import * as schema from '../validators/customerValidator.js';
import * as storeSchema from '../validators/cartWishlistCouponValidator.js';
import * as orderSchema from '../validators/orderInvoiceValidator.js';
import * as appSchema from '../validators/appValidator.js';
import * as courier from '../services/courierService.js';
import * as reviews from '../services/reviewService.js';
import * as notifications from '../services/notificationService.js';
import * as appCatalog from '../services/appCatalogService.js';
import * as returns from '../services/returnService.js';
import { getAppConfig } from '../services/appConfigService.js';
import { mobileStatusForApp } from '../services/orderAppView.js';

// Express 5 forwards rejected promises to the error middleware.
const router = express.Router();
const signedIn = [customerAuthenticate, customerLimit];
const body = (req) => req.valid.body;
const id = (req) => req.valid.params.id;
const actor = (req) => ({ type: 'CUSTOMER', customerId: BigInt(req.customer.id), guestSessionId: null });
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
  ok(res, await account.registerDevice(req.customer.id, body(req), req.customer.sessionId)));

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

// Cart (API-C028 to C031 — Authenticated Customer only, Direct Products only)
router.get('/cart', signedIn, async (req, res) => ok(res, await cartWishlist.getCart(actor(req))));
router.post('/cart/items', signedIn, validate(storeSchema.addCartItemSchema), async (req, res) =>
  ok(res, await cartWishlist.addCartItem(actor(req), body(req), reqMeta(req)), 201));
router.patch(
  '/cart/items/:id',
  signedIn,
  validate(storeSchema.cartItemIdParamSchema, 'params'),
  validate(storeSchema.updateCartItemSchema),
  async (req, res) => ok(res, await cartWishlist.updateCartItem(actor(req), id(req), body(req)))
);
router.delete('/cart/items/:id', signedIn, validate(storeSchema.cartItemIdParamSchema, 'params'), async (req, res) =>
  ok(res, await cartWishlist.removeCartItem(actor(req), id(req))));
router.delete('/cart', signedIn, async (req, res) => ok(res, await cartWishlist.clearCart(actor(req))));
router.post('/cart/validate-coupon', signedIn, couponValidateLimiter, validate(storeSchema.validateCouponSchema), validatePublicCoupon);

// Wishlist (Authenticated Customer only)
router.get('/wishlist', signedIn, async (req, res) => ok(res, await cartWishlist.getWishlist(actor(req))));
router.post('/wishlist/items', signedIn, validate(storeSchema.addWishlistItemSchema), async (req, res) =>
  ok(res, await cartWishlist.addWishlistItem(actor(req), body(req), reqMeta(req)), 201));
router.delete(
  '/wishlist/items/:productId',
  signedIn,
  validate(storeSchema.wishlistProductIdParamSchema, 'params'),
  async (req, res) => ok(res, await cartWishlist.removeWishlistItem(actor(req), req.valid.params.productId))
);
router.delete('/wishlist', signedIn, async (req, res) => ok(res, await cartWishlist.clearWishlist(actor(req))));

// Customer Coupons
router.get('/coupons', resolveCustomerOrGuest({ allowAnonymous: true }), listPublicCoupons);

// Checkout, Orders, Payments & Invoices (API-C038 to C047)
router.post('/checkout/quote', signedIn, validate(orderSchema.checkoutQuoteSchema), async (req, res) =>
  ok(res, await orderService.getCheckoutQuote(req.customer.id, body(req))));
// Installed Flutter clients read status instead of appStatus to highlight the
// current tracking step. Keep the fulfilment state intact for all other clients.
function mobileOrderView(req, res, order) {
  res.vary('User-Agent');
  if (!/^Dart\//i.test(req.get('User-Agent') || '')) return order;
  const status = mobileStatusForApp(order.status, order.appStatus);
  if (status === order.status) return order;
  return { ...order, fulfillmentStatus: order.status, status };
}

function mobileTrackingView(req, res, tracking) {
  res.vary('User-Agent');
  if (!/^Dart\//i.test(req.get('User-Agent') || '')) return tracking;
  const orderStatus = mobileStatusForApp(tracking.orderStatus, tracking.appStatus);
  if (orderStatus === tracking.orderStatus) return tracking;
  return { ...tracking, fulfillmentOrderStatus: tracking.orderStatus, orderStatus };
}

router.post('/orders', signedIn, checkoutOrderLimiter, validate(orderSchema.placeOrderSchema), async (req, res) =>
  ok(res, await orderService.placeOrder(req.customer.id, body(req), req.get('Idempotency-Key')), 201));
router.post('/orders/:id/payment', signedIn, checkoutOrderLimiter, validate(orderSchema.orderIdParamSchema, 'params'), async (req, res) =>
  ok(res, await orderService.retryOrderPayment(req.customer.id, id(req))));
router.post(
  '/orders/:id/verify-payment',
  signedIn,
  validate(orderSchema.orderIdParamSchema, 'params'),
  validate(orderSchema.verifyPaymentSchema),
  async (req, res) => ok(res, mobileOrderView(req, res, await orderService.verifyOrderPayment(req.customer.id, id(req), body(req))))
);
router.get('/orders', signedIn, validate(orderSchema.customerOrdersQuerySchema, 'query'), async (req, res) => {
  const page = await orderService.listCustomerOrders(req.customer.id, req.valid.query);
  return ok(res, { ...page, items: page.items.map(order => mobileOrderView(req, res, order)) });
});
router.get('/orders/:id', signedIn, validate(orderSchema.orderIdParamSchema, 'params'), async (req, res) =>
  ok(res, mobileOrderView(req, res, await orderService.getCustomerOrderDetail(req.customer.id, id(req)))));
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

// ---------------------------------------------------------------------------
// Mobile app: catalogue extras (public, read only, limited per IP)
// ---------------------------------------------------------------------------
const q = (req) => req.valid.query;
router.get('/search/suggestions', limit(120, 1), validate(appSchema.suggestQuerySchema, 'query'), async (req, res) =>
  ok(res, await appCatalog.searchSuggestions(q(req).q)));
router.get('/catalog/machines', limit(60, 1), async (req, res) => ok(res, await appCatalog.listMachineModels()));
router.get(
  '/products/:id/reviews',
  limit(120, 1),
  sharedCache(),
  validate(appSchema.idParamSchema, 'params'),
  validate(appSchema.pageQuerySchema, 'query'),
  async (req, res) => ok(res, await reviews.listProductReviews(id(req), q(req))),
);

// Courier partner: delivery check (API-C022). Calls Shiprocket, so the limit is tighter; answers are cached.
router.get(
  '/products/:id/delivery',
  limit(30, 1),
  validate(appSchema.idParamSchema, 'params'),
  validate(appSchema.deliveryQuerySchema, 'query'),
  async (req, res) => ok(res, await courier.checkProductDelivery(id(req), q(req))),
);
router.get('/delivery/check', limit(30, 1), validate(appSchema.pincodeQuerySchema, 'query'), async (req, res) =>
  ok(res, await courier.checkPincode(q(req))));

// Notify me when back in stock
router.post('/products/:productId/stock-alert', signedIn, validate(appSchema.productIdParamSchema, 'params'), async (req, res) =>
  ok(res, await appCatalog.subscribeStockAlert(req.customer.id, req.valid.params.productId)));
router.delete('/products/:productId/stock-alert', signedIn, validate(appSchema.productIdParamSchema, 'params'), async (req, res) =>
  ok(res, await appCatalog.unsubscribeStockAlert(req.customer.id, req.valid.params.productId)));

// Order tracking with courier events (API-C044)
router.get('/orders/:id/tracking', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, mobileTrackingView(req, res, await courier.getOrderTracking(req.customer.id, id(req)))));

// Reviews (API-C024 to C027)
router.get('/reviews/mine', signedIn, validate(appSchema.pageQuerySchema, 'query'), async (req, res) =>
  ok(res, await reviews.myReviews(req.customer.id, q(req))));
router.post('/reviews', signedIn, validate(appSchema.addReviewSchema), async (req, res) =>
  ok(res, await reviews.addReview(req.customer.id, body(req)), 201));
router.put('/reviews/:id', signedIn, validate(appSchema.idParamSchema, 'params'), validate(appSchema.editReviewSchema), async (req, res) =>
  ok(res, await reviews.editReview(req.customer.id, id(req), body(req))));
router.delete('/reviews/:id', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await reviews.deleteReview(req.customer.id, id(req))));
router.post('/reviews/:id/helpful', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await reviews.markReviewHelpful(req.customer.id, id(req))));
router.delete('/reviews/:id/helpful', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await reviews.unmarkReviewHelpful(req.customer.id, id(req))));

// Return / Replace (API-C049 to C052)
router.post(
  '/orders/:id/returns',
  limit(5, 15),
  signedIn,
  validate(appSchema.idParamSchema, 'params'),
  validate(appSchema.createReturnSchema),
  async (req, res) => ok(res, await returns.createReturn(req.customer.id, id(req), body(req)), 201),
);
router.get('/returns', signedIn, validate(appSchema.pageQuerySchema, 'query'), async (req, res) =>
  ok(res, await returns.listMyReturns(req.customer.id, q(req))));
router.get('/returns/:id', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await returns.getMyReturn(req.customer.id, id(req))));
router.post('/returns/:id/cancel', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await returns.cancelMyReturn(req.customer.id, id(req))));

// App settings: support contacts, FAQs, checkout + return rules, forced update (public)
router.get('/app-config', async (req, res) => ok(res, await getAppConfig()));

// Notifications (API-C053 to C056 + delete + preferences)
router.get('/notifications', signedIn, validate(appSchema.notificationsQuerySchema, 'query'), async (req, res) =>
  ok(res, await notifications.listNotifications(req.customer.id, q(req))));
router.get('/notifications/unread-count', signedIn, async (req, res) =>
  ok(res, await notifications.unreadCount(req.customer.id)));
router.post('/notifications/read-all', signedIn, async (req, res) =>
  ok(res, await notifications.markAllRead(req.customer.id)));
router.post('/notifications/:id/read', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await notifications.markRead(req.customer.id, id(req))));
router.delete('/notifications/:id', signedIn, validate(appSchema.idParamSchema, 'params'), async (req, res) =>
  ok(res, await notifications.deleteNotification(req.customer.id, id(req))));
router.get('/notification-preferences', signedIn, async (req, res) =>
  ok(res, await notifications.getPreferences(req.customer.id)));
router.patch('/notification-preferences', signedIn, validate(appSchema.notificationPrefsSchema), async (req, res) =>
  ok(res, await notifications.updatePreferences(req.customer.id, body(req))));

// Unknown customer URLs end here instead of reaching the other routers.
router.use((req, res) => fail(res, new ApiError('NOT_FOUND')));
router.use(customerErrorMiddleware);

export default router;
