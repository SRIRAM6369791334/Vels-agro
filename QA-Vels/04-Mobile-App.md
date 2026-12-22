# Mobile App • Test cases

Installed com.vels.agro 1.0.0 (1) • vivo 1901, Android 11. USB black-box checks. Prior runs are tracked separately.

Original run — Pass **1** | Not run **16** | Prior pass **5** | Prior fail **2**

The checklist below preserves the original run. See [current execution results](05-Manual-Mobile-Run.md#checklist-reconciliation) for the latest manual observations.

P0 covers critical access and transaction paths. P1 covers key workflows. P2 covers secondary checks. Priorities are QA estimates.
Use disposable accounts and sandbox providers. Never record OTPs, tokens or private keys. No production writes are required.

## Execution checklist

### APP-001 · Launch
**P0 · Android / QA customer · Not run**

- **Preconditions & data** — USB authorized, APK installed
- **Steps** — Launch from Android launcher. Wait for splash to finish.
- **Expected outcome** — Login or signed-in home opens without a crash.
- **Cleanup** — Keep session
- **Source** — QA design • Launch

### APP-002 · Email login
**P0 · Android / QA customer · Prior pass**

- **Preconditions & data** — Registered email, signed out
- **Steps** — Request email OTP. Enter newest code on phone.
- **Expected outcome** — Home opens with correct profile. No second login prompt.
- **Cleanup** — Keep session
- **Actual outcome** — Email OTP verified with HTTP 200 and Home opened.
- **Evidence** — evidence/prior-device.md • APP-002
- **Source** — QA design • Email login

### APP-003 · SMS disabled
**P0 · Android / QA customer · Prior pass**

- **Preconditions & data** — Production email-only mode
- **Steps** — Select Mobile and attempt sign-in with controlled test number.
- **Expected outcome** — App directs customer to email. No SMS is sent.
- **Cleanup** — Return to Email
- **Actual outcome** — SMS request returned 422 and the app requested email verification.
- **Evidence** — evidence/prior-device.md • APP-003
- **Source** — QA design • SMS disabled

### APP-004 · Wrong OTP
**P0 · Android / QA customer · Not run**

- **Preconditions & data** — QA mailbox and pending code
- **Steps** — Enter one wrong code then the correct one.
- **Expected outcome** — First attempt fails. Second opens Home.
- **Cleanup** — Sign out
- **Source** — QA design • Wrong OTP

### APP-005 · Offline login
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — QA device offline
- **Steps** — Request code offline. Reconnect and retry once.
- **Expected outcome** — Recoverable error then a single request succeeds.
- **Cleanup** — Restore network
- **Source** — QA design • Offline login

### APP-006 · Profile
**P0 · Android / QA customer · Not run**

- **Preconditions & data** — Signed-in customer
- **Steps** — Open Account and match the displayed identity to the fixture.
- **Expected outcome** — Only this customer profile is shown.
- **Cleanup** — Return Home
- **Source** — QA design • Profile

### APP-007 · Search
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — Known SKU
- **Steps** — Search SKU then a nonsense term and clear it.
- **Expected outcome** — Matching card, empty state and restored list appear in order.
- **Cleanup** — Clear search
- **Source** — QA design • Search

### APP-008 · Wishlist
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — Unmarked QA product
- **Steps** — Save to wishlist. Reopen and remove.
- **Expected outcome** — One entry persists after reopening then disappears.
- **Cleanup** — Restore original state
- **Source** — QA design • Wishlist

### APP-009 · Cart
**P0 · Android / QA customer · Not run**

- **Preconditions & data** — QA SKU with sufficient stock
- **Steps** — Add twice and reopen Cart. Check quantity and line total.
- **Expected outcome** — One line, quantity two and correct price.
- **Cleanup** — Remove test line
- **Source** — QA design • Cart

### APP-010 · Checkout
**P0 · Android / QA customer · Not run**

- **Preconditions & data** — Sandbox cart with address
- **Steps** — Check shipping and grand total. Back out before payment.
- **Expected outcome** — No payment or order is created by backing out.
- **Cleanup** — Empty QA cart
- **Source** — QA design • Checkout

### APP-011 · Address
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — QA account
- **Steps** — Create test address. Reload and select it.
- **Expected outcome** — Only the chosen address is used at checkout.
- **Cleanup** — Delete test address
- **Source** — QA design • Address

### APP-012 · Orders
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — One prior order
- **Steps** — Open My Orders and compare its number with order details.
- **Expected outcome** — Number and status match.
- **Cleanup** — Back to Home
- **Source** — QA design • Orders

### APP-013 · Inbox
**P1 · Android / QA customer · Pass**

- **Preconditions & data** — Previously delivered notifications
- **Steps** — Open the bell from Home and inspect the list.
- **Expected outcome** — Inbox opens and shows each known notification once.
- **Cleanup** — Back to Home
- **Actual outcome** — Opened the bell over USB. Each of four known demos appeared once. Returned Home.
- **Evidence** — evidence/device.txt
- **Source** — QA design • Inbox

### APP-014 · Foreground welcome
**P0 · Android / QA customer · Prior pass**

- **Preconditions & data** — Active app at successful email sign-in
- **Steps** — Keep app visible and observe welcome and inbox refresh.
- **Expected outcome** — One in-app welcome appears for the new session.
- **Cleanup** — Keep session
- **Actual outcome** — User confirmed the welcome on Home. Render logged one accepted welcome, followed by inbox refresh.
- **Evidence** — evidence/prior-device.md • APP-014
- **Source** — QA design • Foreground welcome

### APP-015 · Foreground tray
**P1 · Android / QA customer · Prior fail**

- **Preconditions & data** — App visible, permission allowed
- **Steps** — Send one approved demo while foregrounded. Check system tray.
- **Expected outcome** — System tray also shows the demo per requested behavior.
- **Cleanup** — Dismiss demo
- **Actual outcome** — MOB-01 • The foreground demo appeared in the inbox only. No system tray record.
- **Evidence** — evidence/prior-device.md • APP-015
- **Source** — QA design • Foreground tray

### APP-016 · Background inbox tap
**P0 · Android / QA customer · Prior pass**

- **Preconditions & data** — Signed-in app on Home
- **Steps** — Press Home. Send account demo. Tap its Android notification.
- **Expected outcome** — App opens Notifications with that demo listed once.
- **Cleanup** — Back to Home
- **Actual outcome** — Tray test 60004 opened Notifications and appeared once.
- **Evidence** — evidence/prior-device.md • APP-016
- **Source** — QA design • Background inbox tap

### APP-017 · Background order tap
**P0 · Android / QA customer · Prior pass**

- **Preconditions & data** — Account owns an order
- **Steps** — Background app. Send order demo. Tap and compare number and status.
- **Expected outcome** — Correct Order Details opens directly.
- **Cleanup** — Back to Home
- **Actual outcome** — Order demo 60005 opened Order Details for the selected cancelled order.
- **Evidence** — evidence/prior-device.md • APP-017
- **Source** — QA design • Background order tap

### APP-018 · Background product tap
**P0 · Android / QA customer · Prior fail**

- **Preconditions & data** — Active product ID 1
- **Steps** — Background app. Send product demo. Tap and compare product ID.
- **Expected outcome** — Product Details for ID 1 opens directly.
- **Cleanup** — Back to Home
- **Actual outcome** — MOB-02 • Product demo 60006 opened Notifications instead of product 1.
- **Evidence** — evidence/prior-device.md • APP-018
- **Source** — QA design • Background product tap

### APP-019 · Cold start
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — Signed in, process removed from recents without force stop
- **Steps** — Tap approved order push after process exit.
- **Expected outcome** — After splash the correct order opens exactly once.
- **Cleanup** — Back to Home
- **Source** — QA design • Cold start

### APP-020 · Permission denied
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — Android 13+ QA phone
- **Steps** — Deny notification permission and sign in. Open inbox.
- **Expected outcome** — Login works. Inbox retains welcome without system notification.
- **Cleanup** — Restore permission
- **Source** — QA design • Permission denied

### APP-021 · Session isolation
**P0 · Android / QA customer · Not run**

- **Preconditions & data** — Two controlled QA accounts
- **Steps** — Sign out A and sign in B. Check inbox and reopen app.
- **Expected outcome** — No notifications or cart data from A appear in B.
- **Cleanup** — Sign out B
- **Source** — QA design • Session isolation

### APP-022 · Network recovery
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — QA account with cached cart
- **Steps** — Go offline, reopen cart, reconnect and refresh.
- **Expected outcome** — Recovery preserves quantities without duplicate lines.
- **Cleanup** — Restore network
- **Source** — QA design • Network recovery

### APP-023 · Text scaling
**P1 · Android / QA customer · Not run**

- **Preconditions & data** — Large system text
- **Steps** — Open login, cart and order. Scroll to final action.
- **Expected outcome** — Text remains readable and actions reachable.
- **Cleanup** — Restore font size
- **Source** — QA design • Text scaling

### APP-024 · Logout
**P0 · Android / QA customer · Not run**

- **Preconditions & data** — Active session
- **Steps** — Log out, press Back and relaunch.
- **Expected outcome** — Private screens cannot be reopened without login.
- **Cleanup** — Leave signed out
- **Source** — QA design • Logout
