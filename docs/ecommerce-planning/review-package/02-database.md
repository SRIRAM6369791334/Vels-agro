# Database design

Part of the review package. Source documents are copied unchanged except one neutralised example code.


---

<!-- Source: 10-database-schema.md -->

# 10. Database Schema

Status: **Phase 4 approved by the owner (P4-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

No SQL or migration files are part of this phase.

## 1. Confirmed requirements
Extend the existing Node backend and MySQL database. Business rules are listed in document 03; decisions AD-01 to AD-07 in document 07.
Assumption: the customer invoice is issued by the company, including dealer-shipped items (OQ-03, CA confirmation pending).

## 2. Existing database analysis
Based on migration files and the Prisma schema in the repository. **The live database was not inspected**, so it may differ.

### 2.1 Existing tables to reuse
| Table | Note |
|---|---|
| admin_users | Super admin accounts |
| dashboard_users | Staff accounts |
| roles | Staff roles |
| permissions | New permission rows only (data) |
| role_permissions | Role mapping |
| sessions | Admin and staff sessions |
| login_attempts | Admin lockout |
| schema_migrations | SQL migration history |
| user_sessions | Partner sessions |
| password_reset_requests | Partner password reset |
| sales_targets | Unrelated; unchanged |

### 2.2 Existing tables requiring modification
| Table | Change |
|---|---|
| dealerships | Dealer business. Only added columns are listed; existing columns stay |
| users | Dealer and mechanic logins (portal). Only the added column and relevant existing columns are listed |
| settlement_accounts | Partner payout account. Bank columns become optional so a UPI-only mechanic can be paid |
| audit_logs | Existing audit trail. Only the changed column is listed |

### 2.3 New tables required (60)
| Area | Table | Purpose |
|---|---|---|
| Customer and identity | customers | Customer accounts for the Android app |
| Customer and identity | customer_otps | OTP requests for registration and login |
| Customer and identity | customer_sessions | Customer refresh token sessions |
| Customer and identity | customer_devices | Push notification tokens |
| Customer and identity | customer_addresses | Customer delivery addresses |
| Partners | partner_profiles | Approval, referral code and commission identity of dealers and mechanics |
| Catalogue | categories | Product categories |
| Catalogue | subcategories | Subcategories of a category |
| Catalogue | brands | Brand or manufacturer master |
| Catalogue | products | Sellable items (no variants) |
| Catalogue | product_images | Product pictures |
| Catalogue | product_related | Related products chosen by admin |
| Inventory | warehouses | Company warehouses |
| Inventory | warehouse_stock | Current stock per warehouse and product |
| Inventory | dealer_stock | Stock reported by dealers |
| Inventory | stock_movements | Append-only history of every stock change |
| Inventory | stock_transfers | Transfers between warehouses |
| Inventory | stock_transfer_items | Products in a transfer |
| Purchasing and materials | suppliers | Suppliers the company buys from |
| Purchasing and materials | materials | Raw materials and packaging |
| Purchasing and materials | material_stock | Material stock per warehouse |
| Purchasing and materials | material_movements | Append-only material stock history |
| Purchasing and materials | purchase_orders | Orders placed with suppliers |
| Purchasing and materials | purchase_order_items | Purchase order lines (product or material) |
| Purchasing and materials | purchase_receipts | Goods receipts |
| Purchasing and materials | purchase_receipt_items | Received quantities |
| Offers, cart and wishlist | offers | Automatic product and category offers |
| Offers, cart and wishlist | coupons | Coupon codes |
| Offers, cart and wishlist | coupon_redemptions | Use of a coupon by a customer |
| Offers, cart and wishlist | cart_items | Server-side cart |
| Offers, cart and wishlist | wishlist_items | Saved products |
| Orders and payments | orders | Customer orders |
| Orders and payments | order_items | Order lines with price and tax snapshot |
| Orders and payments | order_item_allocations | Warehouse from which each ordered unit was reserved |
| Orders and payments | order_status_history | Status changes of an order |
| Orders and payments | cancellations | Item and quantity cancellations |
| Orders and payments | payments | Online payment attempts and COD records |
| Orders and payments | refunds | Refunds (gateway and manual) |
| Fulfilment and shipping | fulfilments | A group of order lines supplied from one warehouse or one dealer, including the dealer request and amount |
| Fulfilment and shipping | fulfilment_items | Quantities in a fulfilment |
| Fulfilment and shipping | shipments | Courier shipments: forward, replacement and return pickup |
| Fulfilment and shipping | shipment_events | Tracking history |
| Fulfilment and shipping | return_requests | Return requests for refund or replacement |
| Fulfilment and shipping | return_items | Lines in a return request |
| Invoices | invoices | GST invoices and credit notes |
| Invoices | invoice_items | Invoice lines, frozen at issue |
| Invoices | document_sequences | Gap-controlled number series |
| Settlements | partner_payouts | Monthly manual payment to a partner |
| Settlements | commission_entries | Referral commission ledger |
| Settlements | dealer_invoices | Invoices uploaded by dealers |
| Settlements | dealer_payable_entries | Dealer fulfilment amount ledger |
| Content, reviews and notifications | banners | Home and promotional banners |
| Content, reviews and notifications | content_pages | Information and policy pages |
| Content, reviews and notifications | product_reviews | Ratings and comments |
| Content, reviews and notifications | notification_campaigns | Messages sent by admin |
| Content, reviews and notifications | notifications | In-app alert list per customer |
| Platform | app_settings | Configurable business settings |
| Platform | idempotency_keys | Duplicate request protection |
| Platform | webhook_events | Received provider webhooks |
| Platform | background_jobs | Database-backed job queue (AD-07) |

### 2.4 Optional future tables
| Table | Note |
|---|---|
| cycle_counts, warehouse capacity | Existing screens; later release |
| machine_brands, machine_models | If free-text compatibility proves weak |
| support_tickets | Customer support |
| loyalty_ledger | Loyalty points |

## 3. Table relationship matrix
| Child table | Column | Parent | Cardinality | On delete |
|---|---|---|---|---|
| customers | referrer_partner_id | partner_profiles.id | many to zero or one | RESTRICT |
| customer_sessions | customer_id | customers.id | many to one | CASCADE |
| customer_devices | customer_id | customers.id | many to one | CASCADE |
| customer_addresses | customer_id | customers.id | many to one | CASCADE |
| partner_profiles | user_id | users.id | many to one | RESTRICT |
| users | dealership_id | dealerships.id | many to zero or one | SET NULL |
| settlement_accounts | user_id | users.id | many to one | CASCADE |
| subcategories | category_id | categories.id | many to one | RESTRICT |
| products | category_id | categories.id | many to one | RESTRICT |
| products | subcategory_id | subcategories.id | many to zero or one | RESTRICT |
| products | brand_id | brands.id | many to zero or one | RESTRICT |
| product_images | product_id | products.id | many to one | CASCADE |
| product_related | product_id | products.id | many to one | CASCADE |
| product_related | related_product_id | products.id | many to one | CASCADE |
| warehouse_stock | warehouse_id | warehouses.id | many to one | RESTRICT |
| warehouse_stock | product_id | products.id | many to one | RESTRICT |
| dealer_stock | dealership_id | dealerships.id | many to one | RESTRICT |
| dealer_stock | product_id | products.id | many to one | RESTRICT |
| stock_movements | product_id | products.id | many to one | RESTRICT |
| stock_movements | warehouse_id | warehouses.id | many to zero or one | RESTRICT |
| stock_movements | dealership_id | dealerships.id | many to zero or one | RESTRICT |
| stock_transfers | from_warehouse_id | warehouses.id | many to one | RESTRICT |
| stock_transfers | to_warehouse_id | warehouses.id | many to one | RESTRICT |
| stock_transfer_items | transfer_id | stock_transfers.id | many to one | CASCADE |
| stock_transfer_items | product_id | products.id | many to one | RESTRICT |
| offers | product_id | products.id | many to zero or one | RESTRICT |
| offers | category_id | categories.id | many to zero or one | RESTRICT |
| offers | subcategory_id | subcategories.id | many to zero or one | RESTRICT |
| coupons | customer_id | customers.id | many to zero or one | CASCADE |
| coupons | partner_id | partner_profiles.id | many to zero or one | RESTRICT |
| coupons | category_id | categories.id | many to zero or one | RESTRICT |
| coupons | product_id | products.id | many to zero or one | RESTRICT |
| coupon_redemptions | coupon_id | coupons.id | many to one | RESTRICT |
| coupon_redemptions | customer_id | customers.id | many to one | RESTRICT |
| coupon_redemptions | order_id | orders.id | many to one | RESTRICT |
| cart_items | customer_id | customers.id | many to one | CASCADE |
| cart_items | product_id | products.id | many to one | CASCADE |
| wishlist_items | customer_id | customers.id | many to one | CASCADE |
| wishlist_items | product_id | products.id | many to one | CASCADE |
| orders | customer_id | customers.id | many to one | RESTRICT |
| orders | referrer_partner_id | partner_profiles.id | many to zero or one | RESTRICT |
| order_items | order_id | orders.id | many to one | RESTRICT |
| order_items | product_id | products.id | many to one | RESTRICT |
| order_items | offer_id | offers.id | many to zero or one | RESTRICT |
| order_item_allocations | order_item_id | order_items.id | many to one | RESTRICT |
| order_item_allocations | warehouse_id | warehouses.id | many to one | RESTRICT |
| order_status_history | order_id | orders.id | many to one | RESTRICT |
| cancellations | order_item_id | order_items.id | many to one | RESTRICT |
| payments | order_id | orders.id | many to one | RESTRICT |
| refunds | order_id | orders.id | many to one | RESTRICT |
| refunds | payment_id | payments.id | many to zero or one | RESTRICT |
| fulfilments | order_id | orders.id | many to one | RESTRICT |
| fulfilments | warehouse_id | warehouses.id | many to zero or one | RESTRICT |
| fulfilments | dealership_id | dealerships.id | many to zero or one | RESTRICT |
| fulfilment_items | fulfilment_id | fulfilments.id | many to one | CASCADE |
| fulfilment_items | order_item_id | order_items.id | many to one | RESTRICT |
| shipments | fulfilment_id | fulfilments.id | many to zero or one | RESTRICT |
| shipments | return_request_id | return_requests.id | many to zero or one | RESTRICT |
| shipment_events | shipment_id | shipments.id | many to one | CASCADE |
| return_requests | order_id | orders.id | many to one | RESTRICT |
| return_requests | customer_id | customers.id | many to one | RESTRICT |
| return_requests | destination_warehouse_id | warehouses.id | many to zero or one | RESTRICT |
| return_requests | destination_dealership_id | dealerships.id | many to zero or one | RESTRICT |
| return_items | return_request_id | return_requests.id | many to one | CASCADE |
| return_items | order_item_id | order_items.id | many to one | RESTRICT |
| invoices | original_invoice_id | invoices.id | many to zero or one | RESTRICT |
| invoices | order_id | orders.id | many to one | RESTRICT |
| invoices | shipment_id | shipments.id | many to zero or one | RESTRICT |
| invoice_items | invoice_id | invoices.id | many to one | RESTRICT |
| invoice_items | order_item_id | order_items.id | many to one | RESTRICT |
| partner_payouts | partner_id | partner_profiles.id | many to one | RESTRICT |
| commission_entries | partner_id | partner_profiles.id | many to one | RESTRICT |
| commission_entries | order_id | orders.id | many to one | RESTRICT |
| commission_entries | order_item_id | order_items.id | many to one | RESTRICT |
| commission_entries | payout_id | partner_payouts.id | many to zero or one | RESTRICT |
| dealer_invoices | dealership_id | dealerships.id | many to one | RESTRICT |
| dealer_payable_entries | partner_id | partner_profiles.id | many to one | RESTRICT |
| dealer_payable_entries | fulfilment_id | fulfilments.id | many to one | RESTRICT |
| dealer_payable_entries | dealer_invoice_id | dealer_invoices.id | many to zero or one | RESTRICT |
| dealer_payable_entries | payout_id | partner_payouts.id | many to zero or one | RESTRICT |
| product_reviews | product_id | products.id | many to one | RESTRICT |
| product_reviews | customer_id | customers.id | many to one | RESTRICT |
| product_reviews | order_item_id | order_items.id | many to one | RESTRICT |
| notification_campaigns | customer_id | customers.id | many to zero or one | CASCADE |
| notification_campaigns | partner_id | partner_profiles.id | many to zero or one | RESTRICT |
| notification_campaigns | coupon_id | coupons.id | many to zero or one | RESTRICT |
| notifications | customer_id | customers.id | many to one | CASCADE |
| notifications | campaign_id | notification_campaigns.id | many to zero or one | SET NULL |
| materials | default_supplier_id | suppliers.id | many to zero or one | RESTRICT |
| material_stock | warehouse_id | warehouses.id | many to one | RESTRICT |
| material_stock | material_id | materials.id | many to one | RESTRICT |
| material_movements | material_id | materials.id | many to one | RESTRICT |
| material_movements | warehouse_id | warehouses.id | many to one | RESTRICT |
| purchase_orders | supplier_id | suppliers.id | many to one | RESTRICT |
| purchase_orders | warehouse_id | warehouses.id | many to one | RESTRICT |
| purchase_order_items | purchase_order_id | purchase_orders.id | many to one | CASCADE |
| purchase_order_items | product_id | products.id | many to zero or one | RESTRICT |
| purchase_order_items | material_id | materials.id | many to zero or one | RESTRICT |
| purchase_receipts | purchase_order_id | purchase_orders.id | many to one | RESTRICT |
| purchase_receipt_items | purchase_receipt_id | purchase_receipts.id | many to one | RESTRICT |
| purchase_receipt_items | purchase_order_item_id | purchase_order_items.id | many to one | RESTRICT |
| stock_transfer_items | material_id | materials.id | many to zero or one | RESTRICT |
| return_requests | source_shipment_id | shipments.id | many to one | RESTRICT |

## 4. Normalization analysis
- The design targets third normal form: masters (products, categories, brands, warehouses, partners) are stored once and referenced
- Deliberate, historical copies: order address, order item price, name, tax and return window; invoice seller, address and line amounts; commission rate. A later master change must not alter past documents
- Deliberate derived values: order totals, `products.rating_average` and `rating_count`, `products.search_text`, `stock_movements.balance_after`, payout totals. Each is written in the same transaction as its source and can be recalculated
- JSON is used only for display data (specifications, photo list, billing snapshot) and raw payloads
- `warehouse_stock` and `dealer_stock` are separate so that company availability cannot include dealer stock by mistake

## 5. Data integrity rules
| ID | Rule | Enforced by |
|---|---|---|
| DI-01 | Stock is never negative | Unsigned column, conditional update |
| DI-02 | One live coupon use per customer | Unique key with generated flag |
| DI-03 | Cancelled plus refunded returns never exceed ordered quantity; for each delivered shipment line, units under return never exceed units delivered in that shipment (DC-04) | Check and locked order |
| DI-04 | Total refunds never exceed amount paid; return shipping reimbursements are counted separately (DC-03) | Locked payment row in service |
| DI-05 | A payment or webhook is applied once | Unique gateway ids and event key |
| DI-06 | Commission and dealer entries are not duplicated | Unique `source_key` |
| DI-07 | Referrer of a customer never changes | Service rule, audit |
| DI-08 | Issued invoices are never edited or deleted | Service rule; correction by credit note |
| DI-09 | Exactly one default warehouse, one default address per customer | Transaction in service |
| DI-10 | Paid ledger entries are not changed; corrections are adjustment rows | Service rule |
| DI-11 | Material stock is never negative | Unsigned column, conditional update |
| DI-12 | Received quantity never exceeds ordered quantity; stock rises only by received quantity | Locked purchase order |
| DI-13 | A lost or damaged shipment is resolved only once | Locked shipment row |

## 6. Transaction management strategy
Default isolation: InnoDB repeatable read, with explicit row locks. External calls (Razorpay, Shiprocket, SMS, push) are never made inside a database transaction; intent is saved, committed, then processed with an idempotency key.

| Operation | Writes in one transaction |
|---|---|
| Place order | order, items, allocations, stock, movements, coupon redemption, payment row, commission pending, idempotency result, cancel job |
| Confirm payment | payment, order status, history |
| Auto-cancel | lock order, re-check unpaid, cancel, release stock and coupon, commission cancelled |
| Dealer accepts | fulfilment, company stock release, dealer stock reduce, movements, payable entry |
| Create shipment (after provider success) | shipment, invoice, invoice items, number sequence, status |
| Cancel item | cancellation, quantities, stock, refund request, commission, payable, totals |
| Receive return | inspection, admin decision per item, stock for accepted usable items, refund or replacement, credit note, ledger adjustments |
| Mark payout paid | payout and linked ledger entries |
| Receive purchase | lock order, receipt and items, received quantities, product or material stock, movements, order status |
| Material adjustment or transfer | material stock and movements |
| Resolve lost or damaged parcel | lock shipment, resolution; re-send: stock, movements and new shipment intent; refund or cancel: cancellation record without stock return, refund request, commission, dealer ledger, totals |

If the shipment provider succeeds but saving fails, a reconciliation job matches by provider order id.

## 7. Concurrent inventory update strategy
1. Allocate with a conditional update: reduce only where quantity is at least the requested amount, and treat zero affected rows as out of stock
2. Lock product rows in ascending `(product_id, warehouse_id)` order to avoid deadlocks; retry a deadlocked transaction a limited number of times
3. Default warehouse first, then others (AD-05)
4. Every change writes a `stock_movements` row in the same transaction
5. Dealer stock is changed the same way; a dealer's manual report records the difference as `DEALER_REPORT`
6. A nightly check compares balances with movement history and reports differences

## 8. Soft delete and hard delete strategy
| Data | Method |
|---|---|
| Products, categories, subcategories, brands, offers, coupons, banners, addresses, suppliers, materials | Soft delete (`deleted_at`) |
| Customers | Anonymise and mark DELETED; keep financial records |
| Partners, warehouses | Deactivate |
| Orders, payments, refunds, invoices, ledgers, stock movements, material movements, purchase orders and receipts, audit logs | Never deleted (confirmed, OQ-14) |
| Cart, wishlist, devices, sessions | Hard delete allowed |
| OTPs, idempotency keys, completed jobs, processed webhooks | Purged after a retention period (proposed: 30, 2, 30 and 180 days). Audit logs are not purged |

Unique values of soft-deleted rows (SKU, coupon code, referral code) stay reserved. Category and subcategory names stay reserved too; restoring is preferred to re-creating.

## 9. Audit trail strategy
Reuse `audit_logs` for staff, partner, customer and system actions: price, stock, setting, role, order status override, refund, payout, approval, purchase order, purchase payment, material stock, lost parcel resolution, return decision and payout detail changes, with before and after values. Secrets, OTPs and bank details are never written. `order_status_history`, `shipment_events` and `stock_movements` hold operational history. Audit rows are append only.

## 10. Database security strategy
See document 14.

## 11. Backup and recovery strategy
- Confirmed: daily backup
- Proposed: daily full backup kept 30 days and a monthly copy kept 12 months; binary logging for point-in-time recovery; encrypted copy in a different location; file storage backed up too; restore test every quarter
- Proposed targets: lose at most 15 minutes of data (needs binary logs), restore within 4 hours
- Confirmed: order, invoice and payment records are kept without time limit, so storage and backup size grow continuously

## 12. Scalability strategy
The confirmed size fits one MySQL server. Proposed order if growth requires it: tune queries and indexes; connection pool sizing; cache catalogue reads; read replica for reports; archive old events, notifications and webhooks; summary tables; partition only very large history tables.

## 13. Proposed technical decisions
| ID | Decision |
|---|---|
| DB-01 | Customers are a new table, separate from staff and partner users |
| DB-02 | Partner approval and referral code live in `partner_profiles`; `users` is not restructured |
| DB-03 | Category and subcategory are two tables (two fixed levels) |
| DB-04 | A `fulfilments` table holds the source, dealer response and dealer amount; shipments hang from it |
| DB-05 | Commission and dealer payable are ledgers settled by `partner_payouts` |
| DB-06 | Coupons may optionally be limited to a category or product |
| DB-07 | One settings table for business switches and rates |
| DB-08 | For split orders the shipping charge is billed and, for COD, collected on the first shipment |

## 14. Pending requirements
| ID | Question |
|---|---|
| OQ-02 | SMS OTP provider |
| OQ-03 | CA: dealer shipments, invoice number format, tax on shipping, supply state |

## 15. Identified risks
- The live database may differ from the repository
- Two migration histories (SQL runner and Prisma) must be reconciled before any new migration (AD-04)
- A CA answer under OQ-03 may change invoice and dealer tables
- Local development must use the same MySQL major version as production
- Dealer registration does not collect city and state, which `dealerships` requires; proposed: derive from pincode and let the admin correct at approval

## 16. Future enhancements
See section 2.4.


---

<!-- Source: 11-database-data-dictionary.md -->

# 11. Database Data Dictionary

Status: **Phase 4 approved by the owner (P4-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

No SQL or migration files are part of this phase.

## Conventions (proposed)
- MySQL, InnoDB, utf8mb4; times in UTC as DATETIME(3); money DECIMAL(12,2) in INR
- New tables use BIGINT UNSIGNED ids; columns referencing existing `users` and `dealerships` use INT
- Status values are VARCHAR with a check constraint, so new values need no column type change
- Target server: MySQL 8.0 or above; CHECK constraints need 8.0.16 or later. Services validate the same rules
- Key column: PK primary key, FK foreign key with delete rule, UQ unique. Example values are illustrations only

## Customer and identity

### customers
**Class:** New  
**Purpose:** Customer accounts for the Android app

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| full_name | VARCHAR(150) | No | none |  | 2-150 characters | Kumar S |
| mobile | VARCHAR(15) | Yes | NULL | UQ | E.164; login id; not editable; NULL only after account deletion | +919800000001 |
| email | VARCHAR(191) | Yes | NULL |  | Optional, editable, format checked | kumar@example.com |
| referrer_partner_id | BIGINT UNSIGNED | Yes | NULL | FK partner_profiles.id (on delete RESTRICT) | Set at registration only; never changed | 12 |
| status | VARCHAR(20) | No | ACTIVE |  | ACTIVE, BLOCKED, DELETED | ACTIVE |
| mobile_verified_at | DATETIME(3) | No | none |  | Set when OTP succeeds | 2026-12-03 06:30:00.000 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Set on account deletion; personal data anonymised | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: mobile
- Check constraints: status in ('ACTIVE','BLOCKED','DELETED')
- Indexes: referrer_partner_id; status, created_at
- References: referrer_partner_id -> partner_profiles.id
- Referenced by: cart_items, coupon_redemptions, coupons, customer_addresses, customer_devices, customer_sessions, notification_campaigns, notifications, orders, product_reviews, return_requests, wishlist_items
- Business rules: An account row is created only after OTP verification; Deletion anonymises the row; orders and invoices are kept

### customer_otps
**Class:** New  
**Purpose:** OTP requests for registration and login

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| mobile | VARCHAR(15) | No | none |  | E.164 | +919800000001 |
| otp_hash | CHAR(64) | No | none |  | Keyed hash; plain OTP never stored | 9f2c... |
| purpose | VARCHAR(20) | No | LOGIN |  | LOGIN or REGISTER | LOGIN |
| attempt_count | TINYINT UNSIGNED | No | 0 |  | Locked at the configured limit | 1 |
| expires_at | DATETIME(3) | No | none |  | created_at + 5 minutes | 2026-12-03 06:35:00.000 |
| consumed_at | DATETIME(3) | Yes | NULL |  | Single use | NULL |
| ip_address | VARCHAR(45) | Yes | NULL |  | For rate limiting | 203.0.113.10 |
| provider_message_id | VARCHAR(100) | Yes | NULL |  | From SMS provider | msg_123 |
| pending_full_name | VARCHAR(150) | Yes | NULL |  | Register form, until the OTP is used or replaced | Ravi |
| pending_email | VARCHAR(191) | Yes | NULL |  | Register form | NULL |
| pending_referrer_id | BIGINT UNSIGNED | Yes | NULL |  | Referrer checked at register | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Check constraints: purpose in ('LOGIN','REGISTER')
- Indexes: mobile, created_at; ip_address, created_at; expires_at; created_at
- Business rules: A new OTP invalidates earlier unused ones for the same mobile; Rows older than 30 days are purged (proposed)

### customer_sessions
**Class:** New  
**Purpose:** Customer refresh token sessions

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | CHAR(36) | No | none | PK | UUID | 7b0c1f2e-0000-4000-8000-000000000001 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete CASCADE) | Owner | 101 |
| refresh_token_hash | CHAR(64) | No | none | UQ | SHA-256; rotated on each refresh | ab31... |
| previous_token_hash | CHAR(64) | Yes | NULL |  | Hash of the token before the last rotation; detects reuse (added at implementation) | NULL |
| device_label | VARCHAR(180) | Yes | NULL |  | From the app | Redmi Note |
| expires_at | DATETIME(3) | No | none |  | Refresh lifetime | 2027-01-02 06:30:00.000 |
| last_active_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | Updated on refresh | 2026-12-03 06:30:00.000 |
| revoked_at | DATETIME(3) | Yes | NULL |  | Logout, block or deletion | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: refresh_token_hash
- Indexes: customer_id, revoked_at; previous_token_hash; expires_at
- References: customer_id -> customers.id

### customer_devices
**Class:** New  
**Purpose:** Push notification tokens

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete CASCADE) | Owner | 101 |
| push_token | VARCHAR(255) | No | none | UQ | FCM registration token; moves to the latest customer | fcm_abc |
| app_version | VARCHAR(20) | Yes | NULL |  | For force-update analysis | 1.0.0 |
| is_active | BOOLEAN | No | 1 |  | Off when the provider rejects the token | 1 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: push_token
- Indexes: customer_id, is_active
- References: customer_id -> customers.id

