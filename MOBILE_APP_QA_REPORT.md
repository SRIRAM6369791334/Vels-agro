# Vels Agro — Detailed API & Mobile APK QA Issue Report

- **Report Date:** 2026-12-15
- **Target Backend:** `https://vels-agro.onrender.com` (`NODE_ENV=staging`, `DEV_DEFAULT_OTP=1234`, DB: `vels_agro_db`)
- **Target Mobile App:** `com.example.vels_agro_ecom` (Android Release APK, `v1.0.0`)
- **Test Device:** vivo 1901 (`X86L9555XS6P859P`, `720x1544`, tested via USB ADB)
- **Test Customer Account:** `QA Tester` (`+919000012345`, `qa.vels@example.com`)
- **Reference Orders Tested:** `#ORD-2612-296B6F2F1E` (Cancelled), `#ORD-2612-F2B77622FB` (Payment Failed -> Auto-Expired)

---

## Executive Summary

| Category | Total Issues | Fixed Locally | Pending Action |
| --- | :---: | :---: | --- |
| **Backend API — Code & Seed Bugs (`node/`)** | 6 | 6 | Deploy `node/` to Render + sync live DB |
| **Backend API — Live DB / Env Config** | 2 | — | Admin Catalog / SMS Gateway |
| **Mobile APK — Critical / High Bugs** | 4 | — | Fix in Flutter APK & rebuild |
| **Mobile APK — Medium / Low Groups** | 7 | — | Fix in Flutter APK & rebuild |

---

## Part 1: Backend API Issues (`node/` & Live Environment)

### 1.1 Backend Code Bugs (Fixed & Locally Tested)

#### API-001 `[High]` Machine Finder Step 2 & 3 Blocked by `type: null` — **FIXED LOCALLY**
- **Endpoint:** `GET /api/v1/customer/catalog/machines`
- **Source File:** `node/src/services/appCatalogService.js` (`listMachineModels`, lines 81–95)
- **Reproduction:**
  1. Open the app -> Home -> tap **Find Parts by Machine** -> Step 1 (`Paddy Transplanter`).
  2. Call `GET /api/v1/customer/catalog/machines`.
- **Actual Behavior:** When no matching record exists in `machine_models`, `listMachineModels()` returned `type: null`. The APK filters `machines.where((m) => m.type == "Paddy Transplanter")`, producing 0 matches and blocking Step 2 (`Machine make`) and Step 3 (`Select your machine`).
- **Expected Behavior:** Every machine model should carry a non-null machine type (`"Paddy Transplanter"` unless overridden in `machine_models`).
- **Fix Applied:** Updated line 88 to `type: d?.type || 'Paddy Transplanter'`. Added unit test in `node/tests/unitFunctions.test.js`. *(Requires Render deploy to take effect on live APK.)*

#### API-002 `[Medium]` `Related Products` Empty When Subcategory Has Only 1 Product — **FIXED LOCALLY**
- **Endpoint:** `GET /api/v1/products/:slugOrId` (observed on `GET /api/v1/products/1`)
- **Source File:** `node/src/controllers/productController.js` (`getPublicProductDetail`, lines 1002–1050)
- **Reproduction:**
  1. Open **Vels Titanium RH Planting Claw Assembly** (`id: 1`, `VA-CLW-001`, sole active item in subcategory `RH Assy Claws`).
  2. Scroll to bottom -> **Related Products (`Customers also bought`)**.
- **Actual Behavior:** `relatedRows` filtered strictly by `subcategoryId` (`RH Assy Claws`), returning `"related": []`. On the APK (`screen90.png`), `Related Products` displayed a permanently stuck grey skeleton loader card.
- **Expected Behavior:** When the subcategory has fewer than 6 other products, `related` should backfill from the same category (`Planting Claws`) or other active catalog products.
- **Fix Applied:** Backfilled up to 6 unique products from `categoryId`, and if still empty, from active catalog products (`id: { not: row.id }` with JS deduplication). Added regression test in `node/tests/unitFunctions.test.js`. *(Requires Render deploy.)*

