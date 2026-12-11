// Response envelope and error catalogue of docs/ecommerce-planning/16-api-contracts.md (A.3, A.11)
const ERRORS = {
  VALIDATION_FAILED: [422, 'Validation failed'],
  UNAUTHENTICATED: [401, 'Authentication is required or has expired'],
  NOT_FOUND: [404, 'Record not found'],
  RATE_LIMITED: [429, 'Too many requests. Try again later'],
  INTERNAL_ERROR: [500, 'Something went wrong'],
  OTP_INVALID: [400, 'The OTP is incorrect'],
  OTP_EXPIRED: [400, 'The OTP has expired'],
  OTP_LIMIT: [429, 'OTP limit reached'],
  PROVIDER_DOWN: [503, 'An external service is unavailable. Try again'],
  ACCOUNT_BLOCKED: [403, 'This account is blocked'],
  REFERRAL_INVALID: [422, 'Referral code is not valid'],
  ALREADY_EXISTS: [409, 'A record with these values already exists'],
  SESSION_EXPIRED: [401, 'Session or token is no longer valid'],
  FIELD_NOT_EDITABLE: [422, 'This field cannot be changed'],
  OPEN_ORDERS: [409, 'Open orders, returns or refunds exist'],
  LIMIT_REACHED: [409, 'Limit reached'],
  DUPLICATE_REQUEST: [409, 'This idempotency key was used with a different request'],
  PRODUCT_UNAVAILABLE: [422, 'Product is unavailable'],
  OUT_OF_STOCK: [422, 'Product is out of stock'],
  INSUFFICIENT_STOCK: [422, 'Requested quantity exceeds available stock'],
  COUPON_INVALID: [422, 'Coupon cannot be applied'],
  CART_EMPTY: [409, 'The cart is empty'],
  QUOTE_CHANGED: [409, 'Cart totals, stock or coupon changed since the quote'],
  NOT_CANCELLABLE: [409, 'Order can no longer be cancelled'],
  PAYMENT_FAILED: [400, 'Payment signature verification failed'],
  PAYMENT_INVALID_STATE: [409, 'Order is not awaiting payment'],
  PAYMENT_LATE: [409, 'Payment window expired; order is no longer awaiting payment'],
  FORBIDDEN: [403, 'You do not have permission for this action'],
  NOT_DELIVERED: [409, 'The item has not been delivered'],
  INVALID_STATE: [409, 'Not allowed in the current status'],
  SIGNATURE_INVALID: [400, 'Signature verification failed'],
  NOT_CONFIGURED: [503, 'This feature is not configured on the server'],
  SERVICE_BUSY: [503, 'Server is busy. Please try again in a few seconds'],
};

export class ApiError extends Error {
  constructor(code, errors = null, retryAfterSeconds = null, messageOverride = null) {
    const [statusCode, defaultMessage] = ERRORS[code] ?? ERRORS.INTERNAL_ERROR;
    super(messageOverride || defaultMessage);
    this.name = 'ApiError';
    this.code = code;
    this.statusCode = statusCode;
    this.errors = errors;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function ok(res, data = null, status = 200) {
  return res.status(status).json({ success: true, statusCode: status, message: 'Success', data, meta: null });
}

export function fail(res, error) {
  const body = { success: false, statusCode: error.statusCode, code: error.code, message: error.message };
  if (error.errors) {
    body.errors = error.errors;
  }
  if (error.retryAfterSeconds) {
    res.set('Retry-After', String(error.retryAfterSeconds));
  }
  return res.status(error.statusCode).json(body);
}
