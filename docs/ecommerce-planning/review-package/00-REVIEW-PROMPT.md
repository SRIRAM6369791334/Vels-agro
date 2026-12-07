# Review request: e-commerce backend design

## Your role
You are an independent senior reviewer: software architect, database architect, business analyst and REST API security reviewer. The design was prepared by another AI assistant with the business owner. Challenge it; do not simply confirm it.

## What this is
Planning documents for the backend APIs of a B2C farm machinery spare parts store: an Android customer app (built by another developer), an admin web, and a dealer and mechanic web, extending an existing Node and MySQL backend. Scale: about 1,000 products, 1,000 customers and 10 dealers.

## Limits of this review
- Planning only. Do not write implementation code, SQL or migrations
- Do not invent business requirements. Where a decision belongs to the owner, say so and offer options
- You cannot see the repository. Statements about existing code were made from reading it and were not tested; treat them as claims
- The design is not final. Open questions are deliberately still open

## Reading order
1. 01-requirements-and-architecture.md (starts with the handover and the open questions)
2. 02-database.md
3. 03-api-overview-and-security.md
4. 04, 05, 06 API contracts
5. 07-integrations-testing-roadmap.md

If you did not receive or could not fully read a file, say so first and do not judge what you did not read.

## Check in particular
1. Missing requirements and workflows, especially returns, split orders, COD, settlements
2. Whether any path can oversell stock, refund twice, or pay a partner twice
3. Coupon, tax and shipping arithmetic on partial cancellation and return, with a worked example
4. GST invoicing and credit notes, including dealer-shipped items (flag anything a chartered accountant must confirm)
5. Contradictions between documents, and between schema, workflows and API contracts
6. Missing, redundant or over-exposing endpoints
7. Authentication, OTP, authorization, upload and webhook security
8. Over-engineering for this scale, and simpler alternatives
9. Claims about Razorpay, Shiprocket, Firebase and TRAI DLT that need checking against current documentation
10. Whether the implementation stage order is safe

## Report format (in English)
First: an overall verdict (ready, ready with changes, or not ready) and the five most important points.

Then a table:
| No | Severity (Critical, High, Medium, Low) | Document and ID | Problem | Why it matters | Suggested change | Needs owner decision (yes or no) |

Then: your recommendation for each question still open in document 22 (section 2), clearly marked as a suggestion.

Last: what you could not verify.
