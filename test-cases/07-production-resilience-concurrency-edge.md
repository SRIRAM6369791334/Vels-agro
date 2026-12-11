# Test Cases 07: Production Resilience, Concurrency, Upload Integrity & Edge Recovery (`TC-RES-001` – `TC-RES-048`)

> **Scope:** High-severity production failure prevention — DB/inventory race conditions, Razorpay payment & webhook idempotency, pool/health degradation (`503`), external provider timeouts/retries, upload payload/magic-byte rejection (OOM & XSS guards), graceful `SIGTERM` shutdown, and full live Customer-to-Admin order roundtrip scenarios.
> **Total Cases:** **48** (`TC-RES-001` – `TC-RES-048`)

---

## 1. Inventory & Coupon Concurrency Race Conditions (`TC-RES-001` – `TC-RES-012`)

| Case ID | Priority | Surface | Preconditions & Test Data | Steps / API Request or Action | Expected UI + DB / API Result | Code Ref |
|---|---|---|---|---|---|---|
| **TC-RES-001** | P0 | API (Live DB) | Product `P1` has `stockQty = 1`, `isActive = true`; Customers `A` & `B` each have `P1 (qty: 1)` in cart | Fire `POST /api/v1/customer/orders` concurrently (`Promise.all`) for Customer `A` and Customer `B` | Exactly **1** succeeds (`201`), atomic `updateMany` with `stockQty: { gte: 1 }` fails for the loser -> `OUT_OF_STOCK`; `P1.stockQty === 0` (never `-1`) | `orderService.js:479-491` |
| **TC-RES-002** | P0 | API (Live DB) | Product `P1` has `stockQty = 3`; Customer `A` requests `qty: 2`, Customer `B` requests `qty: 2` | Fire two parallel `POST /api/v1/customer/orders` calls | First commits `stockQty = 1`; second fails transaction cleanly with `OUT_OF_STOCK` and creates **0** partial `order_items` or `payments` rows | `orderService.js:414-512` |
| **TC-RES-003** | P0 | API | Customer places order with `qty: 2`; `StockMovement` audit ledger active | Complete order creation (`POST /api/v1/customer/orders`), then query `stock_movements` | `ORDER_RESERVED` row records exact `-2`, `balanceBefore`, `balanceAfter`, `reference: orderNumber` atomically inside same `$transaction` | `orderService.js:513-525` |
| **TC-RES-004** | P0 | API (Live DB) | Coupon `LASTONE` has `usageLimitTotal = 1`, `usedCount = 0`; Customers `A` & `B` apply `LASTONE` | Fire `POST /api/v1/customer/orders` concurrently with `couponCode: "LASTONE"` | Transaction acquires `SELECT id FROM coupons ... FOR UPDATE`; 1 succeeds (`201`), second fails with `422 COUPON_INVALID` | `orderService.js:445-462` |
| **TC-RES-005** | P0 | API (Live DB) | Coupon `ONCEUSER` has `usageLimitPerCustomer = 1`; Customer `A` sends 2 parallel order placements | Fire 2 concurrent `POST /api/v1/customer/orders` requests from Customer `A` with `ONCEUSER` | `FOR UPDATE` serialization blocks second redemption (`422 COUPON_INVALID`); coupon usage limit never exceeded | `orderService.js:463-478` |
| **TC-RES-006** | P1 | API | Product `P1` is deactivated (`isActive = false`) between `checkout/quote` and `orders` submit | Customer calls `quote` (`200`), Admin deactivates `P1`, Customer calls `POST /api/v1/customer/orders` | Re-verification inside `$transaction` sees `isActive: true` mismatch -> throws `OUT_OF_STOCK`; inactive item cannot be ordered | `orderService.js:480-491` |
| **TC-RES-007** | P1 | API | Cart has item `P1` (`stockQty = 5`) | Rapidly fire `PATCH /api/v1/customer/cart/items/:id` with `{ quantity: 6 }` and `{ quantity: 3 }` | `6` rejected cleanly with `OUT_OF_STOCK` / `INSUFFICIENT_STOCK`; `3` persists cleanly | `cartWishlistService.js:204,224` |
| **TC-RES-008** | P1 | API | Customer `A` has 3 addresses; triggers concurrent `POST /addresses/:id/default` on address #1 & #2 | Fire parallel default-switch requests | `$transaction` enforces single `isDefault = true` row per customer; never leaves 0 or 2 default addresses | `customerAccountService.js:122-135` |
| **TC-RES-009** | P1 | API | Customer tries registering same mobile across 2 concurrent tabs | Fire two simultaneous `POST /api/v1/customer/auth/register` calls | Transaction + unique index prevents duplicate customer creation; duplicate attempt returns `409` or clean OTP reuse | `customerAuthService.js:86` |
| **TC-RES-010** | P1 | API | Admin cancels an existing order with `qty: 4` while another shopper views catalog | `POST /api/v1/admin/orders/:id/transition` `{ status: "CANCELLED" }` -> read `GET /api/v1/products/:id` | Cancellation restores `stockQty` (+4) atomically inside transaction & writes `RETURN`/`CANCEL` stock movement | `orderService.js:1064+` |
| **TC-RES-011** | P1 | API | Admin triggers `PATCH /api/v1/admin/orders/:id/transition` twice concurrently (`CONFIRMED` -> `PACKED`) | Fire 2 parallel transitions on same order | Row lock prevents invalid state skip or duplicate timeline/audit logs; second receives clean state error | `orderInvoiceController.js` |
| **TC-RES-012** | P2 | API | Negative/zero stock adjust attempt under concurrent product edits | Send `POST /api/v1/admin/products/:id/stock/adjust` reducing below 0 (`delta: -9999`) | Rejected cleanly so `stockQty` never becomes negative | `productValidator.js` / `productController.js` |