### customer_addresses
**Class:** New  
**Purpose:** Customer delivery addresses

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete CASCADE) | Owner | 101 |
| full_name | VARCHAR(150) | No | none |  | Required | Kumar S |
| phone | VARCHAR(15) | No | none |  | Valid Indian mobile | +919800000001 |
| pincode | CHAR(6) | No | none |  | 6 digits | 625001 |
| address_line | VARCHAR(255) | No | none |  | House no, building, street | 12, North Street |
| area | VARCHAR(150) | No | none |  | Area, village, taluk | Melur |
| landmark | VARCHAR(150) | Yes | NULL |  | Optional | Near bus stand |
| city_district | VARCHAR(100) | No | none |  | Required | Madurai |
| state | VARCHAR(80) | No | none |  | From state list; used for GST | Tamil Nadu |
| address_type | VARCHAR(10) | No | HOME |  | HOME, FARM, SHOP, WORK | FARM |
| is_default | BOOLEAN | No | 0 |  | One default per customer | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Check constraints: address_type in ('HOME','FARM','SHOP','WORK'); pincode matches 6 digits
- Indexes: customer_id, deleted_at, is_default
- References: customer_id -> customers.id
- Business rules: Changing the default runs in one transaction; Orders copy the address, so later edits do not change past orders

## Partners

### partner_profiles
**Class:** New  
**Purpose:** Approval, referral code and commission identity of dealers and mechanics

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| user_id | INT | No | none | FK users.id (on delete RESTRICT) | users.role is dealer or mechanic | 7 |
| partner_type | VARCHAR(10) | No | none |  | DEALER or MECHANIC | MECHANIC |
| referral_code | VARCHAR(20) | Yes | NULL | UQ | Generated on approval; never reused | MEC0102 |
| status | VARCHAR(20) | No | PENDING |  | PENDING, ACTIVE, REJECTED, DEACTIVATED | ACTIVE |
| source | VARCHAR(10) | No | none |  | ADMIN or SELF | SELF |
| address | VARCHAR(255) | No | none |  | From registration | 12, Bazaar Street |
| area | VARCHAR(150) | No | none |  | From registration | Melur |
| pincode | CHAR(6) | No | none |  | 6 digits | 625106 |
| gstin | VARCHAR(15) | Yes | NULL |  | Required for dealers, optional for mechanics (proposed); format checked | (GSTIN) |
| rejection_reason | VARCHAR(255) | Yes | NULL |  | Required when REJECTED | NULL |
| approved_at | DATETIME(3) | Yes | NULL |  | Set on approval | 2026-12-03 06:30:00.000 |
| approved_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| approved_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: referral_code, (user_id)
- Check constraints: partner_type in ('DEALER','MECHANIC'); status in ('PENDING','ACTIVE','REJECTED','DEACTIVATED'); ACTIVE requires referral_code
- Indexes: status, partner_type
- References: user_id -> users.id
- Referenced by: commission_entries, coupons, customers, dealer_payable_entries, notification_campaigns, orders, partner_payouts
- Business rules: A code works for new registrations only while ACTIVE; Fulfilment uses dealerships; referral uses this profile