#### API-003 `[Low]` Brand `tagline` Truncated Mid-Word With Trailing Space — **FIXED LOCALLY**
- **Endpoints:** `GET /api/v1/storefront/home`, `GET /api/v1/brands`
- **Source File:** `node/src/controllers/brandController.js` (`serializeBrand` / `formatBrandTagline`, lines 34–61)
- **Reproduction:** Open **Categories -> Shop by brand** (`screen170.png` / `storefront/home` JSON).
- **Actual Behavior:** `.slice(0, 80)` sliced Vels' description to `"Official Vels OEM paddy transplanter spares, rotary planting arms, claws, drive "` (trailing whitespace, cut mid-sentence without ellipsis).
- **Expected Behavior:** `tagline` should trim cleanly on a word boundary and end with `…` when truncated.
- **Fix Applied:** Added `formatBrandTagline(description, maxLen = 80)` and wired it into `serializeBrand()`. Added unit test in `node/tests/unitFunctions.test.js`. *(Requires Render deploy.)*

#### API-004 `[Low]` `GET /api/v1/customer/me` Drops Standalone `businessType` — **FIXED LOCALLY**
- **Endpoint:** `GET /api/v1/customer/me`, `PATCH /api/v1/customer/me`
- **Source File:** `node/src/services/customerAccountService.js` (`getProfile`, lines 25–32)
- **Actual Behavior:** `business` was returned as `null` if only `businessType` (e.g. `"FARMER"`) was set without `gstin`, `businessName`, or `pan`.
- **Expected Behavior:** `business` object should be returned whenever any business field including `businessType` is present.
- **Fix Applied:** Updated line 25 to check `customer.gstin || customer.businessName || customer.pan || customer.businessType`. Added integration assertion in `node/tests/customerAccount.test.js`. *(Requires Render deploy.)*

#### API-006 `[Medium]` `KISAN500` Coupon Missing in `seedCoupons.js` (Promoted by Banner #3) — **FIXED LOCALLY (SEED)**
- **Endpoints:** `GET /api/v1/storefront/home` vs `GET /api/v1/customer/coupons`
- **Source File:** `node/prisma/seedCoupons.js` (`DEFAULT_COUPONS`)
- **Actual Behavior:** Banner `id: 3` (`"Extra ₹500 Off on Bulk Spares"`) advertises `KISAN500` (`velsagro://coupons/KISAN500`), whereas `seedCoupons.js` only seeded `VELS100`, `HARVEST10`, and `VELSWELCOME`, and live DB coupons only contained `VELS100` & `HARVEST10`.
- **Fix Applied:** Added `KISAN500` (`FLAT`, ₹500 off orders `>= ₹3,000`, `audience: 'ALL'`) to `DEFAULT_COUPONS` in `node/prisma/seedCoupons.js`. *(Live TiDB DB also needs `KISAN500` added via Admin Panel or seed.)*

#### API-007 `[Medium]` Part Codes Parsed as Machine Models (`make: "Other"`) — **FIXED LOCALLY**
- **Endpoint:** `GET /api/v1/customer/catalog/machines`
- **Source File:** `node/src/utils/machineModels.js` (`machineNamesOf`)
- **Actual Behavior:** Single-token `products.modelCode` part identifiers (`ARM-BUSH-4PC`, `CAM-SPR-SET`, `FEED-ROD`, `OIL-KIT-6R`, `6-SPLINE`) were mixed into Machine Finder under `make: "Other"`.
- **Fix Applied:** Updated `machineNamesOf(row)` to extract from `compatibleModels` when populated and only fall back to `modelCode` when `compatibleModels` is empty (preserving `appMobileApis.int.mjs` compatibility). Added unit test in `node/tests/unitFunctions.test.js`. *(Requires Render deploy.)*

---

### 1.2 Backend Environment & Live DB Data Issues (Operational / Admin Action Needed)

#### API-005 `[Critical - Production Blocker]` No Real SMS Gateway Configured (`503 PROVIDER_DOWN`)
- **Endpoint:** `POST /api/v1/customer/auth/otp/request` (`channel: "sms"`)
- **Source Files:** `node/src/config/customerEnv.js`, `node/src/services/smsService.js`
- **Observed Error:** With `NODE_ENV=production` and `SMS_PROVIDER=console`, Render logs `"OTP SMS failed: No SMS provider is configured for this environment"` and returns `503 { "code": "PROVIDER_DOWN" }`.
- **Current Workaround:** Render was switched to `NODE_ENV=staging` with `DEV_DEFAULT_OTP=1234`, unblocking QA testing.
- **Required Action:** Integrate a real SMS provider (e.g., MSG91 / Twilio / Fast2SMS) before switching `NODE_ENV` back to `production`.

