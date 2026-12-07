# 03. Confirmed Business Requirements

Status: **Draft for review. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Basis: Phase 1 and Phase 2 answers, approval of P2-42 (requirements and PR-01 to PR-20), Phase 3 approval (P3-01), answers OQ-05 to OQ-15 and Phase 4 approval (P4-01) and Phase 5 approval (P5-01). Independent review is pending.
Date: 2026-12-03

## 1. Confirmed requirements

### 1.1 Business and scope
| ID | Requirement |
|---|---|
| BR-GEN-01 | B2C store. The company is the only seller visible to customers, with dealer fulfilment behind it |
| BR-GEN-02 | Customers use an Android app. Admin uses `frontend/`. Dealers and mechanics use `dealorfrontend/` |
| BR-GEN-03 | Extend the existing Node backend and the same MySQL database |
| BR-GEN-04 | No customer website. English only. Android only |
| BR-GEN-05 | Up to 1,000 products and 1,000 customers in the first 1-2 years. About 10 dealers (example figure) |
| BR-GEN-06 | The mobile technology stack is chosen by the mobile developer; this scope is the APIs |
| BR-GEN-07 | No major expansion currently planned |

### 1.2 Authentication, customer and address
| ID | Requirement |
|---|---|
| BR-AUTH-01 | Customer registration collects full name, mobile, optional email and an optional dealer or mechanic referral code |
| BR-AUTH-02 | Customer login is by phone OTP only. Login is compulsory to use the app |
| BR-AUTH-03 | The mobile number cannot be edited. Email is optional and editable |
| BR-AUTH-04 | There is no account recovery for a lost or changed mobile number; the customer registers a new account (OQ-17) |
| BR-AUTH-05 | Admin staff passwords are changed only by a Super Admin reset; staff have no self-service password change or forgot password |
| BR-AUTH-06 | The Super Admin password is changed only by a server script run by the developer; there is no API or screen for it |
| BR-ADR-01 | Address: full name, phone, pincode, house no/building/street, area/village/taluk, landmark (optional), city/district, state |
| BR-ADR-02 | Multiple addresses, full CRUD, type Home/Farm/Shop/Work, one default |
| BR-ACC-01 | My Account: profile, wishlist, cart, orders, alerts, offers and coupons |

### 1.3 Catalogue, content and search
| ID | Requirement |
|---|---|
| BR-CAT-01 | Category (name, image, active) and subcategory (name, parent, image, active), CRUD |
| BR-CAT-02 | Brand/manufacturer master (name, logo, active) |
| BR-PRD-01 | No variants. Every size, model or type is a separate product |
| BR-PRD-02 | Name, part number/SKU, images, description, technical specifications, compatible machines (free text), brand |
| BR-PRD-03 | MRP, selling price (GST included), discount, GST information, HSN code |
| BR-PRD-04 | Stock availability, estimated delivery, related products, weight and dimensions (mandatory) |
| BR-PRD-05 | Return window per product, or non-returnable; otherwise the admin default applies |
| BR-SRCH-01 | Search by name, SKU, part number and machine/model; filters and sorting |
| BR-CMS-01 | Homepage and promotional banners: title, subtitle, image, button text, button link (category, product, offer, discount, coupon), active, CRUD |
| BR-CMS-02 | Featured products, offers, basic information, Terms, Privacy, Return/Refund policy, Contact Us |

### 1.4 Offers, cart, checkout and payment
| ID | Requirement |
|---|---|
| BR-OFF-01 | Coupons: flat or percentage, validity, one use per customer, optional minimum order and maximum discount |
| BR-OFF-02 | Coupons may target all customers, a specific customer, or customers registered with a specific dealer's referral code |
| BR-OFF-03 | Automatic product and category offers with dates. Best automatic offer per item plus at most one coupon per order |
| BR-CART-01 | Server-side cart showing latest price and stock; simple wishlist |
| BR-CART-02 | No quantity limit other than stock. Out-of-stock products cannot be ordered |
| BR-CHK-01 | Shipping charge from the Shiprocket live rate, calculated from the default warehouse, charged once; fallback charge if the rate service fails |
| BR-PAY-01 | Razorpay online payment and Cash on Delivery |
| BR-PAY-02 | COD is shown only when the admin enables it (global switch); hidden for pincodes where COD is unsupported |
| BR-PAY-03 | An unpaid online order is cancelled after 15 minutes and stock restored; a later successful payment is refunded |
| BR-PAY-04 | Admin views transactions, status, transaction IDs, failures and refunds, and reconciles orders with payments |

