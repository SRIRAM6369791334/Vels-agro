# 17. API Security Architecture

Status: **Phase 5 approved by the owner (P5-01). Independent review pending. Not finalized.**
Date: 2026-12-03

Companion documents: 15-api-inventory.md, 16-api-contracts.md (section A holds the common request and response behaviour), 14-database-security-strategy.md.

No implementation code is part of this phase. Findings about the current code come from reading it; nothing was run or tested.

## 1. Confirmed requirements
- HTTPS only
- Customer login by mobile OTP only; login compulsory; mobile number not editable
- OTP valid 5 minutes with resend and attempt limits; SMS sending must follow TRAI DLT rules
- Partners use passwords; self-registration needs admin approval; no OTP verification
- Staff access by role and permission; only Super Admin is fixed; only Super Admin approves refunds
- Audit logs for money, stock and status changes
- Bank and UPI details encrypted
- Order, invoice and payment records are never deleted
- Separate admin and partner sign-in paths; customer access 15 minutes with 30 day refresh, partner access 30 minutes with refresh, admin 8 hours (BR-API-01, 02)
- Dealers see the full delivery address only after accepting; dealer payout needs a verified dealer invoice (BR-API-04, 05)

## 2. Proposed technical decisions

### 2.1 Identity separation
| | Customer | Partner | Admin and staff |
|---|---|---|---|
| Namespace | `/api/v1/customer` | `/api/v1/partner` | `/api/v1/admin` |
| Credential | OTP | Email or phone and password | Email and password |
| Session store | customer_sessions | user_sessions (existing) | sessions (existing) |
| Signing secret | Own | Own | Own |

Each token carries its audience and session id. Every request checks signature, expiry, audience, that the session is not revoked and that the account is still active.

### 2.2 Token lifetime and renewal
| Token | Lifetime | Renewal and revocation |
|---|---|---|
| Customer access | 15 minutes | Refresh |
| Customer refresh | 30 days sliding | Rotated on each use; reuse revokes the session |
| Partner access | 30 minutes (BR-API-02; the example configuration has 8 hours) | Refresh |
| Partner refresh | 1 day, or 30 days with remember-me (example configuration) | Rotated; revoked on password change or deactivation |
| Admin | 8 hours (current code) | Log in again; revocable |
| Registration | 15 minutes, single use | None |

The Android app keeps tokens in Keystore-backed encrypted storage. The web clients currently manage their own tokens; moving refresh tokens to secure HTTP-only cookies is a future enhancement that needs CSRF protection when done.

### 2.3 OTP protection
- 6 digits from a secure random source; stored only as a keyed hash
- Resend after 30 seconds; at most 3 sends per 10 minutes and 10 per day per mobile; 20 per hour per IP
- 5 wrong attempts invalidate the OTP; a new OTP invalidates the previous one
- A daily total SMS ceiling with an alert, against SMS flooding cost
- No fixed test OTP in production; the OTP never appears in logs or responses

### 2.4 Passwords
Minimum 8 characters, hashed with bcrypt. Lockout after repeated failures for partner login as well as admin login. Temporary passwords must be changed at first login.

### 2.5 Authorization
1. Authentication, then permission or role, then record ownership, then state check.
2. Customer and partner queries take the owner id from the token, never from the request.
3. A record belonging to someone else answers `NOT_FOUND`.
4. A new endpoint is denied unless it declares its access rule.
5. Refund approval, refund completion and full payee details are Super Admin only.
6. Dealers see customer delivery details only for their own accepted assignments. Mechanics see masked referral details only.

New permission codes needed by the contracts follow the existing admin `module.action` form. The final list is reconciled with the seeded permissions at implementation (document 08).

### 2.6 Input and output protection
- Schema validation of path, query and body; unknown body fields rejected, which blocks setting protected fields such as price, status or owner
- All amounts, discounts, tax and shipping calculated on the server
- Parameterised queries or Prisma only; sort and filter names from an allow list
- Page content and review text sanitised; web clients escape output
- JSON body limit 1 MB (current code allows 10 MB); files only through upload endpoints
- Responses contain only listed fields; dealer amounts, cost data and secrets are never sent to customers
- Report exports guard cells against spreadsheet formula injection

### 2.7 Files
Type checked from content; 5 MB limit; random names; images re-encoded; SVG rejected; dealer invoices, return photos, invoices and statements stay private and are served by links that expire in 5 minutes.

### 2.8 Rate limiting
Limits per endpoint class are listed in each contract. In summary:

| Class | Limit (proposed starting values) |
|---|---|
| OTP and registration | 3 per 10 minutes and 10 per day per mobile; 20 per hour per IP |
| Login, password, payee | 10 per 15 minutes per account and IP |
| Read | 120 per minute per user or IP |
| Write | 60 per minute per user |
| Upload | 20 per hour per user |
| Reports | 20 per 10 minutes per user |
| Webhooks | Outside user limits; verification and body size limit |

