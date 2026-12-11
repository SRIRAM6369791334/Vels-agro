# Live QA Execution & Multi-AI Handoff Tracker (`QA_PROGRESS_TRACKER.md`)

> **Instructions for Every AI Tool:** Read [AI_QA_PLAYBOOK.md](./AI_QA_PLAYBOOK.md) first, check **Current Handoff Snapshot** below, execute the next `PENDING` (or `OPEN` bug fix + re-test) batch, clean up `QA-*` test rows, and update this file **before** your session ends or switches AI tools.

---

## Current Handoff Snapshot

| Field | Value |
|---|---|
| **Last AI Tool / Model** | Antigravity (`gemini-4-neon-medium`) |
| **Last Updated** | `2026-12-11` |
| **Target Environment Last Used** | Local (`http://localhost:5173` + `http://localhost:5000` + Live `DB-vels` MySQL + Headless Chrome Playwright) |
| **Automated Baseline Status** | `npm test`: **536/536 PASS** (`45` suites) · `tsc --noEmit` + `vite build`: **PASS (`112` modules)** · Live DB Concurrency + 3-Layer Visual/Mobile/Team/Swagger QA: **PASS (0 errors)** |
| **Next Resume Point** | **Stage & Push all fixes (`BUG-001`–`BUG-005`) to `main`**, then optionally run `01-A` / `02-B` / `03-A` Slow-3G chaos visual spot-checks OR start building new Admin modules (`Shiprocket` / `Customers` / `Dashboard KPIs` / `Reviews` / `Dealers`) |
| **Disposable `QA-*` Data Leftover?** | `None (Verified 0 QA Roles, 0 QA-RES products, 0 QARACE coupons, 0 +9170 test customers)` |
| **Open Blockers / Human Decisions** | 1. Push verified bug fixes (`orderService.js`, `orders.ts`, `main.ts`, `main.css`) & `test-cases/` updates (`git push origin main`).<br>2. Unwired admin modules (`Customers`, `Dashboard KPIs`, `Analytics`, `Reviews`, `Dealers`, `Shiprocket`) remain future implementation scope. |

---

## Batch-by-Batch Progress Matrix (460 Cases Total)

Legend: `PENDING` · `AUTO-PASS` (automated suite) · `HUMAN-PASS` (3-Layer Human Visual + DevTools + Live DB Persistence verified) · `FAIL` / `BUG-LOGGED` · `BLOCKED`

| Batch ID | Suite File | Case Range | Count | Automated Coverage | Human-Style Browser Status | Last Tested By / Notes |
|---|---|---|---|---|---|---|
| **01-A** | `01-admin-auth-team-rbac.md` | `TC-AUTH-001`–`025` | 25 | `GroupA` + `portalAuth.test.js` | `AUTO-PASS` | Ready for optional Slow-3G / Lockout UI visual spot-check |
| **01-B** | `01-admin-auth-team-rbac.md` | `TC-AUTH-026`–`051` | 26 | `GroupB` + `portalSettings.test.js` | `HUMAN-PASS` | Verified Account Sessions (`07-settings-account-sessions.png`), Custom Role create -> matrix `label.st-perm-toggle` -> `Discard` -> `Save` -> `F5` reload persistence -> Clean delete |
| **02-A** | `02-catalog-brands-categories-products.md` | `TC-CAT-001`–`036` | 36 | `GroupC` + `brandApi`/`categoryApi` | `HUMAN-PASS` | Category modal Escape/Cancel reset & live Dark theme Catalog visual (`04-dark-catalog-desktop.png`, 0 broken imgs) clean |
| **02-B** | `02-catalog-brands-categories-products.md` | `TC-CAT-037`–`072` | 36 | `GroupD` + `productApi.test.js` | `AUTO-PASS` | Direct Products, 1:1 Gallery & Stock Ledger; check long Tamil/Unicode wrapping if desired |
| **03-A** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-001`–`035` | 35 | `GroupE` + `GroupF` + `bannerApi` | `AUTO-PASS` | Banners strict/Auto-Fit & Live Coupons `.promo-switch` passed Playwright |
| **03-B** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-036`–`075` | 40 | `GroupF` + `orderInvoiceApi` | `HUMAN-PASS` | Desktop Drawer (`01-live-order-drawer-desktop.png`), GST Modal (`02-gst-invoice-modal.png`), Payments Tab (`03-orders-payments-tab.png`) & `.btn-inv-server` HTML clean |
| **04-A** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-001`–`044` | 44 | `devDefaultOtp`/`emailOtp`/`customerAccount` | `HUMAN-PASS` | Verified live Register -> SMS OTP -> 2-step Refresh rotation -> old token `401` + rate limit `429` + Logout + Swagger `/api/docs` OTP Switcher (`06-swagger-otp-switcher.png`) |
| **04-B** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-045`–`090` | 46 | `storefrontCartCouponApi`/`orderInvoiceApi` | `HUMAN-PASS` | Cart/Addresses/Razorpay HMAC webhooks & out-of-order rejection verified against live `DB-vels` |
| **05-A** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-001`–`048` | 48 | `GroupG_All43DesktopRoutesAndDarkTheme` | `AUTO-PASS` | All 43 desktop routes 0 overflow/errors; Dark Catalog screenshot visually verified |
| **05-B** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-049`–`084` | 36 | `GroupG_MobileResponsiveAndModals` + Bugs #1-#11 | `HUMAN-PASS` | Fixed `BUG-003`, `BUG-004`, `BUG-005` on `390×844` mobile! Verified crisp top pill (`pillWidth: 388 >= activeTabWidth: 78.875`), clean `h1`, 5 spacious bottom tabs + working `More` menu (`09-orders-mobile-390-fixed.png`) |
| **06-A** | `06-security-validation-rate-limit.md` | `TC-SEC-001`–`040` | 40 | `securityAudit`/`apiMatrix`/`validators` | `AUTO-PASS` | `105/105` unauth `401` + Zod fuzzing + CORS/Helmet pass (`536/536`) |
| **07-A** | `07-production-resilience-concurrency-edge.md` | `TC-RES-001`–`028` | 28 | `orderService` + Live `DB-vels` Concurrency | `HUMAN-PASS` | `TC-RES-001/002` last-stock race (`[201,422]`, stock=0), `TC-RES-004` coupon race (`BUG-001` fixed -> `[201,422]`), Razorpay idempotency (`TC-RES-013..019`), 30-burst pool (`187ms`) ALL PASS |
| **07-B** | `07-production-resilience-concurrency-edge.md` | `TC-RES-029`–`048` | 20 | Live Upload Guards + E2E Roundtrip | `HUMAN-PASS` | `300KB->413`, SVG/spoofed-PNG/100px rejected; Live Order->Advance->`F5` Deep-Link (`BUG-002` fixed)->GST HTML->Mark Paid->Cancel Stock Restore (`3->4`)->Public Track PASS |

