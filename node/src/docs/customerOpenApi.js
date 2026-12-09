// OpenAPI description of the customer APIs. Request bodies come from the zod
// validators, so they stay the same as what the server accepts.
import { z } from 'zod';
import * as schema from '../validators/customerValidator.js';
import * as storeSchema from '../validators/cartWishlistCouponValidator.js';
import * as orderSchema from '../validators/orderInvoiceValidator.js';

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
    ].join('\n'),
  },
  servers: [{ url: '/api/v1/customer' }],
  tags: [{ name: LOGIN }, { name: ACCOUNT }, { name: ADDRESS }, { name: CART_WISHLIST }, { name: COUPONS }, { name: ORDERS }],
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
        note: 'Sends a 4-digit OTP via SMS (`channel: "sms"`, default) or Email SMTP (`channel: "email"`). Accepts 10-digit mobile (`9800000001`) or `+919800000001`. When `channel: "email"`, `mobile` is optional and the OTP is emailed to `email`. `referralCode` is optional. `acceptedTerms: true` is required. Then call `/auth/otp/verify`.',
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
        note: 'Verifies either a Phone (`sms`) or Email (`email`) 4-digit OTP. After register: creates the account (`isNewCustomer: true`). After a login OTP: logs in (`isNewCustomer: false`). An unregistered login OTP returns `{ "isNewCustomer": true, "registrationRequired": true }`.',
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
        note: 'Sends a 4-digit login OTP to either `mobile` (`channel: "sms"`, default) or `email` (`channel: "email"`). Selecting `email` sends the OTP via configured SMTP.',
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
        note: 'Send `pushToken` to stop notifications on this device.',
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
      get: operation(CART_WISHLIST, 'API-C028', 'Get shopping cart (Bearer customer or X-Guest-Session)', ACCESS, {
        note: 'Supports authenticated Bearer customer OR anonymous X-Guest-Session header.',
      }),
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
      get: operation(COUPONS, 'API-C037', 'List active customer coupons', PUBLIC),
    },
    '/checkout/quote': {
      post: operation(ORDERS, 'API-C038', 'Calculate checkout quote with GST & shipping', ACCESS, {
        requestBody: body(orderSchema.checkoutQuoteSchema, { addressId: 1, couponCode: 'VELS100', paymentMethod: 'ONLINE' }),
        errors: ['404 NOT_FOUND', '409 CART_EMPTY', '409 OUT_OF_STOCK', '422 COUPON_INVALID'],
      }),
    },
    '/orders': {
      get: operation(ORDERS, 'API-C042', 'List my orders', ACCESS, {
        parameters: [
          { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 50, default: 20 } },
          { name: 'status', in: 'query', required: false, schema: { type: 'string' } },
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
        errors: ['404 NOT_FOUND', '409 CART_EMPTY', '409 OUT_OF_STOCK', '409 QUOTE_CHANGED', '422 COUPON_INVALID'],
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
  },
};