Responses with 429 carry `Retry-After`. With more than one server instance the counters need a shared store.

### 2.9 Transport and browser rules
- TLS 1.2 or later; HTTP redirected or refused; HSTS
- CORS allow list of the two web applications in every deployed environment
- The proxy setting must be configured so that the real client IP is used for limits and logs
- Security headers kept (Helmet)

### 2.10 Webhooks
1. Read the raw body and verify the provider signature or token before parsing into business data.
2. Reject on failure; do not reveal why.
3. Store the event key; a duplicate is acknowledged and ignored.
4. Check order id, amount and currency against our records.
5. Apply with the order locked; never move a state backwards.
6. Acknowledge quickly; slow work goes to a background job.
7. Reconciliation jobs catch events that never arrived.

The exact signature and header mechanisms of Razorpay and Shiprocket must be confirmed in their current documentation.

### 2.11 Money and stock safety
- Idempotency keys on actions that create money or stock effects (marked in the contracts)
- Row locks on stock, coupon use, refund totals and payout preparation
- Total refunds never exceed the amount paid
- Provider calls are never made inside an open database transaction

### 2.12 Logging, audit and monitoring
- Request id on every request; structured logs
- Never logged: tokens, OTPs, passwords, bank or UPI details, signatures, full authentication bodies
- Audit log: actor, action, record, old and new values, IP, time, for money, stock, status, permission, setting changes, exports and payee views
- Alerts: repeated login or OTP failures, webhook signature failures, failed refunds, payment mismatch, job backlog, SMS volume
- Error responses never include stack traces, SQL or provider secrets

### 2.13 Network failure and retry
| Situation | Behaviour |
|---|---|
| App loses the response to place order | Retry with the same idempotency key returns the same order |
| Payment done but app closed | Webhook completes the order; app reads status on return |
| Payment after auto cancellation | Late payment refund is created |
| Shiprocket down at checkout | Fallback shipping charge |
| Shiprocket down at shipment creation | `PROVIDER_DOWN`; admin retries; no partial shipment |
| Provider succeeded but local save failed | Reconciliation by our reference |
| SMS or push provider down | OTP returns `PROVIDER_DOWN`; push is retried by a job |

### 2.14 Compatibility
Additive changes within `/api/v1`; a minimum app version setting forces old apps to update; enum values may grow.

## 3. Changes required in the current code (for the implementation phase, with approval)
| Finding (from code reading) | Effect | Proposed change |
|---|---|---|
| Portal auth router is mounted first on `/api/v1/auth` | Admin and staff calls to `/me`, `/sessions` and `/logout` are likely rejected (RSK-06) | Separate `/admin/auth` and `/partner/auth`; update both web clients together |
| Admin and partner tokens share a signing secret | Weak separation | Separate secrets and audience check |
| One global limit by IP on all `/api/v1` (default 100 per 15 minutes) | Mobile users behind a shared carrier IP and provider webhooks can be blocked | Limits by class as in 2.8; webhooks excluded |
| Allowed CORS headers are only Content-Type, Authorization, X-Requested-With | Web calls with `Idempotency-Key` or `X-Request-Id` would be blocked | Extend the list |
| Any origin is accepted outside production mode | A wrongly configured server is open | Allow list wherever deployed |
| JSON parser runs for all routes with a 10 MB limit | Raw body for webhook signatures is lost; large payloads accepted | Raw body on webhook routes; lower limit |
| Health endpoint returns database name and error text | Information leak | Return status only |
| Two response helpers and two validation status codes | Inconsistent clients | One envelope (document 16, A.3) |
| No lockout seen in partner login | Password guessing | Add lockout |

## 4. Pending requirements
| Item | Needed from |
|---|---|
| OQ-02 SMS OTP provider and DLT registration | Owner |
| OQ-03 CA confirmation on invoicing and tax | Owner and CA |
| Email service for partner password reset | Owner |
| Hosting platform, domain, certificate, key custody | Owner |
| Confirmation of rate limit values after load expectations are known | Owner |

## 5. Identified risks
- Partner phone and email are not verified, so false registrations rely on admin approval
- SMS flooding can create cost even with limits
- One OTP factor: whoever controls the mobile number controls the account, including after a number is reassigned
- A Super Admin account is a single high value target; two-factor login is not in the first release
- Super Admin only refund approval can delay refunds when that person is unavailable
- Provider behaviour assumed here is not yet verified against provider documentation

## 6. Future enhancements
Two-factor login for admin; HTTP-only cookie sessions for web; app integrity check on Android; certificate pinning; web application firewall; automated dependency and security scanning.
