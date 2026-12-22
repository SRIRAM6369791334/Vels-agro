# Admin Panel • Test cases

Local Chrome • 1366 × 820 and 390 × 844. Guest login checks only. Authenticated routes require a disposable QA tenant.

Pass **14** | Not run **53**

P0 covers critical access and transaction paths. P1 covers key workflows. P2 covers secondary checks. Priorities are QA estimates.
Use disposable accounts and sandbox providers. Never record OTPs, tokens or private keys. No production writes are required.

## Execution checklist

### UI-1366-01 · /dashboard/overview
**P0 · Guest / 1366x820 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Open the protected URL in a clean browser context.
- **Expected outcome** — Login form appears. No dashboard data is visible.
- **Cleanup** — Close context
- **Actual outcome** — Login fields visible at /login
- **Evidence** — evidence/admin.json • UI-1366-01 • 1366-login.png
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-390-01 · /dashboard/overview
**P0 · Guest / 390x844 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Open the protected URL in a clean browser context.
- **Expected outcome** — Login form appears. No dashboard data is visible.
- **Cleanup** — Close context
- **Actual outcome** — Login fields visible at /login
- **Evidence** — evidence/admin.json • UI-390-01 • 390-login.png
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-1366-02 · /login
**P0 · Guest / 1366x820 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Leave both fields empty. Click Sign in.
- **Expected outcome** — Submission is blocked. No login POST is issued.
- **Cleanup** — Close context
- **Actual outcome** — Empty email invalid, login POST count 0
- **Evidence** — evidence/admin.json • UI-1366-02
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-390-02 · /login
**P0 · Guest / 390x844 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Leave both fields empty. Click Sign in.
- **Expected outcome** — Submission is blocked. No login POST is issued.
- **Cleanup** — Close context
- **Actual outcome** — Empty email invalid, login POST count 0
- **Evidence** — evidence/admin.json • UI-390-02
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-1366-03 · /login
**P0 · Guest / 1366x820 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Enter bad-email and a dummy password. Submit.
- **Expected outcome** — Invalid email is blocked before a login POST.
- **Cleanup** — Close context
- **Actual outcome** — Malformed email, login POST count 0
- **Evidence** — evidence/admin.json • UI-1366-03 • 1366-validation.png
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-390-03 · /login
**P0 · Guest / 390x844 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Enter bad-email and a dummy password. Submit.
- **Expected outcome** — Invalid email is blocked before a login POST.
- **Cleanup** — Close context
- **Actual outcome** — Malformed email, login POST count 0
- **Evidence** — evidence/admin.json • UI-390-03 • 390-validation.png
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-1366-04 · /login
**P1 · Guest / 1366x820 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Type a dummy password. Toggle visibility twice.
- **Expected outcome** — Field switches from password to text and back without changing the value.
- **Cleanup** — Close context
- **Actual outcome** — password → text → password
- **Evidence** — evidence/admin.json • UI-1366-04
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-390-04 · /login
**P1 · Guest / 390x844 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Type a dummy password. Toggle visibility twice.
- **Expected outcome** — Field switches from password to text and back without changing the value.
- **Cleanup** — Close context
- **Actual outcome** — password → text → password
- **Evidence** — evidence/admin.json • UI-390-04
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-1366-05 · /login
**P1 · Guest / 1366x820 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Toggle the theme twice.
- **Expected outcome** — The appearance changes and returns to the original theme.
- **Cleanup** — Close context
- **Actual outcome** — ["light","dark","light"]
- **Evidence** — evidence/admin.json • UI-1366-05
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-390-05 · /login
**P1 · Guest / 390x844 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Toggle the theme twice.
- **Expected outcome** — The appearance changes and returns to the original theme.
- **Cleanup** — Close context
- **Actual outcome** — ["light","dark","light"]
- **Evidence** — evidence/admin.json • UI-390-05
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-1366-06 · /login
**P1 · Guest / 1366x820 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Reload the page and check both fields, the button and horizontal scroll.
- **Expected outcome** — Controls are visible and enabled for input. No horizontal page overflow.
- **Cleanup** — Close context
- **Actual outcome** — Horizontal overflow 0 px. Login controls checked.
- **Evidence** — evidence/admin.json • UI-1366-06
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-390-06 · /login
**P1 · Guest / 390x844 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Reload the page and check both fields, the button and horizontal scroll.
- **Expected outcome** — Controls are visible and enabled for input. No horizontal page overflow.
- **Cleanup** — Close context
- **Actual outcome** — Horizontal overflow 0 px. Login controls checked.
- **Evidence** — evidence/admin.json • UI-390-06
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-1366-07 · /login
**P1 · Guest / 1366x820 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Open login and inspect the browser error log.
- **Expected outcome** — No page exceptions, console errors or HTTP 4xx/5xx on load.
- **Cleanup** — Close context
- **Actual outcome** — No console errors, page exceptions or HTTP errors observed.
- **Evidence** — evidence/admin.json • UI-1366-07
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-390-07 · /login
**P1 · Guest / 390x844 · Pass**