#### API-008 `[Low]` Wrong Product Gallery Images & Expired Deals
- **Endpoints:** `GET /api/v1/products/1`, `GET /api/v1/storefront/home`
- **Observed Data:**
  1. Product `1` (`Vels Titanium RH Planting Claw Assembly`) has 3 John Deere logo images (`images/60001`, `60002`, `60003` — 200x200 PNGs, 42,796 bytes) inside its 8-image gallery (`screen88.png`).
  2. `Deals of the Day` expired during testing (`storefront/home` returned `dealsOfDay: 0`), and 0 of 8 products are out of stock (`inStock: true` for all).
- **Required Action:** Clean up Product `1` gallery images in Admin Panel and refresh `dealEndsAt` if Deals of the Day should remain active.

---

## Part 2: Mobile APK Issues (`com.example.vels_agro_ecom` — Client-Side)

### 2.1 Critical & High Severity Issues

#### APK-001 `[Critical]` Unregistered Login Bypasses Registration & Enters App as "Guest" With `401` Failures
- **Screen:** `Login -> Verify OTP -> Home / Account / Orders`
- **Reproduction:**
  1. On Login (`Mobile`), enter unregistered `+916369791334` -> Send OTP -> enter `1234` -> `Verify & Continue`.
- **Actual Behavior:** Backend returns `200 OK` with `{ isNewCustomer: true, registrationRequired: true }` and **no `accessToken`/`refreshToken`**. Instead of routing to **Create Account**, the APK navigates to Home (`Hello, Customer`), displays **`Guest`** on Account, and fires unauthenticated calls returning **`401`**:
  - Orders tab shows `"Something went wrong — Could not load your orders."`
  - `/customer/addresses`, `/customer/wishlist`, `/customer/cart`, `/customer/notifications/unread-count`, and `/customer/auth/logout` all log `401` on Render.
- **Expected Behavior:** When `registrationRequired === true` (and no tokens exist), redirect to `Create account` prefilled with the verified phone/email, never Home.

#### APK-002 `[Critical]` Checkout Payment Fails With Zod `min(4)` Error & Shows Wrong Method/Amount on Failure Screen
- **Screens:** `Payment -> Processing payment… -> Payment Failed`
- **Reproduction:**
  1. Go to Checkout (`Pay ₹1,559` or `Pay ₹1,259`), choose **Net Banking -> HDFC Bank** (or UPI), tap **Pay**.
- **Actual Behavior:**
  1. App runs a local mock `"Processing payment…"` spinner without launching Razorpay Checkout SDK and sends `<4` char `gatewayOrderId` / `signature` to `POST /api/v1/customer/orders/:id/verify-payment`, failing with `"Too small: expected string to have >=4 characters"`.
  2. After paying **`₹1,259`** via **Net Banking (HDFC Bank)** (`ORD-2612-F2B77622FB`), `Payment Failed` displays **`Payment method: UPI`** and **`Amount: ₹1,180`**.
- **Expected Behavior:** Integrate Razorpay Flutter SDK to capture real `razorpay_payment_id` / `razorpay_signature` before `verify-payment`, and display the actual selected payment method and order payable total on `Payment Failed`.

#### APK-003 `[High]` Cancelled Order Tracking Marks All 7 Delivery Steps Complete (`Delivered` With Green Checkmarks)
- **Screen:** `Order Details` (`#ORD-2612-296B6F2F1E`, `screen127.png`)
- **Reproduction:** Open a cancelled order in `My Orders -> Cancelled / Returns`.
- **Actual Behavior:** Even though backend API `timeline[]` returns `done: false, at: null` for `placed`..`delivered` and `done: true, current: true` only for `cancelled`, the APK renders green checkmarks and timestamp `15 Dec, 3:28 PM` across **Order Placed, Payment Confirmed, Processing, Packed, Shipped, Out for Delivery, and Delivered** above `Cancelled` (`15 Dec, 3:42 PM`).
- **Expected Behavior:** Respect each step's `done` flag and `at` timestamp; never mark unreached steps (`Payment Confirmed`..`Delivered`) as completed on cancelled/unpaid orders.

