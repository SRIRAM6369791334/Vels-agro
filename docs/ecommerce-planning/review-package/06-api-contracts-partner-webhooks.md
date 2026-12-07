# API contracts: partner and webhooks

Part of the review package. Source documents are copied unchanged except one neutralised example code.


---

<!-- Source: 16-api-contracts.md -->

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
