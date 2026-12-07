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
