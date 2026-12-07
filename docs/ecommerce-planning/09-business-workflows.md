# 09. Business Workflows

Status: **Phase 3 approved by the owner (P3-01). Independent review pending. Not finalized.** Revised 2026-12-04 for design changes DC-01 to DC-05 (P8-01); **the revision is awaiting the owner's approval**.
Date: 2026-12-03
Workflows implement the confirmed requirements in document 03. Status names are proposed.

## 1. Confirmed workflows

### W01 Customer registration and login
```mermaid
flowchart TD
  A[Enter mobile] --> B[Send OTP]
  B --> C{OTP correct and in time?}
  C -- No --> B
  C -- Yes --> D{Account exists?}
  D -- Yes --> E[Logged in]
  D -- No --> F[Enter name, optional email, optional referral code]
  F --> G{Code given?}
  G -- Invalid --> F
  G -- Valid or none --> H[Create account and link referrer] --> E
```

### W02 Dealer and mechanic onboarding
```mermaid
flowchart TD
  A[Admin creates account] --> D[Active with referral code]
  B[Self registration] --> C{Admin approves?}
  C -- Yes --> D
  C -- No --> E[Rejected]
  D --> F[Deactivated: code stops working for new registrations]
```

### W03 Checkout and payment
```mermaid
flowchart TD
  A[Cart] --> B[Choose address]
  B --> C[Quote: price, offers, coupon, shipping]
  C --> D{Payment method}
  D -- COD enabled and supported --> E[Place order, reduce stock] --> F[Placed]
  D -- Online --> G[Place order, reduce stock] --> H[Payment Pending]
  H -- Paid within 15 min --> F
  H -- Not paid --> I[Cancelled, stock restored]
  I -- Late payment arrives --> J[Automatic refund]
```

### W04 Fulfilment and shipping
```mermaid
flowchart TD
  A[Placed] --> B[Admin confirms]
  B --> C{Per item: source}
  C -- Warehouse --> D[Create shipment, choose courier]
  C -- Dealer --> E[Restore company stock, request dealer]
  E --> F{Dealer accepts?}
  F -- No --> C
  F -- Yes --> G[Reduce dealer stock, admin enters amount]
  G --> D
  D --> H[Invoice generated]
  H --> I[Shipped: AWB created] --> P[Packed] --> J[Picked up] --> K[Out for delivery] --> L[Delivered]
  J --> M[RTO]
  J --> X[Lost or damaged: see W13]
  M --> N{Prepaid: admin decides}
  N --> O[Re-ship, full refund, or refund less shipping]
```

### W05 Cancellation (item and quantity level)
1. Customer may cancel only before the shipment (AWB) for the item is created
2. Before courier pickup only the admin may cancel a created shipment, with a reason; its invoice is reversed
3. Stock returns to its source
4. Online payment: refund of the amount paid for the item; shipping refunded only if the whole order is cancelled
5. COD: no refund; amount to collect is recalculated
6. Related commission and dealer amount are cancelled
7. Coupon discount stays, split proportionally; a fully cancelled order releases the coupon

### W06 Return, refund and replacement
```mermaid
flowchart TD
  A[Delivered item within window of that shipment] --> B[Request: refund or replacement, reason]
  B --> C{Admin approves?}
  C -- No --> D[Rejected]
  C -- Yes, admin selects destination --> E{Reverse pickup available?}
  E -- Yes --> E1[Courier reverse pickup]
  E -- No --> E2[Manual: customer courier or dealer collects, status noted]
  E1 --> F[Item received and checked]
  E2 --> F
  E2 -. customer paid courier .-> R[Reimbursement: Super Admin approves]
  F --> Q{Admin decision per item}
  Q -- Rejected with reason --> S[Customer alerted, item sent back and recorded]
  Q -- Full or reduced refund --> G{Online or COD}
  G -- Online --> H[Razorpay refund after Super Admin approval]
  G -- COD --> I[Customer gives UPI or bank, admin transfers]
  Q -- Replacement accepted --> J{In stock?}
  J -- Yes --> K[New shipment, no charge; can be returned again]
  J -- No --> L[Admin switches to refund, customer alerted]
```
A refund creates a credit note and cancels or later deducts commission.

