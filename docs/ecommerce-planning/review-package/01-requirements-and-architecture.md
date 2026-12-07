# Requirements and architecture

Part of the review package. Source documents are copied unchanged except one neutralised example code.


---

<!-- Source: 24-review-handover.md -->

# 24. Review Handover

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

For the independent technical reviewer. **The architecture is not final** until the review is complete and the owner gives final approval.

## 1. What is being built
Backend APIs for a B2C farm machinery spare parts store: Android customer app (built by a separate developer), admin web, dealer and mechanic web, on the existing Node and MySQL backend. Up to about 1,000 products and 1,000 customers.

## 2. Confirmed requirements (summary)
- Mobile OTP login; Razorpay and switchable COD; Shiprocket; all India
- Company is the visible seller; admin may assign items to dealers who pack and ship from their location
- Stock reduced at order; unpaid online orders cancel after 15 minutes
- Item and quantity level cancellation and return; refund or replacement; only Super Admin approves refunds
- GST invoice by the company per shipment
- Lifetime referral commission for dealers and mechanics; separate fulfilment amount; both paid manually monthly
- Records are never deleted
- Purchasing of finished parts, raw materials and packaging, with goods received and paid or unpaid marking
- Admin decides lost parcels, failed inspections and unavailable reverse pickup; replacement items are returnable

Authoritative text: document 03.

## 3. Design summary
Everything below is a proposed technical design; the owner approved Phases 3 to 5, the revision of 2026-12-04 (Purchasing and DC-01 to DC-05) awaits approval, and the independent review is outstanding.

| Area | Summary | Documents |
|---|---|---|
| Architecture | Modular monolith, worker, 19 modules, three identity types | 06, 07, 23 |
| Roles and workflows | Permission based staff, fixed partner roles | 08, 09 |
| Database | 64 tables in scope: 60 new, 4 modified; 11 more existing reused | 10-13 |
| API | 276 endpoints: customer 57, admin 183, partner 34, webhooks 2; 35 map to existing APIs | 15, 16 |
| Security | Tokens, OTP, authorization, webhooks, money safety | 14, 17 |
| Delivery | Integrations, edge cases, tests, roadmap | 18-21 |

Entity relationship diagrams are in document 12.

## 4. Key decisions and reasons
Document 23.

## 5. Limitations of this work
- Based on reading the repository; nothing was run and the live database was not inspected
- Razorpay, Shiprocket, Firebase and DLT behaviour not checked against current documentation
- Contracts for existing APIs were summarised from routes and validators, not verified field by field
- API contracts follow a template; example errors show only the first codes; examples are illustrations
- Mermaid diagrams were not render-tested
- No load estimate beyond the owner's figures

## 6. Known problems in the current code (from reading)
Route conflict between admin and portal authentication; shared signing secret; one IP rate limit for all APIs; missing CORS headers for new request headers; open CORS outside production; raw body not kept for webhooks; health endpoint leaks details; no partner lockout seen. Details: document 17, section 3.

## 7. Risks
RSK-01 to RSK-06 (documents 03 and 07), plus: tax treatment of dealer-shipped sales unconfirmed; keeping personal data on records without a time limit; single Super Admin dependency for refunds; no verification of partner phone or email; two migration histories to reconcile.

## 8. Pending clarifications and inconsistencies
Document 22: OQ-02, OQ-03, OQ-16 and OQ-21 are open. OQ-17 to OQ-20 and OQ-22 to OQ-32 are answered (BR-AUTH-04 to 06, BR-SHP-05, BR-RET-05 to 07, BR-NOT-02, BR-PUR-01 to 07). Design changes DC-01 to DC-05, including the Purchasing module, are applied and await the owner's approval. Inconsistencies IC-01 to IC-06 are listed, not corrected. PD-01 to PD-18 are unconfirmed proposals.

## 9. Alternatives worth challenging
| Current choice | Alternative |
|---|---|
| Three identity stores | Consolidate admin and partner identity now, before building |
| Two data access styles | Move existing SQL to Prisma first |
| Invoice at shipment creation | Invoice at dispatch or delivery, depending on CA advice |
| Stock reduced at placement | Reservation with expiry |
| Database job queue | Managed queue |
| Manual COD remittance and payouts | Provider report import and payout APIs |
| 30 minute partner access token | 15 minutes |

## 10. Questions for the reviewer
1. Are there missing requirements or workflows, especially in returns, split orders and settlements?
2. Can any transaction path oversell stock, refund twice or pay a partner twice?
3. Are coupon, tax and shipping splits on partial cancel and return consistent?
4. Does the schema support GST invoicing and credit notes for dealer-shipped items?
5. Are indexes and constraints enough, and is anything over-designed for this scale?
6. Is any endpoint missing, redundant or exposing data to the wrong audience?
7. Are the authentication and OTP rules adequate?
8. Is the stage order in document 21 safe given the existing code?
9. Check the newest design: purchasing, lost parcel resolution, inspection decisions, manual pickup reimbursement and returns of replacement items. Can any of them move stock or money twice?

