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
