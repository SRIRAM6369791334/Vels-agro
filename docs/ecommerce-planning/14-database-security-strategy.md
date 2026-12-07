# 14. Database Security Strategy

Status: **Phase 4 approved by the owner (P4-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03

## 1. Confirmed requirements
HTTPS only; audit logs for money, stock and status changes; bank and UPI details encrypted; daily backup; account deletion; OTP limits.

## 2. Proposed technical decisions

### 2.1 Access
- The application uses a database account limited to data operations on this database; schema changes use a separate account only during deployment
- No remote root access; the database is not reachable from the public internet; TLS between application and database when on different hosts
- A read-only account for reporting or support, without access to secret columns

### 2.2 Data classification and protection
| Class | Data | Protection |
|---|---|---|
| Secret | Passwords, OTPs, refresh and reset tokens | One-way hash only |
| Highly sensitive | Bank account, IFSC, UPI id (refunds, settlement accounts) | Encrypted by the application (authenticated encryption); key outside the database; masked in responses |
| Personal | Name, mobile, email, addresses, invoices | Access by permission and ownership; excluded from logs |
| Business confidential | Dealer amounts, commission, rates, supplier details, purchase costs and payments | Permission controlled and audited |
| Public | Active catalogue, banners, published pages | Served through the API |

Card data is never received or stored.

### 2.3 Application level controls
- Parameterised queries or Prisma only
- Every customer and partner query is filtered by the owner id taken from the session
- Public identifiers (order and return numbers) do not replace ownership checks
- Uploaded files are stored outside the database; private files are served by short-lived links
- Webhook payloads are restricted and purged after the retention period

### 2.4 Keys, backups and environments
- Secrets come from the environment or a secret store, never from the repository
- Encryption keys are versioned to allow rotation, and backed up separately from data
- Backups are encrypted and access controlled
- Production data is not copied to development without anonymisation

### 2.5 Account deletion
Name, mobile, email, addresses, devices and sessions are removed or anonymised. Orders, invoices and payment records, including the name and address on them, are retained without time limit (OQ-14). The privacy policy must state this.

## 3. Pending requirements
Hosting platform; who holds the encryption keys.

## 4. Identified risks
- Losing the encryption key makes stored payout details unreadable
- Keeping personal data on financial records without a time limit should be checked against privacy law
- Partner phone and email are not OTP verified
- The current health endpoint returns the database name and error text; it should be reduced before production
- Admin and partner authentication share a signing secret in the current code (`portalEnv.accessSecret` uses the same value as the admin secret); separate secrets per identity type are proposed

## 5. Future enhancements
Database activity monitoring; managed key service.
