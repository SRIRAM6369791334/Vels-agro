# Live QA Execution & Multi-AI Handoff Tracker (`QA_PROGRESS_TRACKER.md`)

> **Instructions for Every AI Tool:** Read [AI_QA_PLAYBOOK.md](./AI_QA_PLAYBOOK.md) first, check **Current Handoff Snapshot** below, execute the next `PENDING` (or `OPEN` bug fix + re-test) batch, clean up `QA-*` test rows, and update this file **before** your session ends or switches AI tools.

---

## Current Handoff Snapshot

| Field | Value |
|---|---|
| **Last AI Tool / Model** | Antigravity (`gemini-4-neon-medium`) |
| **Last Updated** | `2026-12-11` |
| **Target Environment Last Used** | Local (`http://localhost:5173` + `http://localhost:5000` + Live `DB-vels` MySQL + Headless Chrome Playwright) |
| **Automated Baseline Status** | `npm test`: **536/536 PASS** (`45` suites) · Live DB Concurrency + Roundtrip QA: **PASS (0 pageErrors / consoleErrors / 5xx)** · `vite build`: **PASS (`1.98s`)** |
| **Next Resume Point** | Fix **`BUG-003`, `BUG-004`, `BUG-005`** (Mobile `390×844` top pill, header line clip & bottom nav label overlap), OR run **`01-B` / `04-A`** interactive Swagger/Staff browser chaos checks |
| **Disposable `QA-*` Data Leftover?** | `None (Verified 0 QA-RES products, 0 QARACE coupons, 0 +91700 test customers)` |
| **Open Blockers / Human Decisions** | 1. Stage & commit fixes in `node/src/services/orderService.js` + `frontend/src/features/orders/orders.ts` + `test-cases/` before `git push origin main`.<br>2. Unwired admin modules (`Customers`, `Dashboard KPIs`, `Analytics`, `Reviews`, `Dealers`, `Shiprocket`) remain future implementation scope. |

---

## Batch-by-Batch Progress Matrix (460 Cases Total)

Legend: `PENDING` · `AUTO-PASS` (automated suite) · `HUMAN-PASS` (3-Layer Human Visual + DevTools + Live DB Persistence verified) · `FAIL` / `BUG-LOGGED` · `BLOCKED`

| Batch ID | Suite File | Case Range | Count | Automated Coverage | Human-Style Browser Status | Last Tested By / Notes |
|---|---|---|---|---|---|---|
| **01-A** | `01-admin-auth-team-rbac.md` | `TC-AUTH-001`–`025` | 25 | `GroupA` + `portalAuth.test.js` | `AUTO-PASS` | Ready for Slow-3G / Lockout UI visual check |
| **01-B** | `01-admin-auth-team-rbac.md` | `TC-AUTH-026`–`051` | 26 | `GroupB` + `portalSettings.test.js` | `AUTO-PASS` | Verify Staff invite/reset/toggle & Portal IFSC via live browser |
| **02-A** | `02-catalog-brands-categories-products.md` | `TC-CAT-001`–`036` | 36 | `GroupC` + `brandApi`/`categoryApi` | `HUMAN-PASS` | Category modal Escape/Cancel reset & live Dark theme Catalog visual (`04-dark-catalog-desktop.png`, 0 broken imgs) clean |
| **02-B** | `02-catalog-brands-categories-products.md` | `TC-CAT-037`–`072` | 36 | `GroupD` + `productApi.test.js` | `AUTO-PASS` | Direct Products, 1:1 Gallery & Stock Ledger; check long Tamil/Unicode wrapping |
| **03-A** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-001`–`035` | 35 | `GroupE` + `GroupF` + `bannerApi` | `AUTO-PASS` | Banners strict/Auto-Fit & Live Coupons `.promo-switch` passed Playwright |
| **03-B** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-036`–`075` | 40 | `GroupF` + `orderInvoiceApi` | `HUMAN-PASS` | Desktop Drawer (`01-live-order-drawer-desktop.png`), GST Modal (`02-gst-invoice-modal.png`), Payments Tab (`03-orders-payments-tab.png`) & `.btn-inv-server` HTML clean! Note `BUG-003..005` on Mobile `390×844` (`05-orders-mobile-390.png`) |
| **04-A** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-001`–`044` | 44 | `devDefaultOtp`/`emailOtp`/`customerAccount` | `AUTO-PASS` | SMS OTP registration + address + cart verified live against `DB-vels`; Swagger interactive check optional |
| **04-B** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-045`–`090` | 46 | `storefrontCartCouponApi`/`orderInvoiceApi` | `HUMAN-PASS` | Cart/Addresses/Razorpay HMAC webhooks & out-of-order rejection verified against live `DB-vels` |
| **05-A** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-001`–`048` | 48 | `GroupG_All43DesktopRoutesAndDarkTheme` | `AUTO-PASS` | All 43 desktop routes 0 overflow/errors; Dark Catalog screenshot visually verified |
| **05-B** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-049`–`084` | 36 | `GroupG_MobileResponsiveAndModals` + Bugs #1-#11 | `BUG-LOGGED` | `scrollWidth <= innerWidth` passed, **BUT visual AI screenshot (`05-orders-mobile-390.png`) found `BUG-003`, `BUG-004`, `BUG-005` on `390×844` mobile header/tabs/bottom nav!** |
| **06-A** | `06-security-validation-rate-limit.md` | `TC-SEC-001`–`040` | 40 | `securityAudit`/`apiMatrix`/`validators` | `AUTO-PASS` | `105/105` unauth `401` + Zod fuzzing + CORS/Helmet pass (`536/536`) |
| **07-A** | `07-production-resilience-concurrency-edge.md` | `TC-RES-001`–`028` | 28 | `orderService` + Live `DB-vels` Concurrency | `HUMAN-PASS` | `TC-RES-001/002` last-stock race (`[201,422]`, stock=0), `TC-RES-004` coupon race (`BUG-001` fixed -> `[201,422]`), Razorpay idempotency (`TC-RES-013..019`), 30-burst pool (`187ms`) ALL PASS |
| **07-B** | `07-production-resilience-concurrency-edge.md` | `TC-RES-029`–`048` | 20 | Live Upload Guards + E2E Roundtrip | `HUMAN-PASS` | `300KB->413`, SVG/spoofed-PNG/100px rejected; Live Order->Advance->`F5` Deep-Link (`BUG-002` fixed)->GST HTML->Mark Paid->Cancel Stock Restore (`3->4`)->Public Track PASS |

