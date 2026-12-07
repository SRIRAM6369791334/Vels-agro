# 04. Functional Requirements

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

Each functional requirement traces to confirmed requirements (document 03) and to APIs (document 15). Detailed rules, validation and errors are in document 16.

## 1. Confirmed functional requirements

### M01 Identity and access
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M01-01 | A customer registers and logs in with a mobile OTP; login is required to use the app | BR-AUTH-01, BR-AUTH-02, NFR-SEC-02 | API-C001-007 |
| FR-M01-02 | Admin and staff sign in on their own path and manage their sessions | BR-API-01, BR-API-02 | API-A001-006 |
| FR-M01-03 | Super Admin manages staff accounts, roles, permissions and staff password resets | BR-ADM-01, BR-ADM-02, BR-AUTH-05 | API-A007-018 |
| FR-M01-04 | Partners sign in with password, reset it and manage sessions | BR-REF-08, BR-API-01 | API-P002-011 |

### M02 Customer
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M02-01 | A customer views and edits the profile; the mobile number cannot change | BR-AUTH-03, BR-ACC-01 | API-C008-009 |
| FR-M02-02 | A customer keeps multiple typed addresses with one default | BR-ADR-01, BR-ADR-02 | API-C012-016 |
| FR-M02-03 | A customer can delete the account; financial records remain | NFR-OPS-01, NFR-DATA-01 | API-C010 |
| FR-M02-04 | Admin views and blocks customers | BR-ADM-01 | API-A119-121 |

### M03 Partner
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M03-01 | Dealers and mechanics self-register or are onboarded, and are approved by admin with a unique code | BR-REF-01, BR-REF-07, BR-REF-08 | API-A122-130, API-P001 |
| FR-M03-02 | Partners manage dealership, payout account and existing sales targets | BR-GEN-02 | API-P012-017 |
| FR-M03-03 | A partner sees a dashboard and referred customers | BR-REF-02 | API-P018-019 |

### M04 Catalogue
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M04-01 | Admin manages categories, subcategories and brands | BR-CAT-01, BR-CAT-02 | API-A023-037 |
| FR-M04-02 | Admin manages products with price, tax, dimensions, return rule, images and related products | BR-PRD-01, BR-PRD-02, BR-PRD-03, BR-PRD-04, BR-PRD-05 | API-A022, API-A038-044 |
| FR-M04-03 | A customer browses, searches by name, SKU, part number or model, filters, sorts and views details | BR-SRCH-01, BR-GEN-05 | API-C018-021 |

### M05 Inventory
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M05-01 | Admin manages warehouses and transfers | BR-WH-01 | API-A045-050, API-A054-059 |
| FR-M05-02 | Admin records stock changes and views low stock, out of stock and history; availability is company stock | BR-INV-01, BR-INV-02, BR-INV-03 | API-A051-053 |
| FR-M05-03 | Dealers report stock and admin can adjust it | BR-INV-04 | API-A060-061, API-P029-030 |

### M06 Pricing and offers
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M06-01 | Admin manages automatic offers and coupons with audience and conditions | BR-OFF-01, BR-OFF-02, BR-OFF-03 | API-A062-071 |
| FR-M06-02 | A customer sees offers and usable coupons | BR-ACC-01, BR-OFF-04, BR-OFF-05 | API-C036-037 |

### M07 Cart and wishlist
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M07-01 | A customer manages a cart that shows latest price and stock, and a wishlist | BR-CART-01, BR-CART-02 | API-C028-035 |

### M08 Checkout and orders
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M08-01 | A customer checks delivery and gets a server calculated quote | BR-CHK-01, BR-PAY-02 | API-C022, API-C038 |
| FR-M08-02 | A customer places an order and views order history and detail | BR-INV-01, BR-ACC-01 | API-C039, API-C042-043 |
| FR-M08-03 | A customer cancels items or quantities not yet shipped | BR-CAN-01, BR-CAN-02, BR-RET-03 | API-C045 |
| FR-M08-04 | Admin searches, confirms, corrects and cancels orders | BR-ORD-01 | API-A085-089 |

### M09 Payments and refunds
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M09-01 | A customer pays online or by COD; unpaid orders cancel after 15 minutes | BR-PAY-01, BR-PAY-03 | API-C040-041, API-W001 |
| FR-M09-02 | Admin views transactions, reconciles and records COD remittance | BR-PAY-04, BR-PAY-05 | API-A102, API-A110-112 |
| FR-M09-03 | Refunds are approved only by Super Admin; COD refunds go to customer-given details | BR-RFD-01, BR-ADM-03, BR-API-03, NFR-SEC-01 | API-A113-116, API-C052 |

### M10 Fulfilment and shipping
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M10-01 | Admin assigns items to a warehouse or dealer, split item-wise, and sets the dealer amount | BR-DLF-01, BR-DLF-02, BR-DLF-04, BR-SET-01 | API-A050, API-A090-093, API-A130 |
| FR-M10-02 | A dealer accepts or rejects, packs and prints the label; full address only after acceptance | BR-DLF-03, BR-API-04 | API-P023-028 |
| FR-M10-03 | Admin selects a courier, creates and manages shipments and RTO | BR-SHP-01, BR-SHP-02, BR-SHP-03, BR-SHP-04, BR-INVC-03 | API-A094-102, API-A151, API-W002 |
| FR-M10-04 | A customer tracks shipments | BR-SHP-02 | API-C044 |
| FR-M10-05 | Admin records a lost or damaged parcel and decides to send again, refund or cancel, including the dealer amount | BR-SHP-05 | API-A179-180 |