Please report each point with severity, affected document and a suggested change.

## 11. Before sharing
Share only the documents in `docs/ecommerce-planning/`. Do not include `.env` files, keys, database dumps, spreadsheets or real customer data. Example values in the documents are invented.

## 12. Future enhancements
Document 03, section 5.

## 13. Review package
The owner chose to send the design for review with the open questions still unanswered (P6-02). The package in `review-package/` is a copy of these documents, grouped for upload:

| File | Content |
|---|---|
| 00-REVIEW-PROMPT.md | Instructions to the reviewer |
| 01-requirements-and-architecture.md | Documents 24, 22, 23, 01-09 |
| 02-database.md | Documents 10-14 |
| 03-api-overview-and-security.md | Documents 15, 17 and the common architecture from 16 |
| 04-api-contracts-customer.md | Customer contracts from 16 |
| 05-api-contracts-admin.md | Admin contracts from 16 |
| 06-api-contracts-partner-webhooks.md | Partner and webhook contracts from 16 |
| 07-integrations-testing-roadmap.md | Documents 18-21 |

The documents in this folder remain the source; the package must be rebuilt after any change.

## 14. After the review
1. The owner returns the reviewer's points
2. Each point is recorded as accept, reject or needs an owner decision, with reasons
3. Open questions are answered one at a time
4. Documents are updated and the package rebuilt if a second round is wanted
5. The design is final only on the owner's explicit final approval


---

<!-- Source: 22-open-questions.md -->

# 22. Open Questions

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

Preparing the final documents showed requirement gaps that the questionnaire did not cover. They are not assumed. Each should be answered before the stage that needs it (document 21).

## 1. Confirmed requirements
Answered questions are recorded in document 02. OQ-17 is answered: no account recovery (BR-AUTH-04). OQ-18 is answered: admin decides (BR-SHP-05). OQ-19 is answered: admin decides (BR-RET-05). OQ-23 is answered: web badge (BR-NOT-02); the counts exist in the partner and admin dashboard APIs, so no design change is needed. OQ-20 is answered: admin arranges (BR-RET-06). OQ-22 is answered: new window (BR-RET-07). OQ-24 is answered: Super Admin reset only (BR-AUTH-05). OQ-26 is answered: server script only (BR-AUTH-06). OQ-25 is answered: add purchasing (BR-PUR-01). OQ-27 is answered: both (BR-PUR-02). OQ-28 is answered: manual entries (BR-PUR-03). OQ-29 is answered: existing states (BR-PUR-04). OQ-30 is answered: paid or unpaid (BR-PUR-05). OQ-31 is answered: per warehouse (BR-PUR-06). OQ-32 is answered: transfers needed (BR-PUR-07).

## 2. Pending requirements

### 2.1 External or already known
| ID | Question | Owner of answer | Needed before |
|---|---|---|---|
| OQ-02 | Which SMS OTP provider; DLT registration | Owner | S3 |
| OQ-03 | CA: company invoice for dealer-shipped items, invoice number format, tax on shipping, supply state, document for replacement and re-sent shipments, credit notes for reduced refunds and lost parcels, whether GST on purchases must be recorded | Owner and CA | Design sign-off, S2P, S7 |
| OQ-16 | Hosting platform, file storage vendor, email service, domain, who keeps encryption keys | Owner | S0-S1 |

### 2.2 Requirement gaps found in Phase 6
| ID | Question | Suggested default (not confirmed) | Priority | Needed before |
|---|---|---|---|---|
| OQ-21 | A COD customer never gives refund details. How long does the refund wait? | Stays open with periodic reminders | Low | S7 |

### 2.3 Proposals waiting for confirmation
PD-01 to PD-18 (document 03); targets NP-01 to NP-14 (document 05); rate limits (document 17).

## 3. Inconsistencies found between documents or with the repository
| ID | Finding | Proposed correction |
|---|---|---|
| IC-01 | Workflows (09) call the first shipment state "Shipped (AWB created)"; the data dictionary (11) calls it `CREATED` | Use `CREATED`, shown to users as Shipped |
| IC-02 | Workflows (09) list dealer assignment state "Reassigned"; the dictionary has no such state (the old one is `REJECTED` or `CANCELLED`) | Drop "Reassigned" |
| IC-03 | The fulfilment state `READY` has no API that sets it; "mark packed" (16) sets the shipment to `PACKED` | Remove `READY`, or define when it is set |
| IC-04 | `frontend/API_CONTRACTS.md` and `frontend/DATABASE_SCHEMA.md` are older designs with different paths | Treat documents 10-17 as the new proposal and mark the older files as superseded at implementation |
| IC-05 | In the suggested matrix (08) the Order Manager only reads payments, but marking COD received needs payment update | Decide who records COD remittance |
| IC-06 | The existing staff create and reset validators accept passwords of 6 characters; document 17 proposes at least 8 | Raise the minimum to 8 at implementation |

