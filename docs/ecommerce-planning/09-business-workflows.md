# 09. Business Workflows

Status: **Phase 3 approved by the owner (P3-01). Independent review pending. Not finalized.**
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
  A[Delivered item within window] --> B[Request: refund or replacement, reason]
  B --> C{Admin approves?}
  C -- No --> D[Rejected]
  C -- Yes, admin selects destination --> E[Reverse pickup]
  E --> F[Item received and checked]
  F --> G{Choice}
  G -- Refund online --> H[Razorpay refund]
  G -- Refund COD --> I[Customer gives UPI or bank, admin transfers]
  G -- Replacement in stock --> J[New shipment, no charge]
  G -- Replacement out of stock --> K[Admin switches to refund, customer alerted]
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
Request, dispatch from source (stock leaves), receive at destination (stock arrives), with movement records at each step.

### W10 Review
Delivered item, customer submits stars and comment, pending, admin approves or rejects, approved reviews are shown.

### W11 Offers and notifications
Admin creates an offer or coupon, chooses all customers, one customer or a dealer's referred customers, activates it; matching customers receive an in-app alert and push.

## 2. Status summary (proposed)
| Object | Statuses |
|---|---|
| Order | Payment Pending, Placed, Confirmed, Partially Shipped, Shipped, Partially Delivered, Delivered, Cancelled |
| Shipment | Shipped (AWB created), Packed, Picked Up, Out for Delivery, Delivered, Delivery Failed, RTO, Cancelled |
| Dealer assignment | Requested, Accepted, Rejected, Reassigned |
| Payment | Created, Paid, Failed, Partially Refunded, Refunded, COD Pending, COD Collected |
| Return | Requested, Approved, Rejected, Picked Up, Received, Refund Pending, Refunded, Replacement Shipped, Closed |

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
