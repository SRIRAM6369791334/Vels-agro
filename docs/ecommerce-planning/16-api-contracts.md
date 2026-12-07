# 16. API Contracts

Status: **Phase 5 approved by the owner (P5-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

No controllers, routes or other code are part of this phase.

## How to read
Common behaviour (envelope, tokens, pagination, errors, retries) is in section A and applies to every API. Example values are illustrations only. Request bodies shown for `PATCH` list possible fields; send only what changes.

## A. Common API architecture

### A.1 Versioning and compatibility
Base path `/api/v1`. Within a version only additive changes: new optional fields and new endpoints. Clients ignore unknown fields and unknown status values gracefully. A breaking change needs `/api/v2` and an overlap period; old app versions are retired with the minimum version setting.

### A.2 Authentication tokens
| Audience | Access token | Refresh |
|---|---|---|
| Customer | Signed, 15 minutes (BR-API-02) | Opaque, rotating, 30 days sliding |
| Partner | Existing portal access token, 30 minutes (BR-API-02) | Existing refresh token with remember-me |
| Admin and staff | Existing session token (8 hours in current code) | None; log in again |
| Registration | 15 minutes, registration only | None |

Each audience has its own token type and signing secret. A token of one audience is rejected by the others.

### A.3 Response envelope
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {}, "meta": null}
```
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```
The two helpers in the current code differ; this shape unifies them. The admin client already reads `statusCode`, `message` and an `errors` list. Validation errors use 422 (the current admin validator returns 400).

### A.4 Pagination, search, filter, sort
`PAGE` in a contract means `page` (default 1) and `limit` (default 20, maximum 100). Response `meta`: `{"page":1,"limit":20,"total":134,"totalPages":7}`. Search text is trimmed and limited to 100 characters. Only listed filter and sort values are accepted. Sorting always has a stable tie-break on id.

### A.5 Formats and validation
JSON with camelCase names; times in ISO 8601 UTC; money as numbers with two decimals in INR (the gateway amount is in paise); unknown body fields are rejected; all validation runs on the server.

### A.6 File uploads
Upload first, receive a `fileKey`, then reference it. Type is checked from content, size is limited, names are random, unused uploads are purged after 24 hours, private files are served by short-lived links.

### A.7 Idempotency and duplicate requests
Where a contract requires `Idempotency-Key`, the server stores the key with a hash of the request. A repeat returns the stored response; the same key with a different body returns `DUPLICATE_REQUEST`. Keys last 24 hours.

### A.8 Network failure and retries
Reads may be retried with backoff. Writes are retried only with the same idempotency key. After a timeout during payment the app reads the order before trying again. Provider calls are retried by background jobs with backoff and a maximum attempt count.

### A.9 Payment webhook verification
Verify the signature on the raw body, check amount and order id, record the event key, process once, acknowledge quickly. Reconciliation catches missed events.

### A.10 Logging
Each request has an id, returned in `X-Request-Id`. Log method, path, status, duration and actor id. Never log tokens, OTPs, passwords, bank details or full request bodies of authentication APIs.

### A.11 Error catalogue
| Code | HTTP | Message |
|---|---|---|
| VALIDATION_FAILED | 422 | Validation failed |
| UNAUTHENTICATED | 401 | Authentication is required or has expired |
| FORBIDDEN | 403 | You do not have permission for this action |
| NOT_FOUND | 404 | Record not found |
| RATE_LIMITED | 429 | Too many requests. Try again later |
| INTERNAL_ERROR | 500 | Something went wrong |
| OTP_INVALID | 400 | The OTP is incorrect |
| OTP_EXPIRED | 400 | The OTP has expired |
| OTP_LIMIT | 429 | OTP limit reached |
| PROVIDER_DOWN | 503 | An external service is unavailable. Try again |
| ACCOUNT_BLOCKED | 403 | This account is blocked |
| REFERRAL_INVALID | 422 | Referral code is not valid |
| ALREADY_EXISTS | 409 | A record with these values already exists |
| SESSION_EXPIRED | 401 | Session or token is no longer valid |
| FIELD_NOT_EDITABLE | 422 | This field cannot be changed |
| OPEN_ORDERS | 409 | Open orders, returns or refunds exist |
| LIMIT_REACHED | 409 | Limit reached |
| NOT_DELIVERED | 409 | The item has not been delivered |
| OUT_OF_STOCK | 409 | Not enough stock |
| CART_EMPTY | 409 | The cart is empty |
| COUPON_INVALID | 422 | Coupon cannot be applied |
| NOT_SERVICEABLE | 422 | Delivery is not available for this pincode |
| QUOTE_CHANGED | 409 | Prices or charges changed. Review again |
| COD_DISABLED | 422 | Cash on delivery is not available |
| INVALID_STATE | 409 | Not allowed in the current status |
| SIGNATURE_INVALID | 400 | Signature verification failed |
| PAYMENT_LATE | 409 | Order was cancelled. The payment will be refunded |
| NOT_CANCELLABLE | 409 | These items can no longer be cancelled |
| NOT_READY | 409 | Document is not ready yet |
| FILE_INVALID | 422 | File type or size is not allowed |
| NOT_RETURNABLE | 409 | Return is not allowed for this item |
| CREDENTIALS_INVALID | 401 | Incorrect credentials |
| LOCKED | 429 | Temporarily locked after failed attempts |
| IN_USE | 409 | Record is in use |
| VERSION_CONFLICT | 409 | Record was changed by someone else |
| INSUFFICIENT_STOCK | 409 | Not enough stock for this change |
| REFUND_EXCEEDS | 409 | Refund exceeds the amount paid |
| INVOICE_REQUIRED | 409 | A verified dealer invoice is required |
| AMOUNT_MISMATCH | 422 | Amounts do not match |
| EXPORT_TOO_LARGE | 422 | Narrow the filters before exporting |
| NOT_APPROVED | 403 | Account is waiting for approval |
| DUPLICATE_REQUEST | 409 | This idempotency key was used with a different request |

## B. Endpoint contracts

## Auth

### API-C001 App configuration
`GET /api/v1/customer/app-config`

| Item | Detail |
|---|---|
| Module | Auth |
| Purpose | Minimum app version, contact details and flags needed before login |
| Authentication | No |
| Authorization | None |
| Request headers | X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | app_settings |
| Business logic | Minimum app version, contact details and flags needed before login |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Input validated; no sensitive data returned |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"minAndroidVersion": "1.0.0", "forceUpdate": false, "contact": {"phone": "+919800000009", "email": "help@example.com"}}}
```

Errors:
```json
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
{"success": false, "statusCode": 500, "code": "INTERNAL_ERROR", "message": "Something went wrong"}
```

### API-C002 Request OTP
`POST /api/v1/customer/auth/otp/request`

| Item | Detail |
|---|---|
| Module | Auth |
| Purpose | Send a login OTP |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | mobile: required, Indian mobile in E.164 form |
| Success status | 200 |
| Error status codes | 429 OTP_LIMIT, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_otps, customers |
| Business logic | Invalidate earlier unused OTPs, store the hash, send through the SMS adapter after commit |
| Transaction | Insert and invalidate in one transaction |
| Idempotency | No key |
| Rate limit (proposed) | 3 per 10 minutes and 10 per day per mobile; 20 per hour per IP |
| Edge cases | Same response for new and existing mobiles; SMS may arrive late |
| Security | Never return or log the OTP; limit per mobile and per IP |

Request:
```json
{"mobile":"+919800000001"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"expiresInSeconds": 300, "resendAfterSeconds": 30}}
```

Errors:
```json
{"success": false, "statusCode": 429, "code": "OTP_LIMIT", "message": "OTP limit reached"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C003 Verify OTP
`POST /api/v1/customer/auth/otp/verify`

| Item | Detail |
|---|---|
| Module | Auth |
| Purpose | Log in an existing customer, or create the account after register |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | mobile: required; otp: required, 6 digits; deviceLabel: optional, up to 180 |
| Success status | 200 |
| Error status codes | 400 OTP_INVALID, 400 OTP_EXPIRED, 429 OTP_LIMIT, 403 ACCOUNT_BLOCKED, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_otps, customers, customer_sessions |
| Business logic | Existing customer: create a session. OTP sent by register: create the account and session from the stored form data, then clear that data. Login OTP of an unregistered number: return isNewCustomer true and registrationRequired true, without tokens (owner decision 2026-12-04) |
| Transaction | The OTP is consumed first; account and session are created together |
| Idempotency | No key |
| Rate limit (proposed) | 3 per 10 minutes and 10 per day per mobile; 20 per hour per IP |
| Edge cases | Two parallel verifications: only one consumes the OTP |
| Security | Constant time comparison; count failed attempts |

Request:
```json
{"mobile":"+919800000001","otp":"123456","deviceLabel":"Redmi Note"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"isNewCustomer": false, "accessToken": "<jwt>", "refreshToken": "<opaque>", "expiresInSeconds": 900, "customer": {"id": 101, "fullName": "Kumar S"}}}
```

Errors:
```json
{"success": false, "statusCode": 400, "code": "OTP_INVALID", "message": "The OTP is incorrect"}
{"success": false, "statusCode": 400, "code": "OTP_EXPIRED", "message": "The OTP has expired"}
{"success": false, "statusCode": 429, "code": "OTP_LIMIT", "message": "OTP limit reached"}
```

### API-C004 Check referral code
`GET /api/v1/customer/auth/referral/{code}`

| Item | Detail |
|---|---|
| Module | Auth |
| Purpose | Show whether a referral code is usable |
| Authentication | No |
| Authorization | None |
| Request headers | X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | code: string |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 REFERRAL_INVALID, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, users |
| Business logic | Show whether a referral code is usable |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Public (owner decision 2026-12-04); the strict limit slows code harvesting |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"valid": true, "partnerType": "MECHANIC", "partnerName": "Ravi"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "REFERRAL_INVALID", "message": "Referral code is not valid"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C005 Register customer
`POST /api/v1/customer/auth/register`

| Item | Detail |
|---|---|
| Module | Auth |
| Purpose | Check the register form and send the OTP; the account is created by API-C003 |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | fullName: required, 2-150; mobile: required, +91 format; email: optional, valid; referralCode: optional, must belong to an ACTIVE partner |
| Success status | 200 |
| Error status codes | 409 ALREADY_EXISTS, 422 REFERRAL_INVALID, 422 VALIDATION_FAILED, 429 OTP_LIMIT, 503 PROVIDER_DOWN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_otps, customers, partner_profiles |
| Business logic | The app sends the form, the server sends an OTP, and verification creates the account (owner decision 2026-12-04). The form data waits on the OTP row and is cleared when the OTP is used or replaced. Referrer is stored once and never changed |
| Transaction | Insert and invalidate in one transaction |
| Idempotency | No key |
| Rate limit (proposed) | 20 per 10 minutes per IP, plus the OTP limits of API-C002 |
| Edge cases | Resend by calling this again; a login OTP request replaces the OTP and drops the form data |
| Security | The answer shows whether a number is already registered; limited per mobile and IP |

Request:
```json
{"fullName":"Kumar S","mobile":"+919800000001","email":"kumar@example.com","referralCode":"MEC0102"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"expiresInSeconds": 300, "resendAfterSeconds": 30}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "REFERRAL_INVALID", "message": "Referral code is not valid"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C006 Refresh tokens
`POST /api/v1/customer/auth/refresh`

| Item | Detail |
|---|---|
| Module | Auth |
| Purpose | Issue a new access token and rotate the refresh token |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | refreshToken: required |
| Success status | 200 |
| Error status codes | 401 SESSION_EXPIRED, 403 ACCOUNT_BLOCKED, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_sessions, customers |
| Business logic | Reuse of a rotated token revokes the session; a 30 second grace covers a lost response |
| Transaction | Rotation is atomic |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Only token hashes stored |

Request:
```json
{"refreshToken":"<opaque>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"accessToken": "<jwt>", "refreshToken": "<opaque>", "expiresInSeconds": 900}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "SESSION_EXPIRED", "message": "Session or token is no longer valid"}
{"success": false, "statusCode": 403, "code": "ACCOUNT_BLOCKED", "message": "This account is blocked"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C007 Logout
`POST /api/v1/customer/auth/logout`

| Item | Detail |
|---|---|
| Module | Auth |
| Purpose | Revoke the current session and push token |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | pushToken: optional |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_sessions, customer_devices |
| Business logic | Revoke the current session and push token |
| Transaction | Both updates together |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"pushToken":"fcm_abc"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

## Profile

### API-C008 Get profile
`GET /api/v1/customer/me`

| Item | Detail |
|---|---|
| Module | Profile |
| Purpose | Own profile |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customers, partner_profiles, users |
| Business logic | Own profile |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 101, "fullName": "Kumar S", "mobile": "+919800000001", "email": "kumar@example.com", "referredBy": "Ravi"}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C009 Update profile
`PATCH /api/v1/customer/me`

| Item | Detail |
|---|---|
| Module | Profile |
| Purpose | Edit name and email |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | fullName: optional, 2-150; email: optional, valid or null; mobile: rejected |
| Success status | 200 |
| Error status codes | 422 FIELD_NOT_EDITABLE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customers |
| Business logic | Edit name and email |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"fullName":"Kumar S","email":"kumar@example.com"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 101, "fullName": "Kumar S", "email": "kumar@example.com"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "FIELD_NOT_EDITABLE", "message": "This field cannot be changed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C010 Delete account
`POST /api/v1/customer/me/deletion`

| Item | Detail |
|---|---|
| Module | Profile |
| Purpose | Anonymise the account after OTP confirmation |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | otp: required, obtained from the OTP request API |
| Success status | 200 |
| Error status codes | 400 OTP_INVALID, 409 OPEN_ORDERS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customers, customer_addresses, customer_devices, customer_sessions, cart_items, wishlist_items, orders |
| Business logic | Refused while orders, returns or refunds are open. Personal data removed; orders and invoices kept |
| Transaction | All anonymisation in one transaction |
| Idempotency | No key |
| Rate limit (proposed) | 3 per 10 minutes and 10 per day per mobile; 20 per hour per IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Audit logged |

Request:
```json
{"otp":"123456"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 400, "code": "OTP_INVALID", "message": "The OTP is incorrect"}
{"success": false, "statusCode": 409, "code": "OPEN_ORDERS", "message": "Open orders, returns or refunds exist"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C011 Register push token
`PUT /api/v1/customer/devices`

| Item | Detail |
|---|---|
| Module | Profile |
| Purpose | Save or move the FCM token |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | pushToken: required; appVersion: optional |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_devices |
| Business logic | Upsert by token; reassign to the current customer |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"pushToken":"fcm_abc","appVersion":"1.0.0"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

## Address

### API-C012 List addresses
`GET /api/v1/customer/addresses`

| Item | Detail |
|---|---|
| Module | Address |
| Purpose | All saved addresses, default first |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_addresses |
| Business logic | All saved addresses, default first |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 5, "addressType": "FARM", "isDefault": true, "pincode": "625001"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C013 Add address
`POST /api/v1/customer/addresses`

| Item | Detail |
|---|---|
| Module | Address |
| Purpose | Create an address |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | fullName, phone, pincode (6 digits), addressLine, area, cityDistrict, state: required; landmark: optional; addressType: HOME, FARM, SHOP or WORK; isDefault: optional |
| Success status | 201 |
| Error status codes | 409 LIMIT_REACHED, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_addresses |
| Business logic | First address becomes default; proposed limit 20 |
| Transaction | Default switch in one transaction |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"fullName":"Kumar S","phone":"+919800000001","pincode":"625001","addressLine":"12, North Street","area":"Melur","landmark":"Near bus stand","cityDistrict":"Madurai","state":"Tamil Nadu","addressType":"FARM","isDefault":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 5}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "LIMIT_REACHED", "message": "Limit reached"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C014 Update address
`PUT /api/v1/customer/addresses/{id}`

| Item | Detail |
|---|---|
| Module | Address |
| Purpose | Replace an address |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | fullName, phone, pincode (6 digits), addressLine, area, cityDistrict, state: required; landmark: optional; addressType: HOME, FARM, SHOP or WORK; isDefault: optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_addresses |
| Business logic | Replace an address |
| Transaction | Default switch in one transaction |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Past orders keep their copied address |
| Security | Ownership enforced from the token |

Request:
```json
{"fullName":"Kumar S","phone":"+919800000001","pincode":"625001","addressLine":"12, North Street","area":"Melur","landmark":"Near bus stand","cityDistrict":"Madurai","state":"Tamil Nadu","addressType":"FARM","isDefault":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 5}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C015 Delete address
`DELETE /api/v1/customer/addresses/{id}`

| Item | Detail |
|---|---|
| Module | Address |
| Purpose | Soft delete |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_addresses |
| Business logic | If the default is deleted, the newest remaining becomes default |
| Transaction | Delete and reassign together |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C016 Set default address
`POST /api/v1/customer/addresses/{id}/default`

| Item | Detail |
|---|---|
| Module | Address |
| Purpose | Make this the default |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customer_addresses |
| Business logic | Make this the default |
| Transaction | Clear and set together |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

## Catalogue

### API-C017 Home screen
`GET /api/v1/customer/home`

| Item | Detail |
|---|---|
| Module | Catalogue |
| Purpose | Banners, categories and featured products in one call |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | banners, categories, products, product_images, offers |
| Business logic | Only active and in-schedule records |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | A banner pointing to an inactive target is omitted |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"banners": [{"id": 1, "title": "Season offer", "imageUrl": "https://example.com/b.jpg", "linkType": "CATEGORY", "linkTargetId": 3}], "categories": [{"id": 3, "name": "Rotavator Parts"}], "featured": [{"id": 55, "name": "Rotavator Blade 6 inch", "price": 250.0}]}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C018 List categories
`GET /api/v1/customer/categories`

| Item | Detail |
|---|---|
| Module | Catalogue |
| Purpose | Active categories with subcategories |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | categories, subcategories |
| Business logic | Active categories with subcategories |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 3, "name": "Rotavator Parts", "imageUrl": "https://example.com/c.jpg", "subcategories": [{"id": 9, "name": "Blades"}]}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C019 List brands
`GET /api/v1/customer/brands`

