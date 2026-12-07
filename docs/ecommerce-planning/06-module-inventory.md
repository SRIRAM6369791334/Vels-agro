# 06. Module Inventory

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

## 1. Confirmed requirements
All modules below serve confirmed requirements; module boundaries M01-M18 were approved with the architecture (document 07, P3-01). M19 was added after BR-PUR-01 and awaits approval.

## 2. Modules
| Code | Module | Purpose | Functional requirements | APIs (by main requirement) | Depends on |
|---|---|---|---|---|---|
| M01 | Identity and access | OTP login, tokens, sessions, staff and roles | 4 | 35 | M18 |
| M02 | Customer | Profile, addresses, account, admin customer directory | 4 | 11 | M01 |
| M03 | Partner | Dealers and mechanics, approval, profile, dealership | 3 | 18 | M01 |
| M04 | Catalogue | Categories, subcategories, brands, products, search | 3 | 27 | M01 |
| M05 | Inventory | Warehouses, stock, transfers, movements, dealer stock | 3 | 19 | M04 |
| M06 | Pricing and offers | Automatic offers and coupons | 2 | 12 | M04, M02 |
| M07 | Cart and wishlist | Server-side cart and wishlist | 1 | 8 | M04, M05, M06 |
| M08 | Checkout and orders | Quote, order, status, cancellation | 4 | 11 | M05, M06, M07, M02 |
| M09 | Payments and refunds | Razorpay, COD, refunds, reconciliation | 3 | 12 | M08 |
| M10 | Fulfilment and shipping | Assignment, split, shipments, tracking, RTO | 5 | 26 | M08, M05, M03 |
| M11 | Returns | Return requests, inspection, replacement | 5 | 14 | M10, M09 |
| M12 | Tax and invoices | GST invoices, receipts, credit notes | 1 | 4 | M10, M11 |
| M13 | Settlements | Commission, dealer payable, dealer invoices, payouts | 3 | 18 | M10, M11, M03 |
| M14 | Content and settings | Banners, home, pages, business settings | 2 | 11 | M04, M06 |
| M15 | Reviews | Ratings and moderation | 1 | 7 | M10, M04 |
| M16 | Notifications | In-app alerts, push, campaigns | 2 | 11 | M08-M13 |
| M17 | Reports | Dashboard, reports, export | 1 | 15 | All |
| M18 | Audit and security | Audit log, limits, transport security | 1 | 2 | - |
| M19 | Purchasing | Suppliers, materials, material stock, purchase orders, goods received | 5 | 23 | M05, M04, M01 |

## 3. Data owned
| Code | Tables |
|---|---|
| M01 | customer_otps, customer_sessions, sessions, user_sessions, password_reset_requests, login_attempts, admin_users, dashboard_users, roles, permissions, role_permissions |
| M02 | customers, customer_addresses, customer_devices |
| M03 | users, dealerships, partner_profiles, settlement_accounts, sales_targets |
| M04 | categories, subcategories, brands, products, product_images, product_related |
| M05 | warehouses, warehouse_stock, dealer_stock, stock_movements, stock_transfers, stock_transfer_items |
| M06 | offers, coupons, coupon_redemptions |
| M07 | cart_items, wishlist_items |
| M08 | orders, order_items, order_item_allocations, order_status_history, cancellations, idempotency_keys |
| M09 | payments, refunds, webhook_events |
| M10 | fulfilments, fulfilment_items, shipments, shipment_events |
| M11 | return_requests, return_items |
| M12 | invoices, invoice_items, document_sequences |
| M13 | commission_entries, dealer_payable_entries, partner_payouts, dealer_invoices |
| M14 | banners, content_pages, app_settings |
| M15 | product_reviews |
| M16 | notifications, notification_campaigns, customer_devices, background_jobs |
| M17 | Reads all modules; writes none |
| M18 | audit_logs, login_attempts |
| M19 | suppliers, materials, material_stock, material_movements, purchase_orders, purchase_order_items, purchase_receipts, purchase_receipt_items |

## 4. Proposed technical decisions
A module changes only its own tables and calls other modules through their services (document 07).

## 5. Pending requirements
None specific to module boundaries.

## 6. Identified risks
M01 and M03 span both existing data stacks. M08, M10, M11 and M13 share transactions and need careful testing.

## 7. Future enhancements
Support tickets, loyalty, warehouse cycle counts and capacity.