These are listed rather than corrected, because the affected documents are already approved.

## 3a. Design changes from later answers
Applied to the documents on 2026-12-04 (P8-01). The revised parts of the approved documents await the owner's approval.

| ID | Change applied | Cause |
|---|---|---|
| DC-01 | Add shipment states `LOST` and `DAMAGED` (10, 11, 09); add an admin API to record the resolution (re-ship or refund, dealer amount, note) with audit log (15, 16); a lost item returns no stock; COD has no refund, only re-ship or cancel; on refund the commission is cancelled and a credit note issued | BR-SHP-05 |
| DC-02 | Add to the return receive step an admin decision (full, reduced or rejected), refund amount not above the item paid share, mandatory reason and send-back details; add the needed fields and states (09, 10, 11, 15, 16); a reduced refund defines the credit note and commission effect (CA to confirm the credit note); return policy page must state this | BR-RET-05 |
| DC-03 | Allow approving a return with manual pickup (no provider booking), manual status updates with note, and a recorded return shipping reimbursement. The reimbursement can exceed the amount paid for the item, so it must be a separate payment outside the refund limit DI-04, normally a manual transfer, approved by Super Admin (10, 11, 15, 16) | BR-RET-06 |
| DC-04 | Link a return to the delivered shipment (original or replacement) so that a replacement can be returned without breaking rule DI-03; count the window from that shipment; make sure total refunds still never exceed the amount paid and that commission is cancelled only once (10, 11, 15, 16) | BR-RET-07 |
| DC-05 | New Purchasing module (M19): requirements, workflow, 8 tables, 23 APIs, permissions, reports, edge cases, tests and roadmap stage S2P (03, 04, 06-16, 19-21) | BR-PUR-01 |

## 4. Proposed technical decisions
The suggested defaults above.

## 5. Identified risks
Building a stage before its questions are answered will cause rework, mainly in returns and settlements.

## 6. Future enhancements
Not applicable.


---

<!-- Source: 23-architecture-decision-record.md -->

# 23. Architecture Decision Record

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

"Approved" means approved by the owner. All decisions remain open to the independent review.

## 1. Approved decisions
| ID | Decision | Why | Alternative | Consequence | Approved at |
|---|---|---|---|---|---|
| AD-01 | Modular monolith with a background worker | Small scale, one team, simple operation | Microservices | Module discipline must be kept by convention | P3-01 |
| AD-02 | Separate API namespaces per audience | Limits accidental exposure | Shared routes with role checks | Some similar endpoints repeated | P3-01 |
| AD-03 | Three identity types; admin on existing admin tables, partners on portal tables, customers new | Reuses working login code | One user table | Three login paths to maintain | P3-01 |
| AD-04 | Prisma for new modules | Matches the newer portal code | Raw SQL only | Two data access styles for a while | P3-01 |
| AD-05 | Automatic warehouse allocation at placement | Keeps per-warehouse balances true | Total stock only | Admin may need to move allocations | P3-01 |
| AD-06 | Object storage for files | Safe across hosts, easier backup | Server disk | Extra vendor | P3-01 |
| AD-07 | Database-backed background jobs | No extra service | Redis queue | Polling load; fine at this scale | P3-01 |
| DB-01 | Separate customers table | Different login and data from staff and partners | Reuse `users` | Separate code paths | P4-01 |
| DB-02 | `partner_profiles` for approval and referral code | Avoids restructuring `users` | Add columns to `users` | One extra join | P4-01 |
| DB-03 | Separate category and subcategory tables | Two fixed levels | Category tree | Deeper levels need change | P4-01 |
| DB-04 | `fulfilments` between order and shipments | Holds source, dealer response and amount | Fields on order items | More tables | P4-01 |
| DB-05 | Commission and dealer payable ledgers with payouts | Traceable, supports later adjustments | Totals on partner record | Month closing process | P4-01 |
| DB-06 | Coupons optionally limited to category or product | Flexibility | Order level only | More validation | P4-01 |
| DB-07 | One settings table | Admin changes switches without deployment | Environment values | Needs strict key validation | P4-01 |
| DB-08 | Split order shipping billed, and for COD collected, on the first shipment | Charged once | Split the charge | Must move if first shipment cancels | P4-01 |
| BR-API-01 | Separate admin and partner sign-in paths | Resolves the route conflict (RSK-06) | Reorder routers | Both web clients change together | P5-01 |
| BR-API-02 | Token lifetimes: customer 15 min and 30 days; partner 30 min; admin 8 h | Balance of safety and convenience | Long single tokens | Clients must refresh | P5-01 |
| BR-API-03 | Every refund needs Super Admin approval | Owner's control over money | Automatic refunds | Refunds can wait | P5-01 |
| BR-API-04 | Full address to dealer only after acceptance | Privacy | Show with request | Dealer decides with less detail | P5-01 |
| BR-API-05 | Fulfilment payout needs verified dealer invoice | Accounting evidence | Pay without invoice | Missing invoices delay payment | P5-01 |