---

## 2. Payment & Webhook Race Conditions / Idempotency (`TC-RES-013` – `TC-RES-020`)

| Case ID | Priority | Surface | Preconditions & Test Data | Steps / API Request or Action | Expected UI + DB / API Result | Code Ref |
|---|---|---|---|---|---|---|
| **TC-RES-013** | P0 | API (Live DB) | Online order in `PAYMENT_PENDING` with valid `gatewayOrderId` | Fire Customer `POST /customer/orders/:id/verify-payment` AND `POST /api/v1/webhooks/razorpay` (`payment.captured`) concurrently | Both execute `SELECT id FROM orders ... FOR UPDATE`; payment captured & `CONFIRMED` once only (idempotent, no double stock deduction/logs) | `orderService.js:819-862,890-905` |
| **TC-RES-014** | P0 | API | Razorpay retries `payment.captured` webhook 3 times for an already `PAID` order | Replay valid signed `POST /api/v1/webhooks/razorpay` 3 times | Returns HTTP `200`, `handled: true`, order stays `PAID`/`CONFIRMED` without resetting timestamps or re-triggering side effects | `orderService.js:889-907` |
| **TC-RES-015** | P0 | API | Order is already `PAID`, delayed `payment.failed` webhook arrives out-of-order | Send valid signed `payment.failed` webhook for `gatewayOrderId` of a `PAID` order | `updateMany` with `where: { status: { not: 'PAID' } }` updates `0` rows -> returns `ignored: true`; `PAID` status untouched | `orderService.js:909-920` |
| **TC-RES-016** | P0 | API | Order has `paymentDueAt` in the past (`> expired deadline`) | Customer calls `POST /api/v1/customer/orders/:id/verify-payment` with valid signature | Returns error `PAYMENT_LATE`; expired unpaid payment window cannot quietly confirm expired reservation | `orderService.js:833-835` |
| **TC-RES-017** | P0 | API | Customer `A` calls `verify-payment` passing Customer `B`'s `gatewayOrderId` (`mismatch`) | `POST /customer/orders/:orderA/verify-payment` with `gatewayOrderId` of Order `B` | Throws `PAYMENT_FAILED` (`Gateway order ID mismatch`); prevents cross-order receipt reuse | `orderService.js:837-840` |
| **TC-RES-018** | P0 | API | Tampered HMAC `signature` submitted on `verify-payment` | Send wrong `signature` string on `POST /customer/orders/:id/verify-payment` | Marks payment attempt `FAILED` (`Signature verification failed`) and throws `PAYMENT_FAILED` | `orderService.js:842-854` |
| **TC-RES-019** | P0 | API | Forged or missing `X-Razorpay-Signature` header, or malformed `rawBody` | Send `POST /api/v1/webhooks/razorpay` with tampered body byte after valid signature | Express `verify` captures exact `req.rawBody` bytes; HMAC mismatch immediately rejects with `400` (`PAYMENT_FAILED`) | `app.js:162-166`, `orderService.js:866-869` |
| **TC-RES-020** | P1 | API | `payment.captured` webhook arrives for unknown `gatewayOrderId` (`order_unknown_123`) | Post signed webhook payload with unknown `order_id` | Cleanly returns `{ handled: false, reason: 'No matching payment record found.' }` without `500` crash | `orderService.js:881-887` |