| Item | Detail |
|---|---|
| Module | Catalogue |
| Purpose | Active brands |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | brands |
| Business logic | Active brands |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 2, "name": "Sample Brand"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C020 Search and list products
`GET /api/v1/customer/products`

| Item | Detail |
|---|---|
| Module | Catalogue |
| Purpose | Search, filter and sort the catalogue |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); q: name, SKU, part number or machine model, up to 100; categoryId, subcategoryId, brandId: integers; minPrice, maxPrice: numbers; inStock: boolean; hasOffer: boolean; featured: boolean; sort: relevance, price_asc, price_desc, newest, rating |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, product_images, warehouse_stock, offers |
| Business logic | Normalise the query (lower case, space-free copy) before matching |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is 200 with an empty list; special characters are treated as text |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 55, "name": "Rotavator Blade 6 inch", "sku": "RB-006", "mrp": 300.0, "price": 250.0, "offerPrice": 225.0, "inStock": true, "rating": 4.2, "imageUrl": "https://example.com/p.jpg"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-C021 Product detail
`GET /api/v1/customer/products/{id}`

| Item | Detail |
|---|---|
| Module | Catalogue |
| Purpose | Full product with offer, stock, related products and rating |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, product_images, product_related, brands, warehouse_stock, offers, app_settings |
| Business logic | Full product with offer, stock, related products and rating |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Inactive or deleted product returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 55, "name": "Rotavator Blade 6 inch", "sku": "RB-006", "partNumber": "575-BL-06", "brand": "Sample Brand", "mrp": 300.0, "price": 250.0, "gstIncluded": true, "specifications": [{"label": "Material", "value": "Boron steel"}], "compatibleModels": "Model X 45HP", "availableQuantity": 40, "returnWindowDays": 7, "related": [{"id": 56, "name": "Blade bolt set"}]}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C022 Delivery check
`GET /api/v1/customer/products/{id}/delivery`

| Item | Detail |
|---|---|
| Module | Catalogue |
| Purpose | Serviceability, estimated date and COD availability for a pincode |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | pincode: required, 6 digits; quantity: optional, default 1 |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, warehouses, app_settings |
| Business logic | Ask Shiprocket from the default warehouse; cache briefly |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Provider failure: serviceable unknown, not false |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"serviceable": true, "estimatedDeliveryDate": "2026-12-08", "codAvailable": false}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

## Reviews

### API-C023 Product reviews
`GET /api/v1/customer/products/{id}/reviews`

| Item | Detail |
|---|---|
| Module | Reviews |
| Purpose | Approved reviews |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | page, limit (A.4) |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_reviews, customers |
| Business logic | Approved reviews |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | First name only |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 7, "rating": 4, "comment": "Good quality", "author": "Kumar", "createdAt": "2026-12-12T06:00:00Z"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-C024 My reviews and pending items
`GET /api/v1/customer/reviews/mine`

| Item | Detail |
|---|---|
| Module | Reviews |
| Purpose | Own reviews and delivered items not yet reviewed |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4) |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_reviews, order_items, orders |
| Business logic | Own reviews and delivered items not yet reviewed |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"productId": 55, "orderItemId": 15001, "review": null}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-C025 Add review
`POST /api/v1/customer/reviews`

| Item | Detail |
|---|---|
| Module | Reviews |
| Purpose | Rate a delivered product |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | orderItemId: required, own delivered item; rating: 1-5; comment: optional, up to 1000 |
| Success status | 201 |
| Error status codes | 409 NOT_DELIVERED, 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_reviews, order_items |
| Business logic | Visible only after admin approval |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"orderItemId":15001,"rating":4,"comment":"Good quality"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 7, "status": "PENDING"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "NOT_DELIVERED", "message": "The item has not been delivered"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C026 Edit review
`PUT /api/v1/customer/reviews/{id}`

| Item | Detail |
|---|---|
| Module | Reviews |
| Purpose | Change own review |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | rating: 1-5; comment: optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_reviews, products |
| Business logic | Returns to PENDING; product rating recalculated |
| Transaction | Review and rating together |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Request:
```json
{"rating":5,"comment":"Very good"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 7, "status": "PENDING"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C027 Delete review
`DELETE /api/v1/customer/reviews/{id}`

| Item | Detail |
|---|---|
| Module | Reviews |
| Purpose | Remove own review |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_reviews, products |
| Business logic | Remove own review |
| Transaction | Delete and rating together |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

## Cart and wishlist

### API-C028 Get cart
`GET /api/v1/customer/cart`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Cart with latest price and stock |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | cart_items, products, warehouse_stock, offers |
| Business logic | Cart with latest price and stock |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Warnings: PRICE_CHANGED, OUT_OF_STOCK, QUANTITY_REDUCED, UNAVAILABLE |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"items": [{"id": 1, "productId": 55, "name": "Rotavator Blade 6 inch", "quantity": 2, "price": 250.0, "offerPrice": 250.0, "availableQuantity": 40, "warnings": []}], "itemsTotal": 500.0}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C029 Add to cart
`POST /api/v1/customer/cart/items`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Add or increase a product |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | productId: required, active; quantity: integer of at least 1, total at most stock |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 OUT_OF_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | cart_items, products, warehouse_stock |
| Business logic | Does not reserve stock |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"productId":55,"quantity":2}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"items": [{"id": 1, "productId": 55, "name": "Rotavator Blade 6 inch", "quantity": 2, "price": 250.0, "offerPrice": 250.0, "availableQuantity": 40, "warnings": []}], "itemsTotal": 500.0}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "OUT_OF_STOCK", "message": "Not enough stock"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C030 Change quantity
`PATCH /api/v1/customer/cart/items/{id}`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Set the quantity of a line |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | quantity: integer of at least 1, at most stock |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 OUT_OF_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | cart_items, warehouse_stock |
| Business logic | Set the quantity of a line |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Request:
```json
{"quantity":3}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"items": [{"id": 1, "productId": 55, "name": "Rotavator Blade 6 inch", "quantity": 2, "price": 250.0, "offerPrice": 250.0, "availableQuantity": 40, "warnings": []}], "itemsTotal": 500.0}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "OUT_OF_STOCK", "message": "Not enough stock"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C031 Remove line
`DELETE /api/v1/customer/cart/items/{id}`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Remove from cart |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | cart_items |
| Business logic | Remove from cart |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"items": [{"id": 1, "productId": 55, "name": "Rotavator Blade 6 inch", "quantity": 2, "price": 250.0, "offerPrice": 250.0, "availableQuantity": 40, "warnings": []}], "itemsTotal": 500.0}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C032 Clear cart
`DELETE /api/v1/customer/cart`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Remove all lines |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | cart_items |
| Business logic | Remove all lines |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C033 Get wishlist
`GET /api/v1/customer/wishlist`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Saved products |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4) |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | wishlist_items, products, warehouse_stock |
| Business logic | Saved products |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"productId": 55, "name": "Rotavator Blade 6 inch", "price": 250.0, "inStock": true}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-C034 Add to wishlist
`PUT /api/v1/customer/wishlist/{productId}`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Save a product (safe to repeat) |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | productId: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | wishlist_items, products |
| Business logic | Save a product (safe to repeat) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C035 Remove from wishlist
`DELETE /api/v1/customer/wishlist/{productId}`

| Item | Detail |
|---|---|
| Module | Cart and wishlist |
| Purpose | Remove (safe to repeat) |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | productId: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | wishlist_items |
| Business logic | Remove (safe to repeat) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

## Offers and checkout

### API-C036 Available coupons
`GET /api/v1/customer/coupons`

| Item | Detail |
|---|---|
| Module | Offers and checkout |
| Purpose | Coupons this customer may use now |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | coupons, coupon_redemptions, customers |
| Business logic | Audience: all, this customer, or the referrer of this customer |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"code": "AGRI100", "title": "100 off", "discountType": "FLAT", "discountValue": 100.0, "minOrderAmount": 1000.0, "endsAt": "2027-03-31T23:59:59Z"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C037 Active offers
`GET /api/v1/customer/offers`

| Item | Detail |
|---|---|
| Module | Offers and checkout |
| Purpose | Running automatic offers |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | offers |
| Business logic | Running automatic offers |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 2, "name": "March filter offer", "scope": "CATEGORY", "targetId": 3, "discountType": "PERCENT", "discountValue": 10.0}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C038 Checkout quote
`POST /api/v1/customer/checkout/quote`

| Item | Detail |
|---|---|
| Module | Offers and checkout |
| Purpose | Server calculated totals before placing an order |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | addressId: required, own; couponCode: optional; paymentMethod: ONLINE or COD |
| Success status | 200 |
| Error status codes | 409 CART_EMPTY, 409 OUT_OF_STOCK, 422 COUPON_INVALID, 422 NOT_SERVICEABLE, 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | cart_items, products, warehouse_stock, offers, coupons, coupon_redemptions, customer_addresses, app_settings, warehouses |
| Business logic | Best automatic offer per item, then one coupon; shipping from the default warehouse; fallback charge if the rate call fails |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Figures are not reserved; placing the order re-checks everything |
| Security | Ownership enforced from the token |

Request:
```json
{"addressId":5,"couponCode":"AGRI100","paymentMethod":"ONLINE"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"quoteHash": "9ab1", "items": [{"productId": 55, "quantity": 2, "lineTotal": 400.0}], "itemsTotal": 500.0, "offerDiscount": 0.0, "couponDiscount": 100.0, "shippingCharge": 80.0, "shippingRateSource": "LIVE", "taxIncluded": 42.86, "grandTotal": 480.0, "codAvailable": false, "estimatedDeliveryDate": "2026-12-08"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "CART_EMPTY", "message": "The cart is empty"}
{"success": false, "statusCode": 409, "code": "OUT_OF_STOCK", "message": "Not enough stock"}
{"success": false, "statusCode": 422, "code": "COUPON_INVALID", "message": "Coupon cannot be applied"}
```

## Orders and payments

### API-C039 Place order
`POST /api/v1/customer/orders`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Create the order and reserve stock |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | addressId: required; paymentMethod: ONLINE or COD; quoteHash: required, from the quote |
| Success status | 201 |
| Error status codes | 409 CART_EMPTY, 409 OUT_OF_STOCK, 422 COUPON_INVALID, 409 QUOTE_CHANGED, 422 COD_DISABLED, 422 NOT_SERVICEABLE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_items, order_item_allocations, order_status_history, warehouse_stock, stock_movements, coupon_redemptions, payments, commission_entries, cart_items, idempotency_keys, background_jobs |
| Business logic | Recalculate; reject if totals differ from the quote. COD goes to PLACED. ONLINE creates the Razorpay order after commit |
| Transaction | One transaction for order, stock, coupon, payment row, commission and cancel job |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Last unit contested: one succeeds. Gateway failure after commit: order stays PAYMENT_PENDING and payment can be retried |
| Security | Amounts never accepted from the client |

Request:
```json
{"addressId":5,"couponCode":"AGRI100","paymentMethod":"ONLINE","quoteHash":"9ab1"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"orderId": 9001, "orderNumber": "ORD-2612-000123", "status": "PAYMENT_PENDING", "grandTotal": 480.0, "payment": {"gateway": "RAZORPAY", "gatewayOrderId": "order_Abc123", "keyId": "<public key id>", "amountPaise": 48000}, "paymentDueAt": "2026-12-03T06:45:00Z"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "CART_EMPTY", "message": "The cart is empty"}
{"success": false, "statusCode": 409, "code": "OUT_OF_STOCK", "message": "Not enough stock"}
{"success": false, "statusCode": 422, "code": "COUPON_INVALID", "message": "Coupon cannot be applied"}
```

### API-C040 Retry payment
`POST /api/v1/customer/orders/{id}/payment`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Get payment details for an unpaid order |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, payments |
| Business logic | Allowed only while PAYMENT_PENDING and before the due time |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"gatewayOrderId": "order_Abc123", "amountPaise": 48000, "paymentDueAt": "2026-12-03T06:45:00Z"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
```

### API-C041 Verify payment
`POST /api/v1/customer/orders/{id}/payment/verify`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Confirm the result returned by the Razorpay SDK |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | all fields required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 400 SIGNATURE_INVALID, 409 PAYMENT_LATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, payments, order_status_history, refunds |
| Business logic | Verify the signature and amount on the server; same handler as the webhook |
| Transaction | Lock order, apply once |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Webhook may arrive first; late payment on a cancelled order creates a LATE_PAYMENT refund |
| Security | Never trust the client success flag |

Request:
```json
{"gatewayOrderId":"order_Abc123","gatewayPaymentId":"pay_Abc123","signature":"<signature>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"orderStatus": "PLACED", "paymentStatus": "PAID"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 400, "code": "SIGNATURE_INVALID", "message": "Signature verification failed"}
{"success": false, "statusCode": 409, "code": "PAYMENT_LATE", "message": "Order was cancelled. The payment will be refunded"}
```

### API-C042 My orders
`GET /api/v1/customer/orders`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Order history |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: optional |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_items |
| Business logic | Order history |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"orderId": 9001, "orderNumber": "ORD-2612-000123", "status": "SHIPPED", "grandTotal": 480.0, "placedAt": "2026-12-03T06:30:00Z"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-C043 Order detail
`GET /api/v1/customer/orders/{id}`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Items, amounts, shipments and allowed actions |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_items, shipments, fulfilments, fulfilment_items, payments, refunds |
| Business logic | Items, amounts, shipments and allowed actions |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Dealer identity and dealer amounts are not exposed |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"orderId": 9001, "status": "PARTIALLY_SHIPPED", "items": [{"orderItemId": 15001, "name": "Rotavator Blade 6 inch", "quantity": 2, "cancellableQuantity": 0, "returnableQuantity": 0, "shipmentId": 4001}], "totals": {"grandTotal": 480.0}, "payment": {"method": "ONLINE", "status": "PAID"}, "refunds": []}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C044 Track order
`GET /api/v1/customer/orders/{id}/tracking`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Shipments with tracking events |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, shipment_events, orders |
| Business logic | Shipments with tracking events |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"shipmentId": 4001, "status": "PICKED_UP", "courier": "Courier X", "awb": "AWB000111", "trackingUrl": "https://example.com/t", "events": [{"status": "PICKED_UP", "at": "2026-12-04T10:00:00Z", "location": "Madurai Hub"}]}]}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C045 Cancel items
`POST /api/v1/customer/orders/{id}/cancellations`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Cancel items or quantities not yet shipped |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | items: at least one, quantity within cancellable; reason: required, up to 255 |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 NOT_CANCELLABLE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_items, cancellations, order_item_allocations, warehouse_stock, stock_movements, refunds, coupon_redemptions, commission_entries, dealer_payable_entries, fulfilments, fulfilment_items, payments, idempotency_keys |
| Business logic | Not allowed once a shipment (AWB) covers the quantity. Coupon share stays proportional; full cancellation releases the coupon and refunds shipping. COD recalculates the amount to collect |
| Transaction | Order locked; all effects together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Shipment created at the same moment: one of the two is rejected |
| Security | Refund of an online cancellation still needs Super Admin approval (BR-ADM-03) |

Request:
```json
{"items":[{"orderItemId":15001,"quantity":1}],"reason":"Ordered by mistake"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"orderStatus": "PLACED", "refundAmount": 200.0, "refundStatus": "PENDING"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "NOT_CANCELLABLE", "message": "These items can no longer be cancelled"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-C046 List documents
`GET /api/v1/customer/orders/{id}/documents`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Invoices, credit notes and receipts |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | invoices, payments, orders |
| Business logic | Invoices, credit notes and receipts |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"type": "INVOICE", "id": 123, "number": "INV/26-27/000123"}, {"type": "ORDER_RECEIPT", "id": 9001}, {"type": "PAYMENT_RECEIPT", "id": 501}]}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C047 Download document
`GET /api/v1/customer/orders/{id}/documents/{documentId}`