---

## Defect & Observation Log (Update Immediately on Failure)

| Bug ID | Case ID | Severity | Environment | Symptom & Exact Error / Screenshot Path | Suspect `file:line` | Status (`OPEN` / `FIXED`) |
|---|---|---|---|---|---|---|
| **BUG-001** | `TC-RES-004` | **Critical** | Local API + Live `DB-vels` MySQL | Concurrent coupon checkouts (`usageLimitTotal=1`) both returned `201` due to `appliedCoupon.usageLimit`/`perUserLimit` mismatch (schema uses `usageLimitTotal`/`usageLimitPerCustomer`) + `REPEATABLE READ` snapshot hiding concurrent redemptions from plain `count()` | `node/src/services/orderService.js:445-483` | **`FIXED`** (Verified live `[201,422]` + `536/536` `npm test`) |
| **BUG-002** | `TC-RES-044` | **Medium** | Local Admin SPA + Vite | Navigating directly or pressing `F5` on `/orders/all/api-<id>` fired `cn()` before `syncOrdersFromApi()` finished, flashing `"That order isn't in the book any more"` and clearing URL | `frontend/src/features/orders/orders.ts` (`pendingDeepLinkOrderId`) | **`FIXED`** (Verified live `F5` reload + `vite build`) |
| **BUG-003** | `TC-UI-066` | Minor (UI) | Mobile `390×844` | Top active subtab dark pill (`All orders`) clips text `"All o..."` on narrow `390px` viewport (`scratch/qa_screenshots/05-orders-mobile-390.png`) | `frontend/src/main.css` (`.tabs` / `.tab` mobile pill styling) | **`OPEN`** |
| **BUG-004** | `TC-UI-066` | Minor (UI) | Mobile `390×844` | Page `h1` `"All Machinery & Spares Orders"` bottom line `"Orders"` is slightly clipped by container/button margin on `390px` (`05-orders-mobile-390.png`) | `frontend/src/features/orders/orders.ts` / `main.css` (`.head__title`) | **`OPEN`** |
| **BUG-005** | `TC-UI-066` | Minor (UI) | Mobile `390×844` | Bottom mobile navigation rail item labels (`DashboardCategoriesProductsOrdersWarehouses...`) overlap horizontally at `390px` (`05-orders-mobile-390.png`) | `frontend/src/main.css` (`.rail` / `.nav__item` mobile bottom bar) | **`OPEN`** |

---

## AI Session Handoff History

1. **`2026-12-11` — Antigravity:** Created modular `test-cases/00`–`07` (`460` scenarios), `AI_QA_PLAYBOOK.md`, `NEXT_AI_PROMPT.md`, and `QA_PROGRESS_TRACKER.md`.
2. **`2026-12-11` — Antigravity (Live QA Run):** Executed live `DB-vels` concurrency (`TC-RES-001/002/004`), Razorpay webhook idempotency (`TC-RES-013..019`), upload/OOM guards (`TC-RES-035..041`), 30-burst pool (`187ms`), and full Customer-to-Admin 3-Layer Playwright roundtrip + visual screenshots. Caught and fixed **`BUG-001`** (Critical coupon concurrency bug in `orderService.js`) and **`BUG-002`** (Order drawer `F5` deep-link bug in `orders.ts`); logged **`BUG-003`–`BUG-005`** (Mobile `390×844` CSS polish). Re-verified `536/536` `npm test`, `tsc --noEmit` + `vite build`, and confirmed `0` leftover `QA-*` DB rows.