### M11 Returns
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M11-01 | A customer requests a return for refund or replacement with optional photos | BR-RET-01 | API-C048-051 |
| FR-M11-02 | Admin approves, chooses destination, inspects, replaces or refunds | BR-RET-02, BR-RET-03, BR-RET-04 | API-A103-109 |
| FR-M11-03 | Admin decides full, reduced or rejected refund after inspection with a reason, and records the send-back of a rejected item | BR-RET-05 | API-A107, API-A181 |
| FR-M11-04 | Admin arranges a manual pickup when reverse pickup is not available and records a courier cost reimbursement | BR-RET-06 | API-A105, API-A115, API-A182-183 |
| FR-M11-05 | A replacement item can be returned again within a new window from its delivery | BR-RET-07 | API-C049, API-A109 |

### M12 Tax and invoices
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M12-01 | Invoices are created per shipment, credit notes on return; customers and admin download documents | BR-INVC-01, BR-INVC-02, NFR-DATA-01 | API-A117-118, API-C046-047 |

### M13 Settlements
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M13-01 | Commission is calculated, earned, adjusted and shown to partners | BR-REF-03, BR-REF-04, BR-REF-06 | API-A131, API-P020 |
| FR-M13-02 | Admin prepares and records monthly payouts and statements | BR-REF-05, BR-SET-01, BR-SET-02 | API-A132-139, API-P021-022, API-P031 |
| FR-M13-03 | Dealers upload invoices; payout requires a verified invoice | BR-SET-02, BR-API-05 | API-A140-141, API-P032-034 |

### M14 Content and settings
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M14-01 | Admin manages banners, featured products and pages; the app shows home and pages | BR-CMS-01, BR-CMS-02 | API-A072-078, API-C017, API-C057 |
| FR-M14-02 | Admin controls COD, rates, return days, contact and minimum app version | BR-PAY-02, NFR-OPS-01 | API-A079-080 |

### M15 Reviews
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M15-01 | Customers review delivered items; reviews appear after approval | BR-REV-01 | API-A081-082, API-C023-027 |

### M16 Notifications
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M16-01 | Customers receive alerts and push; admin sends offers to all or specific customers | BR-NOT-01 | API-A083-084, API-C011, API-C053-056 |
| FR-M16-02 | Dealers and admin see new work as a list with a count badge in the web applications | BR-NOT-02 | API-A021, API-A085, API-P018, API-P023 |

### M17 Reports
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M17-01 | Admin views a dashboard and reports with filters and Excel or CSV export | BR-RPT-01 | API-A021, API-A142-155 |

### M18 Audit and security
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M18-01 | Money, stock and status changes are audit logged; super admin views logs and login attempts | NFR-SEC-01 | API-A019-020 |

### M19 Purchasing
| ID | The system shall | Source | APIs |
|---|---|---|---|
| FR-M19-01 | Staff manage suppliers and materials (raw materials and packaging) | BR-PUR-01, BR-PUR-02 | API-A156-165 |
| FR-M19-02 | Staff create, send, receive (fully or partly) and cancel purchase orders for products and materials; stock rises only by the received quantity | BR-PUR-02, BR-PUR-04, BR-PUR-06 | API-A169-175 |
| FR-M19-03 | Staff mark a purchase order paid or unpaid with date and reference | BR-PUR-05 | API-A176 |
| FR-M19-04 | Material stock is kept per warehouse with manual entries and transfers; products made from materials are recorded by material stock out and product stock in | BR-PUR-03, BR-PUR-06, BR-PUR-07 | API-A052, API-A054-059, API-A166-168 |
| FR-M19-05 | Admin views purchase and material stock reports with export | BR-PUR-01, BR-RPT-01 | API-A177-178 |

### Requirements covered outside this document
| Requirement | Covered in |
|---|---|
| BR-GEN-01 | Business model |
| BR-GEN-03 | Architecture (document 07) |
| BR-GEN-04 | Scope (document 01) |
| BR-GEN-06 | Scope (document 01) |
| BR-GEN-07 | Scope (document 01) |
| NFR-PERF-01 | Document 05 |
| NFR-COMP-01 | Documents 05 and 18 |
| BR-AUTH-06 | Document 21 (server script, no API) |
| BR-AUTH-04 | Documents 19 and 22 (no recovery function is provided) |
| NFR-OPS-02 | Document 05 |

## 2. Proposed technical decisions
Behaviour marked proposed in document 03 (PD-01 to PD-18) and proposed field names, statuses and limits in document 16.

## 3. Pending requirements
OQ-02, OQ-03 and the items in document 22.

## 4. Identified risks
Traceability shows that each requirement is mapped to APIs, not that every detail of it is satisfied; the independent review should check the detail.

## 5. Future enhancements
Document 03, section 5.
