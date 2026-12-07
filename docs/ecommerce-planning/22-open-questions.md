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
