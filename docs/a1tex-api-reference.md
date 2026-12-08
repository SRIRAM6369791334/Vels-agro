# A1tex API Reference & Vels Agro Comparison Guide

- **Reference Repository:** <https://github.com/krishnaprasath-sts/A1tex>
- **Inspected Backend Root:** `backend/node/src` (TypeScript + Express + Sequelize)
- **Generated On:** 2026-12-08
- **Purpose:** Future reference and fast-build comparison for **Vels Agro** e-commerce & admin APIs.

---

## 1. Base Architecture & Quick-Build Patterns Used by A1tex

| Pattern | How A1tex Does It | Vels Agro Adaptation |
|---|---|---|
| **Global Prefix** | `/api` | `/api/v1` |
| **Generic Admin CRUD Factory** | `resource.controller.ts` exports `resourceConfig` map (`11` entities share 5 handlers: `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`) | Use a shared `prismaCrudFactory.js` for simple tables (`coupons`, `reviews`, `enquiries`, `shipping_rates`, `settings`) to cut boilerplate |
| **Combined Mobile Home API** | `GET /api/storefront/home` returns banners + categories + featured/new/best-seller products in one round-trip | Adopt `GET /api/v1/storefront/home` after Products module is ready |
| **Image Handling** | Static `/uploads` disk folder + resize middleware + cleanup helpers | Render ephemeral disk safe: store `1:1` / `3:1` validated images in MySQL `MEDIUMBLOB` (`GET /.../image`) |
| **Products Model** | Product + `ProductVariant` (color/size) + `ProductImage` | **Vels Agro uses Direct Products ONLY (No Variants)** under `Brand -> Category -> Subcategory -> Product` + `ProductImage` |

---

## 2. Complete A1tex Endpoint Inventory (`Base: /api`)

### 2.1 Health & Utility (`routes/index.ts`, `storefront.routes.ts`)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & DB health check |
| `GET` | `/api/checkout/shipping-charge` | Public | Shipping charge calculation alias |
| `GET` | `/api/storefront/shipping-charge` | Public | Storefront shipping charge calculation |
| `GET` | `/api/storefront/pincode/:pincode` | Public | Pincode serviceability & zone check |
| `GET` | `/api/storefront/maintenance` | Public | Maintenance banner/block status |

### 2.2 Customer Auth & Addresses (`modules/auth/auth.routes.ts`, `modules/address/address.routes.ts`)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Email/Mobile + bcrypt password; sets HttpOnly cookie; merges guest cart/wishlist & links past guest orders by email |
| `POST` | `/api/auth/login` | Public | Email/Mobile (`contact`) + password; sets HttpOnly cookie; merges guest data |
| `POST` | `/api/auth/logout` | Public | Clears auth & guest cookies + cleans guest cart/wishlist |
| `GET` | `/api/auth/me` | Optional Auth | Returns `{ customer: ... }` or `{ customer: null }` |
| `PUT` | `/api/auth/profile` | Customer Auth | Updates `name`, `email`, `mobile` with duplicate check |
| `POST` | `/api/auth/forgot-password` | Public | Generates 6-digit OTP -> sends via SMTP email |
| `POST` | `/api/auth/verify-otp` | Public | Verifies 6-digit password-reset OTP |
| `POST` | `/api/auth/reset-password` | Public | Resets password after verifying 6-digit OTP |
| `POST` | `/api/auth/change-password` | Customer Auth | Verifies `currentPassword` -> sets `newPassword` |
| `GET` | `/api/auth/addresses` | Customer Auth | Lists customer addresses (`isDefault DESC`) |
| `POST` | `/api/auth/addresses` | Customer Auth | Creates address; resets other defaults if `isDefault: true` |
| `PUT` | `/api/auth/addresses/:id` | Customer Auth | Updates address; updates default flag |
| `DELETE` | `/api/auth/addresses/:id` | Customer Auth | Deletes customer address |