| Item | Detail |
|---|---|
| Module | Orders and payments |
| Purpose | Short-lived download link |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer, documentId: positive integer |
| Query parameters | type: INVOICE, CREDIT_NOTE, ORDER_RECEIPT or PAYMENT_RECEIPT |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 NOT_READY, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | invoices, payments, orders |
| Business logic | Short-lived download link |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership checked before signing |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"url": "https://example.com/signed", "expiresInSeconds": 300}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "NOT_READY", "message": "Document is not ready yet"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

## Returns

### API-C048 Upload return photo
`POST /api/v1/customer/uploads`

| Item | Detail |
|---|---|
| Module | Returns |
| Purpose | Upload one image |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: multipart/form-data; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | multipart/form-data: file, purpose=RETURN_PHOTO |
| Validation | file: JPEG, PNG or WebP, up to 5 MB, type checked from content |
| Success status | 201 |
| Error status codes | 422 FILE_INVALID, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | File storage only |
| Business logic | Upload one image |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 20 per hour per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Random file names; images re-encoded; unused uploads purged |

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"fileKey": "ret/tmp/abc.jpg"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "FILE_INVALID", "message": "File type or size is not allowed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C049 Request return
`POST /api/v1/customer/returns`

| Item | Detail |
|---|---|
| Module | Returns |
| Purpose | Return delivered items for refund or replacement |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | action: REFUND or REPLACEMENT; reason: required, up to 500; shipmentId: a delivered shipment of this order (original, re-sent or replacement); items: in that shipment, within the window counted from its delivery, returnable, quantity not above delivered minus already under return or rejected after inspection (PD-18); photoKeys: optional, up to 3, own uploads |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 NOT_RETURNABLE, 422 FILE_INVALID, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, return_items, order_items, shipments, idempotency_keys |
| Business logic | Return delivered items for refund or replacement |
| Transaction | Request and items with the order locked |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Window counts from delivery of that shipment; a replacement item can be returned again (BR-RET-07); items from different shipments need separate requests |
| Security | Ownership enforced from the token |

Request:
```json
{"orderId":9001,"shipmentId":4001,"action":"REFUND","reason":"Wrong part received","items":[{"orderItemId":15001,"quantity":1}],"photoKeys":["ret/tmp/abc.jpg"]}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"returnId": 77, "returnNumber": "RET-000077", "status": "REQUESTED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "NOT_RETURNABLE", "message": "Return is not allowed for this item"}
{"success": false, "statusCode": 422, "code": "FILE_INVALID", "message": "File type or size is not allowed"}
```

### API-C050 My returns
`GET /api/v1/customer/returns`

| Item | Detail |
|---|---|
| Module | Returns |
| Purpose | Return list |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4) |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests |
| Business logic | Return list |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"returnId": 77, "status": "APPROVED", "action": "REFUND"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-C051 Return detail
`GET /api/v1/customer/returns/{id}`

| Item | Detail |
|---|---|
| Module | Returns |
| Purpose | Status, items, refund and pickup |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, return_items, refunds, shipments |
| Business logic | Status, items, refund and pickup; includes pickup mode and, after inspection, the decision, approved amount, reason and send-back note per item; any shipping reimbursement is listed separately |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"returnId": 77, "status": "REFUND_PENDING", "pickupMode": "MANUAL", "items": [{"orderItemId": 15001, "decision": "REDUCED", "approvedAmount": 150.0, "reason": "Used item"}], "refund": {"amount": 150.0, "status": "AWAITING_DETAILS"}, "reimbursement": {"refundId": 802, "amount": 120.0, "status": "AWAITING_DETAILS"}, "pickupShipmentId": null}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C052 Give refund account
`PUT /api/v1/customer/refunds/{id}/payee`

| Item | Detail |
|---|---|
| Module | Returns |
| Purpose | UPI or bank details for a manual (COD) refund |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | either upiId, or accountHolder, accountNumber and ifsc |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | refunds |
| Business logic | Allowed only for own MANUAL refund before completion, including a return shipping reimbursement |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Encrypted at rest; masked in every response; never logged |

Request:
```json
{"upiId":"kumar@upi"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "PENDING", "upiIdMasked": "ku***@upi"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

## Notifications and content

### API-C053 Alerts
`GET /api/v1/customer/notifications`

| Item | Detail |
|---|---|
| Module | Notifications and content |
| Purpose | Alert list |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); unreadOnly: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | notifications |
| Business logic | Alert list |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "type": "ORDER", "title": "Order shipped", "referenceType": "ORDER", "referenceId": 9001, "readAt": null}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-C054 Unread count
`GET /api/v1/customer/notifications/unread-count`

| Item | Detail |
|---|---|
| Module | Notifications and content |
| Purpose | Badge number |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | notifications |
| Business logic | Badge number |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"count": 3}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C055 Mark read
`POST /api/v1/customer/notifications/{id}/read`

| Item | Detail |
|---|---|
| Module | Notifications and content |
| Purpose | Mark one alert |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | notifications |
| Business logic | Mark one alert |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-C056 Mark all read
`POST /api/v1/customer/notifications/read-all`

| Item | Detail |
|---|---|
| Module | Notifications and content |
| Purpose | Mark every alert |
| Authentication | Yes, customer access token |
| Authorization | Own records only |
| Request headers | Authorization: Bearer <token>; X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | notifications |
| Business logic | Mark every alert |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-C057 Content page
`GET /api/v1/customer/pages/{slug}`

| Item | Detail |
|---|---|
| Module | Notifications and content |
| Purpose | About, Terms, Privacy, Return policy |
| Authentication | No |
| Authorization | None |
| Request headers | X-App-Version: <version>; X-Request-Id: <optional> |
| Path parameters | slug: string |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | content_pages |
| Business logic | About, Terms, Privacy, Return policy |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Public so that policies can be read before login |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"slug": "terms", "title": "Terms and Conditions", "body": "..."}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

## Admin auth and team (existing)

### API-A001 Staff login
`POST /api/v1/admin/auth/login`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Super admin and staff login. Existing logic, proposed new path |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | email, password: required |
| Success status | 200 |
| Error status codes | 401 CREDENTIALS_INVALID, 429 LOCKED, 403 ACCOUNT_BLOCKED, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | admin_users, dashboard_users, sessions, login_attempts, audit_logs |
| Business logic | Super admin and staff login. Existing logic, proposed new path |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Existing lockout kept |
| Existing API | POST /api/v1/auth/admin/login and /auth/dashboard/login. Current response details must be verified against code before change |

Request:
```json
{"email":"staff@example.com","password":"<password>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"token": "<jwt>", "user": {"id": 3, "role": "Order Manager", "permissions": ["orders.read"]}}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "CREDENTIALS_INVALID", "message": "Incorrect credentials"}
{"success": false, "statusCode": 429, "code": "LOCKED", "message": "Temporarily locked after failed attempts"}
{"success": false, "statusCode": 403, "code": "ACCOUNT_BLOCKED", "message": "This account is blocked"}
```

### API-A002 Staff logout
`POST /api/v1/admin/auth/logout`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Revoke the session |
| Authentication | Yes, admin or staff token |
| Authorization | Any signed-in staff, own record |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | sessions, audit_logs |
| Business logic | Revoke the session |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |
| Existing API | POST /api/v1/auth/logout. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A003 Own profile
`GET /api/v1/admin/auth/me`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Profile and permissions |
| Authentication | Yes, admin or staff token |
| Authorization | Any signed-in staff, own record |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | admin_users, dashboard_users, role_permissions, permissions |
| Business logic | Profile and permissions |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |
| Existing API | GET /api/v1/auth/me. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 3, "email": "staff@example.com", "permissions": ["orders.read"]}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A004 Update own profile
`PUT /api/v1/admin/auth/me`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Edit own details |
| Authentication | Yes, admin or staff token |
| Authorization | Any signed-in staff, own record |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | email: not editable |
| Success status | 200 |
| Error status codes | 422 FIELD_NOT_EDITABLE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | admin_users, dashboard_users, audit_logs |
| Business logic | Edit own details |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |
| Existing API | PUT /api/v1/auth/me. Current response details must be verified against code before change |

Request:
```json
{"firstName":"Priya","phone":"+919800000002"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 3}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "FIELD_NOT_EDITABLE", "message": "This field cannot be changed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A005 Own sessions
`GET /api/v1/admin/auth/sessions`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Active sessions |
| Authentication | Yes, admin or staff token |
| Authorization | Any signed-in staff, own record |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | sessions |
| Business logic | Active sessions |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |
| Existing API | GET /api/v1/auth/sessions. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": "abc", "userAgent": "Chrome"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A006 Revoke other sessions
`POST /api/v1/admin/auth/sessions/revoke-others`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Sign out elsewhere |
| Authentication | Yes, admin or staff token |
| Authorization | Any signed-in staff, own record |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | sessions, audit_logs |
| Business logic | Sign out elsewhere |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |
| Existing API | POST /api/v1/auth/sessions/revoke-others. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A007 List staff
`GET /api/v1/admin/dashboard-users`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | List staff (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | List staff (existing API) |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 3, "email": "staff@example.com", "isActive": true}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A008 Get staff
`GET /api/v1/admin/dashboard-users/{id}`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Get staff (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Get staff (existing API) |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 3}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A009 Create staff
`POST /api/v1/admin/dashboard-users`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Create staff (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Existing validators apply |
| Success status | 201 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Create staff (existing API) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |
| Existing API | same path. Current response details must be verified against code before change |

Request:
```json
{"email":"staff@example.com","password":"<temporary>","first_name":"Priya","role_id":5}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 3}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A010 Update staff
`PUT /api/v1/admin/dashboard-users/{id}`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Update staff (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Existing validators apply |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Update staff (existing API) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |
| Existing API | same path. Current response details must be verified against code before change |

Request:
```json
{"first_name":"Priya","role_id":5}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 3}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A011 Reset staff password
`PATCH /api/v1/admin/dashboard-users/{id}/reset-password`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Reset staff password (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Existing validators apply |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Reset staff password (existing API) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |
| Existing API | same path. Current response details must be verified against code before change |

Request:
```json
{"new_password":"<temporary>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A012 Activate or deactivate staff
`PATCH /api/v1/admin/dashboard-users/{id}/status`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Activate or deactivate staff (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Existing validators apply |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Activate or deactivate staff (existing API) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |
| Existing API | same path. Current response details must be verified against code before change |

Request:
```json
{"is_active":false}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A013 List roles
`GET /api/v1/admin/roles`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | List roles (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | List roles (existing API) |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 5, "name": "Order Manager"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A014 List permissions
`GET /api/v1/admin/roles/permissions`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | List permissions (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | List permissions (existing API) |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"code": "orders.read", "module": "orders"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A015 Get role
`GET /api/v1/admin/roles/{id}`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Get role (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Get role (existing API) |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 5, "permissions": ["orders.read"]}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A016 Create role
`POST /api/v1/admin/roles`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Create role (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Existing validators apply |
| Success status | 201 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Create role (existing API) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |
| Existing API | same path. Current response details must be verified against code before change |

Request:
```json
{"name":"Order Manager","permission_ids":[1]}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 5}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A017 Update role
`PUT /api/v1/admin/roles/{id}`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Update role (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Existing validators apply |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Update role (existing API) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |
| Existing API | same path. Current response details must be verified against code before change |

Request:
```json
{"permission_ids":[1,2]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 5}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A018 Delete role
`DELETE /api/v1/admin/roles/{id}`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Delete role (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Delete role (existing API) |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A019 Audit logs
`GET /api/v1/admin/audit-logs`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Audit logs (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Audit logs (existing API) |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "action": "UPDATE", "resource": "products"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A020 Login attempts
`GET /api/v1/admin/login-attempts`

| Item | Detail |
|---|---|
| Module | Admin auth and team (existing) |
| Purpose | Login attempts (existing API) |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dashboard_users, roles, permissions, role_permissions, audit_logs, login_attempts |
| Business logic | Login attempts (existing API) |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |
| Existing API | same path. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"email": "staff@example.com", "isSuccessful": false}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

## Admin dashboard and uploads

### API-A021 Dashboard summary
`GET /api/v1/admin/dashboard/summary`

| Item | Detail |
|---|---|
| Module | Admin dashboard and uploads |
| Purpose | Today orders, sales, pending work and low stock |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, return_requests, warehouse_stock, products, partner_profiles |
| Business logic | Today orders, sales, pending work and low stock |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"ordersToday": 12, "salesToday": 45000.0, "pendingConfirmation": 4, "pendingReturns": 2, "lowStock": 7, "pendingPartners": 1}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A022 Upload file
`POST /api/v1/admin/uploads`

| Item | Detail |
|---|---|
| Module | Admin dashboard and uploads |
| Purpose | Images for products, categories, brands and banners |
| Authentication | Yes, admin or staff token |
| Authorization | Any signed-in staff, own record |
| Request headers | Authorization: Bearer <token>; Content-Type: multipart/form-data; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | multipart/form-data: file, purpose=PRODUCT\|CATEGORY\|BRAND\|BANNER |
| Validation | JPEG, PNG or WebP up to 5 MB; permission of the purpose module required |
| Success status | 201 |
| Error status codes | 422 FILE_INVALID, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | File storage only |
| Business logic | Images for products, categories, brands and banners |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 20 per hour per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Content type checked; SVG rejected |

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"fileKey": "prod/tmp/abc.jpg", "url": "https://example.com/abc.jpg"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "FILE_INVALID", "message": "File type or size is not allowed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

## Admin catalogue

### API-A023 List categorys
`GET /api/v1/admin/categories`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | List categorys |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | categories, subcategories, products, audit_logs |
| Business logic | List categorys |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 3, "name": "Rotavator Parts", "isActive": true}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A024 Get category
`GET /api/v1/admin/categories/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | One category |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | categories, subcategories, products, audit_logs |
| Business logic | One category |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 3, "name": "Rotavator Parts", "isActive": true}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A025 Create category
`POST /api/v1/admin/categories`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Add a category |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | name: required, unique; imageKey: own upload |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | categories, subcategories, products, audit_logs |
| Business logic | Add a category |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"Rotavator Parts","imageKey":"cat/a.jpg","sortOrder":1,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 3, "name": "Rotavator Parts", "isActive": true}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A026 Update category
`PATCH /api/v1/admin/categories/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Edit or activate and deactivate a category |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | categories, subcategories, products, audit_logs |
| Business logic | Edit or activate and deactivate a category |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"Rotavator Parts","imageKey":"cat/a.jpg","sortOrder":1,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 3, "name": "Rotavator Parts", "isActive": true}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A027 Delete category
`DELETE /api/v1/admin/categories/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Soft delete a category |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 IN_USE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | categories, subcategories, products, audit_logs |
| Business logic | Soft delete a category |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "IN_USE", "message": "Record is in use"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A028 List subcategorys
`GET /api/v1/admin/subcategories`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | List subcategorys |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); categoryId: integer; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | subcategories, categories, products, audit_logs |
| Business logic | List subcategorys |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 9, "categoryId": 3, "name": "Blades"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A029 Get subcategory
`GET /api/v1/admin/subcategories/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | One subcategory |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | subcategories, categories, products, audit_logs |
| Business logic | One subcategory |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 9, "categoryId": 3, "name": "Blades"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A030 Create subcategory
`POST /api/v1/admin/subcategories`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Add a subcategory |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | categoryId: required; name: required, unique within category |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | subcategories, categories, products, audit_logs |
| Business logic | Add a subcategory |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"categoryId":3,"name":"Blades","imageKey":"sub/a.jpg","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 9, "categoryId": 3, "name": "Blades"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A031 Update subcategory
`PATCH /api/v1/admin/subcategories/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Edit or activate and deactivate a subcategory |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | subcategories, categories, products, audit_logs |
| Business logic | Edit or activate and deactivate a subcategory |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"categoryId":3,"name":"Blades","imageKey":"sub/a.jpg","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 9, "categoryId": 3, "name": "Blades"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A032 Delete subcategory
`DELETE /api/v1/admin/subcategories/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Soft delete a subcategory |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 IN_USE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | subcategories, categories, products, audit_logs |
| Business logic | Soft delete a subcategory |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "IN_USE", "message": "Record is in use"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A033 List brands
`GET /api/v1/admin/brands`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | List brands |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | brands, products, audit_logs |
| Business logic | List brands |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 2, "name": "Sample Brand"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A034 Get brand
`GET /api/v1/admin/brands/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | One brand |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | brands, products, audit_logs |
| Business logic | One brand |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 2, "name": "Sample Brand"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A035 Create brand
`POST /api/v1/admin/brands`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Add a brand |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | name: required, unique |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | brands, products, audit_logs |
| Business logic | Add a brand |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"Sample Brand","logoKey":"brand/a.png","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 2, "name": "Sample Brand"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A036 Update brand
`PATCH /api/v1/admin/brands/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Edit or activate and deactivate a brand |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | brands, products, audit_logs |
| Business logic | Edit or activate and deactivate a brand |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"Sample Brand","logoKey":"brand/a.png","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 2, "name": "Sample Brand"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A037 Delete brand
`DELETE /api/v1/admin/brands/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Soft delete a brand |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 IN_USE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | brands, products, audit_logs |
| Business logic | Soft delete a brand |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "IN_USE", "message": "Record is in use"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A038 List products
`GET /api/v1/admin/products`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | List products |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text; categoryId, brandId: integers; isActive, lowStock, outOfStock: boolean; sort: name, price, newest |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, product_images, audit_logs |
| Business logic | List products |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 55, "sku": "RB-006", "name": "Rotavator Blade 6 inch", "isActive": true}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A039 Get product
`GET /api/v1/admin/products/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | One product |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, product_images, audit_logs |
| Business logic | One product |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 55, "sku": "RB-006", "name": "Rotavator Blade 6 inch", "isActive": true}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A040 Create product
`POST /api/v1/admin/products`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Add a product |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | sku: required, unique, not editable after first order; sellingPrice: above 0 and at most mrp; subcategoryId: must belong to categoryId; weight and dimensions: required, above 0; hsnCode: 4-8 digits |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, product_images, audit_logs |
| Business logic | Add a product |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"sku":"RB-006","partNumber":"575-BL-06","name":"Rotavator Blade 6 inch","categoryId":3,"subcategoryId":9,"brandId":2,"description":"Boron steel blade","specifications":[{"label":"Material","value":"Boron steel"}],"compatibleModels":"Model X 45HP","mrp":300.00,"sellingPrice":250.00,"gstRate":12.00,"hsnCode":"84329010","weightKg":0.8,"lengthCm":30,"widthCm":10,"heightCm":4,"isReturnable":true,"returnWindowDays":7,"isFeatured":false,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 55, "sku": "RB-006", "name": "Rotavator Blade 6 inch", "isActive": true}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A041 Update product
`PATCH /api/v1/admin/products/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Edit or activate and deactivate a product |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, product_images, audit_logs |
| Business logic | Edit or activate and deactivate a product |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"sku":"RB-006","partNumber":"575-BL-06","name":"Rotavator Blade 6 inch","categoryId":3,"subcategoryId":9,"brandId":2,"description":"Boron steel blade","specifications":[{"label":"Material","value":"Boron steel"}],"compatibleModels":"Model X 45HP","mrp":300.00,"sellingPrice":250.00,"gstRate":12.00,"hsnCode":"84329010","weightKg":0.8,"lengthCm":30,"widthCm":10,"heightCm":4,"isReturnable":true,"returnWindowDays":7,"isFeatured":false,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 55, "sku": "RB-006", "name": "Rotavator Blade 6 inch", "isActive": true}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A042 Delete product
`DELETE /api/v1/admin/products/{id}`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Soft delete a product |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | products, product_images, audit_logs |
| Business logic | Soft delete a product |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A043 Set product images
`PUT /api/v1/admin/products/{id}/images`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Add, remove and order images |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | 1-8 keys, first is main |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 FILE_INVALID, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_images, products, audit_logs |
| Business logic | Add, remove and order images |
| Transaction | Replace the list atomically |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"imageKeys":["prod/tmp/abc.jpg"]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"count": 1}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "FILE_INVALID", "message": "File type or size is not allowed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A044 Set related products
`PUT /api/v1/admin/products/{id}/related`

| Item | Detail |
|---|---|
| Module | Admin catalogue |
| Purpose | Choose related products |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `products.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | up to 12, not itself |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_related, products |
| Business logic | Choose related products |
| Transaction | Replace atomically |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"productIds":[56,57]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"count": 2}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

