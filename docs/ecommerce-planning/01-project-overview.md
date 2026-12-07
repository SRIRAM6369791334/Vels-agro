# 01. Project Overview

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

## 1. Purpose
Design the backend APIs for a farm machinery spare parts store. Customers buy through an Android app. The company manages the business in the admin web. Dealers and mechanics use their own web application.

This phase is planning only: no application code, migrations, SQL or database changes.

## 2. Confirmed requirements
| Topic | Confirmed |
|---|---|
| Business model | B2C; the company is the only visible seller, with dealer fulfilment behind it |
| Clients | Android app (customers), `frontend/` (admin and staff), `dealorfrontend/` (dealers and mechanics) |
| Backend | Extend the existing Node backend and the same MySQL database (8.0 or above) |
| Scale | Up to 1,000 products and 1,000 customers in the first 1-2 years; about 10 dealers (example figure) |
| Language and platform | English only, Android only, no customer website |
| Delivery | All India through Shiprocket |
| Payments | Razorpay online and Cash on Delivery (switched on by the admin) |
| Login | Customers by mobile OTP; staff and partners by password |
| Dealer role | Fulfils assigned items; paid an amount the admin enters, monthly |
| Referral | Dealer and mechanic referral codes earn lifetime commission on referred customers |

Full list with IDs: document 03.

## 3. Actors
| Actor | Main activities |
|---|---|
| Customer | Register, browse, order, pay, track, cancel, return, review |
| Super Admin | Everything, including refund approval and roles |
| Staff | Work allowed by their role |
| Dealer | Accept assignments, pack, report stock, upload invoices, view commission |
| Mechanic | Share referral code, view commission |
| External systems | Razorpay, Shiprocket, SMS OTP provider, Firebase Cloud Messaging |

## 4. Scope
| In scope (first release) | Out of scope (first release) |
|---|---|
| APIs for the three clients and webhooks | Android app development |
| Catalogue, inventory, warehouses and transfers | Cycle counts and warehouse capacity |
| Purchasing: suppliers, materials, purchase orders and goods received | Production module, supplier invoices, part payments and supplier ledger |
| Offers, cart, checkout, orders, payments | iOS, customer website, other languages |
| Dealer fulfilment, shipping, returns, invoices | Support tickets, loyalty points |
| Commission and dealer payments (recorded manually) | Automatic payouts to partners |
| Reviews, notifications, content, reports | Courier services other than Shiprocket |

## 5. Existing system
The repository has a Node backend with two data and authentication stacks, an admin web application and a dealer web application. No commerce tables were found in the migration sets. See document 07, section 2. The analysis is from reading code; the live database was not inspected and nothing was run.

## 6. Phase status
| Phase | Content | Status |
|---|---|---|
| 1-2 | Understanding and requirement questions | Approved (P2-42) |
| 3 | Architecture, roles, workflows (07-09) | Approved (P3-01) |
| 4 | Database design (10-14) | Approved (P4-01) |
| 5 | API design (15-17) | Approved (P5-01) |
| 6 | Remaining documents (01, 02, 04-06, 18-24) | Drafted; not separately approved (P6-02) |
| 7 | Independent review handover | Package prepared; review not yet received |
| Revision | Purchasing design and design changes DC-01 to DC-05 | Applied to the documents (P8-01); awaiting approval |

## 7. Document map
| No | Document | No | Document |
|---|---|---|---|
| 01 | Project overview | 13 | Database indexing strategy |
| 02 | Business requirements questionnaire | 14 | Database security strategy |
| 03 | Confirmed business requirements | 15 | API inventory |
| 04 | Functional requirements | 16 | API contracts |
| 05 | Non-functional requirements | 17 | API security architecture |
| 06 | Module inventory | 18 | Third-party integrations |
| 07 | System architecture | 19 | Edge cases |
| 08 | User roles and permissions | 20 | Testing strategy |
| 09 | Business workflows | 21 | Implementation roadmap |
| 10 | Database schema | 22 | Open questions |
| 11 | Database data dictionary | 23 | Architecture decision record |
| 12 | Entity relationship diagram | 24 | Review handover |

## 8. Proposed technical decisions
Modular monolith with a background worker, separate API namespaces per audience, Prisma for new modules, object storage for files (document 23).

## 9. Pending requirements
OQ-02 SMS OTP provider; OQ-03 CA confirmation on invoicing and tax; further items in document 22.

## 10. Identified risks
Two authentication stacks in the existing code; live database not inspected; provider behaviour not yet verified; independent review not done.

## 11. Future enhancements
Items listed as out of scope above.