### 2.3 Storefront Catalog & Engagement (`modules/storefront/storefront.routes.ts`)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/storefront/home` | Public | Combined Home screen payload |
| `GET` | `/api/storefront/nav-menu` | Public | Mega-menu tree |
| `GET` | `/api/storefront/announcement-bar` | Public | Header announcement messages |
| `GET` | `/api/storefront/marquee-messages` | Public | Ticker marquee messages |
| `GET` | `/api/storefront/navigation` | Public | Combined navigation config |
| `GET` | `/api/storefront/banners` | Public | Active banners (`?placement=...`) |
| `GET` | `/api/storefront/categories` | Public | Category tree |
| `GET` | `/api/storefront/categories/by-slug/:slug` | Public | Single category detail + items |
| `GET` | `/api/storefront/products` | Public | Search, filter, pagination, sort |
| `GET` | `/api/storefront/products/:slug` | Public | Product detail by slug |
| `GET` | `/api/storefront/products/:id/related` | Public | Related products list |
| `GET` | `/api/storefront/search` | Public | Storefront search |
| `GET` | `/api/storefront/sitemap` | Public | Dynamic SEO sitemap entries |
| `GET` | `/api/storefront/shipping-config` | Public | Free-shipping threshold & rules |
| `GET` | `/api/storefront/guest-discount-popup` | Public | First-time guest discount popup config |
| `GET` | `/api/storefront/available-coupons` | Optional Auth | Eligible coupons list |
| `POST` | `/api/storefront/stock-notify` | Optional Auth | Back-in-stock alert subscription |
| `POST` | `/api/storefront/contact-enquiries` | Public | Contact form submission |
| `POST` | `/api/storefront/unsubscribe` | Public | Email campaign unsubscribe |

### 2.4 Cart & Wishlist (`modules/cart/cart.routes.ts`, `modules/wishlist/wishlist.routes.ts`)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/storefront/cart` | Optional Guest Session / Auth | Returns active cart items + totals |
| `POST` | `/api/storefront/cart` | Optional Guest Session / Auth | Add item to cart (`stockQty` check) |
| `PUT` | `/api/storefront/cart/:id` | Optional Guest Session / Auth | Update cart item quantity |
| `DELETE` | `/api/storefront/cart/:id` | Optional Guest Session / Auth | Remove single cart item |
| `DELETE` | `/api/storefront/cart` | Optional Guest Session / Auth | Clear entire cart |
| `GET` | `/api/storefront/wishlist` | Optional Guest Session / Auth | List wishlist items |
| `POST` | `/api/storefront/wishlist` | Optional Guest Session / Auth | Add/toggle wishlist product |
| `DELETE` | `/api/storefront/wishlist/:productId` | Optional Guest Session / Auth | Remove from wishlist |
| `DELETE` | `/api/storefront/wishlist` | Optional Guest Session / Auth | Clear wishlist |

### 2.5 Checkout, Orders, Payments & Product Reviews (`modules/storefront/storefront.routes.ts`)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `POST` | `/api/storefront/orders/calculate-shipping` | Public | Cart subtotal/weight shipping estimate |
| `POST` | `/api/storefront/orders/validate-coupon` | Optional Auth | Validates coupon rules & discount preview |
| `POST` | `/api/storefront/orders` | Optional Auth (Maintenance guard) | Creates pending order + order items |
| `POST` | `/api/storefront/orders/:id/confirm-cod` | Optional Auth | Confirms Cash-on-Delivery order |
| `POST` | `/api/storefront/orders/create-razorpay-order` | Optional Auth (Maintenance guard) | Creates Razorpay gateway order |
| `POST` | `/api/storefront/orders/verify-payment` | Optional Auth | Verifies Razorpay signature & marks paid |
| `GET` | `/api/storefront/orders` | Customer Auth | Logged-in customer's orders |
| `GET` | `/api/storefront/orders/auto-discount` | Optional Auth | Auto discount calculation |
| `GET` | `/api/storefront/orders/track` | Public | Track order by order number + contact |
| `GET` | `/api/storefront/orders/:id` | Optional Auth | Order detail |
| `GET` | `/api/storefront/products/:slug/reviews` | Public | Approved product reviews |
| `GET` | `/api/storefront/products/:productId/can-review` | Customer Auth | Eligibility check (purchased/delivered) |
| `POST` | `/api/storefront/products/:productId/reviews` | Customer Auth (`multipart/form-data`) | Submit review with up to 5 images |

### 2.6 Admin Auth, Analytics, Staff & Roles (`modules/admin-auth`, `modules/admin`)
| Method | Endpoint | Permission | Notes |
|---|---|---|---|
| `POST` | `/api/admin/auth/login` | Public | Admin email + password -> HttpOnly cookie + permissions list |
| `POST` | `/api/admin/auth/logout` | Public | Clears admin cookie |
| `GET` | `/api/admin/auth/me` | `requireAdminAuth` | Current admin + resolved permissions |
| `GET` | `/api/admin/dashboard` | `view_dashboard` | KPI overview |
| `GET` | `/api/admin/dashboard/sales` | `view_reports` | Revenue timeseries |
| `GET` | `/api/admin/dashboard/sales/products` | `view_reports` | Sales breakdown by product |
| `GET` | `/api/admin/dashboard/top-products` | `view_reports` | Best sellers report |
| `GET/POST/PATCH/DELETE` | `/api/admin/staff` (`/:id`) | `manage_staff` | Staff CRUD |
| `GET/POST/PUT/DELETE` | `/api/admin/roles` (`/:id`) | `manage_roles` | Role + permission matrix CRUD |
| `POST/DELETE` | `/api/admin/uploads` (`/:filename`) | `manage_products` / `manage_settings` | Image upload & removal |
| `GET/PUT` | `/api/admin/maintenance` | `manage_settings` | Storefront maintenance toggle |