## Admin inventory and warehouses

### API-A045 List warehouses
`GET /api/v1/admin/warehouses`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | List warehouses |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouses, warehouse_stock, audit_logs |
| Business logic | List warehouses |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "code": "WH-CBE"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A046 Get warehouse
`GET /api/v1/admin/warehouses/{id}`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | One warehouse |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouses, warehouse_stock, audit_logs |
| Business logic | One warehouse |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 1, "code": "WH-CBE"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A047 Create warehouse
`POST /api/v1/admin/warehouses`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Add a warehouse |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | code: unique; exactly one default; default or stocked warehouse cannot be deactivated |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouses, warehouse_stock, audit_logs |
| Business logic | Add a warehouse |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"code":"WH-CBE","name":"Coimbatore Warehouse","address":"SIDCO Estate","city":"Coimbatore","state":"Tamil Nadu","pincode":"641021","contactPhone":"+919800000009","isDefault":true,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 1, "code": "WH-CBE"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A048 Update warehouse
`PATCH /api/v1/admin/warehouses/{id}`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Edit or activate and deactivate a warehouse |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouses, warehouse_stock, audit_logs |
| Business logic | Edit or activate and deactivate a warehouse |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"code":"WH-CBE","name":"Coimbatore Warehouse","address":"SIDCO Estate","city":"Coimbatore","state":"Tamil Nadu","pincode":"641021","contactPhone":"+919800000009","isDefault":true,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 1, "code": "WH-CBE"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A049 Delete warehouse
`DELETE /api/v1/admin/warehouses/{id}`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Soft delete a warehouse |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 IN_USE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouses, warehouse_stock, material_stock, purchase_orders, audit_logs |
| Business logic | Soft delete a warehouse; refused while product or material stock or an open purchase order exists |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "IN_USE", "message": "Record is in use"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A050 Register pickup location
`POST /api/v1/admin/warehouses/{id}/pickup-location`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Register the warehouse in Shiprocket |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouses, audit_logs |
| Business logic | Register the warehouse in Shiprocket |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"pickupLocationCode": "VELS-CBE"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A051 Inventory overview
`GET /api/v1/admin/inventory`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Stock by product and warehouse, low and out of stock |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `inventory.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); warehouseId, productId: integers; state: all, low, out |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouse_stock, products, warehouses |
| Business logic | Stock by product and warehouse, low and out of stock |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"productId": 55, "sku": "RB-006", "total": 55, "byWarehouse": [{"warehouseId": 1, "quantity": 40}], "isLow": false}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A052 Change stock
`POST /api/v1/admin/inventory/adjustments`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Stock in, stock out or correction |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `inventory.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | type: STOCK_IN, STOCK_OUT or ADJUSTMENT; quantity: non-zero; signed only for ADJUSTMENT; note: required for ADJUSTMENT |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INSUFFICIENT_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouse_stock, stock_movements, audit_logs, idempotency_keys |
| Business logic | Stock in, stock out or correction |
| Transaction | Balance and movement together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"warehouseId":1,"productId":55,"type":"STOCK_IN","quantity":20,"note":"Purchase received"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"balanceAfter": 60}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A053 Stock movements
`GET /api/v1/admin/inventory/movements`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | History |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `inventory.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); productId, warehouseId, dealershipId: integers; type: text; from, to: dates |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_movements, products |
| Business logic | History |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "type": "ORDER", "quantityChange": -2, "balanceAfter": 38}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A054 List transfers
`GET /api/v1/admin/transfers`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Warehouse transfers |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_transfers |
| Business logic | Warehouse transfers |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 12, "number": "TRF-000012", "status": "REQUESTED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A055 Get transfer
`GET /api/v1/admin/transfers/{id}`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | One transfer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_transfers, stock_transfer_items, materials |
| Business logic | One transfer |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 12, "items": [{"itemType": "PRODUCT", "productId": 55, "quantity": 20}, {"itemType": "MATERIAL", "materialId": 7, "quantity": 12.5}]}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A056 Create transfer
`POST /api/v1/admin/transfers`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Request a transfer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.transfer` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | warehouses differ; each line has exactly one of productId or materialId matching itemType; no item twice; quantity above 0 (whole number for products, up to 3 decimals for materials) |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INSUFFICIENT_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_transfers, stock_transfer_items, warehouse_stock, material_stock, materials, document_sequences |
| Business logic | Request a transfer |
| Transaction | Transfer, items and number |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"fromWarehouseId":1,"toWarehouseId":2,"items":[{"itemType":"PRODUCT","productId":55,"quantity":20},{"itemType":"MATERIAL","materialId":7,"quantity":12.5}]}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 12, "status": "REQUESTED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A057 Dispatch transfer
`POST /api/v1/admin/transfers/{id}/dispatch`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Remove stock from source |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.transfer` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 INSUFFICIENT_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_transfers, warehouse_stock, stock_movements, material_stock, material_movements |
| Business logic | Remove stock from source |
| Transaction | All lines or none |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "DISPATCHED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
```

### API-A058 Receive transfer
`POST /api/v1/admin/transfers/{id}/receive`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Add stock at destination |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.transfer` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | received at most sent; shortage needs a note |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_transfers, stock_transfer_items, warehouse_stock, stock_movements, material_stock, material_movements |
| Business logic | Add stock at destination |
| Transaction | All lines together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"items":[{"productId":55,"receivedQuantity":20},{"materialId":7,"receivedQuantity":12.5}]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "RECEIVED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A059 Cancel transfer
`POST /api/v1/admin/transfers/{id}/cancel`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Cancel before dispatch |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `warehouses.transfer` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_transfers, material_stock, material_movements |
| Business logic | Cancel before dispatch |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "CANCELLED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A060 Dealer stock
`GET /api/v1/admin/dealer-stock`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Stock reported by dealers |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `dealer_stock.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); dealershipId, productId: integers |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_stock, dealerships, products |
| Business logic | Stock reported by dealers |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"dealershipId": 4, "productId": 55, "quantity": 25, "lastReportedAt": "2026-12-01T10:00:00Z"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A061 Adjust dealer stock
`PUT /api/v1/admin/dealer-stock/{dealershipId}/{productId}`

| Item | Detail |
|---|---|
| Module | Admin inventory and warehouses |
| Purpose | Correct a dealer balance |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `dealer_stock.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | dealershipId: positive integer, productId: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | quantity: 0 or more; note: required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_stock, stock_movements, audit_logs |
| Business logic | Correct a dealer balance |
| Transaction | Balance and movement |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"quantity":20,"note":"Checked by phone"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"quantity": 20}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

## Admin purchasing

### API-A156 List suppliers
`GET /api/v1/admin/suppliers`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Supplier list |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `suppliers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); q: name or phone; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | suppliers |
| Business logic | Soft-deleted suppliers are not listed |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 4, "name": "Sri Steel Traders", "isActive": true}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A157 Get supplier
`GET /api/v1/admin/suppliers/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | One supplier |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `suppliers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | suppliers, materials |
| Business logic | Supplier with its preferred materials |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 4, "name": "Sri Steel Traders", "materialsCount": 3}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A158 Create supplier
`POST /api/v1/admin/suppliers`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Add a supplier |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `suppliers.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | name: required, 2-180; phone, email, gstin: format checked when given; leadDays: 0 or more |
| Success status | 201 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | suppliers, audit_logs |
| Business logic | Creates an active supplier |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"Sri Steel Traders","contactPerson":"Ravi","phone":"+919800000002","email":"sales@example.com","address":"12 Mill Road","country":"India","leadDays":7}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 4}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A159 Update supplier
`PATCH /api/v1/admin/suppliers/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Change a supplier or deactivate it |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `suppliers.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | name: required, 2-180; phone, email, gstin: format checked when given; leadDays: 0 or more |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | suppliers, audit_logs |
| Business logic | Inactive suppliers cannot receive new purchase orders; existing orders continue |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"phone":"+919800000003","isActive":false}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 4}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A160 Delete supplier
`DELETE /api/v1/admin/suppliers/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Soft delete a supplier |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `suppliers.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 IN_USE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | suppliers, purchase_orders, audit_logs |
| Business logic | Refused while a purchase order is DRAFT, SENT or PARTIAL |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "IN_USE", "message": "Record is in use"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A161 List materials
`GET /api/v1/admin/materials`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Raw material and packaging list |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `materials.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); q: code or name; kind: RAW or PACKAGING; supplierId; lowStock: boolean; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | materials, material_stock |
| Business logic | Shows total stock and low stock flag |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 7, "code": "RM-001", "kind": "RAW", "onHand": 250.5, "lowStock": false}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A162 Get material
`GET /api/v1/admin/materials/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | One material with stock per warehouse |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `materials.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | materials, material_stock |
| Business logic | Material and warehouse balances |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 7, "code": "RM-001", "stock": [{"warehouseId": 1, "quantity": 250.5}]}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A163 Create material
`POST /api/v1/admin/materials`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Add a material |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `materials.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | code: required, unique; name: required, 2-180; kind: RAW or PACKAGING; unit: required, up to 20; standardCost, reorderLevel: 0 or more |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | materials, audit_logs |
| Business logic | Materials are never visible to customers or partners |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"code":"RM-001","name":"Steel flat 6 mm","kind":"RAW","unit":"kg","defaultSupplierId":4,"standardCost":62.0,"reorderLevel":100}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 7}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A164 Update material
`PATCH /api/v1/admin/materials/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Change a material or deactivate it |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `materials.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | code: required, unique; name: required, 2-180; kind: RAW or PACKAGING; unit: required, up to 20; standardCost, reorderLevel: 0 or more |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 422 FIELD_NOT_EDITABLE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | materials, material_movements, audit_logs |
| Business logic | Unit cannot change after any stock movement |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"Steel flat 6 mm","reorderLevel":150}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 7}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "FIELD_NOT_EDITABLE", "message": "This field cannot be changed"}
```

