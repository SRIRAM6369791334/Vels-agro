# Integrations, edge cases, testing and roadmap

Part of the review package. Source documents are copied unchanged except one neutralised example code.


---

<!-- Source: 18-third-party-integrations.md -->

# 18. Third-Party Integrations

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

Provider behaviour described here is what the design needs. It has **not** been checked against current provider documentation; every "to verify" item must be checked before implementation.

## 1. Confirmed requirements
| Service | Requirement |
|---|---|
| Razorpay | Online payment and online refunds |
| Shiprocket | Only courier platform: live rate, courier selection, shipment, AWB, tracking, failed delivery, RTO; dealer location as pickup |
| SMS OTP | Customer login; TRAI rules and DLT registration; provider not chosen |
| Android push | Alerts to customers |

## 2. Proposed technical decisions

### 2.1 Common rules
- Each provider sits behind an adapter with its own timeout, error mapping and test double
- Credentials from environment or secret store; separate test and live keys
- No provider call inside a database transaction
- Retries with backoff only where the call is safe to repeat
- Every inbound event is verified, stored and processed once
- Provider request and response bodies are logged without secrets or personal data beyond need

### 2.2 Razorpay
| Need | Used by | Failure handling | To verify |
|---|---|---|---|
| Create payment order | Place order, retry payment | Order stays Payment Pending; retry | Order creation fields, expiry options |
| Verify payment signature | Payment verify | Reject; wait for webhook | Signature method |
| Webhooks: payment and refund events | `/webhooks/razorpay` | Duplicate ignored; reconciliation | Event names, signature header, retry policy |
| Fetch payment status | Admin re-check, reconciliation | Retry later | Rate limits |
| Create refund | Super Admin approval | Refund marked failed; retry | Partial refunds, timelines, duplicate protection |

### 2.3 Shiprocket
| Need | Used by | Failure handling | To verify |
|---|---|---|---|
| API authentication | All calls | Renew token; alert on failure | Token lifetime |
| Serviceability and rates | Delivery check, quote, courier list | Fallback charge at checkout | COD support per pincode |
| Pickup location registration | Warehouses, dealers | Block shipment until registered | Limits and verification needed for dealer addresses |
| Create shipment, assign courier, AWB | Admin shipment | No partial record; reconcile by our reference | Call sequence, idempotency |
| Label | Dealer packing | Retry | Format |
| Schedule pickup | After AWB | Admin retries | Whether a separate call is needed |
| Cancel shipment | Admin cancel | Keep state; retry | Allowed stages |
| Reverse pickup | Return approval | Admin arranges manually and records status | Coverage, delivery to a dealer address |
| Lost or damaged parcel | Courier status or admin report | Admin marks it manually | Whether Shiprocket reports these statuses, and its claim process |
| Tracking and webhooks | Status updates | Manual sync and manual status with audit | Status codes, webhook authentication |

### 2.4 SMS OTP (provider pending)
Requirements for the provider: India delivery, DLT support, approved sender id and template, delivery status, test mode, per message price known. The business entity, sender id and OTP template must be registered on DLT before live sending. Registration steps and time must be confirmed with the chosen provider.

### 2.5 Firebase Cloud Messaging
Device tokens stored per customer; invalid tokens deactivated; the in-app alert is the record and push is best effort. The mobile developer needs the Firebase project configuration.

### 2.6 File storage
S3-compatible object storage; public read for catalogue and banner images; private objects with short-lived links for invoices, statements, dealer invoices and return photos; backed up.

### 2.7 Email (not yet selected)
The existing partner password reset needs a delivery channel. Until chosen, the admin issues a temporary password.

### 2.8 PDF and spreadsheet generation
Invoices, receipts, statements and CSV or Excel exports are produced inside the application with libraries chosen at implementation.

## 3. Pending requirements
| Item | Needed from |
|---|---|
| SMS provider and DLT registration (OQ-02) | Owner |
| Razorpay account with API keys and webhook secret | Owner |
| Shiprocket account and API user | Owner |
| Firebase project | Owner with mobile developer |
| Hosting and storage vendor | Owner |
| Email service | Owner |

Do not send keys or passwords in chat; they are set directly in the environment at implementation.

## 4. Identified risks
- Account approval (payment gateway KYC, DLT) can take time and block launch
- A provider change in API or status codes breaks processing
- Dealer pickup addresses may need provider verification before first use
- COD money arrives through the courier and is recorded by hand
- Shiprocket outage stops shipment creation

## 5. Future enhancements
Automatic COD remittance import; automatic partner payouts; second SMS provider as fallback; email and WhatsApp notifications.


---

<!-- Source: 19-edge-cases.md -->

# 19. Edge Cases

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

Basis column: **C** follows a confirmed requirement; **P** is proposed behaviour; **O** is open (document 22). Per-API edge cases are also in document 16.

