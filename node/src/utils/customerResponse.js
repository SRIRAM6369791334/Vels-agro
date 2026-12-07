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
};

export class ApiError extends Error {
  constructor(code, errors = null, retryAfterSeconds = null) {
    const [statusCode, message] = ERRORS[code] ?? ERRORS.INTERNAL_ERROR;
    super(message);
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