### dealerships
**Class:** Existing: modify  
**Purpose:** Dealer business. Only added columns are listed; existing columns stay

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | INT | No | existing | PK | Existing column | 4 |
| is_fulfilment_active | BOOLEAN | No | 0 |  | Can receive assignments | 1 |
| pickup_location_code | VARCHAR(100) | Yes | NULL | UQ | Pickup location registered in Shiprocket | DLR-SRIAGRO |
| latitude | DECIMAL(9,6) | Yes | NULL |  | Optional, to show distance | 9.925200 |
| longitude | DECIMAL(9,6) | Yes | NULL |  | Optional | 78.119800 |

- Unique: pickup_location_code
- Indexes: is_fulfilment_active, state; postal_pin
- Referenced by: dealer_invoices, dealer_stock, fulfilments, return_requests, stock_movements, users

### users
**Class:** Existing: modify  
**Purpose:** Dealer and mechanic logins (portal). Only the added column and relevant existing columns are listed

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | INT | No | existing | PK | Existing column | 7 |
| role | ENUM | No | existing |  | dealer or mechanic for partners | mechanic |
| dealership_id | INT | Yes | existing | FK dealerships.id (on delete SET NULL) | Existing relation | 4 |
| must_change_password | BOOLEAN | No | 0 |  | Set for admin-created accounts with a temporary password | 1 |

- References: dealership_id -> dealerships.id
- Referenced by: partner_profiles, settlement_accounts
- Business rules: email and password are required; phone is required for partners and unique; Phone and email are not OTP verified

### settlement_accounts
**Class:** Existing: modify  
**Purpose:** Partner payout account. Bank columns become optional so a UPI-only mechanic can be paid

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | INT | No | existing | PK | Existing column | 2 |
| user_id | INT | No | existing | FK users.id (on delete CASCADE) | Existing relation | 7 |
| account_number | VARCHAR(255) | Yes | existing |  | Change to nullable; stays encrypted | (encrypted) |
| bank_name | VARCHAR(120) | Yes | existing |  | Change to nullable | Indian Bank |
| ifsc | VARCHAR(20) | Yes | existing |  | Change to nullable | IDIB000X001 |
| upi_id | VARCHAR(120) | Yes | existing |  | Existing | ravi@upi |

- Check constraints: either upi_id, or account_number with ifsc
- References: user_id -> users.id

## Catalogue

### categories
**Class:** New  
**Purpose:** Product categories

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| name | VARCHAR(120) | No | none | UQ | Required | Rotavator Parts |
| image_key | VARCHAR(255) | Yes | NULL |  | File storage reference | cat/rotavator.jpg |
| sort_order | INT | No | 0 |  | Display order | 1 |
| is_active | BOOLEAN | No | 1 |  | Inactive hides it and its products in the app | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: name
- Indexes: is_active, sort_order
- Referenced by: coupons, offers, products, subcategories

### subcategories
**Class:** New  
**Purpose:** Subcategories of a category

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| category_id | BIGINT UNSIGNED | No | none | FK categories.id (on delete RESTRICT) | Parent | 3 |
| name | VARCHAR(120) | No | none |  | Unique within the category | Blades |
| image_key | VARCHAR(255) | Yes | NULL |  | File reference | sub/blades.jpg |
| sort_order | INT | No | 0 |  | Display order | 1 |
| is_active | BOOLEAN | No | 1 |  | Visibility | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (category_id, name)
- Indexes: category_id, is_active, sort_order
- References: category_id -> categories.id
- Referenced by: offers, products

### brands
**Class:** New  
**Purpose:** Brand or manufacturer master

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| name | VARCHAR(120) | No | none | UQ | Required | Sample Brand |
| logo_key | VARCHAR(255) | Yes | NULL |  | File reference | brand/sample.png |
| is_active | BOOLEAN | No | 1 |  | Visibility | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: name
- Referenced by: products

### products
**Class:** New  
**Purpose:** Sellable items (no variants)

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| sku | VARCHAR(60) | No | none | UQ | SKU; never reused | RB-006 |
| part_number | VARCHAR(80) | Yes | NULL |  | Manufacturer part number | 575-BL-06 |
| name | VARCHAR(200) | No | none |  | Required | Rotavator Blade 6 inch |
| category_id | BIGINT UNSIGNED | No | none | FK categories.id (on delete RESTRICT) | Required | 3 |
| subcategory_id | BIGINT UNSIGNED | Yes | NULL | FK subcategories.id (on delete RESTRICT) | Must belong to category_id | 9 |
| brand_id | BIGINT UNSIGNED | Yes | NULL | FK brands.id (on delete RESTRICT) | Optional | 2 |
| description | TEXT | Yes | NULL |  | Plain text | Boron steel blade |
| specifications | JSON | Yes | NULL |  | List of label and value | [{"Material":"Boron steel"}] |
| compatible_models | TEXT | Yes | NULL |  | Free text, comma separated | Model X 45HP, Model Y 50HP |
| search_text | TEXT | No | none |  | System built: name, SKU, part number, models; lower case, with a space-free copy | rotavatorblade6inch rb006 |
| mrp | DECIMAL(12,2) | No | none |  | Greater than 0 | 300.00 |
| selling_price | DECIMAL(12,2) | No | none |  | GST included; at most mrp | 250.00 |
| gst_rate | DECIMAL(5,2) | No | 0.00 |  | 0 to 100; confirm rates with CA | 12.00 |
| hsn_code | VARCHAR(10) | No | none |  | 4 to 8 digits | 84329010 |
| weight_kg | DECIMAL(8,3) | No | none |  | Greater than 0 | 0.800 |
| length_cm | DECIMAL(8,2) | No | none |  | Greater than 0 | 30.00 |
| width_cm | DECIMAL(8,2) | No | none |  | Greater than 0 | 10.00 |
| height_cm | DECIMAL(8,2) | No | none |  | Greater than 0 | 4.00 |
| is_returnable | BOOLEAN | No | 1 |  | Off = non-returnable | 1 |
| return_window_days | SMALLINT UNSIGNED | Yes | NULL |  | NULL = app_settings default | 7 |
| low_stock_threshold | INT UNSIGNED | No | 5 |  | For low stock view | 5 |
| is_featured | BOOLEAN | No | 0 |  | Home page | 0 |
| is_active | BOOLEAN | No | 1 |  | Sellable and visible | 1 |
| rating_average | DECIMAL(3,2) | No | 0.00 |  | Derived from approved reviews | 4.20 |
| rating_count | INT UNSIGNED | No | 0 |  | Derived | 15 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: sku
- Check constraints: selling_price > 0 and selling_price <= mrp; gst_rate between 0 and 100; weight_kg > 0
- Indexes: category_id, subcategory_id, is_active; brand_id, is_active; is_active, selling_price; is_featured, is_active; part_number; FULLTEXT(name, search_text)
- References: category_id -> categories.id; subcategory_id -> subcategories.id; brand_id -> brands.id
- Referenced by: cart_items, coupons, dealer_stock, offers, order_items, product_images, product_related, product_reviews, stock_movements, stock_transfer_items, warehouse_stock, wishlist_items, purchase_order_items

### product_images
**Class:** New  
**Purpose:** Product pictures

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete CASCADE) | Parent | 55 |
| image_key | VARCHAR(255) | No | none |  | File reference; type and size checked | prod/55/1.jpg |
| sort_order | INT | No | 0 |  | Lowest is the main image | 0 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Indexes: product_id, sort_order
- References: product_id -> products.id

### product_related
**Class:** New  
**Purpose:** Related products chosen by admin

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| product_id | BIGINT UNSIGNED | No | none | PK, FK products.id (on delete CASCADE) | Source | 55 |
| related_product_id | BIGINT UNSIGNED | No | none | PK, FK products.id (on delete CASCADE) | Different from product_id | 56 |
| sort_order | INT | No | 0 |  | Display order | 1 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Primary key: (product_id, related_product_id)
- Check constraints: product_id <> related_product_id
- Indexes: related_product_id
- References: product_id -> products.id; related_product_id -> products.id

## Inventory

### warehouses
**Class:** New  
**Purpose:** Company warehouses

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| code | VARCHAR(30) | No | none | UQ | Short code | WH-CBE |
| name | VARCHAR(150) | No | none |  | Required | Coimbatore Warehouse |
| address | VARCHAR(255) | No | none |  | Required | SIDCO Estate |
| city | VARCHAR(100) | No | none |  | Required | Coimbatore |
| state | VARCHAR(80) | No | none |  | Used for GST | Tamil Nadu |
| pincode | CHAR(6) | No | none |  | 6 digits | 641021 |
| contact_phone | VARCHAR(15) | No | none |  | Pickup contact | +919800000009 |
| pickup_location_code | VARCHAR(100) | Yes | NULL | UQ | Registered in Shiprocket | SAMPLE-CBE |
| is_default | BOOLEAN | No | 0 |  | Exactly one default (enforced in service) | 1 |
| is_active | BOOLEAN | No | 1 |  | Inactive cannot allocate | 1 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: code, pickup_location_code
- Referenced by: fulfilments, order_item_allocations, return_requests, stock_movements, stock_transfers, warehouse_stock, material_movements, material_stock, purchase_orders

### warehouse_stock
**Class:** New  
**Purpose:** Current stock per warehouse and product

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| warehouse_id | BIGINT UNSIGNED | No | none | FK warehouses.id (on delete RESTRICT) | Location | 1 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete RESTRICT) | Product | 55 |
| quantity | INT UNSIGNED | No | 0 |  | Available units; never negative | 40 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (warehouse_id, product_id)
- Check constraints: quantity >= 0
- Indexes: product_id, quantity
- References: warehouse_id -> warehouses.id; product_id -> products.id

### dealer_stock
**Class:** New  
**Purpose:** Stock reported by dealers

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| dealership_id | INT | No | none | FK dealerships.id (on delete RESTRICT) | Dealer | 4 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete RESTRICT) | Product | 55 |
| quantity | INT UNSIGNED | No | 0 |  | Never negative | 25 |
| last_reported_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | Shown to admin at assignment | 2026-12-01 10:00:00.000 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (dealership_id, product_id)
- Check constraints: quantity >= 0
- Indexes: product_id, quantity
- References: dealership_id -> dealerships.id; product_id -> products.id

### stock_movements
**Class:** New  
**Purpose:** Append-only history of every stock change

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete RESTRICT) | Product | 55 |
| warehouse_id | BIGINT UNSIGNED | Yes | NULL | FK warehouses.id (on delete RESTRICT) | Set for company stock | 1 |
| dealership_id | INT | Yes | NULL | FK dealerships.id (on delete RESTRICT) | Set for dealer stock | NULL |
| movement_type | VARCHAR(30) | No | none |  | STOCK_IN, STOCK_OUT, ADJUSTMENT, ORDER, CANCEL, RETURN, RTO, TRANSFER_OUT, TRANSFER_IN, DEALER_ACCEPT, DEALER_REPORT, PURCHASE_RECEIPT, RESHIP | ORDER |
| quantity_change | INT | No | none |  | Signed, not zero | -2 |
| balance_after | INT UNSIGNED | No | none |  | Balance after the change | 38 |
| reference_type | VARCHAR(30) | Yes | NULL |  | ORDER, FULFILMENT, RETURN, TRANSFER, PURCHASE_RECEIPT, SHIPMENT | ORDER |
| reference_id | BIGINT UNSIGNED | Yes | NULL |  | Id of the reference | 9001 |
| note | VARCHAR(255) | Yes | NULL |  | Required for ADJUSTMENT | NULL |
| created_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| created_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Check constraints: exactly one of warehouse_id, dealership_id; quantity_change <> 0
- Indexes: product_id, created_at; warehouse_id, created_at; dealership_id, created_at; reference_type, reference_id
- References: product_id -> products.id; warehouse_id -> warehouses.id; dealership_id -> dealerships.id
- Business rules: Never updated or deleted; corrections are new rows

### stock_transfers
**Class:** New  
**Purpose:** Transfers between warehouses

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| transfer_number | VARCHAR(30) | No | none | UQ | Generated | TRF-000012 |
| from_warehouse_id | BIGINT UNSIGNED | No | none | FK warehouses.id (on delete RESTRICT) | Source | 1 |
| to_warehouse_id | BIGINT UNSIGNED | No | none | FK warehouses.id (on delete RESTRICT) | Different from source | 2 |
| status | VARCHAR(15) | No | REQUESTED |  | REQUESTED, DISPATCHED, RECEIVED, CANCELLED | DISPATCHED |
| dispatched_at | DATETIME(3) | Yes | NULL |  | Stock leaves source | 2026-12-03 06:30:00.000 |
| received_at | DATETIME(3) | Yes | NULL |  | Stock enters destination | NULL |
| created_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| created_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: transfer_number
- Check constraints: from_warehouse_id <> to_warehouse_id; status in ('REQUESTED','DISPATCHED','RECEIVED','CANCELLED')
- Indexes: status, created_at; from_warehouse_id; to_warehouse_id
- References: from_warehouse_id -> warehouses.id; to_warehouse_id -> warehouses.id
- Referenced by: stock_transfer_items

### stock_transfer_items
**Class:** New  
**Purpose:** Products and materials in a transfer

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| transfer_id | BIGINT UNSIGNED | No | none | FK stock_transfers.id (on delete CASCADE) | Parent | 12 |
| item_type | VARCHAR(10) | No | PRODUCT |  | PRODUCT or MATERIAL (BR-PUR-07) | PRODUCT |
| product_id | BIGINT UNSIGNED | Yes | NULL | FK products.id (on delete RESTRICT) | When PRODUCT | 55 |
| material_id | BIGINT UNSIGNED | Yes | NULL | FK materials.id (on delete RESTRICT) | When MATERIAL | NULL |
| quantity | DECIMAL(12,3) | No | none |  | Greater than 0; whole number for products | 20.000 |
| received_quantity | DECIMAL(12,3) | Yes | NULL |  | At most quantity; shortage noted | 20.000 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: (transfer_id, product_id), (transfer_id, material_id)
- Check constraints: exactly one of product_id, material_id matching item_type; quantity > 0; received_quantity <= quantity
- References: transfer_id -> stock_transfers.id; product_id -> products.id; material_id -> materials.id