## 1. Login and account
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-01 | OTP expired or wrong | Rejected; limited attempts | C |
| EC-02 | Repeated OTP requests | Limited; earlier code invalid | P |
| EC-03 | Registration abandoned before OTP verification | No account; the OTP expires and the form data is removed when the OTP is replaced or the row is purged | P |
| EC-04 | Invalid or deactivated referral code | Rejected; customer may continue without code | P |
| EC-05 | Customer loses or changes the mobile number | No recovery; the customer registers a new account (risk RSK-08) | C |
| EC-06 | Account deletion with open order, return or refund | Refused until closed | P |
| EC-07 | Deleted customer registers again | New account; old records stay anonymised | P |

## 2. Catalogue, cart and checkout
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-08 | Price changes after adding to cart | Latest price shown with a warning | C |
| EC-09 | Product deactivated while in cart | Marked unavailable; cannot be ordered | P |
| EC-10 | Two customers buy the last unit | One succeeds, the other gets out of stock | P (PD-02) |
| EC-11 | Quote differs at order placement | `QUOTE_CHANGED`; customer reviews again | P |
| EC-12 | Coupon expires between quote and order | Order refused with coupon error | P |
| EC-13 | Same coupon used on two devices at once | Only one succeeds | C |
| EC-14 | Offer discount larger than price | Price floors at zero; admin validation prevents | P |
| EC-15 | Rate service unavailable | Fallback shipping charge | C |
| EC-16 | Pincode not serviceable | Order refused | C |
| EC-17 | COD switched off during checkout | Order refused with `COD_DISABLED` | P |
| EC-18 | Stock exists only at dealers | Product shows out of stock | C |
| EC-19 | Order needs stock from two warehouses | Allocated across warehouses; may create two shipments | P |

## 3. Payment
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-20 | Payment succeeds, app closes | Webhook marks paid | P |
| EC-21 | Webhook and app verify arrive together | Applied once | P |
| EC-22 | Payment after the 15 minute cancel | Refund created, sent after Super Admin approval | C |
| EC-23 | Customer charged twice | Extra payment recorded and refunded after approval | P |
| EC-24 | Amount differs from order | Not marked paid; flagged | P |
| EC-25 | Refund fails at the gateway | Marked failed; Super Admin retries | P |
| EC-26 | Refund waits because Super Admin is away | Remains pending; customer sees pending | C |

## 4. Fulfilment and shipping
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-27 | Dealer does not respond | Admin withdraws and reassigns; no automatic timeout | P |
| EC-28 | Dealer accepts while admin withdraws | One action wins; other gets invalid state | P |
| EC-29 | Dealer reported stock is wrong after acceptance | Admin cancels assignment and reassigns | P |
| EC-30 | Dealer deactivated with open assignments | Listed for reassignment | P |
| EC-31 | Customer cancels as shipment is created | One action wins | C |
| EC-32 | Shipment created at provider, save fails | Reconciled by reference; no second booking | P |
| EC-33 | Courier events late, duplicated or out of order | Status never moves backwards | P |
| EC-34 | No courier events for dealer shipment | Admin updates status manually with note | C |
| EC-35 | Split COD order partly delivered | Each shipment collects its own amount | C |
| EC-36 | COD refused at door (RTO) | No refund; stock after inspection; ledgers cancelled | P (PD-08) |
| EC-37 | Prepaid RTO | Admin chooses re-ship, full or less shipping | C |
| EC-38 | Parcel lost or damaged in transit | Admin decides: send again or refund; admin sets dealer amount | C |

## 5. Cancellation and returns
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-39 | Partial cancel drops order below coupon minimum | Coupon kept, split proportionally | C |
| EC-40 | Rounding in proportional split | Last line absorbs the difference; total never exceeds paid | P |
| EC-41 | Cancel part of a COD order | Collection amount recalculated | C |
| EC-42 | First shipment of split COD order cancelled | Shipping charge collection moves to the next shipment | P |
| EC-43 | Return on last day of window | Allowed until end of that day, India time | P |
| EC-44 | Returned item fails inspection | Admin decides full, reduced or no refund with a reason; not added to saleable stock unless usable | C |
| EC-45 | Reverse pickup not available for pincode | Admin arranges case by case and may reimburse courier cost | C |
| EC-46 | Replacement out of stock | Admin switches to refund; customer alerted | C |
| EC-47 | COD refund details never provided | Refund waits; reminder policy undefined | O (OQ-21) |
| EC-48 | Return of a replacement item | Allowed within a new window from its delivery; admin decides refund or replacement | C |

## 6. Settlements
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-49 | Return after commission paid | Deducted next month | C |
| EC-50 | Negative monthly balance | Carried forward | P |
| EC-51 | Partner without payout account | Cannot be marked paid until added | P |
| EC-52 | Dealer invoice amount differs from payable | Cannot verify; reject with reason | P |
| EC-53 | Commission rate changed | Old orders keep their rate | C |
| EC-54 | Payout marked paid twice | Second attempt refused | P |
| EC-55 | COD delivered but not remitted | Warning before paying partner | P (PD-09) |

## 7. Technical
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-56 | Lost response, client retries | Idempotency key returns the same result | P |
| EC-57 | Database deadlock | Transaction retried a limited number of times | P |
| EC-58 | Background job runs twice | No double effect | P |
| EC-59 | Old app version | Update required response from app configuration | C |
| EC-60 | Financial year changes | Invoice numbering restarts per CA rule | O (OQ-03) |

