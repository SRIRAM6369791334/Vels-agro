// OpenAPI description of the customer APIs. Request bodies come from the zod
// validators, so they stay the same as what the server accepts.
import { z } from 'zod';
import * as schema from '../validators/customerValidator.js';
import * as storeSchema from '../validators/cartWishlistCouponValidator.js';
import * as orderSchema from '../validators/orderInvoiceValidator.js';
import * as appSchema from '../validators/appValidator.js';

const body = (validator, exampleOrExamples) => {
  const hasMultiple =
    exampleOrExamples &&
    typeof exampleOrExamples === 'object' &&
    'examples' in exampleOrExamples;
  return {
    required: true,
    content: {
      'application/json': {
        schema: (({ $schema, ...rest }) => rest)(z.toJSONSchema(validator, { io: 'input' })),
        ...(hasMultiple ? { examples: exampleOrExamples.examples } : { example: exampleOrExamples }),
      },
    },
  };
};

const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 }, description: 'Address id' };

const ACCESS = [{ accessToken: [] }];
const PUBLIC = [];

function operation(tag, id, summary, security, { requestBody, parameters, success = 200, example = null, errors = [], note } = {}) {
  const responses = {
    [success]: {
      description: 'Success',
      content: {
        'application/json': {
          example: { success: true, statusCode: success, message: 'Success', data: example, meta: null },
        },
      },
    },
  };
  const all = [...errors, '429 RATE_LIMITED', '500 INTERNAL_ERROR'];
  if (security === ACCESS) all.unshift('401 UNAUTHENTICATED', '403 ACCOUNT_BLOCKED');
  for (const entry of all) {
    const [status, code] = entry.split(' ');
    responses[status] ??= { description: '' };
    responses[status].description += (responses[status].description ? ', ' : '') + code;
  }
  return {
    tags: [tag],
    summary: `${id} ${summary}`,
    ...(note && { description: note }),
    security,
    ...(parameters && { parameters }),
    ...(requestBody && { requestBody }),
    responses,
  };
}

const LOGIN = 'Login and register';
const ACCOUNT = 'My account';
const ADDRESS = 'Address';
const CART_WISHLIST = 'Cart & Wishlist';
const COUPONS = 'Coupons';
const ORDERS = 'Checkout, Orders & Invoices';
const COURIER = 'Delivery & Courier Tracking';
const REVIEWS = 'Reviews';
const NOTIFY = 'Notifications';
const CATALOG = 'App Catalogue Extras';
const RETURNS = 'Return / Replace';
const APPCFG = 'App settings';

const returnExample = {
  id: 31, returnNumber: 'RET-20261218-4F2A9C', orderId: 9001, orderNumber: 'ORD-2612-A1B2C3',
  action: 'RETURN', reason: 'Received damaged product', comments: 'Box was broken', status: 'REQUESTED',
  refundAmount: 1180, refundStatus: 'PENDING', refundReference: null, adminNote: null,
  items: [{ orderItemId: 15001, productName: 'Planting Claw RH', quantity: 2, amount: 1180 }],
  createdAt: '2026-12-18T05:00:00.000Z', decidedAt: null, completedAt: null,
};

const pathId = (description = 'Id') => ({ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 }, description });
const pageParams = [
  { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 50, default: 20 } },
];
const pincodeParam = { name: 'pincode', in: 'query', required: true, schema: { type: 'string', pattern: '^[1-9][0-9]{5}$', example: '625001' } };
const productIdParam = { name: 'productId', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } };
const delivery = { serviceable: true, estimatedDeliveryDate: '2026-12-15', estimatedDays: 4, courierName: 'Delhivery Surface', codAvailable: true, source: 'COURIER' };
const notification = { id: 12, type: 'SHIPMENT', title: 'Order shipped', body: 'Your order ORD-2612-A1B2C3 has been picked up by the courier.', referenceType: 'ORDER', referenceId: 9001, read: false, readAt: null, createdAt: '2026-12-11T06:00:00.000Z' };
const prefs = { orderUpdates: true, offers: true, stockAlerts: true, accountAlerts: true };
const page1 = (total) => ({ page: 1, limit: 20, total, totalPages: 1 });