---

## 3. DB Pool, Health Checks, Memory & Graceful Shutdown (`TC-RES-021` – `TC-RES-028`)

| Case ID | Priority | Surface | Preconditions & Test Data | Steps / API Request or Action | Expected UI + DB / API Result | Code Ref |
|---|---|---|---|---|---|---|
| **TC-RES-021** | P0 | API / Infra | Production mode (`NODE_ENV=production`), MySQL/TiDB unreachable | Call `GET /api/health` | Returns `503 Service Unavailable`, `database.status: "error"` (no raw host/credential/stack trace leak!) | `app.js:187-218` |
| **TC-RES-022** | P1 | API / Infra | Server running locally (`NODE_ENV=development` vs `production`) | Call `GET /health` and `GET /api/health` | `/health` returns lightweight `200 { status: "ok" }` (Render readiness probe), `/api/health` omits `database.name` in production | `app.js:180-220` |
| **TC-RES-023** | P0 | Infra | `DB_CONNECTION_LIMIT=10` pool under burst of 30 parallel `/api/v1/products` queries | Fire 30 concurrent `GET /api/v1/products` requests | `queueLimit: 0` queues cleanly until pool connections release; connections never leak (`finally { conn?.release() }`), 0 `ECONNRESET` | `db.js:10-25`, `app.js:199` |
| **TC-RES-024** | P1 | Infra | Active HTTP keep-alive behind Cloudflare/Render proxy | Inspect server timeouts on idle kept-alive sockets | `keepAliveTimeout = 65000`, `headersTimeout = 66000` prevent premature `502 Bad Gateway` proxy resets | `server.js:29-30` |
| **TC-RES-025** | P0 | Infra | Running server receiving Render deploy `SIGTERM` while mid-flight | Send `SIGTERM` to `node server.js` | `handleShutdown` stops accepting new sockets, closes MySQL pool (`closePool()`) & Prisma (`disconnectPrisma()`) cleanly within 10s (`process.exit(0)`) | `server.js:32-55` |
| **TC-RES-026** | P1 | Infra | Startup in `NODE_ENV=production` when `DATABASE_URL` is wrong/offline | Boot `node server.js` in production with bad DB host | `initDB()` returns false -> logs fatal error & exits immediately (`process.exit(1)`) instead of serving broken traffic | `server.js:13-17` |
| **TC-RES-027** | P1 | Infra | Trigger duplicate `SIGTERM` + `SIGINT` signals rapidly during deploy stop | Send `SIGTERM` followed by `SIGINT` within 100ms | `shuttingDown` guard ensures teardown executes once cleanly (no double `pool.end()` crash) | `server.js:32-35` |
| **TC-RES-028** | P1 | API | Uncaught rejection / malformed downstream promise in `NODE_ENV=production` | Simulate unhandled rejection in non-request hook | Logs error cleanly and triggers `handleShutdown('unhandledRejection', 1)` with 10s force-exit safety timer | `server.js:56-65` |

---

## 4. External Provider Timeouts, Retries & Fallbacks (`TC-RES-029` – `TC-RES-034`)