## 7a. Purchasing and parcel loss
| ID | Case | Expected behaviour | Basis |
|---|---|---|---|
| EC-61 | Goods received above the ordered quantity | Rejected; order extra goods separately | P (PD-14) |
| EC-62 | Two staff record a receipt at the same time | Order locked; the second is checked against the new pending quantity | P |
| EC-63 | Partly received order cancelled | Only the remainder is cancelled; received stock stays | P (PD-14) |
| EC-64 | Wrong quantity recorded in a receipt | Receipt not edited; corrected by a stock adjustment with a note | P |
| EC-65 | Material stock out above the balance | Refused | P |
| EC-66 | Re-send of a lost parcel when the source has no stock | Nothing changes; admin refunds, cancels or restocks first | P |
| EC-67 | Courier finds a parcel after it was resolved as lost | No automatic change; flagged for the admin | P |
| EC-68 | Return courier cost higher than the item price | Separate reimbursement after Super Admin approval | C |

## 8. Pending requirements
Items marked O.

## 9. Identified risks
Money edge cases (partial refunds with coupon, tax and shipping; split COD) are the most error prone and need worked examples confirmed by the owner and the CA before implementation.

## 10. Future enhancements
Automatic reassignment timeout; courier claim tracking.


---

<!-- Source: 20-testing-strategy.md -->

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


---

<!-- Source: 21-implementation-roadmap.md -->

# 21. Implementation Roadmap

Status: **Phase 6 draft, sent to independent review with open questions (P6-02). Not approved. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

**Implementation has not started and must not start without the owner's approval.** No effort or date estimate is given, because team size and availability are not known.

## 1. Confirmed requirements
Order of work must respect the confirmed scope (documents 01 and 03). Mobile app development is done by the mobile developer and is outside this scope.

## 2. Proposed technical decisions

### 2.1 Entry criteria (before any code)
1. Independent review completed and its points resolved
2. Owner's final approval
3. Critical open questions answered (document 22)
4. Live database inspected and compared with the repository; backup taken
5. Single migration approach agreed for the two existing histories

### 2.2 Stages
| Stage | Content | Modules | Done when | External dependency |
|---|---|---|---|---|
| S0 | Foundation: response format, errors, auth path split, separate secrets, CORS and rate limits, permissions, Super Admin password script (audit logged, revokes sessions), test setup | M01, M18 | Existing admin and partner login work on new paths | - |
| S1 | Catalogue, uploads, brands, products; admin web connected | M04 | Admin manages the catalogue | Object storage |
| S2 | Warehouses, stock, transfers, dealer stock | M05 | Balances match movements | - |
| S2P | Purchasing: suppliers, materials, material stock and transfers, purchase orders, goods received | M19, M05 | A partly then fully received order matches stock movements; purchasing screen connected | - |
| S3 | Customer OTP, profile, addresses, home, search, pages, banners | M01, M02, M14 | Mobile developer can browse in staging | SMS provider, DLT |
| S4 | Offers, cart, wishlist, quote | M06, M07 | Quote figures agreed with owner | - |
| S5 | Orders, payments, COD, auto cancel, refunds | M08, M09 | TS-01 to TS-05 pass | Razorpay account |
| S6 | Partner onboarding, assignments, shipments, tracking | M03, M10 | Order delivered end to end in staging; lost parcel resolution works | Shiprocket account |
| S7 | Invoices, receipts, returns, credit notes | M11, M12 | Tax output approved by CA; inspection decisions and manual pickup work | OQ-03 |
| S8 | Commission, dealer payments, invoices, statements; dealer web connected | M13 | One month close rehearsed | - |
| S9 | Reviews, notifications, campaigns | M15, M16 | Push received on a device | Firebase project |
| S10 | Reports, exports, dashboard | M17 | Figures reconcile with orders | - |
| S11 | Hardening, load and security tests, restore test, launch | All | Release gate (document 20) | Hosting, domain |

```mermaid
flowchart LR
  S0 --> S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8
  S2 --> S2P --> S10
  S6 --> S9
  S8 --> S10 --> S11
  S9 --> S11
```

### 2.3 Working method
Each stage: contract check with the mobile or web developer, migration reviewed, code with tests, staging demo, owner approval before the next stage.

### 2.4 Start early (long lead time)
DLT registration, SMS provider, Razorpay account approval, Shiprocket account, CA advice, hosting and domain, return policy wording (reduced or rejected refunds).

## 3. Pending requirements
Team, target launch date, budget, hosting.

## 4. Identified risks
- External approvals can delay S3, S5 and S6
- Path changes in S0 need the two web applications updated together
- Admin web currently uses mock data in parts; connecting it may need screen changes
- A CA answer may change S7 and S8
- The existing purchasing screen handles only material lines; it needs changes for product lines, receipt history and payment status
- Purchasing adds scope to the first release

## 5. Future enhancements
After launch: items in document 03, section 5.
