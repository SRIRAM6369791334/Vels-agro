# 07. System Architecture

Status: **Phase 3 approved by the owner (P3-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03
Requirement IDs refer to document 03.

## 1. Confirmed constraints
- Extend the existing Node (Express) backend and MySQL database (BR-GEN-03)
- Three clients: Android app, admin web (`frontend/`), dealer/mechanic web (`dealorfrontend/`)
- External services: Razorpay, Shiprocket, SMS OTP (provider pending), Android push
- Small scale (BR-GEN-05)

## 2. Existing system analysis (read-only code review; nothing was run, live database not inspected)

| Area | Finding |
|---|---|
| Runtime | Express 5, ES modules, Zod validation, Helmet, CORS, rate limiting on `/api/v1/` |
| Stack A (admin) | `mysql2` raw SQL and SQL migrations: `admin_users`, `dashboard_users`, `roles`, `permissions`, `role_permissions`, `sessions`, `audit_logs`, `login_attempts` |
| Stack B (portal) | Prisma: `users` (super_admin, dealer, mechanic), `user_sessions`, `password_reset_requests`, `dealerships`, `settlement_accounts`, `sales_targets`; access and refresh tokens |
| Admin web | Auth and settings call the API. `PROJECT.md` describes mock seed data and browser storage |
| Dealer web | React pages (Dashboard, Orders, Customers, Referrals, Reports, Settings, Login). A text search of `src/` found no API calls |
| Commerce tables | No product, cart, order or payment tables found in either migration set |
| Hosting config | `render.yaml` defines only the admin static site |

### 2.1 Finding that needs attention (RSK-06)
`node/src/app.js` mounts the portal auth router before the legacy auth router on `/api/v1/auth`. Both define `GET /me`, `GET /sessions`, `POST /sessions/revoke-others`, `POST /logout` and `POST /login`. The portal router accepts only portal tokens. A legacy admin or staff token from `/auth/admin/login` or `/auth/dashboard/login` therefore appears to receive 401 on those shared paths, and the admin web client signs the user out on 401.
This comes from reading the code; it has **not** been reproduced by running it.

## 3. Proposed architecture

### 3.1 Style: modular monolith (AD-01)
One Node service, one MySQL database, domain modules with clear boundaries, plus a background worker. Microservices, Redis and a separate search engine are not justified at this scale.

```mermaid
flowchart TB
  subgraph Clients
    APP[Android app - customers]
    ADM[frontend - admin and staff]
    DLR[dealorfrontend - dealers and mechanics]
  end
  subgraph Backend[Node backend]
    GW[HTTP layer: HTTPS, CORS, rate limit, validation, auth]
    CUS[Customer API]
    AAPI[Admin API]
    PAPI[Partner API]
    HOOK[Webhook API]
    DOM[Domain modules]
    JOB[Background jobs]
  end
  DB[(MySQL)]
  FS[(File storage: images, invoices)]
  subgraph External
    RZP[Razorpay]
    SR[Shiprocket]
    SMS[SMS OTP provider - pending]
    FCM[Firebase Cloud Messaging]
  end
  APP --> GW
  ADM --> GW
  DLR --> GW
  GW --> CUS & AAPI & PAPI & HOOK
  CUS & AAPI & PAPI & HOOK --> DOM
  DOM --> DB
  DOM --> FS
  JOB --> DB
  JOB --> DOM
  DOM --> RZP & SR & SMS & FCM
  RZP --> HOOK
  SR --> HOOK
```

### 3.2 API namespaces (AD-02)
| Namespace | Audience | Authentication |
|---|---|---|
| `/api/v1/customer/...` | Android app | Customer token (OTP) |
| `/api/v1/admin/...` | Admin web | Existing admin/staff session and permissions |
| `/api/v1/partner/...` | Dealers and mechanics | Existing portal token |
| `/api/v1/webhooks/...` | Razorpay, Shiprocket | Provider verification |

### 3.3 Identity (AD-03)
Three separate identity types with separate token types; a token from one is rejected by the others.

| Identity | Store | Note |
|---|---|---|
| Admin and staff | Stack A (reuse) | Single source for admin access |
| Dealer and mechanic | Stack B `users`, `dealerships` (reuse and extend) | `super_admin` in this table to be retired from admin use |
| Customer | New customer tables | Not mixed with staff or partner accounts |

Resolving RSK-06 requires giving each auth router its own paths (admin and partner). This changes existing client calls and needs your approval when implementation starts.

### 3.4 Data access (AD-04)
Prisma for all new modules, with one migration history for new tables. Existing Stack A queries stay as they are and move gradually. No migration is created in this planning stage.

### 3.5 Stock allocation (AD-05)
At order placement stock is reduced from a warehouse automatically: the default warehouse first, then others with stock. At confirmation the admin may move an item to another warehouse (stock moves with it) or to a dealer (company stock restored).

## 4. Module architecture

| Code | Module | Main responsibility |
|---|---|---|
| M01 | Identity and access | OTP, tokens, sessions, staff permissions |
| M02 | Customer | Profile, addresses, account deletion |
| M03 | Partner | Dealers, mechanics, approval, referral codes |
| M04 | Catalogue | Categories, brands, products, media, search |
| M05 | Inventory | Warehouses, stock, transfers, movements, dealer stock |
| M06 | Pricing and offers | Prices, automatic offers, coupons |
| M07 | Cart and wishlist | Cart, wishlist, price and stock checks |
| M08 | Checkout and orders | Quote, order, items, status |
| M09 | Payments and refunds | Razorpay, COD, refunds, reconciliation |
| M10 | Fulfilment and shipping | Assignment, split, Shiprocket, tracking |
| M11 | Returns | Cancellation, return, replacement |
| M12 | Tax and invoices | GST calculation, invoices, receipts, credit notes |
| M13 | Settlements | Commission, dealer payable, dealer invoices, statements |
| M14 | Content and settings | Banners, featured products, pages, app settings |
| M15 | Reviews | Ratings and moderation |
| M16 | Notifications | Alerts and push |
| M17 | Reports | Reports and export |
| M18 | Audit and security | Audit log, rate limits |
| M19 | Purchasing | Suppliers, materials, material stock, purchase orders, goods received (added after BR-PUR-01) |

### 4.1 Dependency mapping

```mermaid
flowchart LR
  M08[Orders] --> M07[Cart]
  M08 --> M04[Catalogue]
  M08 --> M05[Inventory]
  M08 --> M06[Pricing]
  M08 --> M02[Customer]
  M09[Payments] --> M08
  M10[Fulfilment] --> M08
  M10 --> M05
  M10 --> M03[Partner]
  M11[Returns] --> M10
  M11 --> M09
  M12[Invoices] --> M10
  M13[Settlements] --> M10
  M13 --> M11
  M13 --> M03
  M15[Reviews] --> M10
  M07 --> M04
```

Every module uses M01 and M18. M16 is triggered by events from M08, M09, M10, M11 and M13. M17 reads from all modules and writes to none.

Rule: a module changes only its own tables; other modules go through its service functions. Orders, stock and money changes that must succeed together run in one database transaction.

## 5. Data flow

### 5.1 Context
```mermaid
flowchart LR
  C((Customer)) -- browse, order, return --> S[E-commerce backend]
  S -- status, invoice, alerts --> C
  A((Admin and staff)) -- catalogue, fulfilment, approvals --> S
  S -- orders, reports --> A
  P((Dealer and mechanic)) -- accept, pack, stock, invoice --> S
  S -- assignments, commission, statements --> P
  S <--> R[Razorpay]
  S <--> SH[Shiprocket]
  S --> N[SMS and push]
```

### 5.2 Order data flow
```mermaid
sequenceDiagram
  participant App
  participant API
  participant DB
  participant RZP as Razorpay
  App->>API: Request checkout quote
  API->>DB: Read cart, price, offers, stock
  API-->>App: Totals and shipping charge
  App->>API: Place order (idempotency key)
  API->>DB: Transaction: create order, reduce stock
  API->>RZP: Create payment order
  API-->>App: Payment details
  App->>RZP: Pay
  App->>API: Payment result for verification
  RZP->>API: Webhook (signature verified)
  API->>DB: Mark paid once
  API-->>App: Order status
```

## 6. Mobile app and backend communication
- HTTPS with JSON; versioned under `/api/v1`
- Short-lived access token and rotating refresh token, stored in Android secure storage
- Idempotency key on order placement, cancellation, return and refund requests
- Pagination on all lists; compressed responses; image sizes suited to slow networks
- The server calculates all prices, discounts, tax and shipping; client values are never trusted
- Push messages carry only a reference; the app fetches details from the API
- Minimum supported app version returned by a settings endpoint

## 7. Existing system integration strategy

| Item | Classification | Action |
|---|---|---|
| Express app, middleware, response format | Reuse | Align both response and error helpers into one format |
| Admin users, roles, permissions | Reuse and extend | Add e-commerce permissions |
| `audit_logs`, `login_attempts` | Reuse and extend | Cover new actions |
| Portal users, sessions, dealerships | Reuse and extend | Approval status, referral code, pickup location |
| `settlement_accounts` | Reuse and extend | Dealer and mechanic payouts |
| `sales_targets` | Unchanged | Outside this scope |
| Commerce data | New | All modules M04 to M17 and M19 |
| Admin web screens | Connect | Replace mock data with Admin APIs module by module |
| Dealer web screens | Connect | Use Partner APIs |

Suggested order: identity fix, catalogue and inventory, customer and cart, orders and payments, fulfilment and shipping, returns and invoices, settlements, content, reviews, notifications, reports.

## 8. Third-party integration architecture

| Service | Use | Inbound | Failure handling |
|---|---|---|---|
| Razorpay | Payments, refunds | Webhook with signature check | Idempotent processing; scheduled reconciliation |
| Shiprocket | Rates, serviceability, pickup locations, shipments, AWB, tracking | Webhook with token check | Retries; fallback shipping charge; manual status override |
| SMS provider (pending) | OTP | None | Provider hidden behind one interface; resend limits |
| Firebase Cloud Messaging | Push | None | Retry; in-app alert is the record |
| File storage | Product and banner images, invoices, dealer invoices | None | Private access for invoices (see AD-06) |

Each provider sits behind an adapter so it can be replaced without changing domain logic. Provider capabilities must be checked against current provider documentation before API contracts are fixed.

### 8.1 Background jobs (AD-07)
Jobs are stored in MySQL and run by a worker in the Node application: cancel unpaid orders after 15 minutes, process webhooks, retry provider calls, send notifications, reconcile payments, prepare monthly statements. Each job is safe to run twice.

### 8.2 File storage (AD-06)
Proposed: S3-compatible object storage; the database holds only file references. The hosting platform and storage vendor are pending.

## 9. Approved decisions
| ID | Decision | Alternative considered |
|---|---|---|
| AD-01 | Modular monolith with worker | Microservices: more cost and complexity |
| AD-02 | Separate namespaces per audience | Shared routes with role checks: higher risk of exposure |
| AD-03 | Three identity types; admin on Stack A, partners on Stack B | Merge all into one user table: large rework |
| AD-04 | Prisma for new modules | Raw SQL only: discards the portal work |
| AD-05 | Automatic warehouse allocation at placement | Total-only stock: warehouse balances become unreliable |
| AD-06 | Object storage for files | Server disk: lost or hard to scale on many hosts |
| AD-07 | Database-backed jobs | Redis queue: an extra service to run |

## 10. Pending requirements
OQ-02, OQ-03 (document 03); hosting platform and file storage vendor.

## 11. Identified risks
RSK-01 to RSK-05 (document 03), RSK-06 (section 2.1). RSK-07 (uncommitted portal work) is closed: the files are now in commit 45b690f.

## 12. Future enhancements
Cache layer and dedicated search if the catalogue or traffic grows; separate worker process; iOS and web customer clients on the same Customer API.