## Purchasing and materials

### suppliers
**Class:** New  
**Purpose:** Suppliers the company buys from

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| name | VARCHAR(180) | No | none |  | 2-180 characters | Sri Steel Traders |
| contact_person | VARCHAR(150) | Yes | NULL |  | Optional | Ravi |
| phone | VARCHAR(15) | Yes | NULL |  | Format checked | +919800000002 |
| email | VARCHAR(191) | Yes | NULL |  | Format checked | sales@example.com |
| address | VARCHAR(500) | Yes | NULL |  | Optional | 12 Mill Road |
| gstin | VARCHAR(15) | Yes | NULL |  | Format checked when given | (supplier GSTIN) |
| country | VARCHAR(80) | No | India |  | From the existing screen | India |
| lead_days | SMALLINT UNSIGNED | Yes | NULL |  | Usual supply time in days | 7 |
| is_active | TINYINT(1) | No | 1 |  | Inactive suppliers cannot receive new orders | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Indexes: name; is_active
- Referenced by: materials, purchase_orders

### materials
**Class:** New  
**Purpose:** Raw materials and packaging (not sold to customers)

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| code | VARCHAR(60) | No | none | UQ | Unique material code | RM-001 |
| name | VARCHAR(180) | No | none |  | 2-180 characters | Steel flat 6 mm |
| kind | VARCHAR(10) | No | none |  | RAW or PACKAGING | RAW |
| unit | VARCHAR(20) | No | none |  | Unit of measure | kg |
| default_supplier_id | BIGINT UNSIGNED | Yes | NULL | FK suppliers.id (on delete RESTRICT) | Preferred supplier | 1 |
| standard_cost | DECIMAL(12,2) | No | 0.00 |  | Per unit, INR | 62.00 |
| reorder_level | DECIMAL(12,3) | No | 0 |  | Low stock threshold | 100.000 |
| is_active | TINYINT(1) | No | 1 |  | Inactive materials cannot be ordered | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: code
- Check constraints: kind in ('RAW','PACKAGING'); standard_cost >= 0
- Indexes: kind, is_active; default_supplier_id; name
- References: default_supplier_id -> suppliers.id
- Referenced by: material_movements, material_stock, purchase_order_items, stock_transfer_items

### material_stock
**Class:** New  
**Purpose:** Current material stock per warehouse

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| warehouse_id | BIGINT UNSIGNED | No | none | FK warehouses.id (on delete RESTRICT) | Warehouse | 1 |
| material_id | BIGINT UNSIGNED | No | none | FK materials.id (on delete RESTRICT) | Material | 7 |
| quantity | DECIMAL(12,3) UNSIGNED | No | 0 |  | Never negative | 250.500 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (warehouse_id, material_id)
- Indexes: material_id, quantity
- References: warehouse_id -> warehouses.id; material_id -> materials.id

### material_movements
**Class:** New  
**Purpose:** Append-only history of every material stock change

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| material_id | BIGINT UNSIGNED | No | none | FK materials.id (on delete RESTRICT) | Material | 7 |
| warehouse_id | BIGINT UNSIGNED | No | none | FK warehouses.id (on delete RESTRICT) | Warehouse | 1 |
| movement_type | VARCHAR(30) | No | none |  | PURCHASE_RECEIPT, STOCK_IN, STOCK_OUT, ADJUSTMENT, TRANSFER_OUT, TRANSFER_IN | STOCK_OUT |
| quantity_change | DECIMAL(12,3) | No | none |  | Signed, not zero | -20.000 |
| balance_after | DECIMAL(12,3) UNSIGNED | No | none |  | Balance after the change | 230.500 |
| reference_type | VARCHAR(30) | Yes | NULL |  | PURCHASE_RECEIPT or TRANSFER | NULL |
| reference_id | BIGINT UNSIGNED | Yes | NULL |  | Id of the reference | NULL |
| note | VARCHAR(255) | Yes | NULL |  | Required for manual entries | Used for blade batch |
| created_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| created_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |

- Check constraints: quantity_change <> 0
- Indexes: material_id, created_at; warehouse_id, created_at; reference_type, reference_id
- References: material_id -> materials.id; warehouse_id -> warehouses.id
- Business rules: Never updated or deleted; corrections are new rows

### purchase_orders
**Class:** New  
**Purpose:** Orders placed with suppliers

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| po_number | VARCHAR(30) | No | none | UQ | Generated | PO-000021 |
| supplier_id | BIGINT UNSIGNED | No | none | FK suppliers.id (on delete RESTRICT) | Supplier | 4 |
| warehouse_id | BIGINT UNSIGNED | No | none | FK warehouses.id (on delete RESTRICT) | Receiving warehouse | 1 |
| status | VARCHAR(10) | No | DRAFT |  | DRAFT, SENT, PARTIAL, RECEIVED, CANCELLED | SENT |
| expected_date | DATE | Yes | NULL |  | Expected arrival | 2026-12-15 |
| total_amount | DECIMAL(12,2) | No | 0.00 |  | Sum of lines at entered cost | 15500.00 |
| payment_status | VARCHAR(10) | No | UNPAID |  | UNPAID or PAID (BR-PUR-05) | UNPAID |
| paid_on | DATE | Yes | NULL |  | Required when PAID | NULL |
| payment_reference | VARCHAR(60) | Yes | NULL |  | Required when PAID | NULL |
| notes | VARCHAR(500) | Yes | NULL |  | Optional | NULL |
| sent_at | DATETIME(3) | Yes | NULL |  | Marked sent | NULL |
| received_at | DATETIME(3) | Yes | NULL |  | Fully received | NULL |
| cancelled_at | DATETIME(3) | Yes | NULL |  | Order or remainder cancelled | NULL |
| cancel_reason | VARCHAR(255) | Yes | NULL |  | Required when cancelled | NULL |
| version | INT UNSIGNED | No | 1 |  | Rejects stale updates | 1 |
| created_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| created_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: po_number
- Check constraints: payment_status <> 'PAID' or (paid_on and payment_reference present)
- Indexes: status, created_at; supplier_id, created_at; warehouse_id; payment_status, created_at
- References: supplier_id -> suppliers.id; warehouse_id -> warehouses.id
- Referenced by: purchase_order_items, purchase_receipts

### purchase_order_items
**Class:** New  
**Purpose:** Lines of a purchase order: a product or a material

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| purchase_order_id | BIGINT UNSIGNED | No | none | FK purchase_orders.id (on delete CASCADE) | Parent | 21 |
| item_type | VARCHAR(10) | No | none |  | PRODUCT or MATERIAL (BR-PUR-02) | MATERIAL |
| product_id | BIGINT UNSIGNED | Yes | NULL | FK products.id (on delete RESTRICT) | When PRODUCT | NULL |
| material_id | BIGINT UNSIGNED | Yes | NULL | FK materials.id (on delete RESTRICT) | When MATERIAL | 7 |
| quantity | DECIMAL(12,3) | No | none |  | Greater than 0; whole number for products | 250.000 |
| received_quantity | DECIMAL(12,3) | No | 0 |  | Never above quantity | 0.000 |
| unit_cost | DECIMAL(12,2) | No | none |  | Agreed cost per unit | 62.00 |
| line_total | DECIMAL(12,2) | No | none |  | quantity x unit_cost | 15500.00 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (purchase_order_id, product_id), (purchase_order_id, material_id)
- Check constraints: exactly one of product_id, material_id matching item_type; quantity > 0; received_quantity <= quantity; unit_cost >= 0
- Indexes: product_id; material_id
- References: purchase_order_id -> purchase_orders.id; product_id -> products.id; material_id -> materials.id
- Referenced by: purchase_receipt_items

### purchase_receipts
**Class:** New  
**Purpose:** One goods receipt against a purchase order

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| receipt_number | VARCHAR(30) | No | none | UQ | Generated | GRN-000033 |
| purchase_order_id | BIGINT UNSIGNED | No | none | FK purchase_orders.id (on delete RESTRICT) | Order | 21 |
| received_on | DATE | No | none |  | Not in the future | 2026-12-14 |
| note | VARCHAR(255) | Yes | NULL |  | For example the delivery note number | DN 552 |
| created_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| created_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |

- Unique: receipt_number
- Indexes: purchase_order_id, received_on
- References: purchase_order_id -> purchase_orders.id
- Referenced by: purchase_receipt_items
- Business rules: Never updated or deleted; corrections are stock adjustments with a note

### purchase_receipt_items
**Class:** New  
**Purpose:** Quantities received in a goods receipt

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| purchase_receipt_id | BIGINT UNSIGNED | No | none | FK purchase_receipts.id (on delete RESTRICT) | Parent | 33 |
| purchase_order_item_id | BIGINT UNSIGNED | No | none | FK purchase_order_items.id (on delete RESTRICT) | Ordered line | 60 |
| quantity | DECIMAL(12,3) | No | none |  | Greater than 0 | 100.000 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-04 06:30:00.000 |

- Unique: (purchase_receipt_id, purchase_order_item_id)
- Check constraints: quantity > 0
- Indexes: purchase_order_item_id
- References: purchase_receipt_id -> purchase_receipts.id; purchase_order_item_id -> purchase_order_items.id

## Offers, cart and wishlist

### offers
**Class:** New  
**Purpose:** Automatic product and category offers

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| name | VARCHAR(150) | No | none |  | Required | March filter offer |
| scope | VARCHAR(15) | No | none |  | PRODUCT, CATEGORY, SUBCATEGORY | CATEGORY |
| product_id | BIGINT UNSIGNED | Yes | NULL | FK products.id (on delete RESTRICT) | Set when scope is PRODUCT | NULL |
| category_id | BIGINT UNSIGNED | Yes | NULL | FK categories.id (on delete RESTRICT) | Set when scope is CATEGORY | 3 |
| subcategory_id | BIGINT UNSIGNED | Yes | NULL | FK subcategories.id (on delete RESTRICT) | Set when scope is SUBCATEGORY | NULL |
| discount_type | VARCHAR(10) | No | none |  | FLAT or PERCENT | PERCENT |
| discount_value | DECIMAL(12,2) | No | none |  | Greater than 0; percent at most 100 | 10.00 |
| starts_at | DATETIME(3) | No | none |  | Start | 2027-03-01 00:00:00.000 |
| ends_at | DATETIME(3) | No | none |  | After starts_at | 2027-03-10 23:59:59.000 |
| is_active | BOOLEAN | No | 1 |  | Manual switch | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Check constraints: exactly one target matches scope; ends_at > starts_at
- Indexes: is_active, starts_at, ends_at; product_id; category_id; subcategory_id
- References: product_id -> products.id; category_id -> categories.id; subcategory_id -> subcategories.id
- Referenced by: order_items

### coupons
**Class:** New  
**Purpose:** Coupon codes

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| code | VARCHAR(30) | No | none | UQ | Upper case | AGRI100 |
| title | VARCHAR(150) | No | none |  | Shown in app | 100 off |
| discount_type | VARCHAR(10) | No | none |  | FLAT or PERCENT | FLAT |
| discount_value | DECIMAL(12,2) | No | none |  | Greater than 0 | 100.00 |
| min_order_amount | DECIMAL(12,2) | Yes | NULL |  | Optional | 1000.00 |
| max_discount_amount | DECIMAL(12,2) | Yes | NULL |  | Optional | 500.00 |
| audience | VARCHAR(20) | No | ALL |  | ALL, CUSTOMER, PARTNER_REFERRALS | ALL |
| customer_id | BIGINT UNSIGNED | Yes | NULL | FK customers.id (on delete CASCADE) | For CUSTOMER | NULL |
| partner_id | BIGINT UNSIGNED | Yes | NULL | FK partner_profiles.id (on delete RESTRICT) | For PARTNER_REFERRALS (dealer) | NULL |
| category_id | BIGINT UNSIGNED | Yes | NULL | FK categories.id (on delete RESTRICT) | Optional restriction | NULL |
| product_id | BIGINT UNSIGNED | Yes | NULL | FK products.id (on delete RESTRICT) | Optional restriction | NULL |
| starts_at | DATETIME(3) | No | none |  | Validity start | 2026-12-01 00:00:00.000 |
| ends_at | DATETIME(3) | No | none |  | Validity end | 2027-03-31 23:59:59.000 |
| is_active | BOOLEAN | No | 1 |  | Manual switch | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete; code not reused | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: code
- Check constraints: audience target present only for its audience; ends_at > starts_at; discount_value > 0
- Indexes: audience, is_active, ends_at; customer_id; partner_id
- References: customer_id -> customers.id; partner_id -> partner_profiles.id; category_id -> categories.id; product_id -> products.id
- Referenced by: coupon_redemptions, notification_campaigns

### coupon_redemptions
**Class:** New  
**Purpose:** Use of a coupon by a customer

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| coupon_id | BIGINT UNSIGNED | No | none | FK coupons.id (on delete RESTRICT) | Coupon | 8 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete RESTRICT) | Customer | 101 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| discount_amount | DECIMAL(12,2) | No | none |  | Applied amount | 100.00 |
| released_at | DATETIME(3) | Yes | NULL |  | Set when the order is fully cancelled | NULL |
| active_flag | TINYINT | Yes | generated |  | Generated: 1 while released_at is NULL, else NULL | 1 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: (coupon_id, customer_id, active_flag), (order_id)
- Indexes: customer_id
- References: coupon_id -> coupons.id; customer_id -> customers.id; order_id -> orders.id
- Business rules: The unique key on active_flag enforces one live use per customer and allows reuse after release

### cart_items
**Class:** New  
**Purpose:** Server-side cart

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete CASCADE) | Owner | 101 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete CASCADE) | Product | 55 |
| quantity | INT UNSIGNED | No | 1 |  | Greater than 0; at most stock | 2 |
| price_when_added | DECIMAL(12,2) | No | none |  | Only to show a price change message | 250.00 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (customer_id, product_id)
- Check constraints: quantity > 0
- Indexes: product_id
- References: customer_id -> customers.id; product_id -> products.id

