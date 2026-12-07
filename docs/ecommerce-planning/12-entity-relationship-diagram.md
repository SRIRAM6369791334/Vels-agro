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
