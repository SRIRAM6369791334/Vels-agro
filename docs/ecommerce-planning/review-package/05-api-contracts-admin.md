# API contracts: admin

Part of the review package. Source documents are copied unchanged except one neutralised example code.


---

<!-- Source: 16-api-contracts.md -->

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
{"success": true, "statusCode": 200, "message": "Success", "data": {"pickupLocationCode": "SAMPLE-CBE"}}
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
