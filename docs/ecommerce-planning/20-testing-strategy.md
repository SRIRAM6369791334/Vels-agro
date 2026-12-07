# 20. Testing Strategy

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

Nothing has been tested in this planning stage.

## 1. Confirmed requirements
Tests must show the confirmed behaviour in document 03, including response time under 1 second for typical requests and the security rules.

## 2. Existing test assets (seen in the repository, not run)
- `node/tests/portalAuth.test.js`, `node/tests/portalSettings.test.js`
- Playwright scripts under `node/tests/`, `frontend/tests/` and the repository root

## 3. Proposed technical decisions

### 3.1 Levels
| Level | Covers | When |
|---|---|---|
| Unit | Price, offer, coupon split, tax, shipping, commission calculations; status transitions | Every change |
| Integration (real MySQL 8) | Transactions, constraints, concurrency | Every change |
| API contract | Every endpoint against document 16: success, validation, errors | Every change |
| Authorization | Every endpoint with no token, wrong audience, missing permission, foreign record | Every change |
| Provider adapters | Test doubles, then provider test modes | Per integration |
| End to end | Order to delivery, return, refund, payout | Before release |
| Performance | Targets in document 05 with confirmed data volume | Before release |
| Security | Dependency scan, OTP and login abuse, injection, uploads, webhook forgery | Before release |
| Recovery | Restore a backup | Before launch, then quarterly |
| Acceptance | Owner walks through the flows in staging | Before launch |

### 3.2 Must-pass scenarios
| ID | Scenario | Requirement |
|---|---|---|
| TS-01 | 50 concurrent orders for 10 units: exactly 10 sold, no negative stock | PD-02 |
| TS-02 | Same idempotency key twice: one order | NP-06 |
| TS-03 | Webhook replayed and reordered: paid once | BR-PAY-01 |
| TS-04 | Unpaid order cancels at 15 minutes and restores stock; later payment creates a refund | BR-PAY-03 |
| TS-05 | No refund reaches the gateway without Super Admin approval | BR-ADM-03 |
| TS-06 | Coupon once per customer; returns after full cancellation | BR-OFF-01, BR-OFF-05 |
| TS-07 | Partial return refund equals item paid share; total refunds never exceed paid | BR-RET-03 |
| TS-08 | Dealer accept moves stock correctly; cancel and RTO restore it | BR-DLF-02, BR-DLF-03 |
| TS-09 | Dealer cannot see address before acceptance or another dealer's data | BR-API-04 |
| TS-10 | Cancel blocked once AWB exists | BR-CAN-02 |
| TS-11 | Commission pending, earned, cancelled, adjusted | BR-REF-04 |
| TS-12 | Fulfilment payout blocked without verified invoice | BR-API-05 |
| TS-13 | Customer, partner and admin tokens rejected on each other's namespaces | AD-03 |
| TS-14 | Split COD amounts add up to the order total | BR-INVC-03 |
| TS-15 | Account deletion removes personal data and keeps invoices | NFR-DATA-01 |
| TS-16 | Partial purchase receipts raise stock only by the received quantity and never above the order, also under concurrent receipts | BR-PUR-04 |
| TS-17 | Material transfer moves stock between warehouses and matches movements | BR-PUR-07 |
| TS-18 | A lost parcel is resolved once; its refund waits for Super Admin; commission is cancelled once; no stock returns | BR-SHP-05 |
| TS-19 | Inspection decisions: approved amount never above the item paid share; reason mandatory; rejected items add no stock | BR-RET-05 |
| TS-20 | A replacement item can be returned; total refunds never exceed paid; commission cancelled once | BR-RET-07 |
| TS-21 | Return shipping reimbursement is outside the refund limit and cannot be sent without Super Admin approval | BR-RET-06 |

### 3.3 Environments and data
Local, staging and production, each with its own database and keys; synthetic test data only; no production data in tests without anonymisation; provider test modes in staging. No fixed OTP in production.

### 3.4 Release gate
All automated tests pass; no open critical or high security finding; migrations rehearsed on a copy; rollback steps written; backup taken.

## 4. Pending requirements
Who performs acceptance testing; staging environment; performance targets confirmation.

## 5. Identified risks
- Provider test modes may not reproduce all courier events
- Real SMS delivery can only be proven after DLT approval
- Existing tests were not run, so their current state is unknown

## 6. Future enhancements
Automated load tests in the pipeline; contract tests shared with the mobile developer.
