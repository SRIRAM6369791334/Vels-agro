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
