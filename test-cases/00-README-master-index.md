# Vels Agro Platform — Master QA Test-Case Index (`test-cases/`)

> **Total Documented Scenarios:** **460** granular test cases across **7** domain-scoped test suites.
> **Codebase Grounding:** Every endpoint, HTTP status code, Zod validation boundary, error code, Prisma constraint, and Admin SPA selector in `01`–`07` is verified directly against `node/src/`, `node/tests/`, and `frontend/src/`.

---

## Start Here (Multi-AI Handoff & Human-Style QA Protocol)

- **[AI_QA_PLAYBOOK.md](./AI_QA_PLAYBOOK.md)** — Universal testing instructions for **any AI tool** (Antigravity, Claude Code, Codex, Cursor, Windsurf): 3-Layer Human Verification (Visual Eyes + DevTools Spy + `F5` Persistence), Local vs Production safety rules, Playwright vs Browser decision guide, Chaos checks, and Token-Reset Handoff rules.
- **[QA_PROGRESS_TRACKER.md](./QA_PROGRESS_TRACKER.md)** — Live checkpoint matrix across all 460 cases so the next AI tool resumes cleanly from the exact next pending batch after a token/quota reset without repeating finished work.
- **[NEXT_AI_PROMPT.md](./NEXT_AI_PROMPT.md)** — Ready-to-copy starter prompts for resuming localhost QA, live read-only smoke checks, or bug fixes in any new AI session.

---

## Master Suite Index

| # | File | Scope | Case ID Range | Cases | Surface / Suites |
|---|---|---|---|---:|---|
| **01** | [01-admin-auth-team-rbac.md](./01-admin-auth-team-rbac.md) | Admin/Staff Unified Login, Brute-force Lockout & synced countdown, Profile & Sessions revoke, Staff Users CRUD/reset/toggle, Custom Roles & CRUD Permission Matrix, Audit Logs & Login Attempts, Portal Auth rotation, Dealerships & AES-256-GCM Settlement Accounts | `TC-AUTH-001` – `TC-AUTH-051` | **51** | Admin UI + Node API (`portalAuth.test.js`, `portalSettings.test.js`, `apiMatrixAndRbac.test.js`) |
| **02** | [02-catalog-brands-categories-products.md](./02-catalog-brands-categories-products.md) | Brands CRUD, 1:1 logo & Compatibility Matrix, 409 delete guard; Categories CRUD, brand cascade, accent color, Grid/List & `/categories/sub?parent=`; Sub-Categories CRUD & View Products drawer; Direct Products CRUD, SKU uppercase, `sellingPrice <= mrp`, specs max 30, 1:1 Gallery max 8, Stock Adjust ledger, sticky `/products/item/:id`, `/products/batches`, Public storefront filtering & binary image streaming (`ETag`, `Cache-Control`) | `TC-CAT-001` – `TC-CAT-072` | **72** | Admin UI + Node API (`brandApi.test.js`, `categoryApi.test.js`, `productApi.test.js`) |
| **03** | [03-banners-coupons-orders-invoices.md](./03-banners-coupons-orders-invoices.md) | Promotional Banners (`HOME`/`PROMO`/`MOBILE_CAROUSEL`/`CATEGORY_HEADER`) CRUD, strict `1200×400` 3:1 validation + Auto-Fit crop, Deep-Link Builder & Quick-Picks; Live Admin Coupons CRUD (`/api/v1/admin/coupons`, `.promo-switch`) & validation; Live Admin Orders, Payments & GST Invoices (`/orders/all`, `/orders/payments`, transitions, stock restore on cancel, `updateAdminOrderPayment`, GST Invoice HTML, public tracking) | `TC-ORD-001` – `TC-ORD-075` | **75** | Admin UI + Node API (`bannerApi.test.js`, `storefrontCartCouponApi.test.js`, `orderInvoiceApi.test.js`) |
| **04** | [04-customer-app-otp-cart-checkout.md](./04-customer-app-otp-cart-checkout.md) | Customer Register/Login with Phone OTP & Email OTP channel switcher (Indian mobile validation, Email OTP providers `console`/`smtp`/`resend`/`brevo`/`gas`/`gmail_api`/`emailjs`, cooldown/expiry/attempts, terms & referral checks), Refresh token rotation & Logout, Profile & Account Deletion, FCM Device tokens & HTTP v1 Push, Addresses (36 States/UTs, single default, IDOR 404), Wishlist, Cart & Stock checks, Checkout Quote, Order Placement, Razorpay Signature Verification & Webhook Idempotency, Public Order Tracking | `TC-CUST-001` – `TC-CUST-090` | **90** | Customer & Public API + Swagger (`devDefaultOtp.test.js`, `emailOtp.test.js`, `customerAccount.test.js`, `customerSecurityPush.test.js`, `storefrontCartCouponApi.test.js`, `orderInvoiceApi.test.js`, `customerSwagger.test.js`) |
| **05** | [05-admin-spa-routes-responsive-e2e.md](./05-admin-spa-routes-responsive-e2e.md) | All 43 Admin SPA routes Desktop (`1366×820`), Auth & Alias routing, Light/Dark theme persistence, Sidebar rail collapse, Command Finder (`⌘K`), Modal width/scroll integrity, Mobile (`390×844`) responsive checks (9 spot routes + Category/Product modals), plus Google Sheet Regression Bugs #1–#11 | `TC-UI-001` – `TC-UI-084` | **84** | Playwright Admin SPA (`playwright_full_admin_qa.mjs`) |
| **06** | [06-security-validation-rate-limit.md](./06-security-validation-rate-limit.md) | Global deny-by-default auth gate (`105` routes), JWT verification (`alg: none`, expiry, cross-audience, logout revocation), Ownership/IDOR (`403`/`404`), Mass Assignment (`strictObject`/`.strict()`), Zod validation boundaries, Rate Limiting (`429`), CORS whitelist, Helmet CSP/headers, Razorpay HMAC webhook security, Swagger & `/api/health` | `TC-SEC-001` – `TC-SEC-040` | **40** | Security & Fuzzing Suites (`securityAudit.test.js`, `apiMatrixAndRbac.test.js`, `validatorsComprehensive.test.js`, `unitFunctions.test.js`, `edgeAndContractCoverage.test.js`, `fullSwagger.test.js`) |
| **07** | [07-production-resilience-concurrency-edge.md](./07-production-resilience-concurrency-edge.md) | Inventory & coupon race conditions (`FOR UPDATE` / atomic `updateMany`), Razorpay webhook/verify idempotency, DB pool/503 health degradation, graceful `SIGTERM` shutdown, external timeouts (`AbortSignal.timeout`), corrupt/SVG/OOM upload guards, and live Customer-to-Admin E2E order roundtrip | `TC-RES-001` – `TC-RES-048` | **48** | Concurrency, Infra & Live Roundtrip (`orderService.js`, `server.js`, `app.js`, `mailService.js`, `razorpayService.js`, `pushService.js`, `categoryImage.js`, `bannerImage.js`) |
| **TOTAL** | **All 7 Suites (`01`–`07`)** | **Full End-to-End Platform & Production Resilience Coverage** | **`TC-AUTH` – `TC-RES`** | **460** | **Node Test Runner + Playwright E2E + Live Concurrency Matrix** |

