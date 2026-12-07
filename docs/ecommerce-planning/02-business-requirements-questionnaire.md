# 02. Business Requirements Questionnaire

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

The questions were asked one at a time in Tamil/Tanglish with options and a recommendation. This is an English summary of each question and the owner's answer, taken from the session record. Requirement IDs refer to document 03.

## 1. Confirmed answers

### Phase 1: project understanding
| ID | Question | Confirmed answer | Requirement |
|---|---|---|---|
| P1-01 | Business model | B2C | BR-GEN-01 |
| P1-02 | Seller model | Single vendor, company direct (dealer fulfilment added later, P2-26 to P2-32) | BR-GEN-01 |
| P1-03 | Existing backend | Extend existing backend and database | BR-GEN-03 |
| P1-04 | Customer website | None; app only | BR-GEN-04 |
| P1-05 | Mobile platforms | Android only | BR-GEN-04 |
| P1-06 | App technology | Chosen by the mobile developer; scope is APIs | BR-GEN-06 |
| P1-07 | API scope and admin panel | Admin web manages products, banners, categories; customers use the app. Admin uses `frontend/`, dealers use `dealorfrontend/` | BR-GEN-02 |
| P1-08 | Delivery | Shiprocket, all India | BR-SHP-01, BR-SHP-02 |
| P1-09 | Payments | Online and COD; COD visible only when enabled by admin; Razorpay | BR-PAY-01, BR-PAY-02 |
| P1-10 | Delivery methods | Shiprocket courier only | BR-SHP-01 |
| P1-11 | Catalogue size | Up to 1,000 products | BR-GEN-05 |
| P1-12 | Users | Up to 1,000 customers | BR-GEN-05 |
| P1-13 | Language | English only | BR-GEN-04 |
| P1-14 | Expansion | No major plan | BR-GEN-07 |
| P1-15 | Dealer flow | Deferred; covered by the Phase 2 questions | - |

### Phase 2: business requirements
| ID | Question | Confirmed answer | Requirement |
|---|---|---|---|
| P2-01 | Modules needed | Owner listed OTP login, registration with referral code, account, addresses, wishlist, cart, orders, alerts, offers, banners, categories, subcategories, products, checkout and history | BR-AUTH, BR-ADR, BR-ACC, BR-CAT, BR-CMS |
| P2-02 | Referral code effect | Dealer or mechanic earns commission on referred customers; admin pays monthly | BR-REF-02, BR-REF-05 |
| P2-03 | Commission rate | One percentage for dealers, one for mechanics | BR-REF-03 |
| P2-04 | Eligible orders | All orders, lifetime | BR-REF-02 |
| P2-05 | When earned | On delivery | BR-REF-04 |
| P2-06 | Returns | Return with refund; admin default window, changeable per product | BR-RET-01, BR-PRD-05 |
| P2-07 | Cancellation | Until shipping | BR-CAN-01 |
| P2-08 | Variants | None; each variation is a product | BR-PRD-01 |
| P2-09 | Product details | Owner supplied a catalogue list: brand, SKU and part number search, specifications, compatibility, stock, MRP, price, GST, delivery estimate, related products | BR-PRD, BR-SRCH-01 |
| P2-10 | Machine compatibility | Free text | BR-PRD-02 |
| P2-11 | Stock timing | Reduced at order placement; unpaid online orders cancelled after 15 minutes | BR-INV-01, BR-PAY-03 |
| P2-12 | Guest use | Login compulsory | BR-AUTH-02 |
| P2-13 | Quantity limit | Only stock | BR-CART-02 |
| P2-14 | Shipping charge | Shiprocket live rate | BR-CHK-01 |
| P2-15 | Coupons | Flat or percentage; once per customer with optional minimum and maximum | BR-OFF-01 |
| P2-16 | COD control | Global on/off only | BR-PAY-02 |
| P2-17 | Order processing | Admin confirms and creates the Shiprocket shipment from the panel; status updates automatically | BR-ORD-01 |
| P2-18 | COD refunds | Customer gives UPI or bank details; manual transfer | BR-RFD-01 |
| P2-19 | Partner accounts | Self-registration with approval, and admin creation | BR-REF-01 |
| P2-20 | Partner access | Both use `dealorfrontend/` | BR-GEN-02 |
| P2-21 | Alerts | In-app list and Android push | BR-NOT-01 |
| P2-22 | Customer login | Phone OTP only | BR-AUTH-02 |
| P2-23 | SMS provider | Not chosen; TRAI and DLT rules apply | NFR-COMP-01, OQ-02 |
| P2-24 | GST invoice and price | System generates invoices; selling price includes GST | BR-INVC-01, BR-PRD-03 |
| P2-25 | Admin users | Multiple staff with roles and permissions | BR-ADM-01 |
| P2-26 | Reports | Owner supplied the report list; dealer-wise sales covers referral and nearby-dealer fulfilment | BR-RPT-01, BR-DLF-04 |
| P2-27 | Dealer money | Admin enters the amount manually; paid monthly | BR-SET-01 |
| P2-28 | Dealer shipping | Admin creates the shipment; dealer packs | BR-SHP-01 |
| P2-29 | Out of stock | Cannot be ordered | BR-CART-02 |
| P2-30 | Splitting | Item-wise | BR-DLF-01 |
| P2-31 | Partial actions | Item-wise cancel and return (quantity level approved in the P2-42 summary) | BR-CAN-01, BR-RET-01 |
| P2-32 | Referral and fulfilment overlap | Paid separately | BR-REF-06 |
| P2-33 | Optional modules | Reviews with stars and comment, shown after admin approval | BR-REV-01 |
| P2-34 | First summary | More requirements added: banners, pages, invoices, roles, offers, shipments, transactions, returns, inventory | BR-CMS, BR-INVC, BR-PAY-04, BR-INV |
| P2-35 | Dealer stock | Dealer updates; admin views and adjusts | BR-INV-04 |
| P2-36 | Dealer-specific offers | Offers for a dealer's referred customers | BR-OFF-02 |
| P2-37 | Product and category offers | Both automatic and coupon | BR-OFF-03 |
| P2-38 | Replacement | Customer chooses refund or replacement; admin approves | BR-RET-01 |
| P2-39 | Couriers | Only couriers inside Shiprocket | BR-SHP-01 |
| P2-40 | Dealer invoices | Company invoice to customer; dealer uploads invoice; system statement | BR-INVC-01, BR-SET-02 |
| P2-41 | Warehouses | Multiple, using existing screens; transfers and movement history first | BR-WH-01 |
| P2-42 | Approval | Requirements and PR-01 to PR-20 approved | - |