### API-A165 Delete material
`DELETE /api/v1/admin/materials/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Soft delete a material |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `materials.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 IN_USE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | materials, material_stock, purchase_order_items, stock_transfer_items, audit_logs |
| Business logic | Refused while stock remains or an open purchase order or transfer uses it |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "IN_USE", "message": "Record is in use"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A166 Material stock overview
`GET /api/v1/admin/material-inventory`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Material stock per warehouse |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `material_inventory.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); warehouseId; materialId; kind; lowStock: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | material_stock, materials, warehouses |
| Business logic | Balances per warehouse |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"materialId": 7, "warehouseId": 1, "quantity": 250.5, "unit": "kg"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A167 Change material stock
`POST /api/v1/admin/material-inventory/adjustments`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Manual material stock in, stock out or correction |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `material_inventory.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | type: STOCK_IN, STOCK_OUT or ADJUSTMENT; quantity: non-zero, up to 3 decimals, signed only for ADJUSTMENT; note: required |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INSUFFICIENT_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | material_stock, material_movements, audit_logs, idempotency_keys |
| Business logic | Used to record material consumed in making products; the finished product is added with the product stock API (BR-PUR-03) |
| Transaction | Balance and movement together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"warehouseId":1,"materialId":7,"type":"STOCK_OUT","quantity":20,"note":"Used for blade batch"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"balanceAfter": 230.5}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A168 Material stock movements
`GET /api/v1/admin/material-inventory/movements`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Material stock history |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `material_inventory.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); materialId; warehouseId; type; from, to: dates |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | material_movements |
| Business logic | Read-only history |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "materialId": 7, "type": "STOCK_OUT", "quantityChange": -20, "balanceAfter": 230.5}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A169 List purchase orders
`GET /api/v1/admin/purchase-orders`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Purchase order list |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status; paymentStatus; supplierId; warehouseId; from, to: dates |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, suppliers |
| Business logic | Newest first |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 21, "poNumber": "PO-000021", "status": "SENT", "paymentStatus": "UNPAID", "totalAmount": 15500.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A170 Get purchase order
`GET /api/v1/admin/purchase-orders/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Order with lines and receipts |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, purchase_order_items, purchase_receipts, purchase_receipt_items |
| Business logic | Shows ordered, received and pending quantity per line |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 21, "status": "PARTIAL", "version": 3, "items": [{"id": 60, "itemType": "MATERIAL", "materialId": 7, "quantity": 250, "receivedQuantity": 100, "unitCost": 62.0}], "receipts": [{"receiptNumber": "GRN-000033"}]}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A171 Create purchase order
`POST /api/v1/admin/purchase-orders`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Create a draft order |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | supplier active; warehouse exists; 1-100 lines; no item twice; each line has exactly one of productId or materialId matching itemType; quantity above 0 (whole number for products, up to 3 decimals for materials); unitCost 0 or more |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, purchase_order_items, suppliers, materials, products, document_sequences, audit_logs |
| Business logic | Creates a DRAFT; totals calculated by the server; no stock effect |
| Transaction | Order, lines and number |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"supplierId":4,"warehouseId":1,"expectedDate":"2026-12-15","items":[{"itemType":"MATERIAL","materialId":7,"quantity":250,"unitCost":62.0},{"itemType":"PRODUCT","productId":55,"quantity":20,"unitCost":180.0}]}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 21, "poNumber": "PO-000021", "status": "DRAFT", "totalAmount": 19100.0}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A172 Update purchase order
`PATCH /api/v1/admin/purchase-orders/{id}`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Edit a draft order |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | version required; supplier active; warehouse exists; 1-100 lines; no item twice; each line has exactly one of productId or materialId matching itemType; quantity above 0 (whole number for products, up to 3 decimals for materials); unitCost 0 or more |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, purchase_order_items, audit_logs |
| Business logic | Only DRAFT can be edited; lines given replace all lines |
| Transaction | Order and lines |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"version":1,"expectedDate":"2026-12-18","items":[{"itemType":"MATERIAL","materialId":7,"quantity":250,"unitCost":62.0},{"itemType":"PRODUCT","productId":55,"quantity":20,"unitCost":180.0}]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 21, "version": 2}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A173 Mark purchase order sent
`POST /api/v1/admin/purchase-orders/{id}/send`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Record that the order was sent to the supplier |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, audit_logs |
| Business logic | DRAFT becomes SENT. The system records the step only; it does not email or message the supplier |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "SENT"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A174 Receive goods
`POST /api/v1/admin/purchase-orders/{id}/receipts`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Record goods received, fully or partly |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | order SENT or PARTIAL; receivedOn not in the future; at least one line; quantity above 0 and not above the pending quantity; whole number for products |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, purchase_order_items, purchase_receipts, purchase_receipt_items, warehouse_stock, stock_movements, material_stock, material_movements, document_sequences, audit_logs |
| Business logic | Stock rises only by the received quantity, in the order warehouse; status becomes PARTIAL or RECEIVED (BR-PUR-04, BR-PUR-06) |
| Transaction | Receipt, quantities, stock, movements and status together with the order locked |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Receiving more than ordered is rejected; raise a new order for extra goods |
| Security | Permission checked; change is audit logged |

Request:
```json
{"receivedOn":"2026-12-14","note":"DN 552","items":[{"purchaseOrderItemId":60,"quantity":100}]}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"receiptNumber": "GRN-000033", "status": "PARTIAL"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A175 Cancel purchase order
`POST /api/v1/admin/purchase-orders/{id}/cancel`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Cancel an order or its pending remainder |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reason: required, up to 255 |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, audit_logs |
| Business logic | Allowed from DRAFT, SENT or PARTIAL. Stock already received stays |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"reason":"Supplier cannot deliver"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "CANCELLED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A176 Set purchase payment status
`POST /api/v1/admin/purchase-orders/{id}/payment`

| Item | Detail |
|---|---|
| Module | Admin purchasing |
| Purpose | Mark an order paid or unpaid |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `purchase_orders.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | paymentStatus: PAID or UNPAID; PAID needs paidOn (not in the future) and reference; UNPAID needs a note (correction); order SENT, PARTIAL, RECEIVED, or CANCELLED with goods received |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, audit_logs |
| Business logic | Records the status, date and reference only; no money moves (BR-PUR-05) |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"paymentStatus":"PAID","paidOn":"2026-12-20","reference":"UTR0099"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"paymentStatus": "PAID", "paidOn": "2026-12-20"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

## Admin offers and content

### API-A062 List offers
`GET /api/v1/admin/offers`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | List offers |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | offers, products, categories, audit_logs |
| Business logic | List offers |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 2, "name": "March filter offer"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A063 Get offer
`GET /api/v1/admin/offers/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | One offer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | offers, products, categories, audit_logs |
| Business logic | One offer |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 2, "name": "March filter offer"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A064 Create offer
`POST /api/v1/admin/offers`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Add a offer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | exactly the target matching scope; percent at most 100; endsAt after startsAt |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | offers, products, categories, audit_logs |
| Business logic | Add a offer |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"March filter offer","scope":"CATEGORY","categoryId":3,"discountType":"PERCENT","discountValue":10,"startsAt":"2027-03-01T00:00:00Z","endsAt":"2027-03-10T23:59:59Z","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 2, "name": "March filter offer"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A065 Update offer
`PATCH /api/v1/admin/offers/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Edit or activate and deactivate a offer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | offers, products, categories, audit_logs |
| Business logic | Edit or activate and deactivate a offer |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"name":"March filter offer","scope":"CATEGORY","categoryId":3,"discountType":"PERCENT","discountValue":10,"startsAt":"2027-03-01T00:00:00Z","endsAt":"2027-03-10T23:59:59Z","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 2, "name": "March filter offer"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A066 Delete offer
`DELETE /api/v1/admin/offers/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Soft delete a offer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | offers, products, categories, audit_logs |
| Business logic | Soft delete a offer |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A067 List coupons
`GET /api/v1/admin/coupons`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | List coupons |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | coupons, coupon_redemptions, audit_logs |
| Business logic | List coupons |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 8, "code": "AGRI100"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A068 Get coupon
`GET /api/v1/admin/coupons/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | One coupon |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | coupons, coupon_redemptions, audit_logs |
| Business logic | One coupon |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 8, "code": "AGRI100"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A069 Create coupon
`POST /api/v1/admin/coupons`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Add a coupon |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | code: unique; audience CUSTOMER needs customerId, PARTNER_REFERRALS needs partnerId of a dealer; code and discount not editable after first use |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | coupons, coupon_redemptions, audit_logs |
| Business logic | Add a coupon |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"code":"AGRI100","title":"100 off","discountType":"FLAT","discountValue":100,"minOrderAmount":1000,"audience":"ALL","startsAt":"2026-12-01T00:00:00Z","endsAt":"2027-03-31T23:59:59Z","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 8, "code": "AGRI100"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A070 Update coupon
`PATCH /api/v1/admin/coupons/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Edit or activate and deactivate a coupon |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | coupons, coupon_redemptions, audit_logs |
| Business logic | Edit or activate and deactivate a coupon |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"code":"AGRI100","title":"100 off","discountType":"FLAT","discountValue":100,"minOrderAmount":1000,"audience":"ALL","startsAt":"2026-12-01T00:00:00Z","endsAt":"2027-03-31T23:59:59Z","isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 8, "code": "AGRI100"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A071 Delete coupon
`DELETE /api/v1/admin/coupons/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Soft delete a coupon |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `offers.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | coupons, coupon_redemptions, audit_logs |
| Business logic | Soft delete a coupon |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A072 List banners
`GET /api/v1/admin/banners`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | List banners |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `banners.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text; isActive: boolean |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | banners, categories, products, offers, coupons, audit_logs |
| Business logic | List banners |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "title": "Season offer"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A073 Get banner
`GET /api/v1/admin/banners/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | One banner |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `banners.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | banners, categories, products, offers, coupons, audit_logs |
| Business logic | One banner |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 1, "title": "Season offer"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A074 Create banner
`POST /api/v1/admin/banners`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Add a banner |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `banners.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | title, imageKey: required; linkTargetId must exist for linkType |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | banners, categories, products, offers, coupons, audit_logs |
| Business logic | Add a banner |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"title":"Season offer","subtitle":"Filters 10 percent off","imageKey":"ban/a.jpg","placement":"HOME","buttonText":"Shop now","linkType":"CATEGORY","linkTargetId":3,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 1, "title": "Season offer"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A075 Update banner
`PATCH /api/v1/admin/banners/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Edit or activate and deactivate a banner |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `banners.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | Same rules; every field optional |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 409 VERSION_CONFLICT, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | banners, categories, products, offers, coupons, audit_logs |
| Business logic | Edit or activate and deactivate a banner |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"title":"Season offer","subtitle":"Filters 10 percent off","imageKey":"ban/a.jpg","placement":"HOME","buttonText":"Shop now","linkType":"CATEGORY","linkTargetId":3,"isActive":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 1, "title": "Season offer"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 409, "code": "VERSION_CONFLICT", "message": "Record was changed by someone else"}
```

### API-A076 Delete banner
`DELETE /api/v1/admin/banners/{id}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Soft delete a banner |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `banners.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | banners, categories, products, offers, coupons, audit_logs |
| Business logic | Soft delete a banner |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A077 List pages
`GET /api/v1/admin/pages`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Policy and information pages |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `pages.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | content_pages |
| Business logic | Policy and information pages |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"slug": "terms", "isPublished": true}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A078 Save page
`PUT /api/v1/admin/pages/{slug}`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Create or update a page |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `pages.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | slug: string |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | slug: about, terms, privacy or return-refund; body sanitised |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | content_pages, audit_logs |
| Business logic | Create or update a page |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"title":"Terms and Conditions","body":"...","isPublished":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"slug": "terms"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A079 Get settings
`GET /api/v1/admin/settings`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Business settings |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `settings.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | app_settings |
| Business logic | Business settings |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"codEnabled": false, "commissionRateDealer": 3.0, "commissionRateMechanic": 5.0, "defaultReturnDays": 7, "fallbackShippingCharge": 100.0, "androidMinVersion": "1.0.0"}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-A080 Update settings
`PATCH /api/v1/admin/settings`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | COD switch, rates, return days, contact, company tax details |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `settings.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | known keys only; rates 0-100; return days 0-90 |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | app_settings, audit_logs |
| Business logic | COD switch, rates, return days, contact, company tax details |
| Transaction | Settings and audit |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Rate changes do not alter existing orders |
| Security | Money related keys need an explicit permission |

Request:
```json
{"codEnabled":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"codEnabled": true}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A081 List reviews
`GET /api/v1/admin/reviews`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Moderation queue |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reviews.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: text; productId: integer |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_reviews, products, customers |
| Business logic | Moderation queue |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 7, "status": "PENDING", "rating": 4}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A082 Moderate review
`POST /api/v1/admin/reviews/{id}/moderation`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Approve, reject or hide |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reviews.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | APPROVED, REJECTED or HIDDEN |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | product_reviews, products, audit_logs |
| Business logic | Approve, reject or hide |
| Transaction | Review and rating |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"decision":"APPROVED"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "APPROVED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A083 List messages
`GET /api/v1/admin/campaigns`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Sent and draft messages |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `notifications.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4) |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | notification_campaigns |
| Business logic | Sent and draft messages |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 4, "title": "New offer", "status": "SENT"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A084 Send message
`POST /api/v1/admin/campaigns`

| Item | Detail |
|---|---|
| Module | Admin offers and content |
| Purpose | Offer or coupon message to all, one customer or a dealer referrals |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `notifications.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | title up to 120; message up to 500; audience target required when not ALL |
| Success status | 201 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | notification_campaigns, background_jobs, notifications, customer_devices |
| Business logic | Delivered by background job |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Rejected push tokens are deactivated |
| Security | Permission checked; change is audit logged |

Request:
```json
{"title":"New offer","message":"Use AGRI100","audience":"ALL","couponId":8}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 4, "status": "QUEUED"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

## Admin orders and fulfilment

### API-A085 List orders
`GET /api/v1/admin/orders`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Search and filter |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: order number, mobile or name; status, paymentMethod, paymentStatus: text; dealershipId: integer; from, to: dates |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, customers, payments, fulfilments |
| Business logic | Search and filter |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"orderId": 9001, "orderNumber": "ORD-2612-000123", "customer": "Kumar S", "status": "PLACED", "grandTotal": 480.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A086 Order detail
`GET /api/v1/admin/orders/{id}`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Everything about an order |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_items, order_item_allocations, fulfilments, shipments, payments, refunds, invoices, order_status_history |
| Business logic | Everything about an order |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"orderId": 9001, "customer": {"id": 101}, "items": [{"orderItemId": 15001, "quantity": 2}], "fulfilments": [], "payments": [], "history": []}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A087 Confirm order
`POST /api/v1/admin/orders/{id}/confirm`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Accept a placed order |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_status_history, audit_logs |
| Business logic | Accept a placed order |
| Transaction | Status and history |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "CONFIRMED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A088 Override status
`POST /api/v1/admin/orders/{id}/status-override`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Manual correction with a reason |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.override` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | allowed transitions only; note required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_status_history, commission_entries, dealer_payable_entries, audit_logs |
| Business logic | Manual correction with a reason |
| Transaction | Status and ledger effects |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"status":"DELIVERED","note":"Confirmed by phone"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "DELIVERED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A089 Cancel items (admin)
`POST /api/v1/admin/orders/{id}/cancellations`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Cancel before courier pickup |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.delete` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reason required |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 NOT_CANCELLABLE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_items, cancellations, warehouse_stock, stock_movements, shipments, invoices, refunds, commission_entries, dealer_payable_entries |
| Business logic | A created shipment is cancelled at the provider first and its invoice reversed |
| Transaction | Local effects together after provider success |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"items":[{"orderItemId":15001,"quantity":1}],"reason":"Item damaged"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"refundAmount": 200.0}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "NOT_CANCELLABLE", "message": "These items can no longer be cancelled"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
```

### API-A090 Source options
`GET /api/v1/admin/orders/{id}/sources`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Warehouses and dealers that could supply each item |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | order_items, warehouse_stock, dealer_stock, dealerships |
| Business logic | Warehouses and dealers that could supply each item |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Distance shown only when coordinates exist |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"orderItemId": 15001, "warehouses": [{"id": 1, "quantity": 38}], "dealers": [{"dealershipId": 4, "quantity": 25, "distanceKm": 12, "lastReportedAt": "2026-12-01T10:00:00Z"}]}]}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A091 Assign source
`POST /api/v1/admin/orders/{id}/fulfilments`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Group items to a warehouse or request a dealer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | one source matching sourceType; quantity within unassigned; dealerAmount optional until shipment |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 INSUFFICIENT_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, fulfilment_items, order_item_allocations, warehouse_stock, stock_movements, audit_logs |
| Business logic | Moving to another warehouse moves the allocation; dealer stock changes only on acceptance |
| Transaction | Fulfilment and allocation |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"sourceType":"DEALER","dealershipId":4,"dealerAmount":210.00,"items":[{"orderItemId":15001,"quantity":2}]}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"fulfilmentId": 3001, "status": "REQUESTED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
```