const address = {
  fullName: 'Ravi Kumar',
  phone: '+919800000001',
  pincode: '625001',
  addressLine: '12, North Street',
  area: 'Anna Nagar',
  landmark: 'Near bus stand',
  cityDistrict: 'Madurai',
  state: 'Tamil Nadu',
  addressType: 'HOME',
  isDefault: true,
};
const tokens = { accessToken: '<jwt>', refreshToken: '<token>', expiresInSeconds: 900, customer: { id: 1, fullName: 'Ravi Kumar' } };
const profile = { id: 1, fullName: 'Ravi Kumar', mobile: '+919800000001', email: 'ravi@example.com', referredBy: null };

export const customerOpenApi = {
  openapi: '3.1.0',
  info: {
    title: 'Customer App API',
    version: '1.0.0',
    description: [
      'Login, register, my account and address APIs of the Android app.',
      '',
      '**New customer:** 1. `POST /auth/register`  2. `POST /auth/otp/verify` with the OTP. The account is created and `accessToken` is returned.',
      '',
      '**Existing customer:** 1. `POST /auth/otp/request`  2. `POST /auth/otp/verify`.',
      '',
      'Then press **Authorize** and paste the `accessToken`. In development the OTP is printed in the server terminal.',
      '',
      '**Busy server:** any API can return `503 SERVICE_BUSY` with a `Retry-After` header (seconds) when the database is overloaded. Nothing was saved; wait that long and retry the same request (send the same `Idempotency-Key` when placing an order).',
    ].join('\n'),
  },
  servers: [{ url: '/api/v1/customer' }],
  tags: [
    { name: LOGIN }, { name: ACCOUNT }, { name: ADDRESS }, { name: CART_WISHLIST }, { name: COUPONS }, { name: ORDERS },
    { name: COURIER, description: 'Pincode serviceability and live shipment tracking from the courier partner (Shiprocket)' },
    { name: REVIEWS, description: 'Verified-buyer product reviews. New and edited reviews wait for admin approval' },
    { name: NOTIFY, description: 'Bell screen alerts, unread badge and push preferences' },
    { name: CATALOG, description: 'Search suggestions, machine finder list and back-in-stock alerts' },
    { name: RETURNS, description: 'Return & refund or replacement of delivered items, inside each item\'s return window' },
    { name: APPCFG, description: 'Help Center contacts, FAQs, checkout / return rules and forced update' },
  ],
  components: {
    securitySchemes: {
      accessToken: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'From OTP verify. 15 minutes' },
    },
  },
  paths: {
    '/auth/register': {
      post: operation(LOGIN, 'API-C005', 'Register: send OTP (Phone or Email)', PUBLIC, {
        requestBody: body(schema.registerSchema, {
          examples: {
            sms: {
              summary: 'Phone OTP Registration (default)',
              value: {
                fullName: 'Ravi Kumar',
                channel: 'sms',
                mobile: '+919800000001',
                email: 'ravi@example.com',
                referralCode: '',
                acceptedTerms: true,
              },
            },
            email: {
              summary: 'Email OTP Registration (sends real OTP via SMTP)',
              value: {
                fullName: 'Ravi Kumar',
                channel: 'email',
                email: 'ravi@example.com',
                mobile: '+919800000001',
                referralCode: '',
                acceptedTerms: true,
              },
            },
          },
        }),
        example: { channel: 'email', expiresInSeconds: 300, resendAfterSeconds: 30, otpLength: 4 },
        note: 'With both contacts in console development mode, emails one random OTP and logs the same code for the phone. Verify once using either channel. To resend, repeat registration with the full form after the cooldown. In email-only production, registration returns channel email when email is provided. Use the returned channel for verification. On email-only deployments, older clients may also submit the original mobile and emailed OTP for a pending signup with both contacts. This verifies only the email. Accepts 10-digit mobile (`9800000001`) or `+919800000001`. When `channel: "email"`, `mobile` is optional and the OTP is emailed to `email`. `referralCode` is optional. `acceptedTerms: true` is required. Then call `/auth/otp/verify`.',
        errors: ['409 ALREADY_EXISTS', '422 REFERRAL_INVALID', '422 VALIDATION_FAILED', '429 OTP_LIMIT', '503 PROVIDER_DOWN'],
      }),
    },
    '/auth/otp/verify': {
      post: operation(LOGIN, 'API-C003', 'Verify OTP (Phone or Email)', PUBLIC, {
        requestBody: body(schema.otpVerifySchema, {
          examples: {
            sms: {
              summary: 'Verify Phone SMS OTP',
              value: { channel: 'sms', mobile: '+919800000001', otp: '1234', deviceLabel: 'Redmi Note' },
            },
            email: {
              summary: 'Verify Email SMTP OTP',
              value: { channel: 'email', email: 'ravi@example.com', otp: '1234', deviceLabel: 'Redmi Note' },
            },
          },
        }),
        example: { isNewCustomer: true, ...tokens },
        note: 'Registration codes create a new account. Login codes sign in an existing active customer. Successful email verification records the verified email timestamp.',
        errors: ['400 OTP_INVALID', '400 OTP_EXPIRED', '403 ACCOUNT_BLOCKED', '422 VALIDATION_FAILED', '429 OTP_LIMIT'],
      }),
    },
    '/auth/otp/request': {
      post: operation(LOGIN, 'API-C002', 'Login: send OTP (Phone or Email)', PUBLIC, {
        requestBody: body(schema.otpRequestSchema, {
          examples: {
            sms: {
              summary: 'Send Login OTP to Phone',
              value: { channel: 'sms', mobile: '+919800000001' },
            },
            email: {
              summary: 'Send Login OTP to Email (SMTP)',
              value: { channel: 'email', email: 'ravi@example.com' },
            },
          },
        }),
        example: { channel: 'email', expiresInSeconds: 300, resendAfterSeconds: 30, otpLength: 4 },
        note: 'Only active customers can request login codes. Unknown and inactive targets return 422 without sending a code. For registration and registration resends submit the full form to POST /auth/register. In email-only production, send mobile alone for login and resend. The active account must have a verified email. Delivery is by email, and verification accepts that same mobile plus the emailed OTP.',
        errors: ['422 VALIDATION_FAILED', '429 OTP_LIMIT', '503 PROVIDER_DOWN'],
      }),
    },
    '/auth/referral/{code}': {
      get: operation(LOGIN, 'API-C004', 'Check referral code', PUBLIC, {
        parameters: [{
          name: 'code',
          in: 'path',
          required: true,
          schema: { type: 'string', maxLength: 20 },
          example: 'VELS1234',
          description: 'Optional Dealer/Mechanic referral code, e.g. VELS1234',
        }],
        example: { valid: true, partnerType: 'DEALER', partnerName: 'Sri Agro' },
        errors: ['422 REFERRAL_INVALID'],
      }),
    },
    '/auth/refresh': {
      post: operation(LOGIN, 'API-C006', 'Refresh token', PUBLIC, {
        requestBody: body(schema.refreshSchema, { refreshToken: '<paste refresh token>' }),
        example: { accessToken: '<jwt>', refreshToken: '<new token>', expiresInSeconds: 900 },
        note: 'Store the new refresh token. Send only one refresh call at a time.',
        errors: ['401 SESSION_EXPIRED', '403 ACCOUNT_BLOCKED', '422 VALIDATION_FAILED'],
      }),
    },
    '/auth/logout': {
      post: operation(LOGIN, 'API-C007', 'Logout', ACCESS, {
        requestBody: body(schema.logoutSchema, {}),
        note: 'Send `pushToken` to stop notifications on this device. Send `allDevices: true` to sign out from every device.',
      }),
    },
    '/me': {
      get: operation(ACCOUNT, 'API-C008', 'My profile', ACCESS, { example: profile }),
      patch: operation(ACCOUNT, 'API-C009', 'Update profile', ACCESS, {
        requestBody: body(schema.profileUpdateSchema, { fullName: 'Ravi K', email: 'ravi@example.com' }),
        example: profile,
        errors: ['422 FIELD_NOT_EDITABLE', '422 VALIDATION_FAILED'],
      }),
    },
    '/me/deletion': {
      post: operation(ACCOUNT, 'API-C010', 'Delete account', ACCESS, {
        requestBody: body(schema.deletionSchema, {
          examples: {
            sms: {
              summary: 'Delete via Phone OTP',
              value: { channel: 'sms', otp: '1234' },
            },
            email: {
              summary: 'Delete via Email OTP',
              value: { channel: 'email', otp: '1234' },
            },
          },
        }),
        note: 'Request a 4-digit OTP via Phone (`sms`) or Email (`email`) first. This removes the account.',
        errors: ['400 OTP_INVALID', '400 OTP_EXPIRED', '409 OPEN_ORDERS'],
      }),
    },
    '/devices': {
      put: operation(ACCOUNT, 'API-C011', 'Register push token', ACCESS, {
        requestBody: body(schema.deviceSchema, { pushToken: '<fcm token>', appVersion: '1.0.0' }),
        errors: ['422 VALIDATION_FAILED'],
      }),
    },
    '/addresses': {
      get: operation(ADDRESS, 'API-C012', 'List addresses', ACCESS, { example: [{ id: 1, ...address }] }),
      post: operation(ADDRESS, 'API-C013', 'Add address', ACCESS, {
        parameters: [{
          name: 'Idempotency-Key',
          in: 'header',
          required: true,
          schema: { type: 'string', maxLength: 80 },
          description: 'A new value for each new address, for example addr-001',
        }],
        requestBody: body(schema.addressSchema, address),
        success: 201,
        example: { id: 1 },
        errors: ['409 LIMIT_REACHED', '409 DUPLICATE_REQUEST', '422 VALIDATION_FAILED'],
      }),
    },
    '/addresses/{id}': {
      put: operation(ADDRESS, 'API-C014', 'Update address', ACCESS, {
        parameters: [idParam],
        requestBody: body(schema.addressSchema, address),
        example: { id: 1 },
        errors: ['404 NOT_FOUND', '422 VALIDATION_FAILED'],
      }),
      delete: operation(ADDRESS, 'API-C015', 'Delete address', ACCESS, { parameters: [idParam], errors: ['404 NOT_FOUND'] }),
    },
    '/addresses/{id}/default': {
      post: operation(ADDRESS, 'API-C016', 'Set default address', ACCESS, { parameters: [idParam], errors: ['404 NOT_FOUND'] }),
    },
    '/cart': {
      get: operation(CART_WISHLIST, 'API-C028', 'Get shopping cart (Authenticated Customer only)', ACCESS),
      delete: operation(CART_WISHLIST, 'API-C031B', 'Clear cart items', ACCESS),
    },
    '/cart/items': {
      post: operation(CART_WISHLIST, 'API-C029', 'Add direct product to cart (no variants)', ACCESS, {
        requestBody: body(storeSchema.addCartItemSchema, { productId: 1, quantity: 1 }),
        success: 201,
        errors: ['404 NOT_FOUND', '422 OUT_OF_STOCK', '422 INSUFFICIENT_STOCK', '422 VALIDATION_FAILED'],
      }),
    },
    '/cart/items/{id}': {
      patch: operation(CART_WISHLIST, 'API-C030', 'Update cart item quantity (0 removes item)', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        requestBody: body(storeSchema.updateCartItemSchema, { quantity: 2 }),
        errors: ['404 NOT_FOUND', '422 INSUFFICIENT_STOCK', '422 VALIDATION_FAILED'],
      }),
      delete: operation(CART_WISHLIST, 'API-C031', 'Remove cart item', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        errors: ['404 NOT_FOUND'],
      }),
    },
    '/cart/validate-coupon': {
      post: operation(CART_WISHLIST, 'API-C032', 'Validate coupon code against cart', ACCESS, {
        requestBody: body(storeSchema.validateCouponSchema, { code: 'VELS100', subtotal: 1500 }),
        errors: ['404 NOT_FOUND', '422 COUPON_INVALID', '422 VALIDATION_FAILED'],
      }),
    },
    '/wishlist': {
      get: operation(CART_WISHLIST, 'API-C033', 'Get wishlist items', ACCESS),
      delete: operation(CART_WISHLIST, 'API-C036', 'Clear wishlist', ACCESS),
    },
    '/wishlist/items': {
      post: operation(CART_WISHLIST, 'API-C034', 'Save direct product to wishlist', ACCESS, {
        requestBody: body(storeSchema.addWishlistItemSchema, { productId: 1 }),
        success: 201,
        errors: ['404 NOT_FOUND', '422 VALIDATION_FAILED'],
      }),
    },
    '/wishlist/items/{productId}': {
      delete: operation(CART_WISHLIST, 'API-C035', 'Remove product from wishlist', ACCESS, {
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        errors: ['404 NOT_FOUND'],
      }),
    },
    '/coupons': {
      get: operation(COUPONS, 'API-C037', 'List active customer coupons', PUBLIC, {
        note: 'Each coupon also has the app names: `type` (percent / flat / freeShipping), `value`, `minOrder`, `maxDiscount`, `validTill`.',
      }),
    },
    '/checkout/quote': {
      post: operation(ORDERS, 'API-C038', 'Calculate checkout quote with GST & shipping', ACCESS, {
        requestBody: body(orderSchema.checkoutQuoteSchema, { addressId: 1, couponCode: 'VELS100', paymentMethod: 'ONLINE' }),
        errors: ['404 NOT_FOUND', '409 CART_EMPTY', '409 OUT_OF_STOCK', '422 COUPON_INVALID', '422 VALIDATION_FAILED'],
        note: 'A FREE_SHIPPING coupon makes `shippingCharge` 0 and returns the saved amount in `shippingDiscount`. `codAvailable` is false when any cart product has COD switched off (`codUnavailableItems`). Place order also accepts `billingAddressId` and `gstin` for a GST invoice.',
      }),
    },
    '/orders': {
      get: operation(ORDERS, 'API-C042', 'List my orders', ACCESS, {
        parameters: [
          { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 50, default: 20 } },
          { name: 'status', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'filter', in: 'query', required: false, schema: { type: 'string', enum: ['all', 'active', 'delivered', 'closed'], default: 'all' }, description: 'App Orders tabs. Closed = cancelled, returned or delivery failed' },
          { name: 'q', in: 'query', required: false, schema: { type: 'string', maxLength: 60 }, description: 'Search by order number, product name or part number' },
        ],
      }),
      post: operation(ORDERS, 'API-C039', 'Place order (ONLINE or COD) and reserve stock', ACCESS, {
        parameters: [
          {
            name: 'Idempotency-Key',
            in: 'header',
            required: false,
            schema: { type: 'string', maxLength: 80 },
            description: 'Optional unique idempotency token per checkout submit',
          },
        ],
        requestBody: body(orderSchema.placeOrderSchema, { addressId: 1, couponCode: 'VELS100', paymentMethod: 'ONLINE' }),
        success: 201,
        errors: ['404 NOT_FOUND', '409 CART_EMPTY', '409 OUT_OF_STOCK', '409 QUOTE_CHANGED', '422 COUPON_INVALID', '503 SERVICE_BUSY'],
      }),
    },
    '/orders/{id}/payment': {
      post: operation(ORDERS, 'API-C040', 'Initiate or retry Razorpay order for a pending payment', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        errors: ['404 NOT_FOUND', '409 PAYMENT_INVALID_STATE', '409 PAYMENT_LATE', '503 PROVIDER_DOWN'],
      }),
    },
    '/orders/{id}/verify-payment': {
      post: operation(ORDERS, 'API-C041', 'Verify Razorpay payment signature & issue GST invoice', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['gatewayOrderId', 'gatewayPaymentId', 'signature'],
                properties: {
                  gatewayOrderId: { type: 'string', example: 'order_vels_1' },
                  gatewayPaymentId: { type: 'string', example: 'pay_vels_123456' },
                  signature: { type: 'string', example: 'sandbox_valid_sig' },
                  gatewayMethod: { type: 'string', example: 'upi' },
                },
              },
            },
          },
        },
        errors: ['400 PAYMENT_FAILED', '404 NOT_FOUND', '409 PAYMENT_INVALID_STATE'],
      }),
    },
    '/orders/{id}': {
      get: operation(ORDERS, 'API-C043', 'Get order detail, items, payments & status history', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        errors: ['404 NOT_FOUND'],
        note: 'Mobile app fields: `appStatus` (placed, paymentConfirmed, processing, packed, shipped, outForDelivery, delivered, cancelled, returnRequested, returned, deliveryFailed), `timeline[]` (7 steps), `canCancel`, `canReturn`, `returnWindowEndsAt`, `shipment`, `returnRequest`, `billingAddress`, `gstin`, `summary` (app PriceSummary), `payment.appStatus` (pending / success / failed / refunded), `payment.appMethod` (upi / card / netBanking / cod), `items[].imageUrl`, `items[].reviewed`.',
      }),
    },
    '/orders/{id}/cancel': {
      post: operation(ORDERS, 'API-C045', 'Cancel order before shipping & restore stock', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        requestBody: body(orderSchema.cancelOrderSchema, { reason: 'Ordered wrong part' }),
        errors: ['404 NOT_FOUND', '409 NOT_CANCELLABLE', '422 VALIDATION_FAILED'],
      }),
    },
    '/orders/{id}/invoice': {
      get: operation(ORDERS, 'API-C046', 'Get GST Tax Invoice JSON (CGST+SGST / IGST)', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        errors: ['404 NOT_FOUND'],
      }),
    },
    '/orders/{id}/invoice/html': {
      get: operation(ORDERS, 'API-C047', 'Download/view printable GST Tax Invoice HTML', ACCESS, {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        errors: ['404 NOT_FOUND'],
      }),
    },
    // ---------------- Mobile app: courier, reviews, notifications, catalogue extras ----------------
    '/products/{id}/delivery': {
      get: operation(COURIER, 'API-C022', 'Delivery check for a product to a pincode', PUBLIC, {
        parameters: [pathId('Product id'), pincodeParam, { name: 'quantity', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 999, default: 1 } }],
        example: { pincode: '625001', quantity: 1, inStock: true, ...delivery },
        errors: ['404 NOT_FOUND', '422 VALIDATION_FAILED'],
        note: 'Asks the courier partner from the pickup warehouse; answers are cached for 10 minutes. If the courier API is down, `serviceable` is `null` (unknown), never `false`.',
      }),
    },
    '/delivery/check': {
      get: operation(COURIER, 'API-C022B', 'Pincode check for the Home header (1 kg parcel)', PUBLIC, {
        parameters: [pincodeParam],
        example: { pincode: '625001', ...delivery },
        errors: ['422 VALIDATION_FAILED'],
      }),
    },
    '/orders/{id}/tracking': {
      get: operation(COURIER, 'API-C044', 'Track order: shipments with courier scan events', ACCESS, {
        parameters: [pathId('Order id')],
        example: {
          orderId: 9001, orderNumber: 'ORD-2612-A1B2C3', orderStatus: 'SHIPPED',
          shipments: [{
            shipmentId: 4001, status: 'IN_TRANSIT', courier: 'Delhivery Surface', awb: '19041424751540',
            trackingUrl: 'https://shiprocket.co/tracking/19041424751540', estimatedDeliveryDate: '2026-12-15',
            shippedAt: '2026-12-12T10:00:00.000Z', deliveredAt: null,
            events: [{ status: 'IN_TRANSIT', label: 'IN TRANSIT', location: 'Madurai Hub', at: '2026-12-13T08:00:00.000Z' }],
          }],
        },
        errors: ['404 NOT_FOUND'],
        note: 'Status values: CREATED, AWB_ASSIGNED, PICKUP_SCHEDULED, PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, UNDELIVERED, DELIVERED, RTO, RTO_DELIVERED, LOST, DAMAGED, CANCELLED. Shipments not synced for 15 minutes are refreshed live from the courier.',
      }),
    },
    '/products/{id}/reviews': {
      get: operation(REVIEWS, 'API-C023', 'Approved reviews of a product, with rating summary', PUBLIC, {
        parameters: [pathId('Product id'), ...pageParams],
        example: {
          summary: { average: 4.5, count: 2, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 } },
          items: [{ id: 7, productId: 55, rating: 5, title: 'Perfect fit', comment: 'Good quality', author: 'Kumar', verifiedBuyer: true, createdAt: '2026-12-12T06:00:00.000Z', updatedAt: '2026-12-12T06:00:00.000Z' }],
          meta: page1(2),
        },
        errors: ['404 NOT_FOUND'],
      }),
    },
    '/reviews/mine': {
      get: operation(REVIEWS, 'API-C024', 'My reviews and delivered items waiting for a review', ACCESS, {
        parameters: pageParams,
        example: { items: [{ orderItemId: 15001, productId: 55, productName: 'Planting Claw RH', orderId: 9001, orderNumber: 'ORD-2612-A1B2C3', deliveredAt: '2026-12-14T10:00:00.000Z', review: null }], meta: page1(1) },
      }),
    },
    '/reviews': {
      post: operation(REVIEWS, 'API-C025', 'Add a review (verified buyer, delivered item)', ACCESS, {
        requestBody: body(appSchema.addReviewSchema, {
          examples: {
            fromOrder: { summary: 'From the order screen', value: { orderItemId: 15001, rating: 4, title: 'Perfect fit', comment: 'Good quality' } },
            fromProduct: { summary: 'From the product screen', value: { productId: 55, rating: 5, comment: 'Works well' } },
          },
        }),
        success: 201,
        example: { id: 7, status: 'PENDING' },
        errors: ['403 FORBIDDEN', '404 NOT_FOUND', '409 NOT_DELIVERED', '409 ALREADY_EXISTS', '422 VALIDATION_FAILED'],
      }),
    },
    '/reviews/{id}': {
      put: operation(REVIEWS, 'API-C026', 'Edit my review (goes back to PENDING)', ACCESS, {
        parameters: [pathId('Review id')],
        requestBody: body(appSchema.editReviewSchema, { rating: 5, comment: 'Very good' }),
        example: { id: 7, status: 'PENDING' },
        errors: ['404 NOT_FOUND', '422 VALIDATION_FAILED'],
      }),
      delete: operation(REVIEWS, 'API-C027', 'Delete my review', ACCESS, { parameters: [pathId('Review id')], errors: ['404 NOT_FOUND'] }),
    },
    '/reviews/{id}/helpful': {
      post: operation(REVIEWS, 'API-C028', 'Mark a review helpful (thumbs up)', ACCESS, {
        parameters: [pathId('Review id')],
        example: { reviewId: 7, helpful: 13, voted: true },
        errors: ['403 FORBIDDEN', '404 NOT_FOUND'],
        note: 'One vote per customer. Calling again does not add a second vote. You cannot vote on your own review.',
      }),
      delete: operation(REVIEWS, 'API-C029', 'Remove my helpful vote', ACCESS, {
        parameters: [pathId('Review id')],
        example: { reviewId: 7, helpful: 12, voted: false },
        errors: ['404 NOT_FOUND'],
      }),
    },
    '/orders/{id}/returns': {
      post: operation(RETURNS, 'API-C049', 'Request return & refund or replacement', ACCESS, {
        parameters: [pathId('Order id')],
        requestBody: body(appSchema.createReturnSchema, {
          examples: {
            wholeOrder: { summary: 'Whole order (app default)', value: { action: 'RETURN', reason: 'Received damaged product', comments: 'Box was broken' } },
            someItems: { summary: 'Selected items', value: { action: 'REPLACE', reason: 'Wrong item delivered', items: [{ orderItemId: 15001, quantity: 1 }] } },
          },
        }),
        success: 201,
        example: returnExample,
        errors: ['404 NOT_FOUND', '409 INVALID_STATE', '409 ALREADY_EXISTS', '422 VALIDATION_FAILED'],
        note: 'Order must be DELIVERED and inside the item return window. Without `items`, every returnable item is included. Reasons list: `GET /app-config` -> `returns.reasons`. Refund = amount actually paid for those items (after coupon). Limit: 5 per 15 minutes.',
      }),
    },
    '/returns': {
      get: operation(RETURNS, 'API-C050', 'My return / replace requests', ACCESS, { parameters: pageParams, example: { items: [returnExample], meta: page1(1) } }),
    },
    '/returns/{id}': {
      get: operation(RETURNS, 'API-C051', 'One return request', ACCESS, {
        parameters: [pathId('Return id')],
        example: returnExample,
        errors: ['404 NOT_FOUND'],
        note: 'Status: REQUESTED, APPROVED, PICKED_UP, RECEIVED, REFUNDED / REPLACED, or REJECTED / CANCELLED.',
      }),
    },
    '/returns/{id}/cancel': {
      post: operation(RETURNS, 'API-C052', 'Cancel my return request (only while REQUESTED)', ACCESS, {
        parameters: [pathId('Return id')],
        example: { ...returnExample, status: 'CANCELLED', refundStatus: null },
        errors: ['404 NOT_FOUND', '409 INVALID_STATE'],
      }),
    },
    '/app-config': {
      get: operation(APPCFG, 'API-C057', 'App settings for Help Center, checkout and returns', PUBLIC, {
        example: {
          storeName: 'Vels Agro Spares',
          support: { phone: '+91 44 0000 0000', whatsapp: '+91 90000 00000', email: 'support@example.com', hours: 'Mon–Sat, 9 AM – 7 PM' },
          checkout: { freeShippingAbove: 2000, codFee: 0, paymentMethods: ['ONLINE', 'COD'], maxQtyPerLine: 99 },
          returns: { defaultWindowDays: 7, actions: ['RETURN', 'REPLACE'], reasons: ['Part does not fit my machine', 'Received damaged product'] },
          app: { minVersion: '1.0.0', latestVersion: '1.0.0', forceUpdate: false },
          faqs: [{ question: 'Can I cancel my order?', answer: 'Yes, until the courier picks up the parcel.' }],
        },
        note: 'Contacts come from SUPPORT_PHONE / SUPPORT_WHATSAPP / SUPPORT_EMAIL env (fallback: dealership hub phone / email). Cached 5 minutes.',
      }),
    },
    '/notifications': {
      get: operation(NOTIFY, 'API-C053', 'List my alerts (newest first)', ACCESS, {
        parameters: [...pageParams, { name: 'unreadOnly', in: 'query', required: false, schema: { type: 'string', enum: ['true', 'false'], default: 'false' } }],
        example: { items: [notification], unreadCount: 1, meta: page1(1) },
      }),
    },
    '/notifications/unread-count': {
      get: operation(NOTIFY, 'API-C054', 'Unread badge count', ACCESS, { example: { count: 3 } }),
    },
    '/notifications/read-all': {
      post: operation(NOTIFY, 'API-C056', 'Mark every alert read', ACCESS, { example: { updated: 3 } }),
    },
    '/notifications/{id}/read': {
      post: operation(NOTIFY, 'API-C055', 'Mark one alert read', ACCESS, { parameters: [pathId('Notification id')], errors: ['404 NOT_FOUND'] }),
    },
    '/notifications/{id}': {
      delete: operation(NOTIFY, 'API-C058', 'Delete one alert', ACCESS, { parameters: [pathId('Notification id')], errors: ['404 NOT_FOUND'] }),
    },
    '/notification-preferences': {
      get: operation(NOTIFY, 'API-C059', 'Get push preferences', ACCESS, { example: prefs }),
      patch: operation(NOTIFY, 'API-C060', 'Change push preferences', ACCESS, {
        requestBody: body(appSchema.notificationPrefsSchema, { offers: false }),
        example: { ...prefs, offers: false },
        errors: ['422 VALIDATION_FAILED'],
        note: 'Alerts are always stored for the bell screen; preferences only decide whether a push is sent.',
      }),
    },
    '/search/suggestions': {
      get: operation(CATALOG, 'API-C061', 'Search box suggestions (min 2 characters, max 8 results)', PUBLIC, {
        parameters: [{ name: 'q', in: 'query', required: true, schema: { type: 'string', minLength: 1, maxLength: 60, example: 'claw' } }],
        example: { query: 'claw', products: [{ id: 1, name: 'Planting Claw RH', slug: 'planting-claw-rh', partNumber: 'PC-RH-01', sku: 'VELS-PC-RH' }] },
        errors: ['422 VALIDATION_FAILED'],
      }),
    },
    '/catalog/machines': {
      get: operation(CATALOG, 'API-C062', 'Machine models for the Machine Finder', PUBLIC, {
        example: [{ id: 'kubota-nsp-4w', name: 'Kubota NSP-4W', make: 'Kubota', model: 'NSP-4W', label: 'Kubota NSP-4W', type: null, years: null, productCount: 12 }],
        note: 'Live compatibility matrix plus unmatched legacy product models. Only Compatible ratings publish parts. Then call `GET /api/v1/products?machineId=<id>`. Each product also returns `compatibleModelIds`.',
      }),
    },
    '/products/{productId}/stock-alert': {
      post: operation(CATALOG, 'API-C063', 'Notify me when back in stock', ACCESS, {
        parameters: [productIdParam],
        example: { productId: 55, subscribed: true, inStock: false },
        errors: ['404 NOT_FOUND'],
        note: 'When admin stock goes from 0 to above 0, every subscriber gets one STOCK alert and push.',
      }),
      delete: operation(CATALOG, 'API-C064', 'Cancel back-in-stock alert', ACCESS, {
        parameters: [productIdParam],
        example: { productId: 55, subscribed: false },
      }),
    },
  },
};