#### APK-004 `[High]` Cart, Checkout & Order Details Price, Coupon, and Shipping Mismatch
- **Screens:** `Product Details`, `My Cart`, `Checkout`, `Order Details`, `Tax Invoice`
- **Actual Behavior:**
  1. **Contradictory Free-Delivery Rules:** Cart progress bar shows **`Free delivery above ₹2,000`** (`Add ₹820 more` on ₹1,180), whereas Price Details states **`Free delivery above ₹999 (heavy items extra)`** yet still charges **`₹79`** on a `0.42 kg` item priced at `₹1,180`.
  2. **Hardcoded `₹79` Shipping:** Product Details displays `₹79` for both Coimbatore (`641006` — backend rate `₹60`) and New Delhi (`110001` — backend rate `₹90`), ignoring `/checkout/quote` and PIN-zone shipping rules.
  3. **Order Details Ignores Backend `summary`:** For `#ORD-2612-296B6F2F1E`, backend API returned `summary: { mrpTotal: 1960, itemsTotal: 1580, couponDiscount: 100, shipping: 60, total: 1540 }`, but APK Order Details showed **`₹1,580`** (`Delivery charges: FREE`, missing `VELS100` `-₹100`). For `#ORD-2612-F2B77622FB`, backend returned `shipping: 60, total: 1240`, while Checkout showed `₹1,259` (`₹79`) and Order Details/Invoice showed `₹1,180` (`FREE`).
- **Expected Behavior:** Use backend `POST /api/v1/customer/checkout/quote` and `order.summary` (`itemsTotal`, `couponDiscount`, `shipping`, `total`) consistently across Product, Cart, Checkout, Order Details, and Invoice.

---

### 2.2 Medium & UI/Validation Issues

#### APK-005 `[Medium]` Missing Cash on Delivery (COD) Option on Payment Screen
- **Screen:** `Payment`
- **Actual Behavior:** Backend `GET /api/v1/customer/app-config` returns `paymentMethods: ["ONLINE", "COD"]`, and product `1` returns `codAvailable: true`, yet Payment screen only renders UPI, Credit/Debit Card, and Net Banking.
- **Expected Behavior:** Render Cash on Delivery (COD) option when enabled by `/app-config` and cart eligibility.

#### APK-006 `[Medium]` Tax Invoice Accessible on Failed Orders, `Download PDF` Non-Functional, & Table Wrapping
- **Screens:** `Order Details -> Tax Invoice` (`screen141.png`)
- **Actual Behavior:**
  1. `Download Invoice` opens a client-generated `INV-ORD-...` Tax Invoice even when Payment status is `Failed`.
  2. Tapping **`Download PDF`** performs no visible action (no file save, viewer, or snackbar).
  3. Table columns wrap mid-word and mid-number (`Q\nty`, `Taxab\nle`, HSN `843\n290\n90`, `1053.5\n7`, `126.4\n3`, `1180.0\n0`).
- **Expected Behavior:** Hide/disable Tax Invoice on unpaid/cancelled orders, implement working PDF generation/share/download, and adjust column widths/flex ratios to prevent mid-number wrapping.

#### APK-007 `[Medium]` Product Details Display Mismatches (`Deal of the Day`, `Compatible Machines`, `Bank Offer`, `Related Products`)
- **Screen:** `Product Details` (`screen87b.png`, `screen90.png`, `screen99.png`)
- **Actual Behavior:**
  1. Shows **`Deal of the Day`** badge even though `GET /api/v1/products/1` returns `isDealOfDay: false, dealEndsAt: null`.
  2. **`Compatible Machines`** renders only the warning box without any machine chips, despite API returning 5 `compatibleModelIds`.
  3. **`Available Offers`** renders hardcoded `"Bank Offer: 5% instant discount on UPI above ₹1,000 (max ₹150)"` not backed by backend promotions.
  4. **`Related Products`** renders an indefinite grey skeleton card when `related` is `[]` (`screen90.png`); gallery thumbnails (`1/8`, `3/8`) render blank briefly on open.
  5. **`Write a Review` (`Rate Product`)** button is enabled for non-buyers, letting users fill a full review before failing at Submit (`"Only customers who bought this product can review it"`, `screen97b.png`).

