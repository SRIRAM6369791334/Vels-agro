# Customer API: Production Setup

Date: 2026-12-04. Covers the customer login, register, my account and address APIs (API-C002 to C016) and push sending.

## 1. Not ready for production yet

| Item | Effect |
|---|---|
| No real SMS provider (OQ-02) | OTP login does not work in production |
| Partner onboarding not built | No active referral codes |
| Open order check on account deletion is a placeholder | Must be added with the orders module |
| Tested only on local MariaDB 10.4 | Test again on MySQL 8.0 or above |
| Admin and partner APIs | Not changed by this hardening (document 17, section 3) |
| Rate limit counters are in memory | One server instance only; more instances need a shared store |
| Independent review | Pending |

## 2. Environment variables

| Variable | Value |
|---|---|
| NODE_ENV | production |
| CUSTOMER_JWT_SECRET | Random, at least 32 characters, different from every other secret |
| OTP_HASH_SECRET | Random, at least 32 characters, different from every other secret |
| SMS_PROVIDER | Real provider once chosen (`console` is refused in production) |
| TRUST_PROXY | Number of proxies in front of the server, usually 1; empty if none |
| CUSTOMER_RATE_LIMIT_PER_MINUTE | 600 per IP (proposed starting value) |
| OTP_DAILY_CEILING | 2000 OTP requests per 24 hours (proposed; set from expected traffic) |
| FCM_SERVICE_ACCOUNT_FILE | Full path of the Firebase service account JSON file |
| SWAGGER_ENABLED | false. Swagger page `/api/docs` is on outside production and off in production unless true |

Generate each secret separately:

```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Replace every sample secret and password of `.env.example` with new values on the real server. At start in production the server prints a warning for each unsafe or missing customer setting.

## 3. Database

1. Take a backup.
2. `npm run migrate:prisma`
3. `npm run migrate`

On an empty database keep this order.

## 4. HTTPS

The Node server speaks plain HTTP. Put it behind a proxy or hosting platform that provides TLS 1.2 or later and refuses plain HTTP, and do not expose the Node port to the internet.

## 5. Protection in place

| Area | Behaviour |
|---|---|
| Tokens | Signed JWT (JWS, HS256) with own secret, issuer `vels-api`, audience `vels-customer-app`, session checked on every request |
| OTP | Stored as keyed hash; 5 minutes; 5 attempts; limits per mobile, per IP and a daily ceiling |
| Rate limits | 600 per minute per IP; 120 reads and 60 writes per minute per signed in customer; stricter limits on login; 429 carries Retry-After |
| Requests | Unknown fields rejected; JSON body limit 100 KB |
| Responses | `X-Request-Id`, `Cache-Control: no-store`, security headers |
| Logs | Request id, method, path, status, time and customer id; no bodies, OTPs or tokens |
| Health | In production no database name or error text |

## 6. Push notifications (FCM)

1. Create a Firebase project and register the Android app. The mobile developer needs `google-services.json`.
2. In Firebase project settings, service accounts, generate a private key. Store the file on the server outside the repository, readable only by the server user. Never send it in chat or commit it.
3. Set `FCM_SERVICE_ACCOUNT_FILE`.
4. The app registers its token with `PUT /api/v1/customer/devices`. Send the customer bearer token and JSON `{"pushToken":"<FCM registration token>"}`. Repeat after login and token refresh. Logout deactivates devices linked to that session even if the app omits pushToken.

Use a server service account from the mobile app's Firebase project. The server also accepts `FCM_SERVICE_ACCOUNT_JSON`. Keep credentials out of client builds and version control.

Successful OTP login and registration create account alerts. Apply migration `20261222000100_mobile_push_session` before deploying. The first device registration for that session within 15 minutes claims the unread greeting for one push attempt to that token. Fetch `GET /api/v1/customer/notifications` on sign-in. Session refresh does not send a welcome alert. Order creation, cancellation, status changes, payment results and return requests appear in the same inbox. Push delivery depends on registered devices and notification preferences.
5. Test: `npm run push:test -- <customerId> "Title" "Message"`

Backend modules send with `sendToCustomer(customerId, { title, body, data })` from `src/services/pushService.js`. Nothing calls it yet: orders, offers and notification APIs are not built. A device is turned off only when Firebase answers `UNREGISTERED`. Unavailable errors are retried up to three times; quota errors are not retried, and a persistent retry job is not built.

To confirm with the mobile developer: the current Firebase reference prefers a Firebase installation id (`fid`) over the registration `token` used here.

The sending code was tested with a simulated Firebase only. No real message has been sent.
