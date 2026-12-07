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