---

## Defect & Observation Log (Update Immediately on Failure)

| Bug ID | Case ID | Severity | Environment | Symptom & Exact Error / Screenshot Path | Suspect `file:line` | Status (`OPEN` / `FIXED`) |
|---|---|---|---|---|---|---|
| **BUG-001** | `TC-RES-004` | **Critical** | Local API + Live `DB-vels` MySQL | Concurrent coupon checkouts (`usageLimitTotal=1`) both returned `201` due to `appliedCoupon.usageLimit`/`perUserLimit` mismatch + `REPEATABLE READ` snapshot hiding concurrent redemptions from plain `count()` | `node/src/services/orderService.js:445-483` | **`FIXED`** (Verified live `[201,422]` + `536/536` `npm test`) |
| **BUG-002** | `TC-RES-044` | **Medium** | Local Admin SPA + Vite | Navigating directly or pressing `F5` on `/orders/all/api-<id>` fired `cn()` before `syncOrdersFromApi()` finished, flashing `"That order isn't in the book any more"` and clearing URL | `frontend/src/features/orders/orders.ts` (`pendingDeepLinkOrderId`) | **`FIXED`** (Verified live `F5` reload + `vite build`) |
| **BUG-003** | `TC-UI-066` | Minor (UI) | Mobile `390×844` | Top active subtab dark pill (`All orders`) clipped text `"All o..."` on scrollable `390px` track because `.tabs__pill` used `inset: 0` (`clientWidth`) while `Hc()` used `scrollWidth` | `frontend/src/main.ts` (`Hc()` explicit `width`/`height` from `scrollWidth`) | **`FIXED`** (Verified visually in `09-orders-mobile-390-fixed.png`) |
| **BUG-004** | `TC-UI-066` | Minor (UI) | Mobile `390×844` | Page `h1` `"All Machinery & Spares Orders"` bottom line `"Orders"` clipped slightly by `.word { overflow: hidden; margin-bottom: -0.1em }` on narrow wrap | `frontend/src/main.css` (`@media (width <= 760px)` `.head__title` / `.word`) | **`FIXED`** (Verified visually in `09-orders-mobile-390-fixed.png`) |
| **BUG-005** | `TC-UI-066` | Minor (UI) | Mobile `390×844` | Bottom mobile navigation rail squeezed 9 module links + `More` causing overlapping labels (`DashboardCategoriesProducts...`) | `frontend/src/main.css` + `frontend/src/main.ts` (`Uu` mobile `More` menu + 5-item bottom bar) | **`FIXED`** (Verified visually in `09-orders-mobile-390-fixed.png`) |

*(All 5 discovered bugs resolved and re-verified clean with zero regressions.)*

---

## AI Session Handoff History

1. **`2026-12-11` — Antigravity:** Created modular `test-cases/00`–`07` (`460` scenarios), `AI_QA_PLAYBOOK.md`, `NEXT_AI_PROMPT.md`, and `QA_PROGRESS_TRACKER.md`.
2. **`2026-12-11` — Antigravity (Live Concurrency + E2E QA):** Executed `07-A`, `07-B`, `03-B`, `02-A` Dark & `04-B`; caught & fixed **`BUG-001`** (`orderService.js`) and **`BUG-002`** (`orders.ts`); logged **`BUG-003`–`BUG-005`** on `390×844` mobile.
3. **`2026-12-11` — Antigravity (Mobile Fixes + `01-B` / `04-A` Resumed QA):** Fixed **`BUG-003`–`BUG-005`** in `main.ts` + `main.css`; re-verified cleanly in `09-orders-mobile-390-fixed.png`; executed `01-B` (Sessions + Custom Role create -> `Discard` -> `Save` -> `F5` -> delete) & `04-A` (Swagger `/api/docs` OTP Switcher + Customer Refresh rotation + Logout); re-verified `536/536` `npm test`, `tsc --noEmit` + `vite build`, and `0` leftover DB rows.
