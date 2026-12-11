# Live QA Execution & Multi-AI Handoff Tracker (`QA_PROGRESS_TRACKER.md`)

> **Instructions for Every AI Tool:** Read [AI_QA_PLAYBOOK.md](./AI_QA_PLAYBOOK.md) first, check **Current Handoff Snapshot** below, **first verify any pending pushed commits on Live Render (`https://vels-agro-1.onrender.com/`) if listed**, then execute the next pending localhost work, clean up `QA-*` test rows, and update this file **before** your session ends or switches AI tools.

---

## Current Handoff Snapshot

| Field | Value |
|---|---|
| **Last AI Tool / Model** | Antigravity (`gemini-4-neon-medium`) |
| **Last Updated** | `2026-12-11` |
| **Pending Live Render Verification (Since Last Push)** | **`Pending User Push`** — Verify `/categories/list`, `/categories/sub`, and `/categories/brands` theme-matched GSAP animated pagination (`Per page 4/8/12/24`, `< Prev` / `Next >` / pill track, Light/Dark/Mobile `390×844`, plus `/categories/brands` Matrix paging) on `https://vels-agro-1.onrender.com/` right after user runs `git push origin main`! (Earlier commits `d800381`–`c4bba3f` already live-verified clean). |
| **Target Environment Last Used** | Live Render Production (Safe Smoke) + Local (`http://localhost:5173` + `http://localhost:5000` + `DB-vels`) |
| **Automated Baseline Status** | `npm test`: **536/536 PASS** (`45` suites) · `tsc --noEmit` + `vite build`: **PASS (`112` modules)** · Live Render & Local 3-Layer QA: **PASS (0 errors)** |
| **Next Resume Point** | Push docs update (`AI_QA_PLAYBOOK.md`, `NEXT_AI_PROMPT.md`, `QA_PROGRESS_TRACKER.md`); all core 460 QA batches are `HUMAN-PASS` / `AUTO-PASS` — ready for next feature module (**Shiprocket / Customers / Dashboard KPIs / Reviews / Dealers**) |
| **Disposable `QA-*` Data Leftover?** | `None (Verified 0 QALIVE coupons on Render; 0 QA test rows locally)` |
| **Open Blockers / Human Decisions** | 1. Cold-start latency note on Render free/starter tier: initial catalog fetches took `6.0s–7.4s` on wake-up (0 errors, 200 OK).<br>2. Unwired admin modules (`Customers`, `Dashboard KPIs`, `Analytics`, `Reviews`, `Dealers`, `Shiprocket`) remain future implementation scope. |

---

## Batch-by-Batch Progress Matrix (460 Cases Total)

Legend: `PENDING` · `AUTO-PASS` (automated suite) · `HUMAN-PASS` (3-Layer Human Visual + DevTools + Live Persistence verified) · `FAIL` / `BUG-LOGGED` · `BLOCKED`

| Batch ID | Suite File | Case Range | Count | Automated Coverage | Human-Style Browser Status | Last Tested By / Notes |
|---|---|---|---|---|---|---|
| **01-A** | `01-admin-auth-team-rbac.md` | `TC-AUTH-001`–`025` | 25 | `GroupA` + `portalAuth.test.js` | `HUMAN-PASS` | Verified login blank/invalid email validation + clean login hydration |
| **01-B** | `01-admin-auth-team-rbac.md` | `TC-AUTH-026`–`051` | 26 | `GroupB` + `portalSettings.test.js` | `HUMAN-PASS` | Verified Account Sessions (`07-settings-account-sessions.png`), Custom Role create -> `label.st-perm-toggle` -> `Discard` -> `Save` -> `F5` reload -> delete |
| **02-A** | `02-catalog-brands-categories-products.md` | `TC-CAT-001`–`036` | 36 | `GroupC` + `brandApi`/`categoryApi` | `HUMAN-PASS` | Category modal Escape/Cancel reset & live Dark theme Catalog visual (`04-dark-catalog-desktop.png`, 0 broken imgs) clean |
| **02-B** | `02-catalog-brands-categories-products.md` | `TC-CAT-037`–`072` | 36 | `GroupD` + `productApi.test.js` | `HUMAN-PASS` | Verified sticky `.pi-hero` `/products/item/1`, specs & 1:1 gallery (`11-product-item-detail.png`) + Live Render catalog images |
| **03-A** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-001`–`035` | 35 | `GroupE` + `GroupF` + `bannerApi` | `HUMAN-PASS` | Verified Banners UI (`12-banners-overview.png`) + **Live Render Coupons CRUD** (`live-render-coupons.png`, `QALIVE2978` created/toggled/deleted cleanly) |
| **03-B** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-036`–`075` | 40 | `GroupF` + `orderInvoiceApi` | `HUMAN-PASS` | Desktop Drawer, GST Modal, Payments Tab, `.btn-inv-server` HTML + **Live Render `/orders/all` & `/orders/payments`** (`live-render-desktop-orders.png`) clean |
| **04-A** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-001`–`044` | 44 | `devDefaultOtp`/`emailOtp`/`customerAccount` | `HUMAN-PASS` | Live Register -> SMS OTP -> 2-step Refresh rotation -> old token `401` + rate limit `429` + Logout + Swagger `/api/docs` OTP Switcher (`06-swagger-otp-switcher.png`) |
| **04-B** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-045`–`090` | 46 | `storefrontCartCouponApi`/`orderInvoiceApi` | `HUMAN-PASS` | Cart/Addresses/Razorpay HMAC webhooks & out-of-order rejection verified against live `DB-vels` |
| **05-A** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-001`–`048` | 48 | `GroupG_All43DesktopRoutesAndDarkTheme` | `AUTO-PASS` | All 43 desktop routes 0 overflow/errors; Dark Catalog screenshot visually verified |
| **05-B** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-049`–`084` | 36 | `GroupG_MobileResponsiveAndModals` + Bugs #1-#11 | `HUMAN-PASS` | Fixed `BUG-003`–`BUG-005` on `390×844` mobile & **verified live on Render (`live-render-mobile-390.png`: pillWidth 388, 5 bottom tabs, `overflowX: false`)** |
| **06-A** | `06-security-validation-rate-limit.md` | `TC-SEC-001`–`040` | 40 | `securityAudit`/`apiMatrix`/`validators` | `AUTO-PASS` | `105/105` unauth `401` + Zod fuzzing + CORS/Helmet pass (`536/536`) + **Live Render `/api/v1/admin/orders` unauth `401` verified** |
| **07-A** | `07-production-resilience-concurrency-edge.md` | `TC-RES-001`–`028` | 28 | `orderService` + Live `DB-vels` Concurrency | `HUMAN-PASS` | Last-stock race (`[201,422]`, stock=0), Coupon race (`BUG-001` fixed -> `[201,422]`), Razorpay idempotency, 30-burst pool (`187ms`) PASS |
| **07-B** | `07-production-resilience-concurrency-edge.md` | `TC-RES-029`–`048` | 20 | Live Upload Guards + E2E Roundtrip | `HUMAN-PASS` | `300KB->413`, SVG/spoofed-PNG/100px rejected; Live Order->Advance->`F5` Deep-Link (`BUG-002` verified live on Render too!) -> Cancel Stock Restore -> Public Track PASS |