---

## How to Run Automated Suites

### 1. Node Backend Unit, Integration, RBAC & Security Suite (`npm test`)

Runs all `*.test.js` files under `node/tests/` using Node's native test runner (`node --test tests/*.test.js`). These tests use in-memory Prisma/MySQL mocks and local ephemeral HTTP listeners so they require no live database.

```powershell
cd "e:\dashborad clone\node"
npm test
```

Targeted suite scripts defined in `node/package.json`:

```powershell
cd "e:\dashborad clone\node"
npm run test:auth       # node --test tests/portalAuth.test.js
npm run test:settings   # node --test tests/portalSettings.test.js
npm run test:portal     # portalAuth + portalSettings
npm run test:customer   # customerAccount + customerSecurityPush + customerSwagger
```

Individual test files can also be executed directly:

```powershell
cd "e:\dashborad clone\node"
node --test tests/devDefaultOtp.test.js tests/emailOtp.test.js tests/storefrontCartCouponApi.test.js tests/orderInvoiceApi.test.js
```

### 2. Playwright Full Admin SPA E2E Suite (`playwright_full_admin_qa.mjs`)

Exercises `GroupA` (Auth Guard & Login), `GroupB` (Team RBAC Matrix), `GroupC` (Brands/Categories/Sub-Categories CRUD & Image Validation), `GroupD` (Products CRUD, List View, Modal Scroll, Sticky Item Detail), `GroupE` (Banners Strict vs Auto-Fit), `GroupF` (Live Coupons CRUD & Orders/Payments Wiring), and `GroupG` (All 43 Desktop `1366×820` Routes + Dark Theme + 9 Mobile `390×844` Routes + Mobile Modal Overflow).

**Prerequisites:**
1. Local Express API running (`cd "e:\dashborad clone\node"; npm start` or `npm run dev` on port `5000`, connected to MySQL with seeded admin & catalog data).
2. Local Vite Admin Frontend running (`cd "e:\dashborad clone\frontend"; npm run dev` on port `5173`).

```powershell
cd "e:\dashborad clone\node"
node tests/playwright_full_admin_qa.mjs
```

**Optional Environment Overrides:**
- `QA_BASE_URL` — defaults to `http://localhost:5173`
- `ADMIN_EMAIL` — defaults to `admin@velsagro.com`
- `ADMIN_PASSWORD` — defaults to `SuperAdmin@123`
- `PW_BUNDLED=1` — launch Playwright's bundled Chromium instead of system `channel: 'chrome'`

### 3. Additional Load & Chaos Scripts (Optional)

Defined in `node/package.json` for manual stress/benchmark verification against a running local server:

```powershell
cd "e:\dashborad clone\node"
npm run test:api            # node src/scripts/test_apis.js
npm run test:playwright     # node tests/playwright_api_chaos.cjs
npm run test:benchmark:all  # node tests/benchmark_all_apis.cjs
npm run test:stress         # node tests/stress_100_logins.cjs
```
