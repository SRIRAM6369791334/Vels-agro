# Vels Agro Android manual QA

**Release recommendation — Hold.** Of 24 cases, 12 passed in this run, 2 have prior passes only, 5 showed failures or usability issues, and 5 remain incomplete. These are case counts, not defect counts. See [case-by-case results](#checklist-reconciliation).

## AUTH-01 — Unregistered phone on Login

**Open · High priority · Reported on device, confirmed in local backend logic**

Use a controlled, unregistered number on the Login screen. Tap Send OTP once. Check the screen and provider dispatch record.

**Expected** Login stops before OTP dispatch and offers registration.

**Reported** The user reached OTP entry and saw the unavailable-number message after submitting the code.

**Code review** In node/src/services/customerAuthService.js, requestOtp assigns REGISTER to unknown targets even for a login request. The sender can run. After verification, verifyOtp returns registrationRequired when no customer or pending name exists. Email shares this logic. Production SMS delivery was not independently verified.

| Retest | Expected | Status |
|---|---|---|
| Unknown phone, Login | No OTP created or dispatched | Pending |
| Active phone, Login | One OTP when SMS is enabled, otherwise a channel error | Pending |
| Blocked phone, Login | No OTP or session | Pending |
| Unknown email, Login | No login OTP | Pending |
| New user, Register | Registration OTP and successful verification | Pending |

## Other device observations

Vivo 1901, Android 11, app 1.0.0. Signed-in Home opened. Recent search Claw returned results. Product 5T051-53110 matched the listing at ₹1,180. Gallery changed from 1/8 to 2/8. Back navigation returned to results. Wishlist and Cart showed empty states.

## Release decision — Hold Android public rollout

Manual USB checks used the signed-in phone. Source findings use local node/src and Downloads/lib.zip. Their exact correspondence to the deployed server and installed APK is unverified. No live OTP was requested in this pass. AUTH-01 is a mismatch with the requested login behavior. The existing API documentation explicitly allows registrationRequired after OTP.

| ID | Priority and evidence | Steps and observed behavior | Release acceptance |
|---|---|---|---|
| AUTH-02 | Blocker, source and previous phone SMS rejection | Open Register with a new user. auth_domain_service.dart register selects SMS even with email supplied. smsService.js refuses production SMS. Phone login also offers SMS. | On the release APK complete new registration by email, then log out and log back in. Hide unavailable SMS options. |
| AUTH-03 | High, source | Register, wait for resend, resend once, verify latest code. register_screen.dart uses openOtpAndSignIn. login_screen.dart resends using sendOtp, which calls the ordinary OTP request. customerAuthService.js invalidates the pending row and creates one without pendingFullName. Verification can return registrationRequired again. | Resend must preserve registration details and create exactly one account after verification. Test with a working registration channel. |
| AUTH-04 | Medium, source | Request login for an inactive account using a configured channel. requestOtp does not check ACTIVE before dispatch. verifyOtp rejects inactive customers after verification. | Do not send a login code to an inactive account. Use a generic response and deny the session. |
| AUTH-05 | High, device and source | After reported email OTP login, Account → Profile Information displayed “Email not verified yet”. Existing-customer verification in customerAuthService.js signs in without setting emailVerifiedAt. customerAccountService.js derives emailVerified from that timestamp. | Retest with unchanged email. After successful email OTP, reload profile and confirm the same email is verified. Changing the email must reset verification. |
| CAT-01 | Content review, device | VA-CLW-001 showed three repeated green deer-logo thumbnails in slots 3–5, and nearly identical first two thumbnails. | Confirm product media and brand accuracy before publication. |
| NOTIF-01 | High, reproduced on phone | Tap Product Demo in Notifications. Inbox remains visible. The named product opens from search. notifications_screen.dart handles orderId only. Backend notificationService.js constructs a products link for PRODUCT references. | Open the matching product from inbox and tray on cold and warm starts. Check the actual payload alongside the release APK. |
| LINK-01 | External link support absent, installed APK | Android package resolution for VIEW intents scoped to com.vels.agro returned No activity found for both velsagro://products/1 and velsagro://orders/1. The visible VIEW filter was for Razorpay. Internal notification routing is separate. | If external links are required, register both routes and verify browser-to-app navigation while signed in and signed out. |
| CART-01 | High, phone and source | With no address add 5T051-53110. Cart shows ₹1,180 + ₹79 = ₹1,259. orderService.js computeShipping uses ₹60 or ₹90 plus ₹25 per extra kg below ₹2,000. No final charge was tested. | Label estimates and reconcile the address-specific quote before payment. Test both shipping regions. |
| CART-02 | Medium, source | cart_screen.dart calculates free shipping progress after coupon discount. computeShipping uses itemsTotal before coupon and waives heavy fees at ₹2,000 despite cart text. | Agree on one rule. Compare cart and checkout at ₹2,000 with a ₹100 discount and weight above 2 kg. |
| CART-03 | High, source risk only | checkout_quote.dart returns null on a quote error. payment_screen.dart falls back to Pricing.compute, enables payment after loading ends and prefers the created order amount for the gateway. Displayed and final amounts could differ. | In sandbox, fail a quote and restore service before payment. Require customer confirmation of the current server amount before order submission. No payment attempted. |

### Manual phone results

| Flow | Actual result | Status |
|---|---|---|
| Empty cart → Start Shopping → Planting Claws | Home opened, category listed two products | Pass |
| APP-006 Account → Profile | Name matched the signed-in account. Verification label tracked separately under AUTH-05. | Pass for identity |
| APP-007 Search | VA-CLW-001 matched RH Planting Claw. Appending zzz999 and submitting showed No products found. Clearing input restored recent and popular searches. | Pass |
| Add 5T051-53110 once | Badge 1, matching part and ₹1,180 item price | Pass |
| Apply VELS100 then remove | ₹1,259 → ₹1,159 → ₹1,259 | Pass |
| Remove test item | Cart returned to empty | Pass |
| Orders filters | Cancelled order absent from In Progress and present in Cancelled / Returns | Pass |
| Inbox → Order Demo | Matching cancelled order ending D291 opened | Pass |
| Welcome uniqueness | Two entries labelled 1 hr ago. No session mapping available on screen | Inconclusive |

Additional coverage beyond the checklist still needed before release includes OTP expiry and resend, successful registration, session expiry, profile edits, sandbox payment success and failure, order creation, cancellation and refund.

## Checklist reconciliation

This section supersedes earlier pending notes. Original case definitions are in [04-Mobile-App.md](04-Mobile-App.md). Device version 1.0.0 (1), Android 11. Production APK only.

The user identified Downloads/Vels-Agro.apk as the same build. The downloaded file is 69,573,745 bytes, SHA-256 `BD3F5C4EB164DFA83510F59F8DE1A245FDF3CB574B9A9D7F0177760AD89FA7EA`. The installed copy was unavailable for a byte comparison. The APK includes arm64-v8a, armeabi-v7a and x86_64 Flutter libraries.

| APP | Result | Evidence or remaining step |
|---|---|---|
| 001 | Pass | Launcher reopened login after Back without a crash. |
| 002 | Pass after retry | User entered correct email OTP, verification HTTP 200 and signed-in Home confirmed. AUTH-05 reproduced immediately afterward. |
| 003 | Prior SMS rejection, UX fail | Login defaults to Mobile promising a four-digit SMS despite email-only production. |
| 004 | Pass | User entered one wrong code then the correct one. Render on 22 Dec UTC showed request 200 at 08:00:36, verify 400 at 08:00:41 and verify 200 at 08:01:02. Signed-in Home confirmed by USB. |
| 005 | Fail then recovered | Offline showed connection error. Online Retry dismissed banner, first Send returned 500. Next attempt returned 200. See DB-01. |
| 006 | Pass | Account and profile names match. |
| 007 | Pass | SKU, no results and clear verified. Synthetic query remains in recent history to preserve existing searches. |
| 008 | Pass | Saved one RH claw, reopened wishlist twice, removed it and verified zero. |
| 009 | Pass | Added one, increased to two, reopened cart. Single line ₹2,360 and free shipping. Removed test item and verified empty cart. |
| 010 | Partial | With no saved address, one 5T051-53110 at ₹1,180 plus ₹79 delivery showed ₹1,259 in both Cart and Checkout. Tapping Continue left Checkout visible. Payment did not open. No order or payment submitted. Address-specific quote and sandbox back-out remain untested. Final test item cleanup unconfirmed after USB disconnect. |
| 011 | Partial | Empty address rejected with name, phone, PIN and street errors. No saved addresses after Back. User declined adding an address for this run. |
| 012 | Pass | My Orders and Order Details both showed the same cancelled order ending D291. One ₹1,180 item plus ₹60 delivery = ₹1,240. Payment failed. |
| 013 | Pass for latest inbox | One new welcome above previous entries. Older welcome records cannot be attributed to sessions from UI alone. |
| 014 | Pass for two observed sessions | First login added one welcome and unread count went from 2 to 3. Two device registrations returned HTTP 200 with a handled token uniqueness conflict. Second login added one new welcome above the previous one aged eight minutes. Render recorded one FCM ACCEPTED on attempt 1 at 07:53:37 and one at 08:01:16 UTC. This does not prove exactly-once tray delivery. |
| 015 | Fail | Previous foreground demo absent from tray. Latest foreground welcome also had zero active Android records at inspection. Archived push_notifications.dart invokes showToast and reloads inbox. PushTarget supports orders and inbox only. |
| 016 | Prior pass | Background inbox notification opened inbox. |
| 017 | Prior pass | Background order notification opened the order. In-app order tap also passed. |
| 018 | Fail | Previous tray tap opened inbox. In-app product tap remained there in this run. |
| 019 | Blocked | No active Vels Agro tray notification. Need a new targeted order push after process exit. Admin “Send a test” adds a local notice and shows a toast. It does not send this Android order push. |
| 020 | Blocked | Requires Android 13+ runtime notification permission. Android 11 settings cannot reproduce that prompt. |
| 021 | Blocked | Second controlled account required. |
| 022 | Pass | With no default network opened Cart from category. One line, quantity one. Reconnected, pulled down to refresh, same single item. Removed and checked empty. Mobile data on, Wi-Fi off and airplane mode off restored. |
| 023 | Layout issue | At 130% font, login bottom actions and order help were reachable by scrolling. Cart Categories wrapped mid-word at the screen edge. [Screenshot](cart-font130.png). Font restored to 1.0. |
| 024 | Pass | Confirmed logout, Back left app, relaunch opened login without exposing account. |

Blank mobile, malformed email and blank registration showed inline validation. Registration also required consent. No registration was submitted with real details.

### Production incidents on 22 Dec 2026 (UTC)

- **AUTH-01 email variant** — User reported entering the wrong email. Verify OTP opened and the request at 07:48:43 returned HTTP 200. Account ownership, registration status of that address and mail delivery were not established. Used Change email without resending to it.
- **DB-01, release blocker** — Render logged Prisma P1001 during welcome retry scan at 07:51:43. At 07:51:44 customerOtp.count could not reach the database and POST /auth/otp/request returned 500. App displayed a generic server error. Health recovered on revision db2298edccac. OTP request returned 200 at 07:53:09, verification 200 at 07:53:24 and one welcome accepted at 07:53:37. Recovery does not establish root cause or sustained availability.
- **HOME-01, high** — After login the Home catalog section displayed a server error. Retry restored banners and categories after a delay. No direct server cause confirmed.

### Cold-start test prerequisite

The admin settings handler in frontend/src/features/settings/subtabs/notifications.ts calls addNotification in frontend/src/core/store.ts. It updates the browser notice list without contacting FCM. No production order was modified to trigger a message. When a sender is available, dismiss the signed-in app from recents, verify process exit, send one order demo to the controlled device, then tap it. Confirm one matching order screen after splash and a single Back action leaves it.