### 2.7 Admin Products, Images, Stock & Excel Import (`modules/admin/admin.routes.ts`)
| Method | Endpoint | Permission | Notes |
|---|---|---|---|
| `POST` | `/api/admin/products` | `manage_products` | Dedicated product creation endpoint |
| `GET/POST/GET:id/PUT:id/DELETE:id` | `/api/admin/products` | `manage_products` | Handled by generic `resourceConfig.products` |
| `GET` | `/api/admin/products/import/sample` | `manage_products` | Download Excel template |
| `POST` | `/api/admin/products/import` | `manage_products` | Bulk Excel import (`exceljs`) |
| `GET/POST` | `/api/admin/products/:productId/images` | `manage_products` | Product gallery images |
| `DELETE` | `/api/admin/products/:productId/images/:imageId` | `manage_products` | Delete gallery image |
| `PUT` | `/api/admin/products/:productId/images/reorder` | `manage_products` | Reorder product gallery |
| `GET/PUT/POST` | `/api/admin/stock`, `/stock/batch`, `/stock/adjust` | `manage_stock` | Batch stock update & audit-logged delta adjust |
| *(A1tex Only)* | `/api/admin/products/:productId/variants/...`, `/api/admin/variants`, `/variants/import` | `manage_products` | **Not used in Vels Agro (No Variants)** |

### 2.8 Admin Orders, Razorpay Sync, Shiprocket & Invoices (`modules/admin/admin.routes.ts`)
| Method | Endpoint | Permission | Notes |
|---|---|---|---|
| `GET` | `/api/admin/orders/search`, `/pipeline/counts`, `/pipeline/:stage`, `/:id/detail` | `view_orders` | Order search & Kanban pipeline stages |
| `PUT` | `/api/admin/orders/:id/transition`, `/orders/:id/payment` | `transition_orders` | Status transitions & manual payment updates |
| `GET` | `/api/admin/orders/:id/pdf`, `/:stage/addresses/pdf`, `/:stage/invoices/pdf`, `/dispatched/cod-pending/invoices/pdf` | `view_orders` / `manage_invoices` | Address label & invoice batch PDF exports |
| `POST` | `/api/admin/orders/:id/send-recovery-email`, `/resend-status-email` | `view_orders` | Payment recovery / status emails |
| `POST` | `/api/admin/orders/sync-razorpay`, `/orders/:id/sync-razorpay` | `view_orders` | Poll Razorpay to reconcile pending payments |
| `GET` | `/api/admin/orders/my-assignments` | `view_my_orders` | Packer/dealer queue |
| `POST/DELETE` | `/api/admin/orders/:id/assign` | `assign_orders` | Assign/unassign order |
| `PATCH` | `/api/admin/orders/:id/pack` | `pack_orders` | Mark order packed |
| `GET/POST` | `/api/admin/shiprocket/status`, `/orders/:id/shiprocket` (`/tracking`, `/rates`, `/book`, `/label`, `/cancel`) | `manage_settings` / `transition_orders` | Full Shiprocket courier integration |
| `GET/POST/PUT` | `/api/admin/invoices` (`/:id/pdf`, `/:id/status`, `/bulk`, `/export/excel`, `/:id/send-email`, `/orders/:id/invoice/...`) | `manage_invoices` | GST invoice lifecycle, Excel & PDF export |

### 2.9 Generic Admin Resource CRUD + Coupons, Reviews, Shipping Rates, Email Campaigns
- **Generic Factory (`/api/admin/:resource` -> `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`):**
  - `enquiries`, `announcement-messages`, `marquee-messages`, `banners`, `categories`, `collections`, `products`, `customers`, `coupons`, `orders`, `settings`
