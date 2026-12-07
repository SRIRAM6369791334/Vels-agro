# API contracts: customer

Part of the review package. Source documents are copied unchanged except one neutralised example code.


---

<!-- Source: 16-api-contracts.md -->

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