### wishlist_items
**Class:** New  
**Purpose:** Saved products

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete CASCADE) | Owner | 101 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete CASCADE) | Product | 55 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: (customer_id, product_id)
- Indexes: product_id
- References: customer_id -> customers.id; product_id -> products.id

## Orders and payments

### orders
**Class:** New  
**Purpose:** Customer orders

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_number | VARCHAR(30) | No | none | UQ | Generated, shown to customer | ORD-2612-000123 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete RESTRICT) | Owner | 101 |
| referrer_partner_id | BIGINT UNSIGNED | Yes | NULL | FK partner_profiles.id (on delete RESTRICT) | Copied from customer at placement | 12 |
| commission_rate | DECIMAL(5,2) | Yes | NULL |  | Rate at placement | 3.00 |
| payment_method | VARCHAR(10) | No | none |  | ONLINE or COD | ONLINE |
| status | VARCHAR(25) | No | none |  | PAYMENT_PENDING, PLACED, CONFIRMED, PARTIALLY_SHIPPED, SHIPPED, PARTIALLY_DELIVERED, DELIVERED, CANCELLED | PLACED |
| items_mrp_total | DECIMAL(12,2) | No | none |  | Sum of MRP | 600.00 |
| items_total | DECIMAL(12,2) | No | none |  | Sum of selling price before offers | 500.00 |
| offer_discount_total | DECIMAL(12,2) | No | 0.00 |  | Automatic offers | 0.00 |
| coupon_discount_total | DECIMAL(12,2) | No | 0.00 |  | Coupon | 100.00 |
| shipping_charge | DECIMAL(12,2) | No | 0.00 |  | Charged once | 80.00 |
| grand_total | DECIMAL(12,2) | No | none |  | items - discounts + shipping | 480.00 |
| tax_total | DECIMAL(12,2) | No | 0.00 |  | GST included in the total | 42.86 |
| shipping_rate_source | VARCHAR(10) | No | LIVE |  | LIVE or FALLBACK | LIVE |
| ship_name | VARCHAR(150) | No | none |  | Address snapshot | Kumar S |
| ship_phone | VARCHAR(15) | No | none |  | Snapshot | +919800000001 |
| ship_address_line | VARCHAR(255) | No | none |  | Snapshot | 12, North Street |
| ship_area | VARCHAR(150) | No | none |  | Snapshot | Melur |
| ship_landmark | VARCHAR(150) | Yes | NULL |  | Snapshot | Near bus stand |
| ship_city_district | VARCHAR(100) | No | none |  | Snapshot | Madurai |
| ship_state | VARCHAR(80) | No | none |  | Snapshot | Tamil Nadu |
| ship_pincode | CHAR(6) | No | none |  | Snapshot | 625001 |
| payment_due_at | DATETIME(3) | Yes | NULL |  | ONLINE: placed_at + 15 minutes | 2026-12-03 06:45:00.000 |
| placed_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | Placement time | 2026-12-03 06:30:00.000 |
| confirmed_at | DATETIME(3) | Yes | NULL |  | Admin confirmation | NULL |
| cancelled_at | DATETIME(3) | Yes | NULL |  | Full cancellation | NULL |
| cancel_reason | VARCHAR(255) | Yes | NULL |  | Required when cancelled | NULL |
| version | INT UNSIGNED | No | 0 |  | Optimistic lock | 1 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: order_number
- Check constraints: payment_method in ('ONLINE','COD'); grand_total >= 0; grand_total = items_total - offer_discount_total - coupon_discount_total + shipping_charge
- Indexes: customer_id, placed_at; status, placed_at; status, payment_due_at; referrer_partner_id, placed_at; ship_state, placed_at; placed_at
- References: customer_id -> customers.id; referrer_partner_id -> partner_profiles.id
- Referenced by: commission_entries, coupon_redemptions, fulfilments, invoices, order_items, order_status_history, payments, refunds, return_requests

### order_items
**Class:** New  
**Purpose:** Order lines with price and tax snapshot

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Parent | 9001 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete RESTRICT) | Product | 55 |
| product_name | VARCHAR(200) | No | none |  | Snapshot | Rotavator Blade 6 inch |
| sku | VARCHAR(60) | No | none |  | Snapshot | RB-006 |
| hsn_code | VARCHAR(10) | No | none |  | Snapshot | 84329010 |
| gst_rate | DECIMAL(5,2) | No | none |  | Snapshot | 12.00 |
| mrp | DECIMAL(12,2) | No | none |  | Snapshot per unit | 300.00 |
| unit_price | DECIMAL(12,2) | No | none |  | Snapshot per unit | 250.00 |
| quantity | INT UNSIGNED | No | none |  | Greater than 0 | 2 |
| offer_id | BIGINT UNSIGNED | Yes | NULL | FK offers.id (on delete RESTRICT) | Applied automatic offer | NULL |
| offer_discount | DECIMAL(12,2) | No | 0.00 |  | Line total | 0.00 |
| coupon_discount | DECIMAL(12,2) | No | 0.00 |  | Proportional share | 100.00 |
| line_total | DECIMAL(12,2) | No | none |  | unit_price x quantity - discounts | 400.00 |
| cancelled_quantity | INT UNSIGNED | No | 0 |  | Cancelled units | 0 |
| returned_quantity | INT UNSIGNED | No | 0 |  | Returned and refunded units | 0 |
| return_window_days | SMALLINT UNSIGNED | Yes | NULL |  | Snapshot; NULL = non-returnable | 7 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Check constraints: quantity > 0; cancelled_quantity + returned_quantity <= quantity
- Indexes: order_id; product_id, created_at
- References: order_id -> orders.id; product_id -> products.id; offer_id -> offers.id
- Referenced by: cancellations, commission_entries, fulfilment_items, invoice_items, order_item_allocations, product_reviews, return_items
- Business rules: Rounding differences of the coupon split go to the last line

### order_item_allocations
**Class:** New  
**Purpose:** Warehouse from which each ordered unit was reserved

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_item_id | BIGINT UNSIGNED | No | none | FK order_items.id (on delete RESTRICT) | Line | 15001 |
| warehouse_id | BIGINT UNSIGNED | No | none | FK warehouses.id (on delete RESTRICT) | Source | 1 |
| quantity | INT UNSIGNED | No | none |  | Allocated units | 2 |
| released_quantity | INT UNSIGNED | No | 0 |  | Returned to stock (cancel or dealer takeover) | 0 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (order_item_id, warehouse_id)
- Check constraints: released_quantity <= quantity
- Indexes: warehouse_id
- References: order_item_id -> order_items.id; warehouse_id -> warehouses.id

### order_status_history
**Class:** New  
**Purpose:** Status changes of an order

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| from_status | VARCHAR(25) | Yes | NULL |  | Previous | PLACED |
| to_status | VARCHAR(25) | No | none |  | New | CONFIRMED |
| note | VARCHAR(255) | Yes | NULL |  | Required for manual override | NULL |
| changed_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| changed_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Indexes: order_id, created_at
- References: order_id -> orders.id

### cancellations
**Class:** New  
**Purpose:** Item and quantity cancellations

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_item_id | BIGINT UNSIGNED | No | none | FK order_items.id (on delete RESTRICT) | Line | 15001 |
| quantity | INT UNSIGNED | No | none |  | Greater than 0 | 1 |
| reason | VARCHAR(255) | No | none |  | Required | Ordered by mistake |
| cancelled_by | VARCHAR(10) | No | none |  | CUSTOMER, ADMIN, SYSTEM | CUSTOMER |
| refund_amount | DECIMAL(12,2) | No | 0.00 |  | 0 for COD | 200.00 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Check constraints: quantity > 0
- Indexes: order_item_id; created_at
- References: order_item_id -> order_items.id

### payments
**Class:** New  
**Purpose:** Online payment attempts and COD records

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| method | VARCHAR(10) | No | none |  | ONLINE or COD | ONLINE |
| status | VARCHAR(20) | No | CREATED |  | CREATED, PAID, FAILED, PARTIALLY_REFUNDED, REFUNDED, COD_PENDING, COD_COLLECTED | PAID |
| amount | DECIMAL(12,2) | No | none |  | Greater than or equal to 0 | 480.00 |
| gateway_order_id | VARCHAR(64) | Yes | NULL | UQ | Razorpay order id | order_Abc123 |
| gateway_payment_id | VARCHAR(64) | Yes | NULL | UQ | Razorpay payment id | pay_Abc123 |
| gateway_method | VARCHAR(30) | Yes | NULL |  | upi, card, netbanking | upi |
| failure_reason | VARCHAR(255) | Yes | NULL |  | From gateway | NULL |
| paid_at | DATETIME(3) | Yes | NULL |  | Verified time | 2026-12-03 06:33:00.000 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: gateway_order_id, gateway_payment_id
- Check constraints: amount >= 0
- Indexes: order_id; status, created_at
- References: order_id -> orders.id
- Referenced by: refunds
- Business rules: No card or bank credentials are stored

### refunds
**Class:** New  
**Purpose:** Refunds (gateway and manual)

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| payment_id | BIGINT UNSIGNED | Yes | NULL | FK payments.id (on delete RESTRICT) | Original payment | 501 |
| source_type | VARCHAR(15) | No | none |  | CANCELLATION, RETURN, RTO, LATE_PAYMENT, LOSS, RETURN_SHIPPING | RETURN |
| source_id | BIGINT UNSIGNED | Yes | NULL |  | Id of the source row | 77 |
| amount | DECIMAL(12,2) | No | none |  | Total refunds cannot exceed paid amount; RETURN_SHIPPING reimbursements are outside that limit | 400.00 |
| mode | VARCHAR(10) | No | none |  | GATEWAY or MANUAL | MANUAL |
| status | VARCHAR(20) | No | PENDING |  | PENDING, AWAITING_DETAILS, PROCESSING, COMPLETED, FAILED | COMPLETED |
| payee_upi_enc | VARBINARY(512) | Yes | NULL |  | Encrypted; COD refunds | (encrypted) |
| payee_account_enc | VARBINARY(1024) | Yes | NULL |  | Encrypted name, account, IFSC | (encrypted) |
| gateway_refund_id | VARCHAR(64) | Yes | NULL | UQ | Razorpay refund id | NULL |
| reference_number | VARCHAR(60) | Yes | NULL |  | UTR; required for completed manual refund | UTR0001 |
| idempotency_key | VARCHAR(80) | No | none | UQ | Prevents double refund | refund-return-77 |
| completed_at | DATETIME(3) | Yes | NULL |  | Completion | 2026-12-10 09:00:00.000 |
| approved_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| approved_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: gateway_refund_id, idempotency_key
- Check constraints: amount > 0
- Indexes: order_id; status, created_at; source_type, source_id
- Business rules: RETURN_SHIPPING reimburses return courier cost (DC-03): MANUAL mode, no payment_id, approved by Super Admin
- References: order_id -> orders.id; payment_id -> payments.id

## Fulfilment and shipping

### fulfilments
**Class:** New  
**Purpose:** A group of order lines supplied from one warehouse or one dealer, including the dealer request and amount

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| source_type | VARCHAR(10) | No | none |  | WAREHOUSE or DEALER | DEALER |
| warehouse_id | BIGINT UNSIGNED | Yes | NULL | FK warehouses.id (on delete RESTRICT) | For WAREHOUSE | NULL |
| dealership_id | INT | Yes | NULL | FK dealerships.id (on delete RESTRICT) | For DEALER | 4 |
| status | VARCHAR(15) | No | none |  | REQUESTED, ACCEPTED, REJECTED, READY, SHIPPED, DELIVERED, CANCELLED | ACCEPTED |
| dealer_amount | DECIMAL(12,2) | Yes | NULL |  | Entered by admin; required before shipment | 210.00 |
| reject_reason | VARCHAR(255) | Yes | NULL |  | Required when REJECTED | NULL |
| responded_at | DATETIME(3) | Yes | NULL |  | Dealer response | 2026-12-03 09:00:00.000 |
| created_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| created_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Check constraints: exactly one source matches source_type; dealer_amount >= 0
- Indexes: order_id; dealership_id, status, created_at; warehouse_id, status
- References: order_id -> orders.id; warehouse_id -> warehouses.id; dealership_id -> dealerships.id
- Referenced by: dealer_payable_entries, fulfilment_items, shipments

### fulfilment_items
**Class:** New  
**Purpose:** Quantities in a fulfilment

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| fulfilment_id | BIGINT UNSIGNED | No | none | FK fulfilments.id (on delete CASCADE) | Parent | 3001 |
| order_item_id | BIGINT UNSIGNED | No | none | FK order_items.id (on delete RESTRICT) | Line | 15001 |
| quantity | INT UNSIGNED | No | none |  | Sum over live fulfilments cannot exceed uncancelled quantity | 2 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: (fulfilment_id, order_item_id)
- Check constraints: quantity > 0
- Indexes: order_item_id
- References: fulfilment_id -> fulfilments.id; order_item_id -> order_items.id