- **Preconditions & data** — New Chromium context, no saved session
- **Steps** — Open login and inspect the browser error log.
- **Expected outcome** — No page exceptions, console errors or HTTP 4xx/5xx on load.
- **Cleanup** — Close context
- **Actual outcome** — No console errors, page exceptions or HTTP errors observed.
- **Evidence** — evidence/admin.json • UI-390-07
- **Source** — frontend/src/features/login/login.ts / router.ts

### UI-R001 · /dashboard/overview
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Dashboard Overview KPIs, charts, zero broken images/errors. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-001

### UI-R002 · /dashboard/activity
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Activity feed subtab cleanly (tab[data-sub="activity"] active). No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-002

### UI-R003 · /dashboard/alerts
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Stock & Operational Alerts subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-003

### UI-R004 · /categories/list
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Main Categories KPI cards, brand filter #cat-brand-filter-select, #cat-grid-container. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-004

### UI-R005 · /categories/sub
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Sub-categories view #sub-grid-container, parent filter dropdown. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-005

### UI-R006 · /categories/brands
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Brands & Matrix (#live-brands-grid, Cascade Explorer, Compatibility Matrix). No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-006

### UI-R007 · /products/catalog
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Products Catalog (.pc-wrap, .pcard--agro, Grid/List switcher .pc-view, #btn-add-agro-prod). No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-007

### UI-R008 · /products/batches
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Stock & Inventory Batches view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-008

### UI-R009 · /products/item/1
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions. Product 1 must exist.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders sticky .pi-hero (position: sticky on >1279px), specs, gallery, Edit/Stock Adjust buttons; subtab highlights Catalog. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-009

### UI-R010 · /orders/all
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders live Orders table [data-k="o-body"] tr, filters, order detail/invoice/cancel triggers. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-010

### UI-R011 · /orders/board
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Orders Kanban/Board view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-011

### UI-R012 · /orders/returns
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Orders Returns subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-012

### UI-R013 · /orders/payments
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders live Payments & Settlements table #ps-table-container. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-013

### UI-R014 · /orders/shipments
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Orders Shipments subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-014

### UI-R015 · /purchasing/orders
**P2 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Direct URL load renders Purchase Orders view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-015

### UI-R016 · /purchasing/suppliers
**P2 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Direct URL load renders Suppliers view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-016

### UI-R017 · /purchasing/materials
**P2 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Direct URL load renders Materials view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-017

### UI-R018 · /warehouses/locations
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Warehouses Locations view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-018

### UI-R019 · /warehouses/transfers
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Warehouses Transfers view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-019

### UI-R020 · /warehouses/counts
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Warehouses Counts view (Cycle counts normalized to Counts · Vels). No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-020

### UI-R021 · /dealers/locations
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Dealer Locations view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-021

### UI-R022 · /dealers/transfers
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Dealer Transfers view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-022

### UI-R023 · /dealers/counts
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Dealer Counts view cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-023

### UI-R024 · /promotions/coupons
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders live Coupons CRUD table, #promo-new-coupon-btn, .promo-switch. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-024

### UI-R025 · /promotions/discounts
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Product & Category Offers subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-025

### UI-R026 · /promotions/dealers
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Dealer Special Schemes subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-026

### UI-R027 · /promotions/banners
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Banners & Featured subtab inside Promotions cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-027

### UI-R028 · /banners/all
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Banners page (#ban-placement-filter, #ban-add-btn, .ban-grid / .ban-card). No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-028

### UI-R029 · /reviews/all
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders All Reviews subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-029

### UI-R030 · /reviews/products
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Product Ratings subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-030

### UI-R031 · /reviews/feedback
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Customer Feedback subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-031

### UI-R032 · /analytics/overview
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Analytics Overview charts cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-032

### UI-R033 · /analytics/sales
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Analytics Sales charts cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-033

### UI-R034 · /analytics/stock
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Analytics Stock health charts cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-034

### UI-R035 · /customers/farmers
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Customers / Farmers directory cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-035

### UI-R036 · /customers/stockists
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Stockists directory cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-036

### UI-R037 · /customers/shoppers
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Shoppers directory cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-037

### UI-R038 · /settings/account
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Account Settings matching /api/v1/admin/auth/me & Active Sessions card. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-038

### UI-R039 · /settings/company
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Company settings subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-039

### UI-R040 · /settings/team
**P0 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders live Team & Roles RBAC Matrix checkboxes ([data-view="settings"] input[type="checkbox"]). No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-040

### UI-R041 · /settings/notifications
**P1 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Renders Notification preferences subtab cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-041

### UI-R042 · /help/center
**P2 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Direct URL load renders Help Center cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-042

### UI-R043 · /help/tickets
**P2 · Superadmin / 1366x820 · Not run**

- **Preconditions & data** — QA session with full permissions.
- **Steps** — Open the URL. Check the active tab and main content. Refresh and compare.
- **Expected outcome** — Direct URL load renders My Tickets cleanly. No horizontal overflow or uncaught errors.
- **Cleanup** — Sign out of QA account
- **Source** — test-cases/05 • TC-UI-043

### UI-F-001 · Login
**P0 · Admin / QA tenant · Not run**

- **Preconditions & data** — Disposable admin
- **Steps** — Sign in with valid credentials. Reload overview.
- **Expected outcome** — Overview survives refresh with the correct role.
- **Cleanup** — Sign out
- **Source** — QA design • Login

### UI-F-002 · Staff permissions
**P0 · Admin / QA tenant · Not run**

- **Preconditions & data** — Read-only catalog staff
- **Steps** — Open products. Inspect actions and try the edit URL.
- **Expected outcome** — No save is possible and the record remains unchanged.
- **Cleanup** — Sign out
- **Source** — QA design • Staff permissions

### UI-F-003 · Logout
**P0 · Admin / QA tenant · Not run**

- **Preconditions & data** — Active session
- **Steps** — Log out. Press Back and reload.
- **Expected outcome** — Login is required. No cached account details appear.
- **Cleanup** — Close context
- **Source** — QA design • Logout

### UI-F-004 · Brands
**P1 · Admin / QA tenant · Not run**

- **Preconditions & data** — Test brand and square PNG
- **Steps** — Create a uniquely named brand. Reload and search by code.
- **Expected outcome** — Exactly one brand and its image persist.
- **Cleanup** — Remove test brand
- **Source** — QA design • Brands

### UI-F-005 · Products
**P1 · Admin / QA tenant · Not run**

- **Preconditions & data** — Two categories with separate subcategories
- **Steps** — Select a child in A then switch to B. Cancel.
- **Expected outcome** — Old selection clears. No draft is published.
- **Cleanup** — Discard draft
- **Source** — QA design • Products

### UI-F-006 · Stock
**P0 · Admin / QA tenant · Not run**

- **Preconditions & data** — QA SKU with 5 units
- **Steps** — Add 2 units. Reload ledger and product.
- **Expected outcome** — Both show 7 with a single adjustment.
- **Cleanup** — Reverse 2 on QA SKU
- **Source** — QA design • Stock

### UI-F-007 · Coupons
**P1 · Admin / QA tenant · Not run**

- **Preconditions & data** — Disposable coupon
- **Steps** — Edit the expiry then cancel and reload.
- **Expected outcome** — Original expiry is unchanged.
- **Cleanup** — Remove fixture
- **Source** — QA design • Coupons

### UI-F-008 · Orders
**P0 · Admin / QA tenant · Not run**

- **Preconditions & data** — Seeded order with discount
- **Steps** — Open order and invoice. Compare item sum, discount, shipping and grand total.
- **Expected outcome** — Both totals agree with the fixture down to the paise.
- **Cleanup** — Close invoice
- **Source** — QA design • Orders

### UI-F-009 · Banners
**P1 · Admin / QA tenant · Not run**

- **Preconditions & data** — Inactive QA product banner
- **Steps** — Preview, publish and read storefront with fresh session.
- **Expected outcome** — One active banner points to the chosen product.
- **Cleanup** — Unpublish and delete fixture
- **Source** — QA design • Banners

### UI-F-010 · Responsive edit
**P1 · Admin / QA tenant · Not run**

- **Preconditions & data** — 390x844, QA product
- **Steps** — Open edit form and scroll to the last field. Cancel.
- **Expected outcome** — Fields and actions are reachable without horizontal scrolling.
- **Cleanup** — Discard draft
- **Source** — QA design • Responsive edit