## 2. Proposed technical decisions (not separately confirmed)
| Topic | Proposal | Document |
|---|---|---|
| One response envelope; validation errors as 422 | Consistency | 16 |
| Idempotency keys on money and stock actions | Safe retries | 16 |
| Invoice per shipment with sequence table | Gap-free numbering | 10 |
| Row locks and conditional stock updates | No overselling | 10 |
| Application level encryption of payout details | Protect even if data is copied | 14 |
| `/webhooks/courier` path without provider name | Provider webhook naming rules, to verify | 16 |
| Materials in their own tables; product stock stays in the existing design | Materials are never sellable | 10, 11 |
| Warehouse transfers carry products and materials | One process and screen (BR-PUR-07) | 11, 16 |
| Return shipping reimbursement recorded as a refund row of its own type | Reuses payee details and Super Admin approval | 11, 16 |
| Lost parcel decision stored on the shipment, resolved once | Clear history, no double refund | 11, 16 |
| A return points to the delivered shipment | Replacement items can be returned | 11, 16 |
| PD-01 to PD-18 | Business behaviour | 03 |

## 3. Confirmed requirements
Document 03.

## 4. Pending requirements
Document 22.

## 5. Identified risks
Several decisions rest on provider and tax assumptions not yet verified.

## 6. Future enhancements
Revisit AD-01, AD-07 and DB-03 if scale or catalogue depth grows.


---

<!-- Source: 01-project-overview.md -->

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


---

<!-- Source: 02-business-requirements-questionnaire.md -->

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


---

<!-- Source: 03-confirmed-business-requirements.md -->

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


---

<!-- Source: 04-functional-requirements.md -->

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


---

<!-- Source: 05-non-functional-requirements.md -->

# 05. Non-Functional Requirements

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.**
Date: 2026-12-03

## 1. Confirmed requirements
| ID | Requirement | How it can be checked |
|---|---|---|
| NFR-SEC-01 | HTTPS only; audit logs for money, stock and status changes; bank and UPI details encrypted | Configuration check; audit tests; stored data inspection |
| NFR-SEC-02 | OTP valid 5 minutes with resend and attempt limits | Automated tests |
| NFR-PERF-01 | Typical API response under 1 second | Load test with the confirmed data volume |
| NFR-OPS-01 | Daily database backup; app force-update setting; account deletion | Backup job and restore test; API tests |
| NFR-OPS-02 | MySQL 8.0 or above | Environment check |
| NFR-COMP-01 | OTP SMS follows TRAI rules including DLT registration | Provider and template registration records |
| NFR-DATA-01 | Order, invoice and payment records are never deleted | No delete path; review |
| BR-GEN-04, BR-GEN-05 | Android, English; about 1,000 products and 1,000 customers | Test data volume |

## 2. Proposed technical decisions (targets to confirm)
| ID | Area | Proposal |
|---|---|---|
| NP-01 | Performance | 95% of read APIs under 500 ms and of write APIs under 1 s, excluding external provider time |
| NP-02 | Load | 100 concurrent users and 10 orders per minute without errors |
| NP-03 | Availability | 99.5% per month; planned maintenance announced |
| NP-04 | Recovery | Lose at most 15 minutes of data; restore within 4 hours; restore test every quarter |
| NP-05 | Backup | Daily full kept 30 days, monthly kept 12 months, copy in a second location |
| NP-06 | Integrity | No negative stock, no double payment or refund under concurrent requests |
| NP-07 | Security | Controls in documents 14 and 17; dependency scan on each release |
| NP-08 | Observability | Request ids, structured logs, error alerts, health check without internal details |
| NP-09 | Maintainability | Domain modules, one response format, API contract kept with the code |
| NP-10 | Compatibility | Additive changes within `/api/v1`; minimum app version setting |
| NP-11 | Mobile networks | Paginated lists, compression, small image variants |
| NP-12 | Privacy | Minimum personal data; masked values; no personal data in logs; policy published before login |
| NP-13 | Time and money | Store UTC, show India time; money with two decimals, no floating point |
| NP-14 | Scalability | One application server and one database at launch; background jobs safe to run on more than one instance later |

## 3. Pending requirements
| Item | Needed for |
|---|---|
| Hosting platform and budget | Availability, backup and storage design |
| Confirmation of NP targets | Test acceptance |
| Support hours and who receives alerts | Operations |
| Privacy law review of keeping personal data on financial records without a time limit | Compliance |

## 4. Identified risks
- Response time depends on Shiprocket and Razorpay for rate checks and payment creation
- Storage grows continuously because records are never deleted
- A single server is a single point of failure
- Targets are untested; nothing has been built or measured

## 5. Future enhancements
Second application instance, read replica, cache layer, uptime monitoring from outside the hosting provider.


---

<!-- Source: 06-module-inventory.md -->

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


---

<!-- Source: 07-system-architecture.md -->

# 07. System Architecture