| Case ID | Priority | Surface | Preconditions & Test Data | Steps / API Request or Action | Expected UI + DB / API Result | Code Ref |
|---|---|---|---|---|---|---|
| **TC-RES-029** | P0 | API (Mock Timeout) | Razorpay order creation API (`api.razorpay.com`) hangs `> 10s` | Call `POST /api/v1/customer/orders/:id/payment` when upstream stalls | `AbortSignal.timeout(10000)` aborts hang cleanly -> returns `503` (never hangs worker thread or pool connection) | `razorpayService.js:42,49,70` |
| **TC-RES-030** | P0 | API (Mock Timeout) | Email provider (`smtp` / `resend` / `brevo` / `gas` / `gmail_api` / `emailjs`) hangs `> 10–15s` or returns 5xx | Call `POST /api/v1/customer/auth/register` with `channel: "email"` during provider outage | Request aborts within timeout (`10s` HTTP / `15s` SMTP socket), maps cleanly to `503 PROVIDER_DOWN`, zero pending OTP garbage leaked | `mailService.js:29-31,52,148,209` |
| **TC-RES-031** | P1 | API | `SMS_PROVIDER` misconfigured or SMS gateway returns 5xx in production | Trigger `channel: "sms"` OTP request under gateway error | Cleanly handles failure -> `503 PROVIDER_DOWN`; never falls back to returning plaintext OTP in production JSON | `smsService.js`, `customerAuthService.js` |
| **TC-RES-032** | P1 | API | FCM Push HTTP v1 (`pushService.js`) returns transient `500` or `503` then `200` | Send push notification on order update (`orderStatus`) | Retries transient `500`/`503` with bounded sleep (`TIMEOUT_MS = 10_000`); never breaks primary order transition if push ultimately fails | `pushService.js:10,77,109,128` |
| **TC-RES-033** | P2 | API | `FCM_SERVICE_ACCOUNT_JSON` unset or invalid JSON in env | Trigger order status update that dispatches push notification | Non-blocking warning/no-op; Admin `transitionAdminOrder` still commits cleanly (`200`) | `pushService.js`, `orderService.js` |
| **TC-RES-034** | P2 | API | Razorpay credentials missing in env during `payment` initiation | Call `POST /api/v1/customer/orders/:id/payment` without `RAZORPAY_KEY`/`SECRET` | Rejects cleanly with `503` diagnostic error rather than `500` TypeError crash | `razorpayService.js` |

---

## 5. Payload Size Guards, Corrupt Binary Uploads & OOM Prevention (`TC-RES-035` – `TC-RES-042`)

| Case ID | Priority | Surface | Preconditions & Test Data | Steps / API Request or Action | Expected UI + DB / API Result | Code Ref |
|---|---|---|---|---|---|---|
| **TC-RES-035** | P0 | API | Non-upload endpoint (`/api/v1/admin/roles` or `/api/v1/orders`) enforces `256kb` limit | POST `> 300 KB` JSON payload to `/api/v1/admin/roles` | Rejected cleanly by Express `256kb` JSON parser with `413 Payload Too Large` JSON (no stack trace, zero OOM spike) | `app.js:159-168` |
| **TC-RES-036** | P0 | API | Storefront customer endpoint enforces `100kb` limit via `customerEnv.jsonBodyLimit` | POST `> 120 KB` JSON body to `/api/v1/customer/addresses` | Rejected cleanly before controller execution; prevents memory exhaustion by unauthenticated/customer flood | `customerEnv.js:135` |
| **TC-RES-037** | P0 | API | Upload endpoint (`> 10mb` JSON cap) | POST `11 MB` payload to `/api/v1/admin/products` or `/banners` | Rejected at Express `uploadJsonParser` (`limit: '10mb'`) cleanly without buffering giant buffer into DB | `app.js:148-158` |
| **TC-RES-038** | P0 | API | SVG / XSS script disguised as `data:image/svg+xml;base64,...` uploaded to Brand/Category/Banner | Send `data:image/svg+xml;base64,...` in Brand/Category/Banner create | Rejected by `ALLOWED_CATEGORY_MIMES` / `ALLOWED_BANNER_MIMES` allowlist (`400`/`422`); stored XSS impossible | `categoryImage.js:7,20`, `bannerImage.js:4` |
| **TC-RES-039** | P0 | API | Corrupt/fake `.png` file (text bytes `"NOT_A_PNG"` prefixed with `data:image/png;base64,`) | Upload spoofed PNG base64 to `/api/v1/admin/categories` or `/banners` | `parseImageDimensions()` validates PNG/JPEG/WEBP magic header & SOF chunks -> rejects `Unable to read image dimensions` (`422`) | `categoryImage.js:33-36`, `bannerImage.js:6-100` |
| **TC-RES-040** | P1 | API | Oversized valid PNG (`> 2 MB` for category/brand/product, `> 5 MB` for banner) | Upload 2.5 MB 1:1 PNG to Category, and 5.5 MB 1200×400 PNG to Banner | Rejected strictly by `MAX_CATEGORY_IMAGE_BYTES` (`2 MB`) and `MAX_BANNER_SIZE_BYTES` (`5 MB`) | `categoryImage.js:6,29`, `bannerImage.js:3` |
| **TC-RES-041** | P1 | API | Category/Brand/Product square image out of bounds (`100×100` too small or `3000×3000` too large) | Upload `100×100` and `3000×3000` square PNGs | Rejected cleanly (`CATEGORY_MIN_DIMENSION=200`, `CATEGORY_MAX_DIMENSION=2048`) | `categoryImage.js:3-4,45` |
| **TC-RES-042** | P1 | API | Product gallery upload exceeding `8` images limit (`> 8` items) | Send `9` gallery images on create or add 9th image via gallery API | Rejected cleanly with `400`/`422`; DB never stores unbounded gallery blobs per SKU | `productValidator.js` |