### API-A092 Set dealer amount
`PATCH /api/v1/admin/fulfilments/{id}`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Edit the dealer amount until paid |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `dealer_payments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | 0 or more |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, dealer_payable_entries, audit_logs |
| Business logic | Edit the dealer amount until paid |
| Transaction | Fulfilment and ledger |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"dealerAmount":220.00}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"dealerAmount": 220.0}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A093 Cancel assignment
`POST /api/v1/admin/fulfilments/{id}/cancel`

| Item | Detail |
|---|---|
| Module | Admin orders and fulfilment |
| Purpose | Withdraw to reassign |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reason required; no live shipment |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, dealer_stock, warehouse_stock, stock_movements, dealer_payable_entries |
| Business logic | Withdraw to reassign |
| Transaction | Stock restored with status |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"reason":"Dealer not responding"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "CANCELLED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

## Admin shipping

### API-A094 Courier options
`GET /api/v1/admin/fulfilments/{id}/couriers`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Available Shiprocket couriers and rates |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 NOT_SERVICEABLE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, fulfilment_items, products, warehouses, dealerships, orders |
| Business logic | Available Shiprocket couriers and rates |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"courierId": "10", "name": "Courier X", "charge": 90.0, "estimatedDays": 3, "codSupported": true, "recommended": true}]}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "NOT_SERVICEABLE", "message": "Delivery is not available for this pincode"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
```

### API-A095 Create shipment
`POST /api/v1/admin/fulfilments/{id}/shipments`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Book the courier, get AWB and issue the invoice |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | warehouse source, or dealer fulfilment ACCEPTED with dealerAmount; pickup location registered |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 NOT_SERVICEABLE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, invoices, invoice_items, document_sequences, fulfilments, orders, order_status_history, notifications, idempotency_keys |
| Business logic | Provider call first; then save. Order items covered are no longer cancellable by the customer |
| Transaction | Shipment, invoice, number and status |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Provider succeeded but save failed: reconciliation by provider order id |
| Security | Permission checked; change is audit logged |

Request:
```json
{"courierId":"10"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"shipmentId": 4001, "awb": "AWB000111", "invoiceNumber": "INV/26-27/000123"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "NOT_SERVICEABLE", "message": "Delivery is not available for this pincode"}
```

### API-A096 List shipments
`GET /api/v1/admin/shipments`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Including failed delivery and RTO |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: text; awb: text; codPending: boolean; from, to: dates |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, fulfilments, orders |
| Business logic | Including failed delivery and RTO |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"shipmentId": 4001, "status": "RTO", "awb": "AWB000111"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A097 Shipment detail
`GET /api/v1/admin/shipments/{id}`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Shipment and events |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, shipment_events |
| Business logic | Shipment and events |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"shipmentId": 4001, "events": []}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A098 Cancel shipment
`POST /api/v1/admin/shipments/{id}/cancel`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Cancel before courier pickup |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reason required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, invoices, fulfilments, audit_logs |
| Business logic | Invoice reversed by credit note |
| Transaction | Local changes after provider success |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"reason":"Courier problem"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "CANCELLED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
```

### API-A099 Sync tracking
`POST /api/v1/admin/shipments/{id}/sync`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Pull the latest status |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, shipment_events, orders |
| Business logic | Pull the latest status |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "OUT_FOR_DELIVERY"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A100 Manual shipment status
`POST /api/v1/admin/shipments/{id}/status`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | When courier data is missing |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `orders.override` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | note required; time not in future |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, shipment_events, orders, commission_entries, dealer_payable_entries, audit_logs |
| Business logic | When courier data is missing |
| Transaction | Status and ledger effects |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND; LOST and DAMAGED are set only with the loss report API (A179) |
| Security | Permission checked; change is audit logged |

Request:
```json
{"status":"DELIVERED","note":"Dealer confirmed","eventAt":"2026-12-08T09:00:00Z"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "DELIVERED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A101 RTO decision
`POST /api/v1/admin/shipments/{id}/rto-decision`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Re-ship, full refund or refund less shipping |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | RESHIP, FULL_REFUND or REFUND_LESS_SHIPPING; COD allows RESHIP or close |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, refunds, fulfilments, warehouse_stock, dealer_stock, stock_movements, commission_entries, dealer_payable_entries |
| Business logic | Re-ship, full refund or refund less shipping |
| Transaction | All effects together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"decision":"REFUND_LESS_SHIPPING","itemsUsable":true}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"refundAmount": 400.0, "refundStatus": "PENDING"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A102 Mark COD received
`POST /api/v1/admin/shipments/{id}/cod-received`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Manual remittance entry |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `payments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | COD and delivered; reference required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, payments, audit_logs |
| Business logic | Manual remittance entry |
| Transaction | Shipment and payment |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"receivedAt":"2026-12-15T06:00:00Z","reference":"UTR0003"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"codReceived": true}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A179 Report lost or damaged parcel
`POST /api/v1/admin/shipments/{id}/loss-report`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Mark a parcel lost or damaged in transit |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | type: LOST or DAMAGED; note: required, up to 500; shipment PICKED_UP, OUT_FOR_DELIVERY, DELIVERY_FAILED or RTO |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, shipment_events, notifications, audit_logs |
| Business logic | Sets LOST or DAMAGED; the decision is recorded separately (BR-SHP-05) |
| Transaction | Shipment and event |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Damage found after delivery is a return request, not this API |
| Security | Permission checked; change is audit logged |

Request:
```json
{"type":"LOST","note":"Courier confirmed loss"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "LOST"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A180 Resolve lost or damaged parcel
`POST /api/v1/admin/shipments/{id}/loss-resolution`

| Item | Detail |
|---|---|
| Module | Admin shipping |
| Purpose | Record the admin decision: send again, refund or cancel |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `shipments.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | shipment LOST or DAMAGED and not yet resolved; resolution: RESHIP, REFUND or CANCEL; REFUND only for prepaid, CANCEL only for COD; note: required; refundAmount: required for REFUND, not above the unrefunded paid amount; dealerAmount: required for a dealer parcel, 0 or more |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 INSUFFICIENT_STOCK, 409 REFUND_EXCEEDS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, fulfilments, order_items, cancellations, warehouse_stock, dealer_stock, stock_movements, refunds, invoices, commission_entries, dealer_payable_entries, notifications, audit_logs |
| Business logic | RESHIP: stock is taken again from the same source and a new shipment is then created with the normal API, without a new charge or new invoice; COD amount moves to it; commission unchanged. REFUND (prepaid): units recorded as cancelled with no stock return, refund request awaiting Super Admin approval, credit note, commission cancelled. CANCEL (COD): same without a refund. Dealer parcel: the admin amount is set in the dealer ledger |
| Transaction | All effects together with the shipment locked |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | If the source has no stock for a re-send, nothing changes; the admin chooses refund or cancel, or restocks first |
| Security | Permission checked; change is audit logged |

Request:
```json
{"resolution":"REFUND","note":"Customer does not want a re-send","refundAmount":480.0,"dealerAmount":0}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"resolution": "REFUND", "refundId": 801, "refundStatus": "PENDING"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
```

## Admin returns, payments and invoices

### API-A103 List returns
`GET /api/v1/admin/returns`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Return queue |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, orders, customers |
| Business logic | Return queue |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"returnId": 77, "status": "REQUESTED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A104 Return detail
`GET /api/v1/admin/returns/{id}`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Items, photos and history |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, return_items, refunds, shipments |
| Business logic | Items, photos and history; includes source shipment, pickup mode and notes, decision per item and any shipping reimbursement |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"returnId": 77, "sourceShipmentId": 4001, "pickupMode": "PROVIDER", "items": [{"orderItemId": 15001, "decision": null}], "photos": []}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A105 Approve return
`POST /api/v1/admin/returns/{id}/approve`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Approve and choose destination |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | one destination; default is the sender; pickupMode: PROVIDER (default) or MANUAL; MANUAL needs manualPickupMethod (CUSTOMER_COURIER or DEALER_COLLECT) and pickupNote |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, shipments, audit_logs, notifications |
| Business logic | PROVIDER books the reverse pickup. MANUAL books nothing; the admin arranges collection and records progress (BR-RET-06) |
| Transaction | PROVIDER: status and shipment after provider success. MANUAL: single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"destinationType":"WAREHOUSE","destinationWarehouseId":1,"pickupMode":"MANUAL","manualPickupMethod":"CUSTOMER_COURIER","pickupNote":"No reverse pickup for this pincode"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "APPROVED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
```

### API-A106 Reject return
`POST /api/v1/admin/returns/{id}/reject`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Reject with reason |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | note required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, audit_logs, notifications |
| Business logic | Reject with reason |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"note":"Outside policy"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "REJECTED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A107 Receive and inspect
`POST /api/v1/admin/returns/{id}/receive`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Record goods received and condition |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | every line has inspectionResult (USABLE or DAMAGED) and decision (FULL, REDUCED or REJECTED); REDUCED needs approvedAmount above 0 and below the item paid share and applies only to a refund; REDUCED and REJECTED need reason, up to 500 |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 REFUND_EXCEEDS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, return_items, order_items, warehouse_stock, dealer_stock, stock_movements, refunds, invoices, commission_entries, dealer_payable_entries |
| Business logic | Records condition and the admin decision (BR-RET-05). Accepted usable stock returns to the destination; refund path creates the refund (waiting for Super Admin approval), credit note and ledger changes for the approved amount; replacement path awaits a fulfilment for accepted items; rejected items add no stock and the customer is told the reason |
| Transaction | All effects together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND; all items rejected gives INSPECTION_REJECTED, then send-back is recorded (A181); commission is cancelled in proportion to the approved amount (proposed; credit note for a reduced refund to be confirmed by the CA) |
| Security | Permission checked; change is audit logged |

Request:
```json
{"items":[{"orderItemId":15001,"inspectionResult":"DAMAGED","decision":"REDUCED","approvedAmount":150.0,"reason":"Item was used"}]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "REFUND_PENDING"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A108 Switch to refund
`POST /api/v1/admin/returns/{id}/switch-to-refund`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | When replacement stock is not available |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | note required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, refunds, invoices, commission_entries, notifications |
| Business logic | When replacement stock is not available |
| Transaction | All together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"note":"Out of stock"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"finalAction": "REFUND"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A109 Create replacement
`POST /api/v1/admin/returns/{id}/replacement`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Assign a source for the replacement item |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | return RECEIVED with REPLACEMENT; stock available |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 INSUFFICIENT_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, fulfilments, fulfilment_items, warehouse_stock, stock_movements |
| Business logic | Assign a source for the replacement item |
| Transaction | Fulfilment and stock |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Shipment is then created with the normal API as REPLACEMENT, without a new charge; only items accepted at inspection; after delivery the replacement can itself be returned (BR-RET-07) |
| Security | Permission checked; change is audit logged |

Request:
```json
{"sourceType":"WAREHOUSE","warehouseId":1}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"fulfilmentId": 3010}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
```

### API-A110 Transactions
`GET /api/v1/admin/payments`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Payments with status and transaction ids |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `payments.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status, method: text; from, to: dates; search: order number or transaction id |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | payments, orders |
| Business logic | Payments with status and transaction ids |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"paymentId": 501, "orderNumber": "ORD-2612-000123", "status": "PAID", "amount": 480.0, "gatewayPaymentId": "pay_Abc123"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A111 Reconciliation
`GET /api/v1/admin/payments/reconciliation`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Orders and payments that do not match, and COD pending |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `payments.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: dates; issue: mismatch, unpaid, cod_pending |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | payments, orders, shipments, refunds |
| Business logic | Orders and payments that do not match, and COD pending |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"orderId": 9001, "issue": "COD_PENDING", "amount": 480.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A112 Re-check payment
`POST /api/v1/admin/payments/{id}/sync`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Ask Razorpay for the current state |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `payments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | payments, orders, refunds |
| Business logic | Ask Razorpay for the current state |
| Transaction | Apply once |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "PAID"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A113 List refunds
`GET /api/v1/admin/refunds`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Refund queue |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `refunds.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status, mode: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | refunds, orders |
| Business logic | Refund queue |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"refundId": 90, "amount": 200.0, "status": "PENDING", "mode": "GATEWAY"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A114 View payee details
`GET /api/v1/admin/refunds/{id}/payee`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Full account details for a manual transfer |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | refunds, audit_logs |
| Business logic | Full account details for a manual transfer |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Every view is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"upiId": "kumar@upi"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A115 Approve refund
`POST /api/v1/admin/refunds/{id}/approve`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Super Admin only. Starts the gateway refund or releases a manual one |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 REFUND_EXCEEDS, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | refunds, payments, audit_logs, idempotency_keys |
| Business logic | Total refunds checked with the payment locked; gateway call after commit |
| Transaction | Approval and amount check |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND; a RETURN_SHIPPING reimbursement is not counted against the paid-amount limit |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "PROCESSING"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "REFUND_EXCEEDS", "message": "Refund exceeds the amount paid"}
```

### API-A116 Complete manual refund
`POST /api/v1/admin/refunds/{id}/complete`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Record the transfer |
| Authentication | Yes, admin or staff token |
| Authorization | Super Admin only |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reference required; mode MANUAL |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | refunds, payments, return_requests, notifications, audit_logs |
| Business logic | Record the transfer |
| Transaction | Refund, payment and return |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"referenceNumber":"UTR0001"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "COMPLETED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A117 List invoices
`GET /api/v1/admin/invoices`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Invoices and credit notes |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `invoices.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); type: text; from, to: dates; search: number |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | invoices, orders |
| Business logic | Invoices and credit notes |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 123, "number": "INV/26-27/000123", "total": 480.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A118 Download invoice
`GET /api/v1/admin/invoices/{id}/download`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Short-lived link |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `invoices.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 NOT_READY, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | invoices |
| Business logic | Short-lived link |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"url": "https://example.com/signed"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "NOT_READY", "message": "Document is not ready yet"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A181 Record send-back of rejected item
`POST /api/v1/admin/returns/{id}/send-back`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Record that a rejected item was sent back to the customer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | only items with decision REJECTED and not yet sent back; note: required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, return_items, notifications, audit_logs |
| Business logic | Records how each rejected item was returned to the customer (BR-RET-05); the request closes when nothing else is pending |
| Transaction | Items and request status |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"items":[{"orderItemId":15001,"note":"Sent by courier, tracking XY123","sentBackAt":"2026-12-18T08:00:00Z"}]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "CLOSED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A182 Update manual pickup
`POST /api/v1/admin/returns/{id}/pickup-status`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Record progress of a manually arranged pickup |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | return APPROVED or PICKED_UP with pickupMode MANUAL; status: optional, only PICKED_UP; note: required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, notifications, audit_logs |
| Business logic | Adds a note; PICKED_UP moves the return forward. Receiving is recorded with the receive API |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"status":"PICKED_UP","note":"Dealer collected the item"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "PICKED_UP"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A183 Record return shipping reimbursement
`POST /api/v1/admin/returns/{id}/shipping-reimbursement`