- **Dedicated Extras:**
  - Coupons: `GET /api/admin/coupons/:id/usages`, `GET /api/admin/coupons/top-customers`
  - Reviews: `GET /api/admin/reviews`, `POST /api/admin/reviews`, `PUT /api/admin/reviews/:id/moderate`, `DELETE /api/admin/reviews/:id`
  - Shipping Rates: `GET/POST /api/admin/shipping-rates`, `POST /reset-defaults`, `PUT/DELETE /:id`
  - Email Campaigns (`/api/admin/email-campaigns`): `GET /customers`, `POST /send-general`, `POST /send`, `GET /`

### 2.10 Webhooks (`modules/webhook/webhook.routes.ts`)
| Method | Endpoint | Notes |
|---|---|---|
| `POST` | `/api/webhook/delivery-updates` | Shiprocket tracking webhook |
| `POST` | `/api/webhook/shiprocket` | Shiprocket tracking webhook alias |
| `POST` | `/api/webhook/razorpay` | Signature-verified Razorpay webhook (`payment.captured`, `order.paid`, `payment.authorized`, `payment.failed`) |

---

## 3. Auth & Addresses Comparison (`A1tex` vs `Vels Agro`)

| Area | `A1tex` (`/api/auth` & `/api/admin/auth`) | `Vels Agro` (`/api/v1/customer` & `/api/v1/auth`) | Verdict |
|---|---|---|---|
| **Customer Login** | Email/Mobile + Password (`bcrypt`), 6-digit Email OTP only for `forgot-password` | **Passwordless 4-digit OTP** (`SMS` mobile OR `Email` SMTP via `/auth/register`, `/auth/otp/request`, `/auth/otp/verify`) | **Vels Agro already stronger** (better for mobile app & farmers) |
| **Customer Tokens** | Single HttpOnly Cookie | **JWT Access + Refresh Token rotation** (`/auth/refresh`) | **Vels Agro already stronger** |
| **Profile / Account** | `GET /me`, `PUT /profile` | `GET /me`, `PATCH /me`, `PUT /devices` (FCM), `POST /me/deletion` (OTP delete) | **Vels Agro already covers App Store/Play Store rules** |
| **Referral Validation** | None | `GET /api/v1/customer/auth/referral/:code` | **Vels Agro ahead** |
| **Guest Data Merge** | `mergeGuestData()` on login/register | Planned when Cart/Wishlist is built | **Borrow `mergeGuestData` idea for Cart module** |
| **Customer Addresses** | `GET / POST / PUT / DELETE` (`firstName`, `lastName`, `address`, ...) | `GET / POST (Idempotency-Key) / PUT / DELETE / POST :id/default` + Indian `STATES`, `6-digit pincode`, `addressType (HOME/FARM/SHOP/WORK)` | **Vels Agro already stronger** |
| **Admin Portal Auth** | `login`, `logout`, `me` only | `login`, `refresh`, `forgot-password`, `reset-password`, `me`, `PUT /password`, `sessions` management, `logout`, dealership encryption | **Vels Agro much stronger** |

---

## 4. Vels Agro Fast-Build Status & Next Modules

- **Completed:** Portal Auth & Sessions, Roles/RBAC, Dealership Settings, Customer Auth (SMS + Email OTP), Customer Addresses, Audit Logs, Banners (`1200×400`), **Brands → Categories → Sub-categories** (`1:1` DB images + cascading tree).
- **Next Module 1 (Products — No Variants):**
  - Hierarchy: **`Brand → Category → Sub-category → Product`** (`products` + `product_images` tables, `1:1` images stored in MySQL `MEDIUMBLOB` for zero loss on Render, SKU / Part Number / HSN / GST / MRP / Selling Price / Wholesale / Stock Qty / Specs JSON / Compatible Models / Search Text).
  - Admin APIs: `GET/POST/PATCH/DELETE /api/v1/admin/products`, Product Multi-Image Upload/Delete/Reorder (`/images`), Stock Adjust (`/stock/adjust`), Bulk Sample/Import support.
  - Public / Mobile App APIs: `GET /api/v1/products` (filter by `brandId`, `categoryId`, `subcategoryId`, `q`, `inStock`, `featured`, price range, sort, pagination), `GET /api/v1/products/:slugOrId` (+ `related`), `GET /api/v1/products/images/:imageId` (`CORP: cross-origin`).
- **Next Module 2:** Storefront Home (`/storefront/home`) + Cart & Wishlist (with A1tex-style guest-session merge) + Coupons.
- **Next Module 3:** Checkout + Order Pipeline + Razorpay + GST Invoices PDF.
- **Next Module 4:** Shiprocket + Product Reviews + Dashboard Analytics + Email Campaigns.