### shipments
**Class:** New  
**Purpose:** Courier shipments: forward, replacement and return pickup

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| fulfilment_id | BIGINT UNSIGNED | Yes | NULL | FK fulfilments.id (on delete RESTRICT) | Forward and replacement | 3001 |
| return_request_id | BIGINT UNSIGNED | Yes | NULL | FK return_requests.id (on delete RESTRICT) | Return and replacement | NULL |
| shipment_type | VARCHAR(12) | No | FORWARD |  | FORWARD, REPLACEMENT, RETURN | FORWARD |
| status | VARCHAR(20) | No | CREATED |  | CREATED, PACKED, PICKED_UP, OUT_FOR_DELIVERY, DELIVERED, DELIVERY_FAILED, RTO, LOST, DAMAGED, CANCELLED | PICKED_UP |
| provider_order_id | VARCHAR(64) | Yes | NULL | UQ | Shiprocket order id | SR12345 |
| awb_number | VARCHAR(64) | Yes | NULL | UQ | Courier AWB | AWB000111 |
| courier_name | VARCHAR(100) | Yes | NULL |  | Chosen courier | Courier X |
| courier_charge | DECIMAL(12,2) | Yes | NULL |  | Company cost | 90.00 |
| cod_amount | DECIMAL(12,2) | No | 0.00 |  | Amount to collect for these items | 0.00 |
| cod_received_at | DATETIME(3) | Yes | NULL |  | Marked manually by admin | NULL |
| cod_reference | VARCHAR(60) | Yes | NULL |  | Remittance reference | NULL |
| tracking_url | VARCHAR(255) | Yes | NULL |  | From provider | https://example.com/t/AWB000111 |
| estimated_delivery_date | DATE | Yes | NULL |  | From provider | 2026-12-08 |
| picked_up_at | DATETIME(3) | Yes | NULL |  | Courier pickup | 2026-12-04 10:00:00.000 |
| delivered_at | DATETIME(3) | Yes | NULL |  | Starts the return window | NULL |
| rto_decision | VARCHAR(20) | Yes | NULL |  | RESHIP, FULL_REFUND, REFUND_LESS_SHIPPING | NULL |
| loss_note | VARCHAR(500) | Yes | NULL |  | What happened; required for LOST and DAMAGED | NULL |
| loss_resolution | VARCHAR(10) | Yes | NULL |  | RESHIP, REFUND (prepaid) or CANCEL (COD) | NULL |
| loss_resolution_note | VARCHAR(500) | Yes | NULL |  | Reason for the decision | NULL |
| loss_dealer_amount | DECIMAL(12,2) | Yes | NULL |  | Dealer shipments: amount the admin decided to pay for the lost parcel | NULL |
| loss_resolved_at | DATETIME(3) | Yes | NULL |  | Resolution time | NULL |
| loss_resolved_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| loss_resolved_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| cod_marked_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| cod_marked_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: provider_order_id, awb_number
- Check constraints: cod_amount >= 0; RETURN requires return_request_id; FORWARD requires fulfilment_id
- Indexes: fulfilment_id; return_request_id; status, created_at; delivered_at; cod_received_at, status
- References: fulfilment_id -> fulfilments.id; return_request_id -> return_requests.id
- Referenced by: invoices, shipment_events, return_requests
- Business rules: A customer cannot cancel quantities covered by a shipment that is not CANCELLED. A LOST or DAMAGED shipment is resolved once by an admin (DC-01)

### shipment_events
**Class:** New  
**Purpose:** Tracking history

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| shipment_id | BIGINT UNSIGNED | No | none | FK shipments.id (on delete CASCADE) | Shipment | 4001 |
| status | VARCHAR(20) | No | none |  | Mapped status | PICKED_UP |
| provider_status | VARCHAR(100) | Yes | NULL |  | Original text | PICKED UP |
| location | VARCHAR(150) | Yes | NULL |  | From courier | Madurai Hub |
| event_at | DATETIME(3) | No | none |  | Courier time | 2026-12-04 10:00:00.000 |
| source | VARCHAR(10) | No | WEBHOOK |  | WEBHOOK, POLL, MANUAL | WEBHOOK |
| note | VARCHAR(255) | Yes | NULL |  | Required for MANUAL | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: (shipment_id, status, event_at)
- Indexes: shipment_id, event_at
- References: shipment_id -> shipments.id

### return_requests
**Class:** New  
**Purpose:** Return requests for refund or replacement

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| return_number | VARCHAR(30) | No | none | UQ | Generated | RET-000077 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| source_shipment_id | BIGINT UNSIGNED | No | none | FK shipments.id (on delete RESTRICT) | Delivered shipment being returned (original, re-sent or replacement); the return window counts from its delivery (DC-04) | 4001 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete RESTRICT) | Owner | 101 |
| requested_action | VARCHAR(12) | No | none |  | REFUND or REPLACEMENT | REFUND |
| final_action | VARCHAR(12) | Yes | NULL |  | May switch to REFUND if out of stock | REFUND |
| status | VARCHAR(25) | No | REQUESTED |  | REQUESTED, APPROVED, REJECTED, PICKED_UP, RECEIVED, REFUND_PENDING, REFUNDED, REPLACEMENT_SHIPPED, INSPECTION_REJECTED, CLOSED | APPROVED |
| reason | VARCHAR(500) | No | none |  | Required | Wrong part received |
| photo_keys | JSON | Yes | NULL |  | Optional photos, limited number | ["ret/77/1.jpg"] |
| decision_note | VARCHAR(255) | Yes | NULL |  | Required when rejected | NULL |
| destination_type | VARCHAR(10) | Yes | NULL |  | WAREHOUSE or DEALER, chosen at approval | WAREHOUSE |
| destination_warehouse_id | BIGINT UNSIGNED | Yes | NULL | FK warehouses.id (on delete RESTRICT) | When WAREHOUSE | 1 |
| destination_dealership_id | INT | Yes | NULL | FK dealerships.id (on delete RESTRICT) | When DEALER | NULL |
| pickup_mode | VARCHAR(10) | No | PROVIDER |  | PROVIDER (courier booked) or MANUAL (arranged by admin, DC-03) | PROVIDER |
| manual_pickup_method | VARCHAR(20) | Yes | NULL |  | When MANUAL: CUSTOMER_COURIER or DEALER_COLLECT | NULL |
| pickup_note | VARCHAR(500) | Yes | NULL |  | Latest manual pickup note; earlier notes remain in audit_logs | NULL |
| decided_at | DATETIME(3) | Yes | NULL |  | Decision time | 2026-12-10 06:00:00.000 |
| received_at | DATETIME(3) | Yes | NULL |  | Goods received | NULL |
| decided_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| decided_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: return_number
- Check constraints: requested_action in ('REFUND','REPLACEMENT')
- Indexes: status, created_at; order_id; source_shipment_id; customer_id, created_at
- References: source_shipment_id -> shipments.id; order_id -> orders.id; customer_id -> customers.id; destination_warehouse_id -> warehouses.id; destination_dealership_id -> dealerships.id
- Referenced by: return_items, shipments

### return_items
**Class:** New  
**Purpose:** Lines in a return request

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| return_request_id | BIGINT UNSIGNED | No | none | FK return_requests.id (on delete CASCADE) | Parent | 77 |
| order_item_id | BIGINT UNSIGNED | No | none | FK order_items.id (on delete RESTRICT) | Delivered line | 15001 |
| quantity | INT UNSIGNED | No | none |  | At most delivered minus already returned or under return | 1 |
| refund_amount | DECIMAL(12,2) | No | 0.00 |  | Actual paid share (upper limit of the approved amount) | 200.00 |
| inspection_result | VARCHAR(10) | Yes | NULL |  | USABLE or DAMAGED; only USABLE items with decision FULL or REDUCED return to stock | USABLE |
| decision | VARCHAR(10) | Yes | NULL |  | Admin decision after inspection (DC-02): FULL, REDUCED or REJECTED | FULL |
| approved_amount | DECIMAL(12,2) | Yes | NULL |  | FULL = refund_amount, REDUCED = less than it, REJECTED = 0 | 200.00 |
| decision_reason | VARCHAR(500) | Yes | NULL |  | Required for REDUCED and REJECTED; shown to the customer | NULL |
| send_back_note | VARCHAR(500) | Yes | NULL |  | How a rejected item was sent back (courier, tracking, handover) | NULL |
| sent_back_at | DATETIME(3) | Yes | NULL |  | When a rejected item was sent back | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (return_request_id, order_item_id)
- Check constraints: quantity > 0; approved_amount between 0 and refund_amount
- Indexes: order_item_id
- References: return_request_id -> return_requests.id; order_item_id -> order_items.id

## Invoices

### invoices
**Class:** New  
**Purpose:** GST invoices and credit notes

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| invoice_number | VARCHAR(20) | No | none | UQ | Consecutive per series and financial year; at most 16 characters; format to be confirmed by CA | INV/26-27/000123 |
| document_type | VARCHAR(12) | No | INVOICE |  | INVOICE or CREDIT_NOTE | INVOICE |
| original_invoice_id | BIGINT UNSIGNED | Yes | NULL | FK invoices.id (on delete RESTRICT) | For credit note | NULL |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| shipment_id | BIGINT UNSIGNED | Yes | NULL | FK shipments.id (on delete RESTRICT) | One invoice per shipment | 4001 |
| seller_name | VARCHAR(180) | No | none |  | Company (assumption, OQ-03) | Company legal name |
| seller_gstin | VARCHAR(15) | No | none |  | Snapshot | (company GSTIN) |
| supply_state | VARCHAR(80) | No | none |  | Dispatch state, subject to CA | Tamil Nadu |
| place_of_supply | VARCHAR(80) | No | none |  | Delivery state | Tamil Nadu |
| billing_snapshot | JSON | No | none |  | Customer name and address | {"name":"Kumar S"} |
| taxable_amount | DECIMAL(12,2) | No | none |  | Total | 357.14 |
| cgst_amount | DECIMAL(12,2) | No | 0.00 |  | Intra state | 21.43 |
| sgst_amount | DECIMAL(12,2) | No | 0.00 |  | Intra state | 21.43 |
| igst_amount | DECIMAL(12,2) | No | 0.00 |  | Inter state | 0.00 |
| shipping_amount | DECIMAL(12,2) | No | 0.00 |  | On first invoice of the order; tax treatment pending CA | 80.00 |
| total_amount | DECIMAL(12,2) | No | none |  | Document total | 480.00 |
| file_key | VARCHAR(255) | Yes | NULL |  | Private PDF | inv/123.pdf |
| status | VARCHAR(10) | No | ISSUED |  | ISSUED or CANCELLED; never deleted | ISSUED |
| issued_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | Issue time | 2026-12-03 10:00:00.000 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: invoice_number
- Check constraints: CREDIT_NOTE requires original_invoice_id; either igst or cgst+sgst
- Indexes: order_id; shipment_id; original_invoice_id; issued_at
- References: original_invoice_id -> invoices.id; order_id -> orders.id; shipment_id -> shipments.id
- Referenced by: invoice_items, invoices

### invoice_items
**Class:** New  
**Purpose:** Invoice lines, frozen at issue

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| invoice_id | BIGINT UNSIGNED | No | none | FK invoices.id (on delete RESTRICT) | Parent | 123 |
| order_item_id | BIGINT UNSIGNED | No | none | FK order_items.id (on delete RESTRICT) | Source line | 15001 |
| description | VARCHAR(200) | No | none |  | Snapshot | Rotavator Blade 6 inch |
| hsn_code | VARCHAR(10) | No | none |  | Snapshot | 84329010 |
| quantity | INT UNSIGNED | No | none |  | Greater than 0 | 2 |
| taxable_amount | DECIMAL(12,2) | No | none |  | Line | 357.14 |
| gst_rate | DECIMAL(5,2) | No | none |  | Snapshot | 12.00 |
| tax_amount | DECIMAL(12,2) | No | none |  | Line | 42.86 |
| total_amount | DECIMAL(12,2) | No | none |  | Line | 400.00 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Indexes: invoice_id; order_item_id
- References: invoice_id -> invoices.id; order_item_id -> order_items.id

### document_sequences
**Class:** New  
**Purpose:** Gap-controlled number series

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| series_code | VARCHAR(20) | No | none | PK | INVOICE, CREDIT_NOTE, ORDER, RETURN, TRANSFER, STATEMENT | INVOICE |
| period | VARCHAR(7) | No | none | PK | Financial year | 26-27 |
| next_value | BIGINT UNSIGNED | No | 1 |  | Locked and incremented in the issuing transaction | 124 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Primary key: (series_code, period)

## Settlements

### partner_payouts
**Class:** New  
**Purpose:** Monthly manual payment to a partner

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| partner_id | BIGINT UNSIGNED | No | none | FK partner_profiles.id (on delete RESTRICT) | Payee | 12 |
| payout_type | VARCHAR(12) | No | none |  | COMMISSION or FULFILMENT | COMMISSION |
| period | CHAR(7) | No | none |  | YYYY-MM | 2026-12 |
| total_amount | DECIMAL(12,2) | No | none |  | Sum of linked entries; not negative | 540.00 |
| status | VARCHAR(10) | No | DRAFT |  | DRAFT, PAID, CANCELLED | PAID |
| reference_number | VARCHAR(60) | Yes | NULL |  | UTR; required when PAID | UTR0002 |
| paid_at | DATETIME(3) | Yes | NULL |  | Payment date | 2027-01-02 06:00:00.000 |
| statement_file_key | VARCHAR(255) | Yes | NULL |  | Generated monthly statement | stm/12/2026-12.pdf |
| paid_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| paid_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Check constraints: total_amount >= 0
- Indexes: partner_id, period, payout_type; status, period
- References: partner_id -> partner_profiles.id
- Referenced by: commission_entries, dealer_payable_entries
- Business rules: If adjustments exceed earnings, the remainder carries to the next month

### commission_entries
**Class:** New  
**Purpose:** Referral commission ledger

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| partner_id | BIGINT UNSIGNED | No | none | FK partner_profiles.id (on delete RESTRICT) | Referrer | 12 |
| order_id | BIGINT UNSIGNED | No | none | FK orders.id (on delete RESTRICT) | Order | 9001 |
| order_item_id | BIGINT UNSIGNED | No | none | FK order_items.id (on delete RESTRICT) | Line | 15001 |
| entry_type | VARCHAR(10) | No | EARNING |  | EARNING or ADJUSTMENT (negative) | EARNING |
| base_amount | DECIMAL(12,2) | No | none |  | After discounts, without GST and shipping | 357.14 |
| rate | DECIMAL(5,2) | No | none |  | From the order | 3.00 |
| amount | DECIMAL(12,2) | No | none |  | Signed | 10.71 |
| status | VARCHAR(10) | No | PENDING |  | PENDING, EARNED, PAID, CANCELLED | EARNED |
| earned_at | DATETIME(3) | Yes | NULL |  | Delivery | 2026-12-08 09:00:00.000 |
| payout_id | BIGINT UNSIGNED | Yes | NULL | FK partner_payouts.id (on delete RESTRICT) | Settling payout | NULL |
| source_key | VARCHAR(80) | No | none | UQ | Prevents duplicates | earn-item-15001 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: source_key
- Indexes: partner_id, status, earned_at; order_item_id; payout_id
- References: partner_id -> partner_profiles.id; order_id -> orders.id; order_item_id -> order_items.id; payout_id -> partner_payouts.id