| Item | Detail |
|---|---|
| Module | Admin returns, payments and invoices |
| Purpose | Request repayment of courier cost paid by the customer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `returns.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | return has pickupMode MANUAL with CUSTOMER_COURIER; amount above 0; note: required |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, refunds, audit_logs, notifications |
| Business logic | Creates a MANUAL refund of source RETURN_SHIPPING that waits for payee details and Super Admin approval; it is outside the paid-amount limit (BR-RET-06) |
| Transaction | Refund request and audit |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Only one reimbursement that is not FAILED per return |
| Security | Permission checked; change is audit logged |

Request:
```json
{"amount":120.0,"note":"Courier receipt checked"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"refundId": 802, "status": "AWAITING_DETAILS"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
```

## Admin customers and partners

### API-A119 List customers
`GET /api/v1/admin/customers`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Directory |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `customers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: name or mobile; status: text; partnerId: integer |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customers, orders |
| Business logic | Directory |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 101, "fullName": "Kumar S", "mobile": "+919800000001", "orders": 3}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A120 Customer detail
`GET /api/v1/admin/customers/{id}`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Profile, addresses, orders and referrer |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `customers.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customers, customer_addresses, orders, partner_profiles |
| Business logic | Profile, addresses, orders and referrer |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 101, "addresses": [], "referrer": "Ravi"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A121 Block or unblock
`PATCH /api/v1/admin/customers/{id}/status`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Change status |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `customers.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | ACTIVE or BLOCKED; reason required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customers, customer_sessions, audit_logs |
| Business logic | Change status |
| Transaction | Status and session revocation |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"status":"BLOCKED","reason":"Fraud"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "BLOCKED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A122 List partners
`GET /api/v1/admin/partners`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Dealers and mechanics |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); type, status: text; search: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, users, dealerships |
| Business logic | Dealers and mechanics |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 12, "type": "MECHANIC", "status": "PENDING", "name": "Ravi"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A123 Partner detail
`GET /api/v1/admin/partners/{id}`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Profile, referrals and balances |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, users, dealerships, customers, commission_entries |
| Business logic | Profile, referrals and balances |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 12, "referralCode": "MEC0102", "referredCustomers": 25}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A124 Onboard partner
`POST /api/v1/admin/partners`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Create an approved dealer or mechanic with a temporary password |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.create` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | phone, email unique; gstin required for dealer; temporaryPassword at least 8 |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | users, partner_profiles, dealerships, audit_logs |
| Business logic | Create an approved dealer or mechanic with a temporary password |
| Transaction | User, profile and dealership |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Password change forced at first login |

Request:
```json
{"type":"DEALER","name":"Sri Agro","phone":"+919800000003","email":"dealer@example.com","address":"12, Bazaar Street","area":"Melur","pincode":"625106","city":"Madurai","state":"Tamil Nadu","gstin":"<gstin>","temporaryPassword":"<password>"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 12, "referralCode": "DLR045", "status": "ACTIVE"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A125 Update partner
`PATCH /api/v1/admin/partners/{id}`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Edit details and fulfilment settings |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | fulfilment fields for dealers only |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, users, dealerships, audit_logs |
| Business logic | Edit details and fulfilment settings |
| Transaction | All records together |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"isFulfilmentActive":true,"latitude":9.9252,"longitude":78.1198,"city":"Madurai","state":"Tamil Nadu"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 12}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A126 Approve partner
`POST /api/v1/admin/partners/{id}/approve`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Approve and generate the referral code |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, dealerships, audit_logs |
| Business logic | Approve and generate the referral code |
| Transaction | Status and code |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "ACTIVE", "referralCode": "MEC0102"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A127 Reject partner
`POST /api/v1/admin/partners/{id}/reject`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Reject with reason |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reason required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, audit_logs |
| Business logic | Reject with reason |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"reason":"Details not verified"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "REJECTED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A128 Deactivate or reactivate
`PATCH /api/v1/admin/partners/{id}/status`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Stop access and new referrals |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | ACTIVE or DEACTIVATED |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, user_sessions, fulfilments, audit_logs |
| Business logic | Sessions revoked; open assignments listed for reassignment |
| Transaction | Status and sessions |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Commission already earned remains payable |
| Security | Permission checked; change is audit logged |

Request:
```json
{"status":"DEACTIVATED"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "DEACTIVATED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A129 Issue temporary password
`POST /api/v1/admin/partners/{id}/temporary-password`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Reset partner access |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | at least 8 |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | users, user_sessions, audit_logs |
| Business logic | Reset partner access |
| Transaction | Password and sessions |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"temporaryPassword":"<password>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A130 Register dealer pickup
`POST /api/v1/admin/partners/{id}/pickup-location`

| Item | Detail |
|---|---|
| Module | Admin customers and partners |
| Purpose | Register the dealer address in Shiprocket |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `partners.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, dealerships, audit_logs |
| Business logic | Register the dealer address in Shiprocket |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"pickupLocationCode": "DLR-SRIAGRO"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
```

## Admin settlements

### API-A131 Commission entries
`GET /api/v1/admin/commissions`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Ledger |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `commission.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); partnerId: integer; status: text; period: YYYY-MM |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | commission_entries, partner_profiles, orders |
| Business logic | Ledger |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "partnerId": 12, "orderNumber": "ORD-2612-000123", "amount": 10.71, "status": "EARNED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A132 Dealer payables
`GET /api/v1/admin/dealer-payables`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Fulfilment amount ledger |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `dealer_payments.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); partnerId: integer; status: text; period: YYYY-MM |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_payable_entries, fulfilments |
| Business logic | Fulfilment amount ledger |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "fulfilmentId": 3001, "amount": 210.0, "status": "PAYABLE"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A133 Adjust dealer balance
`POST /api/v1/admin/dealer-payables/adjustments`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Add a manual adjustment |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `dealer_payments.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | non-zero; note required |
| Success status | 201 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_payable_entries, audit_logs |
| Business logic | Add a manual adjustment |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Permission checked; change is audit logged |

Request:
```json
{"partnerId":5,"fulfilmentId":3001,"amount":-210.00,"note":"Item returned"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 2}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A134 List payouts
`GET /api/v1/admin/payouts`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Monthly payments |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `commission.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); type, status: text; period: YYYY-MM; partnerId: integer |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts |
| Business logic | Monthly payments |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 31, "partnerId": 12, "type": "COMMISSION", "period": "2026-12", "total": 540.0, "status": "DRAFT"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A135 Payout detail
`GET /api/v1/admin/payouts/{id}`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Entries, payout account and warnings |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `commission.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts, commission_entries, dealer_payable_entries, settlement_accounts, shipments |
| Business logic | Entries, payout account and warnings |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Account number masked unless Super Admin or payment permission |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 31, "entries": [], "warnings": ["COD_REMITTANCE_PENDING"]}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A136 Prepare payouts
`POST /api/v1/admin/payouts`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Build drafts from earned entries of a month |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `commission.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | type: COMMISSION or FULFILMENT; period not in future; partnerIds optional |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts, commission_entries, dealer_payable_entries |
| Business logic | Build drafts from earned entries of a month |
| Transaction | Entries are linked while locked |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Negative balance is carried forward |
| Security | Permission checked; change is audit logged |

Request:
```json
{"type":"COMMISSION","period":"2026-12","partnerIds":[12]}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"created": 1}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A137 Mark payout paid
`POST /api/v1/admin/payouts/{id}/paid`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Record the manual payment |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `commission.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reference required; FULFILMENT entries need a verified dealer invoice (BR-API-05) |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 INVOICE_REQUIRED, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts, commission_entries, dealer_payable_entries, dealer_invoices, audit_logs |
| Business logic | Record the manual payment |
| Transaction | Payout and entries |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | FULFILMENT payouts need the dealer payment approve permission |

Request:
```json
{"referenceNumber":"UTR0002","paidAt":"2027-01-02T06:00:00Z"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "PAID"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "INVOICE_REQUIRED", "message": "A verified dealer invoice is required"}
```

### API-A138 Cancel draft payout
`POST /api/v1/admin/payouts/{id}/cancel`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Release entries |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `commission.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts, commission_entries, dealer_payable_entries |
| Business logic | Release entries |
| Transaction | Payout and entries |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "CANCELLED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-A139 Generate statement
`POST /api/v1/admin/payouts/{id}/statement`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Monthly partner statement PDF |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `commission.update` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts, background_jobs |
| Business logic | Monthly partner statement PDF |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "QUEUED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A140 Dealer invoices
`GET /api/v1/admin/dealer-invoices`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Uploaded invoices |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `dealer_payments.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: text; dealershipId: integer |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_invoices, dealerships |
| Business logic | Uploaded invoices |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Permission checked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 31, "amount": 210.0, "status": "SUBMITTED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-A141 Verify or reject invoice
`POST /api/v1/admin/dealer-invoices/{id}/decision`

| Item | Detail |
|---|---|
| Module | Admin settlements |
| Purpose | Check a dealer invoice |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `dealer_payments.approve` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | VERIFIED needs entries whose sum equals the invoice; REJECTED needs reason |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 AMOUNT_MISMATCH, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_invoices, dealer_payable_entries, audit_logs |
| Business logic | Check a dealer invoice |
| Transaction | Invoice and entries |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Permission checked; change is audit logged |

Request:
```json
{"decision":"VERIFIED","payableEntryIds":[1]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "VERIFIED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "AMOUNT_MISMATCH", "message": "Amounts do not match"}
```

## Admin reports

### API-A142 Overall sales
`GET /api/v1/admin/reports/sales`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Overall sales with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, order_items |
| Business logic | Overall sales with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"date": "2026-12-03", "orders": 12, "sales": 45000.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A143 Product sales
`GET /api/v1/admin/reports/sales-by-product`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Product sales with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | order_items, orders, products |
| Business logic | Product sales with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"productId": 55, "quantity": 40, "sales": 10000.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A144 Category sales
`GET /api/v1/admin/reports/sales-by-category`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Category sales with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | order_items, orders, products, categories |
| Business logic | Category sales with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"categoryId": 3, "sales": 25000.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A145 Customer sales
`GET /api/v1/admin/reports/sales-by-customer`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Customer sales with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, customers |
| Business logic | Customer sales with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"customerId": 101, "orders": 3, "sales": 1500.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A146 Dealer sales (referral and fulfilment)
`GET /api/v1/admin/reports/sales-by-dealer`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Dealer sales (referral and fulfilment) with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, fulfilments, fulfilment_items, partner_profiles |
| Business logic | Dealer sales (referral and fulfilment) with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"partnerId": 5, "referralSales": 180000.0, "fulfilledSales": 24500.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A147 Order report
`GET /api/v1/admin/reports/orders`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Order report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders |
| Business logic | Order report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"orderNumber": "ORD-2612-000123", "status": "DELIVERED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A148 Payment report
`GET /api/v1/admin/reports/payments`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Payment report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | payments, orders |
| Business logic | Payment report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"method": "ONLINE", "amount": 480.0, "status": "PAID"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A149 Inventory report
`GET /api/v1/admin/reports/inventory`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Inventory report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | warehouse_stock, products, dealer_stock |
| Business logic | Inventory report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"sku": "RB-006", "quantity": 40}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A150 Stock movement report
`GET /api/v1/admin/reports/stock-movements`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Stock movement report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | stock_movements |
| Business logic | Stock movement report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"type": "ORDER", "quantityChange": -2}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A151 Shipment report
`GET /api/v1/admin/reports/shipments`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Shipment report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments |
| Business logic | Shipment report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"awb": "AWB000111", "status": "DELIVERED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A152 Revenue summary
`GET /api/v1/admin/reports/revenue`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Revenue summary with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | orders, refunds, shipments |
| Business logic | Revenue summary with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"period": "2026-12", "gross": 45000.0, "refunds": 2000.0, "net": 43000.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A153 Commission report
`GET /api/v1/admin/reports/commission`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Commission report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | commission_entries, partner_profiles |
| Business logic | Commission report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"partnerId": 12, "earned": 540.0, "paid": 0.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A154 Return and refund report
`GET /api/v1/admin/reports/returns-refunds`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Return and refund report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | return_requests, return_items, refunds |
| Business logic | Return and refund report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"returnNumber": "RET-000077", "refund": 200.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A155 Dealer payment report
`GET /api/v1/admin/reports/dealer-payments`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Dealer payment report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; plus relevant id and status filters |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_payable_entries, partner_payouts, dealer_invoices |
| Business logic | Dealer payment report with filters and export |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"partnerId": 5, "payable": 210.0, "paid": 0.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A177 Purchase report
`GET /api/v1/admin/reports/purchases`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Purchase report with filters and export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; supplierId; warehouseId; paymentStatus |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | purchase_orders, purchase_order_items, purchase_receipts, suppliers |
| Business logic | Ordered and received value by supplier and item, with unpaid total |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"supplierId": 4, "orderedAmount": 19100.0, "receivedAmount": 6200.0, "unpaidAmount": 19100.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-A178 Material stock report
`GET /api/v1/admin/reports/material-stock`

| Item | Detail |
|---|---|
| Module | Admin reports |
| Purpose | Material stock and movement report with export |
| Authentication | Yes, admin or staff token |
| Authorization | Permission `reports.read` (Super Admin always) |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); from, to: required dates, at most 366 days; format: json, csv or xlsx; materialId; warehouseId; kind |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 EXPORT_TOO_LARGE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | material_stock, material_movements, materials |
| Business logic | Opening, in, out and closing quantity per material and warehouse; value at standard cost |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 20 per 10 minutes per user |
| Edge cases | Empty result is a success |
| Security | Export needs reports.export and is audit logged; cells guarded against spreadsheet formula injection |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"materialId": 7, "warehouseId": 1, "opening": 150, "in": 100, "out": 19.5, "closing": 230.5}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "EXPORT_TOO_LARGE", "message": "Narrow the filters before exporting"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

## Partner auth and profile

### API-P001 Partner registration
`POST /api/v1/partner/auth/register`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Dealer or mechanic self-registration |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | name, phone, email, address, area, pincode, password (at least 8): required; gstin: required for DEALER; no OTP |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 VALIDATION_FAILED, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | users, partner_profiles, dealerships |
| Business logic | Login is refused until approved |
| Transaction | All records together |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 3 per 10 minutes and 10 per day per mobile; 20 per hour per IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Strict rate limit; error text must not reveal which field exists beyond what is needed |

Request:
```json
{"type":"MECHANIC","name":"Ravi","phone":"+919800000004","email":"ravi@example.com","address":"3, Temple Street","area":"Melur","pincode":"625106","gstin":null,"password":"<password>"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"status": "PENDING"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 409, "code": "DUPLICATE_REQUEST", "message": "This idempotency key was used with a different request"}
```

### API-P002 Partner login
`POST /api/v1/partner/auth/login`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Email or phone with password |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | email or phone, and password |
| Success status | 200 |
| Error status codes | 401 CREDENTIALS_INVALID, 429 LOCKED, 403 NOT_APPROVED, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | users, partner_profiles, user_sessions |
| Business logic | Email or phone with password |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Lockout after repeated failures (to be added) |
| Existing API | POST /api/v1/auth/login. Current response details must be verified against code before change |

Request:
```json
{"email":"ravi@example.com","password":"<password>","rememberMe":false}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"accessToken": "<jwt>", "refreshToken": "<opaque>", "mustChangePassword": false, "user": {"role": "mechanic"}}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "CREDENTIALS_INVALID", "message": "Incorrect credentials"}
{"success": false, "statusCode": 429, "code": "LOCKED", "message": "Temporarily locked after failed attempts"}
{"success": false, "statusCode": 403, "code": "NOT_APPROVED", "message": "Account is waiting for approval"}
```

### API-P003 Refresh
`POST /api/v1/partner/auth/refresh`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Rotate tokens |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | required |
| Success status | 200 |
| Error status codes | 401 SESSION_EXPIRED, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | user_sessions |
| Business logic | Rotate tokens |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Input validated; no sensitive data returned |
| Existing API | POST /api/v1/auth/refresh. Current response details must be verified against code before change |

