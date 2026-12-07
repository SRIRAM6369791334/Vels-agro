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