### dealer_invoices
**Class:** New  
**Purpose:** Invoices uploaded by dealers

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| dealership_id | INT | No | none | FK dealerships.id (on delete RESTRICT) | Dealer | 4 |
| dealer_invoice_number | VARCHAR(50) | No | none |  | As printed | SA/101 |
| invoice_date | DATE | No | none |  | Not in the future | 2026-12-05 |
| amount | DECIMAL(12,2) | No | none |  | Greater than 0 | 210.00 |
| file_key | VARCHAR(255) | No | none |  | Private file; type and size checked | dinv/4/101.pdf |
| status | VARCHAR(10) | No | SUBMITTED |  | SUBMITTED, VERIFIED, REJECTED | VERIFIED |
| rejection_reason | VARCHAR(255) | Yes | NULL |  | Required when rejected | NULL |
| verified_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| verified_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (dealership_id, dealer_invoice_number)
- Check constraints: amount > 0
- Indexes: status, created_at
- References: dealership_id -> dealerships.id
- Referenced by: dealer_payable_entries

### dealer_payable_entries
**Class:** New  
**Purpose:** Dealer fulfilment amount ledger

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| partner_id | BIGINT UNSIGNED | No | none | FK partner_profiles.id (on delete RESTRICT) | Dealer partner | 5 |
| fulfilment_id | BIGINT UNSIGNED | No | none | FK fulfilments.id (on delete RESTRICT) | Source | 3001 |
| entry_type | VARCHAR(10) | No | EARNING |  | EARNING or ADJUSTMENT (negative) | EARNING |
| amount | DECIMAL(12,2) | No | none |  | Signed | 210.00 |
| status | VARCHAR(10) | No | PENDING |  | PENDING, PAYABLE, PAID, CANCELLED | PAYABLE |
| payable_at | DATETIME(3) | Yes | NULL |  | Delivery | 2026-12-08 09:00:00.000 |
| dealer_invoice_id | BIGINT UNSIGNED | Yes | NULL | FK dealer_invoices.id (on delete RESTRICT) | Matched invoice | 31 |
| payout_id | BIGINT UNSIGNED | Yes | NULL | FK partner_payouts.id (on delete RESTRICT) | Settling payout | NULL |
| source_key | VARCHAR(80) | No | none | UQ | Prevents duplicates | ful-3001 |
| note | VARCHAR(255) | Yes | NULL |  | Required for manual adjustment | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: source_key
- Indexes: partner_id, status, payable_at; fulfilment_id; dealer_invoice_id; payout_id
- References: partner_id -> partner_profiles.id; fulfilment_id -> fulfilments.id; dealer_invoice_id -> dealer_invoices.id; payout_id -> partner_payouts.id

## Content, reviews and notifications

### banners
**Class:** New  
**Purpose:** Home and promotional banners

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| title | VARCHAR(120) | No | none |  | Required | Season offer |
| subtitle | VARCHAR(200) | Yes | NULL |  | Optional | Filters 10 percent off |
| image_key | VARCHAR(255) | No | none |  | File reference | ban/1.jpg |
| placement | VARCHAR(10) | No | HOME |  | HOME or PROMO | HOME |
| button_text | VARCHAR(40) | Yes | NULL |  | Optional | Shop now |
| link_type | VARCHAR(10) | No | NONE |  | NONE, CATEGORY, PRODUCT, OFFER, COUPON | CATEGORY |
| link_target_id | BIGINT UNSIGNED | Yes | NULL |  | Validated against link_type (no FK: varying table) | 3 |
| sort_order | INT | No | 0 |  | Order | 1 |
| starts_at | DATETIME(3) | Yes | NULL |  | Optional schedule | NULL |
| ends_at | DATETIME(3) | Yes | NULL |  | Optional schedule | NULL |
| is_active | BOOLEAN | No | 1 |  | Switch | 1 |
| deleted_at | DATETIME(3) | Yes | NULL |  | Soft delete | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Check constraints: link_type NONE has no target
- Indexes: placement, is_active, sort_order

### content_pages
**Class:** New  
**Purpose:** Information and policy pages

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| slug | VARCHAR(60) | No | none | UQ | about, terms, privacy, return-refund | terms |
| title | VARCHAR(150) | No | none |  | Required | Terms and Conditions |
| body | MEDIUMTEXT | No | none |  | Sanitised before saving | ... |
| is_published | BOOLEAN | No | 0 |  | Visibility | 1 |
| updated_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| updated_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: slug

### product_reviews
**Class:** New  
**Purpose:** Ratings and comments

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| product_id | BIGINT UNSIGNED | No | none | FK products.id (on delete RESTRICT) | Product | 55 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete RESTRICT) | Author | 101 |
| order_item_id | BIGINT UNSIGNED | No | none | FK order_items.id (on delete RESTRICT) | Proof of delivery | 15001 |
| rating | TINYINT UNSIGNED | No | none |  | 1 to 5 | 4 |
| comment | VARCHAR(1000) | Yes | NULL |  | Plain text | Good quality |
| status | VARCHAR(10) | No | PENDING |  | PENDING, APPROVED, REJECTED, HIDDEN | APPROVED |
| moderated_at | DATETIME(3) | Yes | NULL |  | Decision | 2026-12-12 06:00:00.000 |
| moderated_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| moderated_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: (customer_id, product_id)
- Check constraints: rating between 1 and 5
- Indexes: product_id, status, created_at; status, created_at; order_item_id
- References: product_id -> products.id; customer_id -> customers.id; order_item_id -> order_items.id
- Business rules: One review per customer per product; an edit returns it to PENDING (proposed)

### notification_campaigns
**Class:** New  
**Purpose:** Messages sent by admin

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| title | VARCHAR(120) | No | none |  | Required | New offer |
| message | VARCHAR(500) | No | none |  | Required | Use AGRI100 |
| audience | VARCHAR(20) | No | ALL |  | ALL, CUSTOMER, PARTNER_REFERRALS | ALL |
| customer_id | BIGINT UNSIGNED | Yes | NULL | FK customers.id (on delete CASCADE) | For CUSTOMER | NULL |
| partner_id | BIGINT UNSIGNED | Yes | NULL | FK partner_profiles.id (on delete RESTRICT) | For PARTNER_REFERRALS | NULL |
| coupon_id | BIGINT UNSIGNED | Yes | NULL | FK coupons.id (on delete RESTRICT) | Optional link | 8 |
| status | VARCHAR(10) | No | DRAFT |  | DRAFT, QUEUED, SENT, FAILED | SENT |
| sent_at | DATETIME(3) | Yes | NULL |  | Send time | 2026-12-03 11:00:00.000 |
| created_by_type | VARCHAR(20) | Yes | NULL |  | SUPER_ADMIN, DASHBOARD_USER or SYSTEM | DASHBOARD_USER |
| created_by_id | BIGINT | Yes | NULL |  | Id in admin_users or dashboard_users (no FK: two tables) | 3 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Indexes: status, created_at; customer_id; partner_id; coupon_id
- References: customer_id -> customers.id; partner_id -> partner_profiles.id; coupon_id -> coupons.id
- Referenced by: notifications

### notifications
**Class:** New  
**Purpose:** In-app alert list per customer

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| customer_id | BIGINT UNSIGNED | No | none | FK customers.id (on delete CASCADE) | Recipient | 101 |
| campaign_id | BIGINT UNSIGNED | Yes | NULL | FK notification_campaigns.id (on delete SET NULL) | If from a campaign | 4 |
| type | VARCHAR(20) | No | none |  | ORDER, PAYMENT, RETURN, OFFER | ORDER |
| title | VARCHAR(120) | No | none |  | Required | Order shipped |
| message | VARCHAR(500) | No | none |  | Required | Your order is on the way |
| reference_type | VARCHAR(20) | Yes | NULL |  | ORDER, RETURN, COUPON | ORDER |
| reference_id | BIGINT UNSIGNED | Yes | NULL |  | Deep link target | 9001 |
| read_at | DATETIME(3) | Yes | NULL |  | Read time | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Indexes: customer_id, read_at, created_at; campaign_id
- References: customer_id -> customers.id; campaign_id -> notification_campaigns.id

## Platform

### app_settings
**Class:** New  
**Purpose:** Configurable business settings

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| setting_key | VARCHAR(60) | No | none | PK | cod_enabled, commission_rate_dealer, commission_rate_mechanic, default_return_days, fallback_shipping_charge, android_min_version, contact_phone, company_gstin, company_state | cod_enabled |
| setting_value | JSON | No | none |  | Type checked per key | false |
| updated_by_type | VARCHAR(20) | Yes | NULL |  | Actor type | SUPER_ADMIN |
| updated_by_id | BIGINT | Yes | NULL |  | Actor id | 1 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Primary key: (setting_key)
- Business rules: cod_enabled defaults to false; Every change is audit logged

### idempotency_keys
**Class:** New  
**Purpose:** Duplicate request protection

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| scope | VARCHAR(40) | No | none |  | Operation | PLACE_ORDER |
| owner_id | BIGINT UNSIGNED | No | none |  | Caller id within scope | 101 |
| idem_key | VARCHAR(80) | No | none |  | Sent by client | c0a8-0001 |
| request_hash | CHAR(64) | No | none |  | Same key with different body is rejected | 1f9a... |
| response_status | SMALLINT UNSIGNED | Yes | NULL |  | Stored result | 201 |
| response_body | JSON | Yes | NULL |  | Stored result | {"orderId":9001} |
| expires_at | DATETIME(3) | No | none |  | Cleanup | 2026-12-04 06:30:00.000 |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: (scope, owner_id, idem_key)
- Indexes: expires_at

### webhook_events
**Class:** New  
**Purpose:** Received provider webhooks

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| provider | VARCHAR(15) | No | none |  | RAZORPAY or SHIPROCKET | RAZORPAY |
| event_key | VARCHAR(150) | No | none |  | Provider event id or payload hash | evt_001 |
| event_type | VARCHAR(60) | No | none |  | Provider type | payment.captured |
| payload | JSON | No | none |  | Raw body, access restricted | {} |
| status | VARCHAR(10) | No | RECEIVED |  | RECEIVED, PROCESSED, FAILED, IGNORED | PROCESSED |
| processed_at | DATETIME(3) | Yes | NULL |  | Completion | 2026-12-03 06:33:01.000 |
| error | VARCHAR(500) | Yes | NULL |  | Last failure | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |

- Unique: (provider, event_key)
- Indexes: status, created_at

### background_jobs
**Class:** New  
**Purpose:** Database-backed job queue (AD-07)

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| id | BIGINT UNSIGNED | No | auto increment | PK | System generated | 101 |
| job_type | VARCHAR(40) | No | none |  | CANCEL_UNPAID, PUSH, RECONCILE, STATEMENT, WEBHOOK | CANCEL_UNPAID |
| dedupe_key | VARCHAR(100) | Yes | NULL | UQ | One job per purpose | cancel-9001 |
| payload | JSON | No | none |  | Ids only | {"orderId":9001} |
| status | VARCHAR(10) | No | QUEUED |  | QUEUED, RUNNING, DONE, FAILED | QUEUED |
| run_after | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | Earliest run | 2026-12-03 06:45:00.000 |
| attempts | TINYINT UNSIGNED | No | 0 |  | Retry with backoff | 0 |
| locked_at | DATETIME(3) | Yes | NULL |  | Stale locks are recovered | NULL |
| last_error | VARCHAR(500) | Yes | NULL |  | Diagnostics | NULL |
| created_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, set once | 2026-12-03 06:30:00.000 |
| updated_at | DATETIME(3) | No | CURRENT_TIMESTAMP(3) |  | UTC, updated on change | 2026-12-04 08:10:00.000 |

- Unique: dedupe_key
- Indexes: status, run_after

### audit_logs
**Class:** Existing: modify  
**Purpose:** Existing audit trail. Only the changed column is listed

| Column | Type (length/precision) | Null | Default | Key | Validation and meaning | Example |
|---|---|---|---|---|---|---|
| actor_type | ENUM | No | existing |  | Add PARTNER and CUSTOMER to SUPER_ADMIN, DASHBOARD_USER, SYSTEM | PARTNER |

## Classification
- **Confirmed requirements:** the business rules in document 03
- **Proposed technical decisions:** column names, types, defaults, statuses and indexes here (design approved at P4-01)
- **Pending requirements:** OQ-02, OQ-03 and document 22
- **Identified risks:** a CA answer may change invoice fields; the live database was not inspected
- **Future enhancements:** document 10, section 2.4


---

<!-- Source: 12-entity-relationship-diagram.md -->

# 12. Entity Relationship Diagrams

