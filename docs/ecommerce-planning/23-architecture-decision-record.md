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