### 1.5 Inventory and warehouses
| ID | Requirement |
|---|---|
| BR-INV-01 | Stock is reduced when the order is placed |
| BR-INV-02 | Customer availability is the total of company warehouse stock |
| BR-INV-03 | Stock-in, stock-out, manual adjustment, low-stock and out-of-stock views, movement history |
| BR-WH-01 | Multiple warehouses and stock transfers in the first release, using the existing warehouse screens. Cycle counts and capacity come later |
| BR-INV-04 | Dealers update their own stock; admin can view and adjust it |
| BR-PUR-01 | Purchasing APIs are included in the first release: suppliers, purchase orders and goods received, with received goods increasing stock. Details: BR-PUR-02 to BR-PUR-07 |
| BR-PUR-02 | Purchasing covers both finished spare parts for resale and raw materials and packaging |
| BR-PUR-03 | Turning materials into products is recorded by manual entries: material stock out and product stock in. There is no production module in the first release |
| BR-PUR-04 | Purchase order states follow the existing screen: draft, sent, partial, received, cancelled. Stock increases only by the quantity actually received |
| BR-PUR-05 | A purchase order is marked unpaid or paid, with payment date and reference number; no supplier invoices, part payments or supplier ledger in the first release |
| BR-PUR-06 | Raw material and packaging stock is kept per warehouse; a purchase order receipt adds to the chosen warehouse |
| BR-PUR-07 | Materials can be transferred between warehouses with the same process as products: requested, dispatched, received |

### 1.6 Orders, dealer fulfilment and shipping
| ID | Requirement |
|---|---|
| BR-ORD-01 | Admin views, searches and manages orders, confirms them and creates shipments |
| BR-DLF-01 | Admin may assign items to a warehouse or to a dealer (mainly a dealer near the customer); orders can be split item-wise |
| BR-DLF-02 | Dealer accepts or rejects; admin can reassign. Company stock is restored when a dealer takes an item |
| BR-DLF-03 | Dealer stock reduces on acceptance and returns on cancellation or RTO |
| BR-DLF-04 | The sale is mapped to both the company and the fulfilling dealer |
| BR-SHP-01 | Shiprocket only. Admin selects an available courier. Dealer shipments use the dealer's location as pickup; the dealer packs |
| BR-SHP-02 | All India delivery. AWB, tracking, delivery status, failed delivery and RTO; manual status override with audit log |
| BR-SHP-03 | Each shipment has its own status, tracking and dealer amount. The company pays shipping |

### 1.7 Cancellation, returns, refunds and invoices
| ID | Requirement |
|---|---|
| BR-CAN-01 | Item-level and quantity-level cancellation before shipping |
| BR-RET-01 | Item-level and quantity-level return within the window; customer chooses refund or replacement; admin approves |
| BR-RET-02 | Replacement has no extra charge; admin can switch to refund if out of stock |
| BR-RET-03 | Coupon value is split proportionally on refunds. Shipping is refunded only on full cancellation |
| BR-RFD-01 | Online refunds through Razorpay. COD refunds: customer gives UPI/bank details, admin transfers manually |
| BR-INVC-01 | Company GST invoice to the customer, including dealer-fulfilled items; one invoice per shipment, generated at shipment creation; credit note on return |
| BR-INVC-02 | Order receipt, payment receipt and invoice download |
| BR-INVC-03 | For split COD orders each shipment collects its own items' amount |

