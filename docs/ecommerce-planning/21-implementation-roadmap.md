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