Status: **Phase 3 approved by the owner (P3-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03
Requirement IDs refer to document 03.

## 1. Confirmed constraints
- Extend the existing Node (Express) backend and MySQL database (BR-GEN-03)
- Three clients: Android app, admin web (`frontend/`), dealer/mechanic web (`dealorfrontend/`)
- External services: Razorpay, Shiprocket, SMS OTP (provider pending), Android push
- Small scale (BR-GEN-05)

## 2. Existing system analysis (read-only code review; nothing was run, live database not inspected)

| Area | Finding |
|---|---|
| Runtime | Express 5, ES modules, Zod validation, Helmet, CORS, rate limiting on `/api/v1/` |
| Stack A (admin) | `mysql2` raw SQL and SQL migrations: `admin_users`, `dashboard_users`, `roles`, `permissions`, `role_permissions`, `sessions`, `audit_logs`, `login_attempts` |
| Stack B (portal) | Prisma: `users` (super_admin, dealer, mechanic), `user_sessions`, `password_reset_requests`, `dealerships`, `settlement_accounts`, `sales_targets`; access and refresh tokens |
| Admin web | Auth and settings call the API. `PROJECT.md` describes mock seed data and browser storage |
| Dealer web | React pages (Dashboard, Orders, Customers, Referrals, Reports, Settings, Login). A text search of `src/` found no API calls |
| Commerce tables | No product, cart, order or payment tables found in either migration set |
| Hosting config | `render.yaml` defines only the admin static site |

### 2.1 Finding that needs attention (RSK-06)
`node/src/app.js` mounts the portal auth router before the legacy auth router on `/api/v1/auth`. Both define `GET /me`, `GET /sessions`, `POST /sessions/revoke-others`, `POST /logout` and `POST /login`. The portal router accepts only portal tokens. A legacy admin or staff token from `/auth/admin/login` or `/auth/dashboard/login` therefore appears to receive 401 on those shared paths, and the admin web client signs the user out on 401.
This comes from reading the code; it has **not** been reproduced by running it.

## 3. Proposed architecture

### 3.1 Style: modular monolith (AD-01)
One Node service, one MySQL database, domain modules with clear boundaries, plus a background worker. Microservices, Redis and a separate search engine are not justified at this scale.

```mermaid
flowchart TB
  subgraph Clients
    APP[Android app - customers]
    ADM[frontend - admin and staff]
    DLR[dealorfrontend - dealers and mechanics]
  end
  subgraph Backend[Node backend]
    GW[HTTP layer: HTTPS, CORS, rate limit, validation, auth]
    CUS[Customer API]
    AAPI[Admin API]
    PAPI[Partner API]
    HOOK[Webhook API]
    DOM[Domain modules]
    JOB[Background jobs]
  end
  DB[(MySQL)]
  FS[(File storage: images, invoices)]
  subgraph External
    RZP[Razorpay]
    SR[Shiprocket]
    SMS[SMS OTP provider - pending]
    FCM[Firebase Cloud Messaging]
  end
  APP --> GW
  ADM --> GW
  DLR --> GW
  GW --> CUS & AAPI & PAPI & HOOK
  CUS & AAPI & PAPI & HOOK --> DOM
  DOM --> DB
  DOM --> FS
  JOB --> DB
  JOB --> DOM
  DOM --> RZP & SR & SMS & FCM
  RZP --> HOOK
  SR --> HOOK
```

### 3.2 API namespaces (AD-02)
| Namespace | Audience | Authentication |
|---|---|---|
| `/api/v1/customer/...` | Android app | Customer token (OTP) |
| `/api/v1/admin/...` | Admin web | Existing admin/staff session and permissions |
| `/api/v1/partner/...` | Dealers and mechanics | Existing portal token |
| `/api/v1/webhooks/...` | Razorpay, Shiprocket | Provider verification |

### 3.3 Identity (AD-03)
Three separate identity types with separate token types; a token from one is rejected by the others.

| Identity | Store | Note |
|---|---|---|
| Admin and staff | Stack A (reuse) | Single source for admin access |
| Dealer and mechanic | Stack B `users`, `dealerships` (reuse and extend) | `super_admin` in this table to be retired from admin use |
| Customer | New customer tables | Not mixed with staff or partner accounts |

Resolving RSK-06 requires giving each auth router its own paths (admin and partner). This changes existing client calls and needs your approval when implementation starts.

### 3.4 Data access (AD-04)
Prisma for all new modules, with one migration history for new tables. Existing Stack A queries stay as they are and move gradually. No migration is created in this planning stage.

### 3.5 Stock allocation (AD-05)
At order placement stock is reduced from a warehouse automatically: the default warehouse first, then others with stock. At confirmation the admin may move an item to another warehouse (stock moves with it) or to a dealer (company stock restored).

## 4. Module architecture

| Code | Module | Main responsibility |
|---|---|---|
| M01 | Identity and access | OTP, tokens, sessions, staff permissions |
| M02 | Customer | Profile, addresses, account deletion |
| M03 | Partner | Dealers, mechanics, approval, referral codes |
| M04 | Catalogue | Categories, brands, products, media, search |
| M05 | Inventory | Warehouses, stock, transfers, movements, dealer stock |
| M06 | Pricing and offers | Prices, automatic offers, coupons |
| M07 | Cart and wishlist | Cart, wishlist, price and stock checks |
| M08 | Checkout and orders | Quote, order, items, status |
| M09 | Payments and refunds | Razorpay, COD, refunds, reconciliation |
| M10 | Fulfilment and shipping | Assignment, split, Shiprocket, tracking |
| M11 | Returns | Cancellation, return, replacement |
| M12 | Tax and invoices | GST calculation, invoices, receipts, credit notes |
| M13 | Settlements | Commission, dealer payable, dealer invoices, statements |
| M14 | Content and settings | Banners, featured products, pages, app settings |
| M15 | Reviews | Ratings and moderation |
| M16 | Notifications | Alerts and push |
| M17 | Reports | Reports and export |
| M18 | Audit and security | Audit log, rate limits |
| M19 | Purchasing | Suppliers, materials, material stock, purchase orders, goods received (added after BR-PUR-01) |

### 4.1 Dependency mapping

```mermaid
flowchart LR
  M08[Orders] --> M07[Cart]
  M08 --> M04[Catalogue]
  M08 --> M05[Inventory]
  M08 --> M06[Pricing]
  M08 --> M02[Customer]
  M09[Payments] --> M08
  M10[Fulfilment] --> M08
  M10 --> M05
  M10 --> M03[Partner]
  M11[Returns] --> M10
  M11 --> M09
  M12[Invoices] --> M10
  M13[Settlements] --> M10
  M13 --> M11
  M13 --> M03
  M15[Reviews] --> M10
  M07 --> M04
```

Every module uses M01 and M18. M16 is triggered by events from M08, M09, M10, M11 and M13. M17 reads from all modules and writes to none.

Rule: a module changes only its own tables; other modules go through its service functions. Orders, stock and money changes that must succeed together run in one database transaction.

## 5. Data flow

### 5.1 Context
```mermaid
flowchart LR
  C((Customer)) -- browse, order, return --> S[E-commerce backend]
  S -- status, invoice, alerts --> C
  A((Admin and staff)) -- catalogue, fulfilment, approvals --> S
  S -- orders, reports --> A
  P((Dealer and mechanic)) -- accept, pack, stock, invoice --> S
  S -- assignments, commission, statements --> P
  S <--> R[Razorpay]
  S <--> SH[Shiprocket]
  S --> N[SMS and push]
```

### 5.2 Order data flow
```mermaid
sequenceDiagram
  participant App
  participant API
  participant DB
  participant RZP as Razorpay
  App->>API: Request checkout quote
  API->>DB: Read cart, price, offers, stock
  API-->>App: Totals and shipping charge
  App->>API: Place order (idempotency key)
  API->>DB: Transaction: create order, reduce stock
  API->>RZP: Create payment order
  API-->>App: Payment details
  App->>RZP: Pay
  App->>API: Payment result for verification
  RZP->>API: Webhook (signature verified)
  API->>DB: Mark paid once
  API-->>App: Order status
```

## 6. Mobile app and backend communication
- HTTPS with JSON; versioned under `/api/v1`
- Short-lived access token and rotating refresh token, stored in Android secure storage
- Idempotency key on order placement, cancellation, return and refund requests
- Pagination on all lists; compressed responses; image sizes suited to slow networks
- The server calculates all prices, discounts, tax and shipping; client values are never trusted
- Push messages carry only a reference; the app fetches details from the API
- Minimum supported app version returned by a settings endpoint

## 7. Existing system integration strategy

| Item | Classification | Action |
|---|---|---|
| Express app, middleware, response format | Reuse | Align both response and error helpers into one format |
| Admin users, roles, permissions | Reuse and extend | Add e-commerce permissions |
| `audit_logs`, `login_attempts` | Reuse and extend | Cover new actions |
| Portal users, sessions, dealerships | Reuse and extend | Approval status, referral code, pickup location |
| `settlement_accounts` | Reuse and extend | Dealer and mechanic payouts |
| `sales_targets` | Unchanged | Outside this scope |
| Commerce data | New | All modules M04 to M17 and M19 |
| Admin web screens | Connect | Replace mock data with Admin APIs module by module |
| Dealer web screens | Connect | Use Partner APIs |

Suggested order: identity fix, catalogue and inventory, customer and cart, orders and payments, fulfilment and shipping, returns and invoices, settlements, content, reviews, notifications, reports.

## 8. Third-party integration architecture

| Service | Use | Inbound | Failure handling |
|---|---|---|---|
| Razorpay | Payments, refunds | Webhook with signature check | Idempotent processing; scheduled reconciliation |
| Shiprocket | Rates, serviceability, pickup locations, shipments, AWB, tracking | Webhook with token check | Retries; fallback shipping charge; manual status override |
| SMS provider (pending) | OTP | None | Provider hidden behind one interface; resend limits |
| Firebase Cloud Messaging | Push | None | Retry; in-app alert is the record |
| File storage | Product and banner images, invoices, dealer invoices | None | Private access for invoices (see AD-06) |

Each provider sits behind an adapter so it can be replaced without changing domain logic. Provider capabilities must be checked against current provider documentation before API contracts are fixed.

### 8.1 Background jobs (AD-07)
Jobs are stored in MySQL and run by a worker in the Node application: cancel unpaid orders after 15 minutes, process webhooks, retry provider calls, send notifications, reconcile payments, prepare monthly statements. Each job is safe to run twice.

### 8.2 File storage (AD-06)
Proposed: S3-compatible object storage; the database holds only file references. The hosting platform and storage vendor are pending.

## 9. Approved decisions
| ID | Decision | Alternative considered |
|---|---|---|
| AD-01 | Modular monolith with worker | Microservices: more cost and complexity |
| AD-02 | Separate namespaces per audience | Shared routes with role checks: higher risk of exposure |
| AD-03 | Three identity types; admin on Stack A, partners on Stack B | Merge all into one user table: large rework |
| AD-04 | Prisma for new modules | Raw SQL only: discards the portal work |
| AD-05 | Automatic warehouse allocation at placement | Total-only stock: warehouse balances become unreliable |
| AD-06 | Object storage for files | Server disk: lost or hard to scale on many hosts |
| AD-07 | Database-backed jobs | Redis queue: an extra service to run |

## 10. Pending requirements
OQ-02, OQ-03 (document 03); hosting platform and file storage vendor.

## 11. Identified risks
RSK-01 to RSK-05 (document 03), RSK-06 (section 2.1). RSK-07 (uncommitted portal work) is closed: the files are now in commit 45b690f.

## 12. Future enhancements
Cache layer and dedicated search if the catalogue or traffic grows; separate worker process; iOS and web customer clients on the same Customer API.


---

<!-- Source: 08-user-roles-and-permissions.md -->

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


---

<!-- Source: 09-business-workflows.md -->

# 09. Business Workflows

Status: **Phase 3 approved by the owner (P3-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03
Workflows implement the confirmed requirements in document 03. Status names are proposed.

## 1. Confirmed workflows

### W01 Customer registration and login
```mermaid
flowchart TD
  A[Enter mobile] --> B[Send OTP]
  B --> C{OTP correct and in time?}
  C -- No --> B
  C -- Yes --> D{Account exists?}
  D -- Yes --> E[Logged in]
  D -- No --> F[Enter name, optional email, optional referral code]
  F --> G{Code given?}
  G -- Invalid --> F
  G -- Valid or none --> H[Create account and link referrer] --> E
```

### W02 Dealer and mechanic onboarding
```mermaid
flowchart TD
  A[Admin creates account] --> D[Active with referral code]
  B[Self registration] --> C{Admin approves?}
  C -- Yes --> D
  C -- No --> E[Rejected]
  D --> F[Deactivated: code stops working for new registrations]
```

### W03 Checkout and payment
```mermaid
flowchart TD
  A[Cart] --> B[Choose address]
  B --> C[Quote: price, offers, coupon, shipping]
  C --> D{Payment method}
  D -- COD enabled and supported --> E[Place order, reduce stock] --> F[Placed]
  D -- Online --> G[Place order, reduce stock] --> H[Payment Pending]
  H -- Paid within 15 min --> F
  H -- Not paid --> I[Cancelled, stock restored]
  I -- Late payment arrives --> J[Automatic refund]
```

### W04 Fulfilment and shipping
```mermaid
flowchart TD
  A[Placed] --> B[Admin confirms]
  B --> C{Per item: source}
  C -- Warehouse --> D[Create shipment, choose courier]
  C -- Dealer --> E[Restore company stock, request dealer]
  E --> F{Dealer accepts?}
  F -- No --> C
  F -- Yes --> G[Reduce dealer stock, admin enters amount]
  G --> D
  D --> H[Invoice generated]
  H --> I[Shipped: AWB created] --> P[Packed] --> J[Picked up] --> K[Out for delivery] --> L[Delivered]
  J --> M[RTO]
  J --> X[Lost or damaged: see W13]
  M --> N{Prepaid: admin decides}
  N --> O[Re-ship, full refund, or refund less shipping]
```

### W05 Cancellation (item and quantity level)
1. Customer may cancel only before the shipment (AWB) for the item is created
2. Before courier pickup only the admin may cancel a created shipment, with a reason; its invoice is reversed
3. Stock returns to its source
4. Online payment: refund of the amount paid for the item; shipping refunded only if the whole order is cancelled
5. COD: no refund; amount to collect is recalculated
6. Related commission and dealer amount are cancelled
7. Coupon discount stays, split proportionally; a fully cancelled order releases the coupon

### W06 Return, refund and replacement
```mermaid
flowchart TD
  A[Delivered item within window of that shipment] --> B[Request: refund or replacement, reason]
  B --> C{Admin approves?}
  C -- No --> D[Rejected]
  C -- Yes, admin selects destination --> E{Reverse pickup available?}
  E -- Yes --> E1[Courier reverse pickup]
  E -- No --> E2[Manual: customer courier or dealer collects, status noted]
  E1 --> F[Item received and checked]
  E2 --> F
  E2 -. customer paid courier .-> R[Reimbursement: Super Admin approves]
  F --> Q{Admin decision per item}
  Q -- Rejected with reason --> S[Customer alerted, item sent back and recorded]
  Q -- Full or reduced refund --> G{Online or COD}
  G -- Online --> H[Razorpay refund after Super Admin approval]
  G -- COD --> I[Customer gives UPI or bank, admin transfers]
  Q -- Replacement accepted --> J{In stock?}
  J -- Yes --> K[New shipment, no charge; can be returned again]
  J -- No --> L[Admin switches to refund, customer alerted]
```
A refund creates a credit note and cancels or later deducts commission.

### W07 Referral commission
```mermaid
stateDiagram-v2
  [*] --> Pending: order placed by referred customer
  Pending --> Earned: item delivered
  Pending --> Cancelled: cancel or RTO
  Earned --> Cancelled: returned before payment
  Earned --> Paid: admin pays monthly
  Paid --> Adjusted: returned after payment, deducted next month
```

### W08 Dealer fulfilment payment
```mermaid
stateDiagram-v2
  [*] --> Pending: amount entered at assignment
  Pending --> Payable: item delivered
  Pending --> Cancelled: cancel or RTO
  Payable --> Paid: invoice verified, admin pays monthly
  Paid --> Adjusted: returned after payment
```
The dealer uploads an invoice; the system produces a monthly statement.

### W09 Stock transfer between warehouses
Request, dispatch from source (stock leaves), receive at destination (stock arrives), with movement records at each step. Products and materials use the same process (BR-PUR-07).

### W10 Review
Delivered item, customer submits stars and comment, pending, admin approves or rejects, approved reviews are shown.

### W11 Offers and notifications
Admin creates an offer or coupon, chooses all customers, one customer or a dealer's referred customers, activates it; matching customers receive an in-app alert and push.

### W12 Purchasing
```mermaid
stateDiagram-v2
  [*] --> Draft: staff creates order
  Draft --> Sent: marked sent
  Sent --> Partial: some goods received
  Sent --> Received: all goods received
  Partial --> Received: remainder received
  Draft --> Cancelled
  Sent --> Cancelled
  Partial --> Cancelled: remainder only
```
Each receipt adds only the received quantity to the order warehouse: product stock for products, material stock for materials. Payment is only marked (unpaid or paid with date and reference). Materials used to make products are recorded manually: material stock out, then product stock in.

### W13 Parcel lost or damaged in transit
```mermaid
flowchart TD
  A[Shipment marked lost or damaged] --> B{Admin decides}
  B -- Send again --> C[Stock taken again, new shipment, no new charge]
  B -- Refund, prepaid --> D[Units cancelled, refund waits for Super Admin, credit note, commission cancelled]
  B -- Cancel, COD --> E[Units cancelled, nothing to refund]
  A --> F[Admin sets dealer amount for a dealer parcel]
```
The lost goods add no stock back.

## 2. Status summary (proposed)
| Object | Statuses |
|---|---|
| Order | Payment Pending, Placed, Confirmed, Partially Shipped, Shipped, Partially Delivered, Delivered, Cancelled |
| Shipment | Shipped (AWB created), Packed, Picked Up, Out for Delivery, Delivered, Delivery Failed, RTO, Lost, Damaged, Cancelled |
| Dealer assignment | Requested, Accepted, Rejected, Reassigned |
| Payment | Created, Paid, Failed, Partially Refunded, Refunded, COD Pending, COD Collected |
| Return | Requested, Approved, Rejected, Picked Up, Received, Refund Pending, Refunded, Replacement Shipped, Inspection Rejected, Closed |
| Purchase order | Draft, Sent, Partial, Received, Cancelled; payment Unpaid or Paid |

The order status is derived from its items and shipments.

## 3. Proposed technical decisions
- Dealer payable states (W08)
- Returned or RTO stock is added back only if the checked item is marked usable
- COD remittance is marked manually by the admin for each order
- A dealer who does not respond is handled by admin reassignment; no automatic timeout

## 4. Pending requirements
No open workflow questions. See document 03 for OQ-02 and OQ-03.

## 5. Identified risks
- Splitting after checkout adds shipping cost paid by the company
- Splitting a COD order depends on each shipment's collection amount being set correctly
- Courier events can arrive late, twice or out of order; processing must tolerate this

## 6. Future enhancements
Automatic dealer suggestion by distance and stock; automatic reassignment timeout.
