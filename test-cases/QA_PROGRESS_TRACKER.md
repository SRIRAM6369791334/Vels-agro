# Live QA Execution & Multi-AI Handoff Tracker (`QA_PROGRESS_TRACKER.md`)

> **Instructions for Every AI Tool:** Read [AI_QA_PLAYBOOK.md](./AI_QA_PLAYBOOK.md) first, check **Current Handoff Snapshot** below, execute the next `PENDING` (or `FAIL` re-test) batch, clean up `QA-*` test rows, and update this file **before** your session ends or switches AI tools.

---

## Current Handoff Snapshot

| Field | Value |
|---|---|
| **Last AI Tool / Model** | Antigravity (Coordinator + QA Suite Setup) |
| **Last Updated** | `2026-12-11` |
| **Target Environment Last Used** | Local (`http://localhost:5173` + `http://localhost:5000` + Mock/In-Memory `npm test`) |
| **Automated Baseline Status** | `npm test`: **536/536 PASS** (`45` suites) · `playwright_full_admin_qa.mjs`: **8/8 Groups PASS** · `vite build`: **PASS** |
| **Next Resume Point** | **Batch `01-B`** (Human Visual/Chaos Exploration on Auth & Team RBAC) **OR** **Batch `07-A`** (Live MySQL Concurrency & Full Order Roundtrip Verification) |
| **Disposable `QA-*` Data Leftover?** | `None (Clean)` |
| **Open Blockers / Human Decisions** | 1. Push commit `d800381` + `test-cases/` when ready (`git push origin main`).<br>2. Unwired admin modules (`Customers`, `Dashboard KPIs`, `Analytics`, `Reviews`, `Dealers`, `Shiprocket`) are pending future implementation. |

---

## Batch-by-Batch Progress Matrix (460 Cases Total)

Legend: `PENDING` (not run manually/live yet) · `AUTO-PASS` (covered by automated suite, ready for human-style visual/chaos check) · `HUMAN-PASS` (verified via AI Browser / Human-style Playwright 3-Layer audit) · `FAIL` (bug logged below) · `BLOCKED`

| Batch ID | Suite File | Case Range | Count | Automated Coverage | Human-Style Browser Status | Last Tested By / Notes |
|---|---|---|---|---|---|---|
| **01-A** | `01-admin-auth-team-rbac.md` | `TC-AUTH-001`–`025` | 25 | `GroupA` + `portalAuth.test.js` | `AUTO-PASS` | Ready for Slow-3G / Lockout UI visual check |
| **01-B** | `01-admin-auth-team-rbac.md` | `TC-AUTH-026`–`051` | 26 | `GroupB` + `portalSettings.test.js` | `AUTO-PASS` | Verify Staff invite/reset/toggle & Portal IFSC via live browser |
| **02-A** | `02-catalog-brands-categories-products.md` | `TC-CAT-001`–`036` | 36 | `GroupC` + `brandApi`/`categoryApi` | `AUTO-PASS` | Brand/Cat/Sub CRUD + Matrix checked; do visual Dark Mode spot check |
| **02-B** | `02-catalog-brands-categories-products.md` | `TC-CAT-037`–`072` | 36 | `GroupD` + `productApi.test.js` | `AUTO-PASS` | Direct Products, 1:1 Gallery & Stock Ledger; check long Tamil/Unicode wrapping |
| **03-A** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-001`–`035` | 35 | `GroupE` + `GroupF` + `bannerApi` | `AUTO-PASS` | Banners strict/Auto-Fit & Live Coupons `.promo-switch` passed Playwright |
| **03-B** | `03-banners-coupons-orders-invoices.md` | `TC-ORD-036`–`075` | 40 | `GroupF` (partial) + `orderInvoiceApi` | `PENDING` | Live Orders transition (`PACKED->SHIPPED->DELIVERED`) + `#btn-inv-server` HTML visual check needed |
| **04-A** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-001`–`044` | 44 | `devDefaultOtp`/`emailOtp`/`customerAccount` | `AUTO-PASS` | Swagger `/api/docs` OTP switcher interactive browser check recommended |
| **04-B** | `04-customer-app-otp-cart-checkout.md` | `TC-CUST-045`–`090` | 46 | `storefrontCartCouponApi`/`orderInvoiceApi` | `AUTO-PASS` | Cart/Addresses/Razorpay verified on mocks; pair with `07-A`/`07-B` live DB check |
| **05-A** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-001`–`048` | 48 | `GroupG_All43DesktopRoutesAndDarkTheme` | `AUTO-PASS` | All 43 desktop routes 0 overflow/errors; visual AI screenshot review pending |
| **05-B** | `05-admin-spa-routes-responsive-e2e.md` | `TC-UI-049`–`084` | 36 | `GroupG_MobileResponsiveAndModals` + Bugs #1-#11 | `AUTO-PASS` | 9 mobile views + Light/Dark + Finder; test modal escape/Back-nav chaos |
| **06-A** | `06-security-validation-rate-limit.md` | `TC-SEC-001`–`040` | 40 | `securityAudit`/`apiMatrix`/`validators` | `AUTO-PASS` | `105/105` unauth `401` + Zod fuzzing + CORS/Helmet pass |
| **07-A** | `07-production-resilience-concurrency-edge.md` | `TC-RES-001`–`028` | 28 | Partial (`orderService` unit checks) | `PENDING` | **Priority:** Live MySQL `Promise.all` last-stock & webhook race test |
| **07-B** | `07-production-resilience-concurrency-edge.md` | `TC-RES-029`–`048` | 20 | `bannerImage`/`categoryImage` unit checks | `PENDING` | **Priority:** Live Order->Admin Transition->Cancel Stock Restore->GST HTML UI roundtrip |

---

## Defect & Observation Log (Update Immediately on Failure)

| Bug ID | Case ID | Severity | Environment | Symptom & Exact Error / Screenshot Path | Suspect `file:line` | Status (`OPEN` / `FIXED`) |
|---|---|---|---|---|---|---|
| *(None yet — ready for next AI QA run)* | — | — | — | — | — | — |

---

## AI Session Handoff History

1. **`2026-12-11` — Antigravity:** Created modular `test-cases/00`–`07` (`460` scenarios), `AI_QA_PLAYBOOK.md`, and initialized `QA_PROGRESS_TRACKER.md`. Verified `536/536` backend unit/integration tests and `8/8` Playwright QA groups (`d800381` baseline). Ready for next AI tool to execute `PENDING` batches (`03-B`, `07-A`, `07-B`) and visual human-style audits.