---

## 6. Live Full Customer-to-Admin E2E Fulfillment Roundtrip (`TC-RES-043` – `TC-RES-048`)

| Case ID | Priority | Surface | Preconditions & Test Data | Steps / API Request or Action | Expected UI + DB / API Result | Code Ref |
|---|---|---|---|---|---|---|
| **TC-RES-043** | P0 | API + Playwright UI | Seeded Vels product `P1` with known `stockQty = S`; Customer registered & logged in | Via Customer API: add `P1` to cart -> place COD order -> Open Playwright `/orders/all` (or deep-link `/orders/all/api-<id>`) | New live order appears at top of `/orders/all` (`api-*`) with accurate customer name, SKU line, total & `S - qty` in catalog | `orders.ts`, `orderService.ts` |
| **TC-RES-044** | P0 | Playwright UI + API | Live order from `TC-RES-043` (`CONFIRMED`/`PENDING`) open in `/orders/all` | Click advance action (`Advance` / Update Status modal) in Admin UI -> advance to `PACKED` -> `SHIPPED` -> `DELIVERED` | Each click triggers `PATCH /api/v1/admin/orders/:id/transition`; badge updates live & persists across full `F5` reload | `orders.ts`, `order-actions-modal.ts` |
| **TC-RES-045** | P0 | Playwright UI + API | Live COD order in `CONFIRMED`/`PACKED` open in `/orders/all` | Open Cancel modal in Admin UI -> enter reason -> confirm Cancel; verify product stock via `/api/v1/products/:id` | Status updates to `CANCELLED`, payment/ledger updates, and `P1.stockQty` returns to exact original `S` | `order-actions-modal.ts`, `orderService.js` |
| **TC-RES-046** | P1 | Playwright UI + API | Live unpaid COD order open in `/orders/all` | Click Mark Paid -> confirm (`updateAdminOrderPayment`) -> visit `/orders/payments` | `PATCH /api/v1/admin/orders/:id/payment` succeeds (`200`); `/orders/payments` lists live payment transaction (`api-pay-*`) | `orders.ts`, `payments-subtab.ts` |
| **TC-RES-047** | P1 | Playwright UI + API | Live order with GST line items & `_invoiceId` | Open Invoice modal in `/orders/all` -> click `.btn-inv-server` (`Official Server GST`) | Calls `GET /api/v1/admin/invoices/:id/html` (`fetchAdminInvoiceHtml`); official GST invoice HTML renders HSN, CGST/SGST/IGST & customer shipping address cleanly | `invoice-modal.ts`, `orderService.ts` |
| **TC-RES-048** | P1 | API + UI | Live order `ORD-XXXX` from `TC-RES-043` | Query `GET /api/v1/orders/track?orderNumber=ORD-XXXX&contact=<customerPhone>` without auth token | Public tracking returns sanitized status timeline cleanly (hides PII like full email/internal admin notes) & respects `15 / 15 min` rate limit | `publicOrderRoutes.js`, `orderInvoiceController.js` |