#### APK-008 `[Medium]` `Clear filters` Stuck After Selecting Empty Sub-Category (`Claw Tips`)
- **Screen:** `Product List` (`Planting Claws`, `screen84.png`, `screen85.png`)
- **Reproduction:** Apply 2 filters (`In stock only`, `10% or more`) -> tap `Claw Tips` chip (`0 products`) -> tap **`Clear filters`** on the empty state.
- **Actual Behavior:** Filter sheet resets (`Filter`), and the **`Clear filters`** button disappears, but `Claw Tips` remains selected — leaving the user on `"No products found — Try removing some filters..."` with no `Clear filters` button.
- **Expected Behavior:** `Clear filters` should also reset the selected sub-category chip (or keep a `Show all` / `Reset` action visible).

#### APK-009 `[Medium]` `Add / Edit Address` `Area` Duplication & Validation Truncation
- **Screens:** `Add Address`, `Edit Address`, `Saved Addresses` (`screen150.png`)
- **Actual Behavior:**
  1. `Area, village, taluk` has no `*` required mark; submitting with it empty sends/copies `cityDistrict` into `area`, causing **`Coimbatore, Coimbatore`** (and when later edited with `RS Puram`, concatenated text in UI).
  2. `City / district is req...` validation message is clipped horizontally (`screen150.png`).
  3. Unchecking `Billing address same as delivery` in Checkout shows a billing address `Change` button, with no GSTIN input field exposed in Checkout.

#### APK-010 `[Low]` Profile Information False Green Checkmark & Truncated Helper
- **Screen:** `Account -> Profile Information`
- **Actual Behavior:** Email shows a **green verified checkmark** even when registered via SMS OTP (`emailVerified: false`), and helper text `"Changing mobile number requires OTP verifica..."` is truncated.

#### APK-011 `[Low]` Minor UI, Pluralization & Copy Mistakes
- **List Mode Part No Truncation (`screen81.png`):** Shows `Part 5T051-...` instead of full `5T051-53110`.
- **Sub-Category Label Truncation (`screen169.png`):** `Arm Housing Ki...`, `Rotary Planting A...`, `Arm Bushings ...` truncate in 3-column grid.
- **Account Item Count:** Shows `1 items` instead of `1 item`.
- **My Orders Card (`view121.xml`):** Unpaid/unshipped order shows `Expected by Tue, 15 Dec` (today's date) and `Order Placed` even after payment failed.
- **Buy Again (`screen136.png`):** Silently increments Cart badge without showing a confirmation snackbar or opening Cart.
- **Help Center:** Coimbatore landline `+91 422 261 9000` is listed under **WhatsApp** (`view130.xml`).

---

## Part 3: Backend Test Verification Summary

After applying fixes `API-001` through `API-004` and adding unit/account regression tests in `node/tests/unitFunctions.test.js` and `node/tests/customerAccount.test.js`, both local Node test suites were executed with zero failures (mocked/in-memory Prisma test runs):

- `npm test` (`node --test tests/*.test.js`): **542 passed, 0 failed, 0 skipped**
- `npm run test:customer`: **32 passed, 0 failed, 0 skipped**
- `npm run test:app-int`: Not run (requires local MySQL database `TEST_DATABASE_URL` pointing to `vels_customer_api_test`).

---

## Part 4: Flows Remaining Blocked (Pending Deploy / Live Data / APK SDK)

1. **Machine Finder Steps 2 & 3 (`Make` / `Model`)** — Ready to re-test on phone once `API-001` (`appCatalogService.js`) is deployed to Render.
2. **Delivered Order Flows** (Return/Replacement form, Cancel Return, Edit/Delete Review, Helpful Vote) — Blocked until APK supports Razorpay Checkout SDK or COD, or DB has a delivered order.
3. **Out-of-Stock `Notify me` Alert** — Blocked because all 8 live products have `inStock: true`.
4. **Notification Inbox Mark-Read / Delete** — Test customer `QA Tester` had `0` alerts (`Notification Settings` toggles were tested and work).
5. **First-Launch Onboarding Slides** — Not triggered (`pm clear` not executed).
