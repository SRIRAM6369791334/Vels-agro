# 08. User Roles and Permissions

Status: **Phase 3 approved by the owner (P3-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

## 1. Confirmed requirements
- Multiple admin and staff accounts with role and permission control (BR-ADM-01)
- Example roles: Super Admin, Inventory Manager, Order Manager, Dealer Manager, Staff
- Dealers and mechanics use `dealorfrontend/`; accounts are admin-created or admin-approved
- Customers use the app after phone OTP login

## 2. Existing roles found in code
- Admin stack: Super Admin, plus seeded roles Admin Manager, Inventory Specialist, Sales Representative, Read Only Auditor; permission codes such as `products.read`, `orders.update`
- Portal stack: `super_admin`, `dealer`, `mechanic`; permission codes such as `orders:read`, `referrals:read`, fixed in code

## 3. Suggested permission matrix (staff)
Confirmed: only Super Admin is fixed; the admin creates roles. The columns below are examples. Refund approval is Super Admin only.
C = create, R = read, U = update, D = delete, A = approve or pay. Super Admin has everything. All roles remain editable in the existing permission matrix.

| Permission module | Inventory Manager | Order Manager | Dealer Manager | Staff |
|---|---|---|---|---|
| products, categories, brands | CRUD | R | R | R |
| inventory, warehouses, transfers | CRUD | R | R | R |
| orders, shipments | R | CRU | R | R |
| cancellations, returns | R | RUA | R | R |
| payments | - | R | - | - |
| refunds (approval: Super Admin only) | - | R | - | - |
| invoices | - | R | R | - |
| customers | - | RU | R | R |
| dealers, mechanics | R | R | CRUA | - |
| dealer stock | RU | R | RU | - |
| suppliers, materials, material stock | CRUD | - | - | - |
| purchase orders (mark paid: A) | CRU | - | - | - |
| commission, dealer payments | - | - | RU | - |
| offers, coupons | - | R | R | - |
| banners, pages | - | - | - | R |
| reviews | - | RA | - | R |
| notifications | - | - | - | - |
| reports | R (inventory) | R (orders, shipment) | R (dealer) | - |
| settings, team, audit logs | - | - | - | - |

Confirmed: only Super Admin approves refunds. Proposed: marking commission or dealer payments as paid, changing COD, commission rates and payout details are limited to Super Admin or roles explicitly granted a separate `A` permission.

New permission modules (proposed): `suppliers`, `materials`, `material_inventory`, `purchase_orders`; marking a purchase paid needs `purchase_orders.approve`. Deciding a lost or damaged parcel needs `shipments.approve`. Any refund or return shipping reimbursement from these decisions still needs Super Admin approval (BR-ADM-03, BR-RET-06).

## 4. Partner permissions (own data only)
| Capability | Dealer | Mechanic |
|---|---|---|
| Register, login, profile | Yes | Yes |
| Referral code, referred customer count | Yes | Yes |
| Commission by month and status | Yes | Yes |
| Payout bank/UPI details | Yes | Yes |
| Accept or reject assignments, mark packed | Yes | No |
| Own stock update | Yes | No |
| Fulfilment amounts, invoice upload, statements | Yes | No |

A dealer sees the delivery details of a customer only for items assigned to that dealer. Referred customer lists show masked contact details (proposed).

## 5. Customer permissions
Own profile, addresses, cart, wishlist, orders, payments, returns, alerts and reviews only.

## 6. Authorization rules (proposed)
1. Every request checks token type, permission and record ownership
2. Identifiers from the client never decide ownership; the server derives it from the session
3. Deactivated accounts lose all sessions immediately
4. Every approval, payment status change and manual override is audit logged

## 7. Pending requirements
None open. The four existing seeded roles stay editable and receive no new e-commerce permissions automatically (proposed).

## 8. Identified risks
- Two permission formats (`module.action` and `module:action`) can cause mistakes (RSK-05)
- A single person can both approve and pay commission or dealer amounts unless the roles are separated
- Refunds wait when no Super Admin is available

## 9. Future enhancements
Two-person approval for payments; two-factor login for staff.