### 1.8 Dealer payment, referral and commission
| ID | Requirement |
|---|---|
| BR-SET-01 | Admin enters the dealer fulfilment amount at assignment (editable until paid) and pays manually every month |
| BR-SET-02 | Dealer uploads an invoice to the company; admin verifies and pays; the system generates a monthly dealer statement |
| BR-REF-01 | Dealer and mechanic accounts are created by admin, or self-registered and approved by admin. Each approved account gets a unique code |
| BR-REF-02 | All orders of a referred customer earn commission for life |
| BR-REF-03 | Separate percentage for dealers and mechanics. Base: item amount after discounts, excluding GST and shipping. Rate stored on the order |
| BR-REF-04 | Commission is earned on delivery, cancelled on return, deducted next month if already paid; replacement does not change it |
| BR-REF-05 | Admin pays monthly and updates the status |
| BR-REF-06 | Referral commission and fulfilment amount are separate, even for the same dealer |

### 1.9 Reviews, notifications, admin and reports
| ID | Requirement |
|---|---|
| BR-REV-01 | Star rating and comment after delivery; visible only after admin approval |
| BR-NOT-01 | In-app alerts and Android push notifications; admin offers to all or specific customers |
| BR-NOT-02 | Dealers learn of new assignments and the admin of new orders through lists with a new-item count badge in the web applications; no SMS or email for this in the first release |
| BR-ADM-01 | Multiple staff with role and permission control. Example roles: Super Admin, Inventory Manager, Order Manager, Dealer Manager, Staff |
| BR-RPT-01 | Sales (overall, product, category, customer, dealer), order, payment, inventory, stock movement, shipment, revenue, commission, return/refund and dealer payment reports; filters; Excel/CSV export |

### 1.10 Security, compliance and operations
| ID | Requirement |
|---|---|
| NFR-SEC-01 | HTTPS only; audit logs for money, stock and status changes; bank/UPI details encrypted |
| NFR-SEC-02 | OTP valid for 5 minutes with resend and attempt limits |
| NFR-PERF-01 | Typical API response under 1 second |
| NFR-OPS-01 | Daily database backup; app force-update setting; account deletion |
| NFR-COMP-01 | OTP SMS follows TRAI rules, including DLT registration |

### 1.11 Answers after Phase 3
| ID | Requirement |
|---|---|
| BR-OFF-04 | After a partial cancellation or return the coupon benefit is kept and split proportionally, even if the order falls below the coupon minimum |
| BR-OFF-05 | A coupon becomes usable again when its order is fully cancelled, including payment failure and auto-cancel, while still valid |
| BR-CAN-02 | "Shipped" means the shipment (AWB) has been created; the customer cannot cancel those items afterwards |
| BR-RET-04 | The admin selects the return destination at approval (default: the sender). Stock is added there after the item is received and checked |
| BR-RET-05 | When a returned item fails inspection the admin decides case by case: full refund, reduced refund or rejection. A reason is mandatory and the customer is alerted; a rejected item sent back is recorded by the admin. Any refund needs Super Admin approval |
| BR-RET-06 | When courier reverse pickup is not available the admin arranges the return case by case (customer sends by own courier with the cost reimbursed, or a nearby dealer collects) and records status and note manually; a reimbursement with the refund needs Super Admin approval |
| BR-RET-07 | A replacement item can be returned again within a new return window counted from its delivery; the admin approves and decides refund or replacement |
| BR-SHP-04 | For a prepaid RTO the admin decides: re-ship, full refund, or refund less shipping |
| BR-SHP-05 | For a parcel lost or damaged in transit the admin decides case by case: send again or refund (refund approved by Super Admin). The admin also decides the dealer amount |
| BR-PAY-05 | The admin marks COD remittance manually, order by order |

### 1.12 Answers after Phase 4
| ID | Requirement |
|---|---|
| BR-REF-07 | Dealer/mechanic self-registration collects name, phone, email, area, pincode, address and GSTIN, with a password; no OTP verification; admin approval required |
| BR-REF-08 | For admin-onboarded dealers and mechanics the admin issues a temporary password |
| NFR-OPS-02 | Database: MySQL 8.0 or above |
| NFR-DATA-01 | Order, invoice and payment records are never deleted |
| BR-ADM-02 | Only Super Admin is a fixed role; the admin creates other roles and assigns permissions |
| BR-ADM-03 | Only Super Admin can approve refunds |