Request:
```json
{"refreshToken":"<opaque>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"accessToken": "<jwt>", "refreshToken": "<opaque>"}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "SESSION_EXPIRED", "message": "Session or token is no longer valid"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P004 Forgot password
`POST /api/v1/partner/auth/forgot-password`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Start a reset |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | email or phone |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | users, password_reset_requests |
| Business logic | Start a reset |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 3 per 10 minutes and 10 per day per mobile; 20 per hour per IP |
| Edge cases | Delivery needs an email service, which is not yet selected; admin temporary password is the fallback |
| Security | Same response whether the account exists or not |
| Existing API | POST /api/v1/auth/forgot-password. Current response details must be verified against code before change |

Request:
```json
{"email":"ravi@example.com"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
{"success": false, "statusCode": 500, "code": "INTERNAL_ERROR", "message": "Something went wrong"}
```

### API-P005 Reset password
`POST /api/v1/partner/auth/reset-password`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Finish a reset |
| Authentication | No |
| Authorization | None |
| Request headers | Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | at least 8, matching |
| Success status | 200 |
| Error status codes | 401 SESSION_EXPIRED, 422 VALIDATION_FAILED, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | password_reset_requests, users, user_sessions |
| Business logic | Finish a reset |
| Transaction | Password, token and sessions |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Input validated; no sensitive data returned |
| Existing API | POST /api/v1/auth/reset-password. Current response details must be verified against code before change |

Request:
```json
{"token":"<token>","newPassword":"<password>","confirmPassword":"<password>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "SESSION_EXPIRED", "message": "Session or token is no longer valid"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P006 Own account
`GET /api/v1/partner/auth/me`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Account and approval |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | users, partner_profiles |
| Business logic | Account and approval |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |
| Existing API | GET /api/v1/auth/me. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 7, "role": "mechanic", "status": "ACTIVE"}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P007 Change password
`PUT /api/v1/partner/auth/password`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Change or replace a temporary password |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | at least 8, matching |
| Success status | 200 |
| Error status codes | 401 CREDENTIALS_INVALID, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | users, user_sessions |
| Business logic | Change or replace a temporary password |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |
| Existing API | PUT /api/v1/auth/password. Current response details must be verified against code before change |

Request:
```json
{"currentPassword":"<password>","newPassword":"<password>","confirmPassword":"<password>"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "CREDENTIALS_INVALID", "message": "Incorrect credentials"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-P008 Sessions
`GET /api/v1/partner/auth/sessions`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Active sessions |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | user_sessions |
| Business logic | Active sessions |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |
| Existing API | GET /api/v1/auth/sessions. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": "abc"}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P009 Revoke session
`DELETE /api/v1/partner/auth/sessions/{sessionId}`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Revoke one session |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | sessionId: string |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | user_sessions |
| Business logic | Revoke one session |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |
| Existing API | DELETE /api/v1/auth/sessions/{id}. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-P010 Revoke others
`POST /api/v1/partner/auth/sessions/revoke-others`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Sign out elsewhere |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | user_sessions |
| Business logic | Sign out elsewhere |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |
| Existing API | POST /api/v1/auth/sessions/revoke-others. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P011 Logout
`POST /api/v1/partner/auth/logout`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | End session |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | user_sessions |
| Business logic | End session |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |
| Existing API | POST /api/v1/auth/logout. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P012 Dealership
`GET /api/v1/partner/dealerships/{dealerCode}`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Own dealership |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | dealerCode: string |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealerships |
| Business logic | Own dealership |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |
| Existing API | GET /api/v1/dealerships/{dealerCode}. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"dealerCode": "D-001", "tradeName": "Sri Agro"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-P013 Update dealership
`PATCH /api/v1/partner/dealerships/{dealerCode}`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Edit own dealership |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | dealerCode: string |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | existing validator; address change re-registers pickup (proposed) |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealerships, audit_logs |
| Business logic | Edit own dealership |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |
| Existing API | PATCH /api/v1/dealerships/{dealerCode}. Current response details must be verified against code before change |

Request:
```json
{"hubPhone":"+919800000003"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"dealerCode": "D-001"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-P014 Payout account
`GET /api/v1/partner/payout-account`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Own bank or UPI details |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | settlement_accounts |
| Business logic | Own bank or UPI details |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Masked |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 2, "upiId": "ra***@upi"}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P015 Save payout account
`PUT /api/v1/partner/payout-account`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Create or replace details |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | upiId, or accountNumber with ifsc and bankName |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | settlement_accounts, audit_logs |
| Business logic | Create or replace details |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 10 per 15 minutes per account and IP |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Encrypted; current password required (proposed) |
| Existing API | extends /api/v1/settlement-accounts/{id}. Current response details must be verified against code before change |

Request:
```json
{"holderName":"Ravi","upiId":"ravi@upi"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"id": 2}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P016 Sales targets
`GET /api/v1/partner/sales-targets`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Existing feature, unchanged |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | sales_targets |
| Business logic | Existing feature, unchanged |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |
| Existing API | GET /api/v1/sales-targets. Current response details must be verified against code before change |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"period": "2026-12", "targetAmount": 100000.0}]}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P017 Set sales target
`PUT /api/v1/partner/sales-targets/{period}`

| Item | Detail |
|---|---|
| Module | Partner auth and profile |
| Purpose | Existing feature, unchanged |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | period: YYYY-MM |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | existing validator |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | sales_targets |
| Business logic | Existing feature, unchanged |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |
| Existing API | PUT /api/v1/sales-targets/{period}. Current response details must be verified against code before change |

Request:
```json
{"targetAmount":100000}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"period": "2026-12"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

## Partner referral and commission

### API-P018 Partner dashboard
`GET /api/v1/partner/dashboard`

| Item | Detail |
|---|---|
| Module | Partner referral and commission |
| Purpose | Code, referrals, commission and open work |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | None |
| Validation | No input |
| Success status | 200 |
| Error status codes | 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_profiles, customers, commission_entries, fulfilments |
| Business logic | Code, referrals, commission and open work |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"referralCode": "MEC0102", "referredCustomers": 25, "monthPending": 120.0, "monthEarned": 540.0, "openAssignments": 0}}
```

Errors:
```json
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
{"success": false, "statusCode": 429, "code": "RATE_LIMITED", "message": "Too many requests. Try again later"}
```

### API-P019 Referred customers
`GET /api/v1/partner/referrals`

| Item | Detail |
|---|---|
| Module | Partner referral and commission |
| Purpose | Masked list |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4) |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | customers, orders |
| Business logic | Masked list |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Masked contact details only |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"name": "Kumar", "mobileMasked": "+91******0001", "orders": 3}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P020 My commission
`GET /api/v1/partner/commissions`

| Item | Detail |
|---|---|
| Module | Partner referral and commission |
| Purpose | Entries and monthly totals |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); period: YYYY-MM; status: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | commission_entries, orders |
| Business logic | Entries and monthly totals |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"orderNumber": "ORD-2612-000123", "amount": 10.71, "status": "EARNED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P021 My payouts
`GET /api/v1/partner/payouts`

| Item | Detail |
|---|---|
| Module | Partner referral and commission |
| Purpose | Payments and statements |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); type: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts |
| Business logic | Payments and statements |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 31, "period": "2026-12", "total": 540.0, "status": "PAID"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P022 Download statement
`GET /api/v1/partner/payouts/{id}/statement`

| Item | Detail |
|---|---|
| Module | Partner referral and commission |
| Purpose | Statement link |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer, mechanic; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 NOT_READY, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | partner_payouts |
| Business logic | Statement link |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"url": "https://example.com/signed"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "NOT_READY", "message": "Document is not ready yet"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

## Partner dealer operations

### API-P023 My assignments
`GET /api/v1/partner/assignments`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Requests and active work |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, orders |
| Business logic | Requests and active work |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"fulfilmentId": 3001, "orderNumber": "ORD-2612-000123", "status": "REQUESTED", "amount": 210.0}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P024 Assignment detail
`GET /api/v1/partner/assignments/{id}`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Items, amount and delivery details |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, fulfilment_items, order_items, orders, shipments |
| Business logic | Items, amount and delivery details |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Full customer delivery address only after acceptance (BR-API-04); before that only area and pincode (proposed) |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"fulfilmentId": 3001, "items": [{"sku": "RB-006", "quantity": 2}], "amount": 210.0, "deliverTo": {"name": "Kumar S", "pincode": "625001"}, "shipment": null}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-P025 Accept
`POST /api/v1/partner/assignments/{id}/accept`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Accept an assignment |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 409 INSUFFICIENT_STOCK, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, order_item_allocations, warehouse_stock, dealer_stock, stock_movements, dealer_payable_entries |
| Business logic | Company stock released; dealer stock reduced; reported stock must cover the quantity |
| Transaction | All stock and ledger changes |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Withdrawn by admin meanwhile: INVALID_STATE |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "ACCEPTED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 409, "code": "INSUFFICIENT_STOCK", "message": "Not enough stock for this change"}
```

### API-P026 Reject
`POST /api/v1/partner/assignments/{id}/reject`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Decline with reason |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | reason required |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | fulfilments, audit_logs |
| Business logic | Decline with reason |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Request:
```json
{"reason":"No stock"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "REJECTED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-P027 Mark packed
`POST /api/v1/partner/assignments/{id}/packed`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Parcel ready for pickup |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 INVALID_STATE, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, shipment_events |
| Business logic | Needs a created shipment |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"status": "PACKED"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "INVALID_STATE", "message": "Not allowed in the current status"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

### API-P028 Shipping label
`GET /api/v1/partner/assignments/{id}/label`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Label for the parcel |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | id: positive integer |
| Query parameters | None |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 409 NOT_READY, 503 PROVIDER_DOWN, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | shipments, fulfilments |
| Business logic | Label for the parcel |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Unknown or foreign id returns NOT_FOUND |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"url": "https://example.com/label"}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 409, "code": "NOT_READY", "message": "Document is not ready yet"}
{"success": false, "statusCode": 503, "code": "PROVIDER_DOWN", "message": "An external service is unavailable. Try again"}
```

### API-P029 My stock
`GET /api/v1/partner/stock`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Own stock with products |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); search: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_stock, products |
| Business logic | Own stock with products |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"productId": 55, "sku": "RB-006", "quantity": 25}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P030 Update stock
`PUT /api/v1/partner/stock`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Report current quantities |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | 1-200 lines; quantity 0 or more |
| Success status | 200 |
| Error status codes | 404 NOT_FOUND, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_stock, stock_movements |
| Business logic | Report current quantities |
| Transaction | All lines together |
| Idempotency | No key |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"items":[{"productId":55,"quantity":25}]}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": {"updated": 1}}
```

Errors:
```json
{"success": false, "statusCode": 404, "code": "NOT_FOUND", "message": "Record not found"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-P031 My fulfilment amounts
`GET /api/v1/partner/payables`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Ledger |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); period: YYYY-MM; status: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_payable_entries |
| Business logic | Ledger |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 1, "fulfilmentId": 3001, "amount": 210.0, "status": "PAYABLE"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P032 Upload invoice file
`POST /api/v1/partner/uploads`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | PDF or image |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: multipart/form-data; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | multipart/form-data: file, purpose=DEALER_INVOICE |
| Validation | PDF, JPEG or PNG up to 5 MB |
| Success status | 201 |
| Error status codes | 422 FILE_INVALID, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | File storage only |
| Business logic | PDF or image |
| Transaction | Single write |
| Idempotency | No key |
| Rate limit (proposed) | 20 per hour per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Private storage; content type checked |

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"fileKey": "dinv/tmp/abc.pdf"}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "FILE_INVALID", "message": "File type or size is not allowed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
```

### API-P033 My invoices
`GET /api/v1/partner/invoices`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Uploaded invoices |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | page, limit (A.4); status: text |
| Request body | None |
| Validation | Path and query values are type checked |
| Success status | 200 |
| Error status codes | 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_invoices |
| Business logic | Uploaded invoices |
| Transaction | None (read only) |
| Idempotency | Safe |
| Rate limit (proposed) | 120 per minute per user or IP |
| Edge cases | Empty result is a success |
| Security | Ownership enforced from the token |

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": [{"id": 31, "number": "SA/101", "status": "VERIFIED"}], "meta": {"page": 1, "limit": 20, "total": 1, "totalPages": 1}}
```

Errors:
```json
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 401, "code": "UNAUTHENTICATED", "message": "Authentication is required or has expired"}
{"success": false, "statusCode": 403, "code": "FORBIDDEN", "message": "You do not have permission for this action"}
```

### API-P034 Submit invoice
`POST /api/v1/partner/invoices`

| Item | Detail |
|---|---|
| Module | Partner dealer operations |
| Purpose | Send an invoice to the company |
| Authentication | Yes, partner access token |
| Authorization | Role: dealer; own records only; partner status ACTIVE |
| Request headers | Authorization: Bearer <token>; Content-Type: application/json; Idempotency-Key: <unique per user action>; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | number unique per dealer; amount above 0; own upload |
| Success status | 201 |
| Error status codes | 409 ALREADY_EXISTS, 422 FILE_INVALID, 422 VALIDATION_FAILED, 401 UNAUTHENTICATED, 403 FORBIDDEN, 409 DUPLICATE_REQUEST, 429 RATE_LIMITED, 500 INTERNAL_ERROR |
| Database dependencies | dealer_invoices |
| Business logic | Send an invoice to the company |
| Transaction | Single write |
| Idempotency | Idempotency-Key required |
| Rate limit (proposed) | 60 per minute per user |
| Edge cases | Repeated or concurrent requests are validated against current state |
| Security | Ownership enforced from the token |

Request:
```json
{"invoiceNumber":"SA/101","invoiceDate":"2026-12-05","amount":210.00,"fileKey":"dinv/tmp/abc.pdf"}
```

Success:
```json
{"success": true, "statusCode": 201, "message": "Success", "data": {"id": 31, "status": "SUBMITTED"}}
```

Errors:
```json
{"success": false, "statusCode": 409, "code": "ALREADY_EXISTS", "message": "A record with these values already exists"}
{"success": false, "statusCode": 422, "code": "FILE_INVALID", "message": "File type or size is not allowed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
```

## Webhooks

### API-W001 Razorpay webhook
`POST /api/v1/webhooks/razorpay`

| Item | Detail |
|---|---|
| Module | Webhooks |
| Purpose | Payment and refund events |
| Authentication | Provider signature or token |
| Authorization | Verified provider only |
| Request headers | Content-Type: application/json; Provider signature or token header; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | raw body signature check before parsing |
| Success status | 200 |
| Error status codes | 400 SIGNATURE_INVALID, 422 VALIDATION_FAILED, 500 INTERNAL_ERROR |
| Database dependencies | webhook_events, payments, orders, refunds, order_status_history, background_jobs |
| Business logic | Store, acknowledge quickly, process once; unknown events ignored |
| Transaction | Apply with the order locked |
| Idempotency | Webhook event key |
| Rate limit (proposed) | No user limit; provider verification and body size limit |
| Edge cases | Duplicate, delayed or out of order events |
| Security | Signature secret; verify amount and order id |

Request:
```json
{"event":"payment.captured","payload":{}}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 400, "code": "SIGNATURE_INVALID", "message": "Signature verification failed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 500, "code": "INTERNAL_ERROR", "message": "Something went wrong"}
```

### API-W002 Courier webhook
`POST /api/v1/webhooks/courier`

| Item | Detail |
|---|---|
| Module | Webhooks |
| Purpose | Shiprocket tracking events. Path avoids the provider name |
| Authentication | Provider signature or token |
| Authorization | Verified provider only |
| Request headers | Content-Type: application/json; Provider signature or token header; X-Request-Id: <optional> |
| Path parameters | None |
| Query parameters | None |
| Request body | JSON, see below |
| Validation | shared token header check |
| Success status | 200 |
| Error status codes | 400 SIGNATURE_INVALID, 422 VALIDATION_FAILED, 500 INTERNAL_ERROR |
| Database dependencies | webhook_events, shipments, shipment_events, orders, commission_entries, dealer_payable_entries, notifications |
| Business logic | Map provider status; never move a shipment backwards; delivery starts return window and earns ledgers |
| Transaction | Shipment and ledger effects |
| Idempotency | Webhook event key |
| Rate limit (proposed) | No user limit; provider verification and body size limit |
| Edge cases | Unknown AWB is stored and flagged; a lost or damaged status, if the provider sends one, sets LOST or DAMAGED for admin decision (to verify) |
| Security | Confirm authentication options in current provider documentation |

Request:
```json
{"awb":"AWB000111","current_status":"DELIVERED"}
```

Success:
```json
{"success": true, "statusCode": 200, "message": "Success", "data": null}
```

Errors:
```json
{"success": false, "statusCode": 400, "code": "SIGNATURE_INVALID", "message": "Signature verification failed"}
{"success": false, "statusCode": 422, "code": "VALIDATION_FAILED", "message": "Validation failed", "errors": [{"field": "quantity", "message": "Must be at least 1"}]}
{"success": false, "statusCode": 500, "code": "INTERNAL_ERROR", "message": "Something went wrong"}
```

## C. Confirmed, proposed, pending, risks, future
- **Confirmed:** business rules in document 03, including BR-API-01 to BR-API-05
- **Proposed:** field names, status values and limits in this document (approved as design at P5-01, to be verified at implementation)
- **Pending:** OQ-02 SMS provider; OQ-03 CA tax rules (including credit notes for reduced refunds and GST on purchases); email service for partner password reset
- **Risks:** provider request and response formats must be checked against current Razorpay, Shiprocket and Firebase documentation; contracts marked existing were summarised from routes and validators and need field-level verification
- **Future:** bulk product import, partner push notifications, customer support tickets
