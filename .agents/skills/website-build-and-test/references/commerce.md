# Commerce

Use for Cart, checkout, stock, payments, order transitions, and reports. Establish the project's item identity, merge behavior, pricing and currency source, stock policy and payment/status transitions before applying the cases below.

## Cart continuity and identity

Use the project-defined item key across storefront, server, Cart, and checkout. It may include catalog type, product ID, variant, design, and customization. Distinct items can share a numeric ID or display title. Exercise each public Add entry point used by the feature.

| Scenario | Actions and durable checks |
|---|---|
| Guest to existing account | Start with account A/S ×1. Guest adds A/S ×1, A/M ×1 and B/S ×1. Try a mistaken sign-in, then correct it. With a sum-quantities merge rule, expect A/S ×2, A/M ×1 and B/S ×1 after refresh. Adapt expected values to the actual merge rule. Verify another session is unchanged and no order was made. |
| Overlapping catalog IDs | Add two items sharing a numeric ID from different types. Compare type, SKU, variant, photo, price and quantity in Cart and checkout. Verify each action targets its own line. |
| Edits and delayed responses | Exercise quantity increase/decrease, removal or cancellation, and rapid actions with a delayed response. Verify final row, badge, subtotal and persisted quantity agree. Verify empty-state recovery. |
| Stale and retired choices | Leave Cart open, retire the variant or change a server-side constraint in the approved admin test setup. Revisit the old Cart and checkout. Show which line needs attention. Offer removal or a fresh choice and keep unaffected lines. Reject invalid submission with zero order writes. |

## Checkout contract and recovery

- Validate buyer, selected address, supported delivery/payment option, current item identity and quantity, price, and stock at the server boundary. For materially changed price, item, or quantity, require a fresh review when appropriate. Keep valid inputs and guide recovery. A saved-address prerequisite is project-dependent.
- Compare order count, order identity, authoritative lines and shipping snapshot before and after. A success toast, redirect or HTTP 200 supplies UI evidence only. Reopen My Orders or equivalent and verify the same durable order and its detail.
- Test offline before send, a retryable failure, and a committed request whose confirmation never reaches the browser. For pre-send failure, check a clear message, preserved inputs and usable retry after reconnect. For uncertain confirmation, reconcile the prior attempt and prevent a duplicate. In a local browser harness, allow the order request to reach the app and finish upstream, then suppress its response for that browser tab. Verify the order exists in a separate view or local record before attempting recovery. Blocking the request before it reaches the app covers a different case.
- Keep one logical submission stable through retries using the project's idempotency or equivalent durable mechanism. Protect the accepted order and required stock/payment records from partial writes. A loading state prevents accidental repeats in the UI; delayed double-click, Enter, refresh and reopened-tab tests exercise the server outcome too. Verify intentional later orders can still be placed.

## Inventory and concurrency

- Confirm the stock source, finite and made-to-order product types, per-variant versus shared pools, deduction trigger, and restock/cancellation rules. Measure available, sold or reserved counts where the project stores them. If made-to-order items have a production limit or promised lead time, verify that rule and the information quoted during purchase and saved for fulfillment.
- Test N−1, N and N+1 around available units. After the last unit, verify new buyers see the supported unavailable state and a stale buyer cannot oversell. Test a restock from zero if its normal workflow is in scope.
- For real contention, submit from separate sessions against workers that can handle simultaneous writes, then check winner/loser responses and exact persisted totals. Separate sessions on a single-worker server can prove state recheck after a prior sale. Label that coverage accurately.
- In a mixed order, verify only configured types deduct stock. Check a nearby item and variant remain unchanged. When cancellation restores stock, tie restoration to the recorded debit, verify repeats do not restore again, and handle missing legacy debit according to the project's policy. Check failure leaves consistent order and stock state.

## Payment, fulfillment and reporting

- Check display currency, conversion rate source and precision, and the provider amount/currency against the recorded order. Use sandbox or a local stub for success, decline, cancel, delayed response and retry. For a stub, record which app payload and state were verified.
- Treat uploaded proof, payment approval, and fulfillment as separate states. Use two synthetic orders with distinct proof bytes. Verify upload and replacement after refresh on both intended surfaces, and compare the untouched order. Check status and inventory after proof submission and after actual approval.
- Move the intended order through supported stages and verify it leaves and enters the right queues once. Compare buyer history, admin detail, delivery assignment, tracking and documents. Treat tracking text literally when leading zeros matter. If an email or similar effect is in scope, count the effects in the test sink as well as order rows.
- Compare filters and totals with exact record IDs and the project's currency/status treatment. Open and parse exports, test an empty result immediately after a populated one, and verify historical values remain stable after current price, currency or address edits.

## Castbull examples

- BUG-067 guest and account Cart merge, BUG-051/102 colliding catalog IDs, BUG-033 successful-looking submit without an order, BUG-082 connection loss and safe retry.
- BUG-008 INR display and USD provider amount, X25–X48 finite inventory vs made-to-order, X39 interrupted confirmation, X42 exactly-once restoration on its supported Dashboard path. X41's separate return approval path remained blocked.
- X44 retired Sample at checkout, E7 shipping snapshot, E11 separate order receipts, X60 report filtering. Castbull deducted finite Shop stock at Bank Transfer order creation. Sample, Own Design and Custom were made to order. Establish timing and product classes anew for the current site.