### Later phases
| ID | Question | Confirmed answer | Requirement |
|---|---|---|---|
| P3-01 | Architecture approval | Approved | AD-01 to AD-07 |
| OQ-05 | Coupon after partial cancel or return | Kept, split proportionally | BR-OFF-04 |
| OQ-06 | Coupon after full cancellation | Usable again | BR-OFF-05 |
| OQ-07 | Meaning of "shipped" | Shipment (AWB) created | BR-CAN-02 |
| OQ-09 | Return destination | Admin selects at approval | BR-RET-04 |
| OQ-10 | Prepaid RTO money | Admin decides | BR-SHP-04 |
| OQ-11 | COD remittance | Marked manually per order | BR-PAY-05 |
| P4-01 | Database design approval | Approved | DB-01 to DB-08 |
| OQ-12 | Partner registration and login | Name, phone, email, area, pincode, address, GSTIN; no OTP check; password at registration; admin can onboard with temporary password | BR-REF-07, BR-REF-08 |
| OQ-13 | Database version | MySQL 8.0 or above | NFR-OPS-02 |
| OQ-14 | Record retention | Never delete | NFR-DATA-01 |
| OQ-15 | Roles and refund approval | Only Super Admin fixed; only Super Admin approves refunds | BR-ADM-02, BR-ADM-03 |
| P5-01 | API design approval | Approved with five decisions | BR-API-01 to BR-API-05 |
| OQ-17 | Account recovery after a lost or changed number | No recovery; the client does not expect this to happen | BR-AUTH-04 |
| OQ-18 | Parcel lost or damaged in transit | Admin decides case by case | BR-SHP-05 |
| OQ-19 | Returned item fails inspection | Admin decides case by case | BR-RET-05 |
| OQ-23 | How dealers and admin learn of new work | Web list with a count badge | BR-NOT-02 |
| OQ-20 | Reverse pickup not available | Admin arranges case by case | BR-RET-06 |
| OQ-22 | Return of a replacement item | Yes, new window from its delivery; admin decides refund or replacement | BR-RET-07 |
| OQ-24 | Staff changing their own password | No; Super Admin reset only | BR-AUTH-05 |
| OQ-26 | Super Admin changing the own password | Server script only | BR-AUTH-06 |
| OQ-25 | Purchasing screen in the first release | Yes, add purchasing | BR-PUR-01 |
| OQ-27 | What Purchasing buys | Both finished spare parts and raw materials with packaging | BR-PUR-02 |
| OQ-28 | How materials become product stock | Manual entries only | BR-PUR-03 |
| OQ-29 | Purchase order steps | Existing states with partial receipt | BR-PUR-04 |
| OQ-30 | Tracking supplier payments | Paid or unpaid with date and reference | BR-PUR-05 |
| OQ-31 | Material stock location | Per warehouse | BR-PUR-06 |
| OQ-32 | Material transfers between warehouses | Yes, same process as products | BR-PUR-07 |
| P8-01 | Design Purchasing and apply all five design changes | Yes, apply all | DC-01 to DC-05 (document 22) |

## 2. Answers that changed during the questionnaire
| Earlier | Later | Result |
|---|---|---|
| P2-29: no dealer stock in the system | P2-35: dealer updates stock, admin adjusts | P2-35 applies |
| P2-15: basic coupon | P2-15 limit and P2-37 answers | Coupons with conditions and automatic offers |
| P1-02: company direct | P2-26 to P2-32: nearby dealers fulfil | Company is the visible seller; dealers fulfil |

## 3. Proposed technical decisions
PD-01 to PD-18 in document 03 are proposals, not answers.

## 4. Pending requirements
OQ-02, OQ-03 and the items in document 22.

## 5. Identified risks
Answers were summarised and translated; the owner should check this table. Some question numbers between OQ-01 and OQ-08 were not asked as separate questions.

## 6. Future enhancements
None from the questionnaire beyond document 03, section 5.