---

## Defect & Observation Log (Update Immediately on Failure)

| Bug ID | Case ID | Severity | Environment | Symptom & Exact Error / Screenshot Path | Suspect `file:line` | Status (`OPEN` / `FIXED`) |
|---|---|---|---|---|---|---|
| **BUG-001** | `TC-RES-004` | **Critical** | Local API + Live `DB-vels` MySQL | Concurrent coupon checkouts (`usageLimitTotal=1`) both returned `201` due to `appliedCoupon.usageLimit`/`perUserLimit` mismatch + `REPEATABLE READ` snapshot hiding concurrent redemptions from plain `count()` | `node/src/services/orderService.js:445-483` | **`FIXED`** (Verified live `[201,422]` + `536/536` `npm test`) |
| **BUG-002** | `TC-RES-044` | **Medium** | Local & Live Render Admin SPA | Navigating directly or pressing `F5` on `/orders/all/<id>` fired `cn()` before `syncOrdersFromApi()` finished, flashing `"That order isn't in the book any more"` | `frontend/src/features/orders/orders.ts` (`pendingDeepLinkOrderId`) | **`FIXED`** (Verified live on Render `/orders/all/so-agro-1090`) |
| **BUG-003** | `TC-UI-066` | Minor (UI) | Mobile `390×844` (Local & Render) | Top active subtab dark pill (`All orders`) clipped text on scrollable `390px` track | `frontend/src/main.ts` (`Hc()` explicit `width`/`height` from `scrollWidth`) | **`FIXED`** (Verified live in `live-render-mobile-390.png`) |
| **BUG-004** | `TC-UI-066` | Minor (UI) | Mobile `390×844` (Local & Render) | Page `h1` bottom line clipped slightly on narrow wrap | `frontend/src/main.css` (`@media (width <= 760px)` `.head__title` / `.word`) | **`FIXED`** (Verified live in `live-render-mobile-390.png`) |
| **BUG-005** | `TC-UI-066` | Minor (UI) | Mobile `390×844` (Local & Render) | Bottom mobile navigation rail squeezed 9 module links + `More` causing overlapping labels | `frontend/src/main.css` + `frontend/src/main.ts` (`Uu` `More` menu + 5 bottom tabs) | **`FIXED`** (Verified live in `live-render-mobile-390.png`) |

*(All 5 discovered bugs resolved and verified on both localhost and live Render production.)*

---

## AI Session Handoff History

1. **`2026-12-11` — Antigravity:** Created modular `test-cases/00`–`07` (`460` scenarios), `AI_QA_PLAYBOOK.md`, `NEXT_AI_PROMPT.md`, and `QA_PROGRESS_TRACKER.md`.
2. **`2026-12-11` — Antigravity (Live Concurrency + E2E QA):** Executed `07-A`, `07-B`, `03-B`, `02-A` Dark & `04-B`; caught & fixed **`BUG-001`** (`orderService.js`) and **`BUG-002`** (`orders.ts`); logged **`BUG-003`–`BUG-005`**.
3. **`2026-12-11` — Antigravity (Mobile Fixes + `01-B` / `04-A`):** Fixed **`BUG-003`–`BUG-005`** in `main.ts` + `main.css`; verified `01-B`, `04-A`, `536/536` `npm test`, `tsc --noEmit` + `vite build`.
4. **`2026-12-11` — Antigravity (Live Render Gate Rule + Live Verification + `01-A`/`02-B`/`03-A`):** Added **Live Render Verify-Before-Next-Work Gate** rule to `AI_QA_PLAYBOOK.md`, `NEXT_AI_PROMPT.md`, and `QA_PROGRESS_TRACKER.md`. Verified pushed commits (`d800381`–`c4bba3f`) live on `https://vels-agro-1.onrender.com/` & `https://vels-agro.onrender.com/` (`LIVE-API-Smoke`, `LIVE-Coupons-CRUD`, `LIVE-BUG002-Reload`, `LIVE-BUG003/004/005-Mobile` all PASS, `0` console/page/5xx errors); completed `01-A`, `02-B`, `03-A` local visual spot-checks cleanly.