### W07 Referral commission
```mermaid
stateDiagram-v2
  [*] --> Pending: order placed by referred customer
  Pending --> Earned: item delivered
  Pending --> Cancelled: cancel or RTO
  Earned --> Cancelled: returned before payment
  Earned --> Paid: admin pays monthly
  Paid --> Adjusted: returned after payment, deducted next month
```

### W08 Dealer fulfilment payment
```mermaid
stateDiagram-v2
  [*] --> Pending: amount entered at assignment
  Pending --> Payable: item delivered
  Pending --> Cancelled: cancel or RTO
  Payable --> Paid: invoice verified, admin pays monthly
  Paid --> Adjusted: returned after payment
```
The dealer uploads an invoice; the system produces a monthly statement.

### W09 Stock transfer between warehouses
Request, dispatch from source (stock leaves), receive at destination (stock arrives), with movement records at each step. Products and materials use the same process (BR-PUR-07).

### W10 Review
Delivered item, customer submits stars and comment, pending, admin approves or rejects, approved reviews are shown.

### W11 Offers and notifications
Admin creates an offer or coupon, chooses all customers, one customer or a dealer's referred customers, activates it; matching customers receive an in-app alert and push.

### W12 Purchasing
```mermaid
stateDiagram-v2
  [*] --> Draft: staff creates order
  Draft --> Sent: marked sent
  Sent --> Partial: some goods received
  Sent --> Received: all goods received
  Partial --> Received: remainder received
  Draft --> Cancelled
  Sent --> Cancelled
  Partial --> Cancelled: remainder only
```
Each receipt adds only the received quantity to the order warehouse: product stock for products, material stock for materials. Payment is only marked (unpaid or paid with date and reference). Materials used to make products are recorded manually: material stock out, then product stock in.

### W13 Parcel lost or damaged in transit
```mermaid
flowchart TD
  A[Shipment marked lost or damaged] --> B{Admin decides}
  B -- Send again --> C[Stock taken again, new shipment, no new charge]
  B -- Refund, prepaid --> D[Units cancelled, refund waits for Super Admin, credit note, commission cancelled]
  B -- Cancel, COD --> E[Units cancelled, nothing to refund]
  A --> F[Admin sets dealer amount for a dealer parcel]
```
The lost goods add no stock back.

## 2. Status summary (proposed)
| Object | Statuses |
|---|---|
| Order | Payment Pending, Placed, Confirmed, Partially Shipped, Shipped, Partially Delivered, Delivered, Cancelled |
| Shipment | Shipped (AWB created), Packed, Picked Up, Out for Delivery, Delivered, Delivery Failed, RTO, Lost, Damaged, Cancelled |
| Dealer assignment | Requested, Accepted, Rejected, Reassigned |
| Payment | Created, Paid, Failed, Partially Refunded, Refunded, COD Pending, COD Collected |
| Return | Requested, Approved, Rejected, Picked Up, Received, Refund Pending, Refunded, Replacement Shipped, Inspection Rejected, Closed |
| Purchase order | Draft, Sent, Partial, Received, Cancelled; payment Unpaid or Paid |

The order status is derived from its items and shipments.

## 3. Proposed technical decisions
- Dealer payable states (W08)
- Returned or RTO stock is added back only if the checked item is marked usable
- COD remittance is marked manually by the admin for each order
- A dealer who does not respond is handled by admin reassignment; no automatic timeout

## 4. Pending requirements
No open workflow questions. See document 03 for OQ-02 and OQ-03.

## 5. Identified risks
- Splitting after checkout adds shipping cost paid by the company
- Splitting a COD order depends on each shipment's collection amount being set correctly
- Courier events can arrive late, twice or out of order; processing must tolerate this

## 6. Future enhancements
Automatic dealer suggestion by distance and stock; automatic reassignment timeout.