### 1.13 Confirmed at Phase 5 approval (P5-01)
| ID | Requirement |
|---|---|
| BR-API-01 | Admin and staff sign-in moves under `/api/v1/admin/auth` and partner sign-in under `/api/v1/partner/auth`; both web applications change at the same time |
| BR-API-02 | Token lifetimes: customer access 15 minutes with 30 day refresh; partner access 30 minutes with refresh; admin and staff 8 hours |
| BR-API-03 | Every refund, including customer cancellation and late payment, is sent only after Super Admin approval |
| BR-API-04 | A dealer sees the full customer delivery address only after accepting the assignment |
| BR-API-05 | A dealer fulfilment payout can be marked paid only after the dealer invoice is verified |

## 2. Proposed technical decisions (not yet confirmed)
| ID | Proposal |
|---|---|
| PD-01 | Dealer payable status: Pending, Payable (delivered), Paid |
| PD-02 | Stock never goes below zero, including under concurrent orders |
| PD-03 | Return reason mandatory; photo optional |
| PD-04 | CGST+SGST or IGST by supply and delivery state, subject to CA advice |
| PD-05 | A full return after delivery does not restore the coupon |
| PD-06 | Before courier pickup only the admin may cancel a created shipment, with a reason |
| PD-07 | A returned item cancels its dealer amount, or adjusts the next month if already paid |
| PD-08 | COD RTO has no refund; stock returns after inspection; commission and dealer amount are cancelled |
| PD-09 | Warn the admin when marking commission or dealer amount paid for an order whose COD remittance is not recorded |
| PD-10 | GSTIN required for dealers, optional for mechanics; a temporary password must be changed at first login |
| PD-11 | Purge technical data only: OTPs 30 days, completed jobs 30 days, webhook payloads 180 days; audit logs kept |
| PD-12 | Commission and dealer payments are marked paid by any role holding that permission |
| PD-13 | Marking a purchase order sent only records the step; nothing is emailed to the supplier |
| PD-14 | Goods above the ordered quantity are not accepted; cancelling a partly received order cancels only the remainder |
| PD-15 | A payment status can be corrected back to unpaid with a note |
| PD-16 | A re-sent lost parcel has no new charge or invoice; refunded or cancelled lost units are recorded as cancelled without stock return |
| PD-17 | A reduced refund applies to refunds only (a replacement is accepted or rejected); commission reduces in proportion |
| PD-18 | Units rejected after inspection cannot be requested for return again |

## 3. Pending requirements
| ID | Question | Blocks |
|---|---|---|
| OQ-02 | SMS OTP provider | Integration build only |
| OQ-03 | CA confirmation of GST invoicing for dealer-fulfilled items (assumption: company invoice), credit notes for reduced refunds and lost parcels, and whether GST on purchases must be recorded | Database design sign-off |

## 4. Identified risks
| ID | Risk |
|---|---|
| RSK-01 | Free-text machine names can cause missed search results |
| RSK-02 | COD has no amount limit |
| RSK-03 | Commission or dealer amounts already paid may need recovery after a return |
| RSK-04 | Dealer stock accuracy depends on dealers updating it |
| RSK-05 | The existing backend has two data and authentication stacks (see document 07) |
| RSK-08 | Without recovery, a customer who loses the number loses access to old orders, invoices and refund status; if the operator reassigns the number, its new holder can log in to the old account and see its data |
| RSK-09 | Because only the Super Admin sets staff passwords, the Super Admin knows them; actions under a staff login cannot be attributed to that person with certainty |
| RSK-10 | A leaked or forgotten Super Admin password cannot be changed until a person with server access runs the script; that person can set the password of the account that approves refunds |

## 5. Future enhancements (out of first release)
Cycle counts and warehouse capacity, customer support tickets, loyalty points, iOS, customer website, additional languages.