Status: **Phase 4 approved by the owner (P4-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

No SQL or migration files are part of this phase.

Diagrams are split by area. `||` means one, `o{` means zero or many, `o|` means the reference is optional. Column detail is in document 11.

## Customer and identity
```mermaid
erDiagram
  partner_profiles |o--o{ customers : referrer_partner_id
  customers ||--o{ customer_sessions : customer_id
  customers ||--o{ customer_devices : customer_id
  customers ||--o{ customer_addresses : customer_id
```

## Partners
```mermaid
erDiagram
  users ||--o{ partner_profiles : user_id
  dealerships |o--o{ users : dealership_id
  users ||--o{ settlement_accounts : user_id
```

## Catalogue
```mermaid
erDiagram
  categories ||--o{ subcategories : category_id
  categories ||--o{ products : category_id
  subcategories |o--o{ products : subcategory_id
  brands |o--o{ products : brand_id
  products ||--o{ product_images : product_id
  products ||--o{ product_related : product_id
  products ||--o{ product_related : related_product_id
```

## Inventory
```mermaid
erDiagram
  warehouses ||--o{ warehouse_stock : warehouse_id
  products ||--o{ warehouse_stock : product_id
  dealerships ||--o{ dealer_stock : dealership_id
  products ||--o{ dealer_stock : product_id
  products ||--o{ stock_movements : product_id
  warehouses |o--o{ stock_movements : warehouse_id
  dealerships |o--o{ stock_movements : dealership_id
  warehouses ||--o{ stock_transfers : from_warehouse_id
  warehouses ||--o{ stock_transfers : to_warehouse_id
  stock_transfers ||--o{ stock_transfer_items : transfer_id
  products |o--o{ stock_transfer_items : product_id
  materials |o--o{ stock_transfer_items : material_id
```

## Purchasing and materials
```mermaid
erDiagram
  suppliers |o--o{ materials : default_supplier_id
  materials ||--o{ material_stock : material_id
  warehouses ||--o{ material_stock : warehouse_id
  materials ||--o{ material_movements : material_id
  warehouses ||--o{ material_movements : warehouse_id
  suppliers ||--o{ purchase_orders : supplier_id
  warehouses ||--o{ purchase_orders : warehouse_id
  purchase_orders ||--o{ purchase_order_items : purchase_order_id
  products |o--o{ purchase_order_items : product_id
  materials |o--o{ purchase_order_items : material_id
  purchase_orders ||--o{ purchase_receipts : purchase_order_id
  purchase_receipts ||--o{ purchase_receipt_items : purchase_receipt_id
  purchase_order_items ||--o{ purchase_receipt_items : purchase_order_item_id
```

## Offers, cart and wishlist
```mermaid
erDiagram
  products |o--o{ offers : product_id
  categories |o--o{ offers : category_id
  subcategories |o--o{ offers : subcategory_id
  customers |o--o{ coupons : customer_id
  partner_profiles |o--o{ coupons : partner_id
  categories |o--o{ coupons : category_id
  products |o--o{ coupons : product_id
  coupons ||--o{ coupon_redemptions : coupon_id
  customers ||--o{ coupon_redemptions : customer_id
  orders ||--o{ coupon_redemptions : order_id
  customers ||--o{ cart_items : customer_id
  products ||--o{ cart_items : product_id
  customers ||--o{ wishlist_items : customer_id
  products ||--o{ wishlist_items : product_id
```

## Orders and payments
```mermaid
erDiagram
  customers ||--o{ orders : customer_id
  partner_profiles |o--o{ orders : referrer_partner_id
  orders ||--o{ order_items : order_id
  products ||--o{ order_items : product_id
  offers |o--o{ order_items : offer_id
  order_items ||--o{ order_item_allocations : order_item_id
  warehouses ||--o{ order_item_allocations : warehouse_id
  orders ||--o{ order_status_history : order_id
  order_items ||--o{ cancellations : order_item_id
  orders ||--o{ payments : order_id
  orders ||--o{ refunds : order_id
  payments |o--o{ refunds : payment_id
```

## Fulfilment and shipping
```mermaid
erDiagram
  orders ||--o{ fulfilments : order_id
  warehouses |o--o{ fulfilments : warehouse_id
  dealerships |o--o{ fulfilments : dealership_id
  fulfilments ||--o{ fulfilment_items : fulfilment_id
  order_items ||--o{ fulfilment_items : order_item_id
  fulfilments |o--o{ shipments : fulfilment_id
  return_requests |o--o{ shipments : return_request_id
  shipments ||--o{ return_requests : source_shipment_id
  shipments ||--o{ shipment_events : shipment_id
  orders ||--o{ return_requests : order_id
  customers ||--o{ return_requests : customer_id
  warehouses |o--o{ return_requests : destination_warehouse_id
  dealerships |o--o{ return_requests : destination_dealership_id
  return_requests ||--o{ return_items : return_request_id
  order_items ||--o{ return_items : order_item_id
```

## Invoices
```mermaid
erDiagram
  invoices |o--o{ invoices : original_invoice_id
  orders ||--o{ invoices : order_id
  shipments |o--o{ invoices : shipment_id
  invoices ||--o{ invoice_items : invoice_id
  order_items ||--o{ invoice_items : order_item_id
```

## Settlements
```mermaid
erDiagram
  partner_profiles ||--o{ partner_payouts : partner_id
  partner_profiles ||--o{ commission_entries : partner_id
  orders ||--o{ commission_entries : order_id
  order_items ||--o{ commission_entries : order_item_id
  partner_payouts |o--o{ commission_entries : payout_id
  dealerships ||--o{ dealer_invoices : dealership_id
  partner_profiles ||--o{ dealer_payable_entries : partner_id
  fulfilments ||--o{ dealer_payable_entries : fulfilment_id
  dealer_invoices |o--o{ dealer_payable_entries : dealer_invoice_id
  partner_payouts |o--o{ dealer_payable_entries : payout_id
```

## Content, reviews and notifications
```mermaid
erDiagram
  products ||--o{ product_reviews : product_id
  customers ||--o{ product_reviews : customer_id
  order_items ||--o{ product_reviews : order_item_id
  customers |o--o{ notification_campaigns : customer_id
  partner_profiles |o--o{ notification_campaigns : partner_id
  coupons |o--o{ notification_campaigns : coupon_id
  customers ||--o{ notifications : customer_id
  notification_campaigns |o--o{ notifications : campaign_id
```

## Platform
No foreign key relationships: app_settings, audit_logs, background_jobs, idempotency_keys, webhook_events.

## Relationships without a foreign key
| Column | Reason |
|---|---|
| `*_by_type` and `*_by_id` | Staff live in two existing tables |
| `banners.link_target_id` | Target table depends on `link_type` |
| `stock_movements.reference_id`, `material_movements.reference_id`, `refunds.source_id`, `notifications.reference_id` | Target depends on the reference type |

## Pending / risks
These references are validated by the service layer only.

## Classification
- **Confirmed requirements:** the business rules in document 03
- **Proposed technical decisions:** the entities and relationships shown (design approved at P4-01)
- **Pending requirements:** OQ-03 and document 22
- **Identified risks:** diagrams were not render-tested
- **Future enhancements:** document 10, section 2.4


---

<!-- Source: 13-database-indexing-strategy.md -->

# 13. Database Indexing Strategy

Status: **Phase 4 approved by the owner (P4-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

No SQL or migration files are part of this phase.

## 1. Confirmed requirements
Up to 1,000 products and 1,000 customers; typical API response under 1 second; search by name, SKU, part number and machine/model.

## 2. Proposed strategy
- Every foreign key used in lookups or joins is indexed (InnoDB creates one where none exists)
- Composite indexes follow equality columns first, then range or sort columns
- Unique indexes enforce business rules: SKU, mobile, referral code, AWB, webhook event, idempotency key
- Search: full-text index on `products(name, search_text)`, plus exact and prefix match on `sku` and `part_number`
- Because short words and part numbers can be missed by full-text search, a normalised contains match on `search_text` is the fallback; acceptable at 1,000 products
- Review the slow query log before adding further indexes

## 3. Main query paths
| Query | Index used |
|---|---|
| Product list by category | products (category_id, subcategory_id, is_active) |
| Price sort | products (is_active, selling_price) |
| My orders | orders (customer_id, placed_at) |
| Admin order queue | orders (status, placed_at) |
| Auto-cancel unpaid | orders (status, payment_due_at) and background_jobs (status, run_after) |
| Availability | warehouse_stock (product_id, quantity) |
| Dealer work list | fulfilments (dealership_id, status, created_at) |
| Monthly commission | commission_entries (partner_id, status, earned_at) |
| COD pending remittance | shipments (cod_received_at, status) |
| Alerts | notifications (customer_id, read_at, created_at) |
| Open purchase orders | purchase_orders (status, created_at) |
| Low material stock | material_stock (material_id, quantity) |
| Material history | material_movements (material_id, created_at) |

## 4. Index list
| Table | Unique | Other indexes |
|---|---|---|
| customers | mobile | referrer_partner_id; status, created_at |
| customer_otps | - | mobile, created_at; ip_address, created_at; expires_at; created_at |
| customer_sessions | refresh_token_hash | customer_id, revoked_at; expires_at |
| customer_devices | push_token | customer_id, is_active |
| customer_addresses | - | customer_id, deleted_at, is_default |
| partner_profiles | referral_code, (user_id) | status, partner_type |
| dealerships | pickup_location_code | is_fulfilment_active, state; postal_pin |
| categories | name | is_active, sort_order |
| subcategories | (category_id, name) | category_id, is_active, sort_order |
| brands | name | - |
| products | sku | category_id, subcategory_id, is_active; brand_id, is_active; is_active, selling_price; is_featured, is_active; part_number; FULLTEXT(name, search_text) |
| product_images | - | product_id, sort_order |
| product_related | - | related_product_id |
| warehouses | code, pickup_location_code | - |
| warehouse_stock | (warehouse_id, product_id) | product_id, quantity |
| dealer_stock | (dealership_id, product_id) | product_id, quantity |
| stock_movements | - | product_id, created_at; warehouse_id, created_at; dealership_id, created_at; reference_type, reference_id |
| stock_transfers | transfer_number | status, created_at; from_warehouse_id; to_warehouse_id |
| stock_transfer_items | (transfer_id, product_id), (transfer_id, material_id) | material_id |
| suppliers | - | name; is_active |
| materials | code | kind, is_active; default_supplier_id; name |
| material_stock | (warehouse_id, material_id) | material_id, quantity |
| material_movements | - | material_id, created_at; warehouse_id, created_at; reference_type, reference_id |
| purchase_orders | po_number | status, created_at; supplier_id, created_at; warehouse_id; payment_status, created_at |
| purchase_order_items | (purchase_order_id, product_id), (purchase_order_id, material_id) | product_id; material_id |
| purchase_receipts | receipt_number | purchase_order_id, received_on |
| purchase_receipt_items | (purchase_receipt_id, purchase_order_item_id) | purchase_order_item_id |
| offers | - | is_active, starts_at, ends_at; product_id; category_id; subcategory_id |
| coupons | code | audience, is_active, ends_at; customer_id; partner_id |
| coupon_redemptions | (coupon_id, customer_id, active_flag), (order_id) | customer_id |
| cart_items | (customer_id, product_id) | product_id |
| wishlist_items | (customer_id, product_id) | product_id |
| orders | order_number | customer_id, placed_at; status, placed_at; status, payment_due_at; referrer_partner_id, placed_at; ship_state, placed_at; placed_at |
| order_items | - | order_id; product_id, created_at |
| order_item_allocations | (order_item_id, warehouse_id) | warehouse_id |
| order_status_history | - | order_id, created_at |
| cancellations | - | order_item_id; created_at |
| payments | gateway_order_id, gateway_payment_id | order_id; status, created_at |
| refunds | gateway_refund_id, idempotency_key | order_id; status, created_at; source_type, source_id |
| fulfilments | - | order_id; dealership_id, status, created_at; warehouse_id, status |
| fulfilment_items | (fulfilment_id, order_item_id) | order_item_id |
| shipments | provider_order_id, awb_number | fulfilment_id; return_request_id; status, created_at; delivered_at; cod_received_at, status |
| shipment_events | (shipment_id, status, event_at) | shipment_id, event_at |
| return_requests | return_number | status, created_at; order_id; source_shipment_id; customer_id, created_at |
| return_items | (return_request_id, order_item_id) | order_item_id |
| invoices | invoice_number | order_id; shipment_id; original_invoice_id; issued_at |
| invoice_items | - | invoice_id; order_item_id |
| partner_payouts | - | partner_id, period, payout_type; status, period |
| commission_entries | source_key | partner_id, status, earned_at; order_item_id; payout_id |
| dealer_invoices | (dealership_id, dealer_invoice_number) | status, created_at |
| dealer_payable_entries | source_key | partner_id, status, payable_at; fulfilment_id; dealer_invoice_id; payout_id |
| banners | - | placement, is_active, sort_order |
| content_pages | slug | - |
| product_reviews | (customer_id, product_id) | product_id, status, created_at; status, created_at; order_item_id |
| notification_campaigns | - | status, created_at; customer_id; partner_id; coupon_id |
| notifications | - | customer_id, read_at, created_at; campaign_id |
| idempotency_keys | (scope, owner_id, idem_key) | expires_at |
| webhook_events | (provider, event_key) | status, created_at |
| background_jobs | dedupe_key | status, run_after |

## 5. Pending requirements
None for indexing. Database server: MySQL 8.0 or above.

## 6. Identified risks
Reports over long date ranges may become slow as history grows.

## 7. Future enhancements
Daily summary tables for reports; a dedicated search engine if the catalogue grows far beyond the confirmed size.


---

<!-- Source: 14-database-security-strategy.md -->

# 14. Database Security Strategy

Status: **Phase 4 approved by the owner (P4-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

## 1. Confirmed requirements
HTTPS only; audit logs for money, stock and status changes; bank and UPI details encrypted; daily backup; account deletion; OTP limits.

## 2. Proposed technical decisions

### 2.1 Access
- The application uses a database account limited to data operations on this database; schema changes use a separate account only during deployment
- No remote root access; the database is not reachable from the public internet; TLS between application and database when on different hosts
- A read-only account for reporting or support, without access to secret columns

### 2.2 Data classification and protection
| Class | Data | Protection |
|---|---|---|
| Secret | Passwords, OTPs, refresh and reset tokens | One-way hash only |
| Highly sensitive | Bank account, IFSC, UPI id (refunds, settlement accounts) | Encrypted by the application (authenticated encryption); key outside the database; masked in responses |
| Personal | Name, mobile, email, addresses, invoices | Access by permission and ownership; excluded from logs |
| Business confidential | Dealer amounts, commission, rates, supplier details, purchase costs and payments | Permission controlled and audited |
| Public | Active catalogue, banners, published pages | Served through the API |

Card data is never received or stored.

### 2.3 Application level controls
- Parameterised queries or Prisma only
- Every customer and partner query is filtered by the owner id taken from the session
- Public identifiers (order and return numbers) do not replace ownership checks
- Uploaded files are stored outside the database; private files are served by short-lived links
- Webhook payloads are restricted and purged after the retention period

### 2.4 Keys, backups and environments
- Secrets come from the environment or a secret store, never from the repository
- Encryption keys are versioned to allow rotation, and backed up separately from data
- Backups are encrypted and access controlled
- Production data is not copied to development without anonymisation

### 2.5 Account deletion
Name, mobile, email, addresses, devices and sessions are removed or anonymised. Orders, invoices and payment records, including the name and address on them, are retained without time limit (OQ-14). The privacy policy must state this.

## 3. Pending requirements
Hosting platform; who holds the encryption keys.

## 4. Identified risks
- Losing the encryption key makes stored payout details unreadable
- Keeping personal data on financial records without a time limit should be checked against privacy law
- Partner phone and email are not OTP verified
- The current health endpoint returns the database name and error text; it should be reduced before production
- Admin and partner authentication share a signing secret in the current code (`portalEnv.accessSecret` uses the same value as the admin secret); separate secrets per identity type are proposed

## 5. Future enhancements
Database activity monitoring; managed key service.
