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
