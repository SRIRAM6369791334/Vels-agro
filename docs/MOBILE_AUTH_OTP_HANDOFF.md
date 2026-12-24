# Vels mobile app | Signup, login and OTP fixes

**For the Flutter developer and QA team**

The first change is to keep signup and login separate when the user taps **Resend OTP**. A new customer has no account until verification succeeds. Sending their signup resend to the login endpoint can return HTTP 422.

**Device finding — 24 December 2026, IST.** On a Vivo 1901 running Vels Agro 1.0.0, signup returned HTTP 200 at 12:15:47 and the signup code arrived by email. The app displayed “Verify mobile number” with a masked phone number. Both verification calls at 12:16:02 and 12:16:08 returned HTTP 422. The screen showed “Choose email for OTP verification” and deducted two attempts. This is a channel validation failure before OTP comparison. The logs omit request bodies, so confirm the exact outgoing fields in the Flutter client.

**Signup update** — Commit `6247f07` fixed mobile-only submission of emailed signup codes. On the Vivo, a wrong code returned 400 and the correct retry returned 200. The home screen opened. Logout then succeeded, but the subsequent mobile login request returned 422. The signup fix alone did not cover login.

**Mobile login and resend update** — In email-only production, an existing customer can now enter their mobile number and receive the login code at the verified email linked to their active account. Keep the original mobile number for both resend and verification. Display “Check your registered email for a four-digit code.” The phone remains unverified. See section 2 for exact payloads.

**Live device retest, 24 December 2026 (IST)** — Render deployed `452b2a7` at 12:33. On the same Vivo and APK, the original mobile login request returned HTTP 200 at 12:33:34. Tapping Resend OTP returned HTTP 200 at 12:34:27 and restarted the 30-second timer. The first code was rejected at 12:36:10 with HTTP 400 and four attempts remaining. The latest emailed code succeeded at 12:37:03 with HTTP 200. Home opened and the Account tab matched the original name and mobile. The screen still says the code went to the phone. Replace that message with the registered email prompt above. These are login results. Signup resend still requires the registration form.

**Test coverage** — 35 automated tests passed locally, including cooldown, replacement, replay, changed phone, unverified email, inactive account and caller-supplied email checks. Cases 12–14 passed on the device (24 Dec 2026, 12:33–12:37 IST). Case 15 (unknown mobile) and unknown email 422 were re-verified on the device at 14:53–15:00 IST (see Section 8). On 24 Dec 2026 afternoon, local `test:customer` (39/39) and `emailOtp.test.js` (15/15) also passed. The reviewed Flutter source is a mock copy.

## 1. Issues and ownership

| Priority | Symptom and finding | Required change |
|---|---|---|
| P0 | Signup resend fails. The reviewed Flutter helper calls the login sender for both flows. | **Mobile** — Pass a signup callback that repeats the complete registration request. Keep login resend on the login endpoint. |
| P0 | The user receives email but sees “Choose email for OTP verification”. The app can default to SMS when both contacts exist. | **Mobile** — Select email explicitly for email signup and login. Use the returned channel for the next screen and verification. For a mobile-only login, keep the number as the identifier and display email as the delivery method. |
| P0 | Both device attempts returned 422 with an email-channel error. | **Mobile** — Preserve the returned channel and matching destination. Submit the newly typed code once. Only count an incorrect code when the API reports OTP_INVALID. |
| P1 | Developer phone OTP and inbox OTP used to differ. | **Backend** — Local dual signup now generates one random code. **Mobile** — Use one input and one verification request. Remove any fixed demo code from the connected app. |
| P1 | A third quick resend can hit the server limit. The initial send counts too. | **Mobile** — Show a server-driven countdown and handle HTTP 429. Prevent overlapping requests. |
| P1 | Mobile login helper text still says `"We will send a 4-digit code by SMS."` and Register gives no hint about which contact receives the OTP. Verified on Vivo (`com.vels.agro` v1.0.0, installed 2026-12-21). | **Mobile** — In email-only production, change Mobile login copy to explain the code goes to the registered verified email (even right under the 422 banner). Show the OTP delivery channel clearly on **Create account**. |
| P1 | Account deletion & notification copy drift in reviewed Flutter source (`delete_account_screen.dart`, `notifications_screen.dart`, `validators.dart`, `formatters.dart`). | **Mobile** — Confirm live app uses `POST /api/v1/customer/me/deletion` with `{ otp, channel }` (not `DELETE /me`), remove `"also sent by SMS"` copy in email-only production, align name (2–150 chars, Unicode) and referral (1–20 chars) validation with backend, and mask 1-char email local parts in `maskEmail`. |
| P2 | Inline errors stay stuck after editing fields, Register placeholder clips (`"10-digit mobile numb..."`), Login 422 pushes `"Create account"` near the fold and persists when navigating back, and Terms/Privacy links are non-clickable. | **Mobile** — Clear/revalidate field errors on edit (`autovalidateMode`), shorten mobile hint to `"10-digit number"`, add inline `"Use Email"` / `"Create account"` CTAs in error banners, clear stale Login errors when returning from Register, link Terms & Privacy, and add accessibility labels (`content-desc`) to the Register Back button and fields. |

## 2. API contract

Use the configured backend host followed by **/api/v1/customer**. All paths below are relative to that prefix. Send JSON with `Content-Type: application/json`. These endpoints are public. Use a test inbox and number you control in place of the examples.

| User action | POST path | Body |
|---|---|---|
| Create account | `/auth/register` | Full signup form |
| Resend during signup | `/auth/register` | Same full signup form |
| Existing customer login or resend | `/auth/otp/request` | Channel and matching identifier |
| Verify either flow | `/auth/otp/verify` | Original identifier and OTP, using the mobile fallback below when needed |

There is no separate resend endpoint. Keep the flow type in app state. An email destination alone does not distinguish signup from login.

### Signup and signup resend

```json
{
  "fullName": "Ravi Kumar",
  "mobile": "+919800000055",
  "email": "ravi@example.com",
  "channel": "email",
  "acceptedTerms": true
}
```

- Submit only after the user accepts the terms. Preserve the original consent and optional `referralCode` on resend. Omit an unused referral code.
- Trim the name (2–150 characters), lowercase the email and accept an Indian mobile number with 10 digits starting with 6–9, optionally prefixed by +91.
- Keep a snapshot in memory until verification, cancellation or a change of contact. If the user edits a contact, start a fresh request and discard the previous OTP screen state.

### Mobile login and resend in email-only production

1. POST `/auth/otp/request` with the mobile number. Older builds may also include `"channel": "sms"`.

```json
{ "mobile": "+919800000055" }
```

2. On HTTP 200, `data.channel` is `email` because it describes delivery. The API does not return the registered email address. Keep the original phone number in memory. Do not send `channel: "email"` with only a phone number. That combination fails schema validation.
3. For **Resend OTP**, repeat step 1 after `resendAfterSeconds`. On success restart the timers and clear the input. The previous challenge is consumed.
4. POST `/auth/otp/verify` with the same mobile and the latest four-digit email code. The optional legacy channel is also accepted here.

```json
{ "mobile": "+919800000055", "otp": "0427" }
```

5. Expect HTTP 200 and `data.isNewCustomer: false`. A phone lookup never proves phone ownership. The backend uses the stored verified address, ignoring any alternate address supplied with a mobile lookup. Unknown, blocked or unverified accounts receive 422 without sending mail. Offer direct email login where applicable.

### Direct email login and resend

```json
{
  "channel": "email",
  "email": "ravi@example.com"
}
```

Only active accounts can use this endpoint. For an unknown customer, offer **Create account**. Never automatically register someone after a failed login.

### Successful send or resend

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": {
    "channel": "email",
    "expiresInSeconds": 300,
    "resendAfterSeconds": 30,
    "otpLength": 4
  },
  "meta": null
}
```

Read these values from `data` after every successful send. Keep the destination from the submitted form. The server returns neither the OTP nor an OTP request ID. The HTTP header `X-Request-Id` is for diagnostics only.

### Verification

```json
{
  "channel": "email",
  "email": "ravi@example.com",
  "otp": "0427",
  "deviceLabel": "Android"
}
```

The example code is illustrative. Preserve leading zeros by sending a string. For SMS verification use `"channel": "sms"` and `"mobile"` instead of `"email"`. Map Flutter's `OtpChannel.mobile` to the API value `sms`. Do not send the mock repository's `requestId`, the signup form or extra UI fields. Optional fields include `deviceLabel` and `guestSessionId`.

On success, read `data.customer`, `data.isNewCustomer`, `data.accessToken`, `data.refreshToken` and `data.expiresInSeconds`. Here the expiry refers to the access token. Save credentials in secure storage, clear pending signup data and navigate once. Account creation happens during successful signup verification.

## 3. Delivery by environment

| Environment | Expected behavior |
|---|---|
| Development with console SMS, working email and both signup contacts | One random four-digit OTP goes to the inbox and the backend developer console. There is no physical SMS. A successful resend replaces the active challenge. |
| Production with SMS disabled | Signup requires email. Existing customers can use their mobile number to request a code to their verified email. No SMS is sent. |
| Phone-only developer testing | A separate configured developer code may apply. Never assume a fixed value for dual signup. |

The shared code applies to **dual-contact signup**, including signup resends. In email-only production, both login methods deliver by email. Verifying once consumes the shared challenge. Only the verified channel is marked verified. Never show both contacts as verified based on one submission. Real phone delivery requires an SMS provider and backend integration.

## 4. Flutter implementation checklist

File names below refer to the reviewed Flutter copy. Match them to the equivalent files in the live app.

- [ ] **register_screen.dart** — Capture the validated form once. Use the same registration function for initial send and resend. Pass it into the OTP screen. Derive the title and masked destination from the returned channel.
- [ ] **login_screen.dart** — Store the login identifier type separately from the delivery channel. During mobile login the UI should say “Check your registered email” while resend and verification continue to use the original mobile number. Give the shared OTP navigation helper an explicit resend callback. Login supplies its existing login request function. Signup supplies its registration function.
- [ ] **auth_repository.dart** — Use the HTTP repository in connected builds. Map the response envelope and errors. Remove mock code comparisons, demo OTP hints and mock-only request fields.
- [ ] **otp_screen.dart** — Keep the current channel, destination, expiry and resend deadline together. Disable input and actions while submitting. Guard auto-submit and the Verify button with one in-flight flag. Ignore late responses after navigating away.
- [ ] **Wrong code** — Clear the digits, restore focus and show the inline error. Clear that error when editing resumes. Read fresh input on retry. Keep the same challenge and timers. Do not trigger a resend or close the screen.
- [ ] **Successful resend** — Replace challenge state, clear digits and error, reset attempt feedback and restart both timers. Show “OTP resent” only after success. Recalculate remaining time on app resume using deadlines.
- [ ] **Failed resend** — Release the loading state and show the server error. Do not show success or reset attempts. A provider failure can invalidate the previous code. Avoid promising that it still works.

Suggested Flutter control flow, using illustrative repository names:

```dart
// Signup
final form = validatedSignupSnapshot();
Future<OtpRequest> resendSignup() => repo.register(form);
final initial = await resendSignup();
if (!context.mounted) return;
await openOtpAndSignIn(context, ref, initial, onResend: resendSignup);

// Inside the OTP screen, after the cooldown and in-flight checks
final next = await widget.onResend();
if (!mounted) return;
replaceChallengeAndRestartTimers(next);
```

## 5. Error handling and limits

Use the top-level `code` for branching. Read `message` and optional `errors[]` for details. Example response after a wrong code:

```json
{
  "success": false,
  "statusCode": 400,
  "code": "OTP_INVALID",
  "message": "The OTP is incorrect"
}
```

| HTTP and code | App behavior |
|---|---|
| 400 · OTP_INVALID | Allow another attempt with the latest code. Avoid duplicate submissions. |
| 400 · OTP_EXPIRED | Explain expiry and offer resend when allowed. |
| 429 · OTP_LIMIT or RATE_LIMITED | Respect the response header `Retry-After` in seconds when present. If absent, avoid automatic retries. After too many verification attempts, request a fresh OTP when eligible. |
| 422 · VALIDATION_FAILED | Check the flow, endpoint, channel and matching field. Show field errors. |
| 422 · REFERRAL_INVALID | Return to the form so the user can correct the referral. |
| 409 · ALREADY_EXISTS | Offer login or let the user edit the contact. |
| 403 · ACCOUNT_BLOCKED | Stop retries and show the account restriction. |
| 503 · PROVIDER_DOWN | Explain that delivery failed and allow a later retry. |

Current backend settings are 30 seconds between sends, 5 minutes until expiry and 5 verification attempts per challenge. Send limits include 3 requests per destination in 10 minutes, 10 per day and 20 per IP per hour. The first send plus two resends can exhaust the 10-minute allowance. Limits are rolling. Avoid a permanent screen-level lock after two resends. The server can enforce additional limits.

## 6. Device acceptance tests

Run against a confirmed backend build. Use separate test contacts or allow rate-limit windows to clear between cases.

| ID | Steps | Expected result |
|---|---|---|
| 01 | Start signup with both contacts and email selected. | One register call, masked email destination, one OTP input. |
| 02 | Enter one wrong code, then the correct code without resending. | First call returns OTP_INVALID. Second succeeds. One account and one navigation. |
| 03 | Tap resend before 30 seconds, then after the countdown. | Early tap is disabled. Later tap sends one full registration request with terms and referral preserved. |
| 04 | After a successful resend, enter the old code if different, then the newest code. | Old code fails. New code succeeds with the original account details. |
| 05 | Compare inbox and developer console for initial signup and resend. | Each pair matches. Verification through one channel prevents replay through the other. |
| 06 | Log in with an existing email and resend. | Both sends use the login endpoint. Verification returns the existing customer. |
| 07 | Paste four digits and immediately tap Verify. Repeat with a leading-zero code when available. | Exactly one request. All four digits reach the API unchanged. |
| 08 | Background the app past expiry, reopen and verify. | Expiry is shown. Resend recovers the flow. |
| 09 | Exhaust attempts or hit the send limit. | No retry loop. Honor server cooldown and allow recovery when eligible. |
| 10 | Simulate offline mode or provider failure during resend. | No false success. Loading stops. A later manual retry is possible. |
| 11 | Test an email-only environment using a signup form originally set to SMS with both contacts. | Response channel is email. The screen and verification both use email. No SMS delivery claim. |
| 12 | Log out and enter the same mobile number. | One request, delivery to registered email only. No new account. *(Verified on Vivo, 24 Dec 2026 ~15:22 IST with `9800000077`: OTP screen opened cleanly, wrong OTP `0000` returned `"Incorrect OTP. Please check and try again. 4 attempt(s) left."`; **copy bug remains**: screen still says `"+91 98•••••077"` / `"Change mobile number"` instead of registered email.)* |
| 13 | Resend after the cooldown using the original number. | One new message, fresh countdown, old challenge consumed. *(Cooldown timer ticked down to `Resend OTP` button cleanly on Vivo; not tapped to preserve user inbox/rate-limit.)* |
| 14 | Verify with the latest emailed code and original mobile. | HTTP 200, same customer, home screen, phone verification unchanged. *(Verified on Vivo, 24 Dec 2026 ~15:25 IST: Home opened with `Hello, QA`, Account matched same customer `QA Auth Tester` / `+91 98000 00077`, inbox increased `1 → 2` with `"Welcome back! / You signed in to Vels Agro."`; Android tray stayed at `numPostedByApp=1` confirming `MOB-01` on login too.)* |
| 15 | Try an unknown number or an account without a verified inbox. | HTTP 422, no email sent, no account created. *(Unknown mobile **passed on Vivo**, 24 Dec 2026 ~14:57 IST: banner showed `"Mobile login unavailable. Try email verification."`. Unverified-inbox case remains local-test only.)* |

**Please return with QA results** — App build, OS/device, backend environment, test IDs passed or failed and any reproducible steps. For failures include the endpoint, HTTP status, error code, timestamp, channel and response `X-Request-Id`. Redact personal details, OTPs, full request bodies and tokens from logs and screenshots.

## 8. Follow-up full QA pass — 24 December 2026, 14:53–15:23 IST

**Device & build checked:** Vivo 1901 (`720x1544`, USB ADB), `com.vels.agro` `versionName=1.0.0`, `versionCode=1`, `lastUpdateTime=2026-12-21 12:10:58` (older build — **new APK with Section 4 & Section 7 fixes has not been installed yet**).
**Live backend checked:** `https://vels-agro.onrender.com` (`/health` 200, `/api/v1/customer/app-config` 200).
**Logcat stability:** `AndroidRuntime:E` and `flutter:E` recorded **0 crashes** across the full signup + account + logout + login pass.

### 8.1 Mobile APK bugs found / still open (for Flutter developer)

| ID | Severity | Screen / Area | Observed on Vivo / Source | Fix needed |
|---|---|---|---|---|
| MOB-01 | P0 | Notifications / Android manifest | **Confirmed live TWICE (signup ~15:18 IST & login ~15:25 IST):** Inbox badge went `0 → 1` (`"Welcome to Vels Agro!"`) and `1 → 2` (`"Welcome back!"`), while Android `dumpsys notification` `numPostedByApp` stayed **`1`** (0 active notifications posted while app was in foreground). Only `fcm_fallback_notification_channel` (`Miscellaneous`, importance `4`, user-locked) exists — no `vels_alerts` channel or `flutter_local_notifications` wiring. | Integrate `VelsForegroundAlerts` + `flutter_local_notifications` (Section 7), create `vels_alerts` channel, set `default_notification_channel_id`, and rebuild APK. |
| MOB-11 | P0 | Signup OTP screen | **Confirmed live (~15:16 IST):** Email-only signup sent OTP to the user's email inbox, **yet the OTP screen displayed `"Verify mobile number"` and `"Enter the 4-digit code sent to +91 98•••••077"`**. Also **`Verify & Continue`** is hidden below the soft keyboard on `720x1544`. | Derive OTP title, subtitle, and change button from the server-returned `data.channel` (`email` in email-only production). Scroll/keep CTA accessible with keyboard open. |
| MOB-12 | P1 | Account — Profile Information | **Confirmed live (~15:19 IST):** After email-only signup (phone **never** verified; backend `mobileVerifiedAt: null`), **both** the phone number (`+91 98000 00077`) AND email address rendered a **green verified checkmark badge**! | Render verified badges strictly from backend `mobileVerifiedAt` / `emailVerifiedAt` (Section 3: never mark both contacts verified from one submission). |
| MOB-13 | P1 | Home — Deals of the Day | **Confirmed live (~15:18 IST):** Live `/api/v1/storefront/home` returns `dealsOfDay: 0` (all products `isDealOfDay: false`), **yet** the APK renders `"Deals of the Day"` with a countdown timer (`08:41:33`) showing regular discounted products. | Hide the `"Deals of the Day"` section when backend `dealsOfDay` is empty instead of fabricating deals and a countdown. |
| MOB-02 | P1 | Login — Mobile tab & Mobile OTP screen | Helper text reads **`"We will send a 4-digit code by SMS."`** even directly beneath the 422 error banner `"Mobile login unavailable. Try email verification."`. On live Case 12 Mobile Login (`9800000077`), the OTP screen still says `"Enter the 4-digit code sent to +91 98•••••077"` and `"Change mobile number"` with no mention of the registered email. | Update Mobile login helper + OTP screen copy for email-only production to `"Check your registered email for a four-digit code."`. |
| MOB-03 | P1 | Register (`Create account`) | Form asks for both Mobile Number and Email Address with **no hint or selector** showing which contact receives the 4-digit OTP. Loading button during submit shows only a tiny dot/spinner inside the grey bar (no `"Sending..."` label). | Clearly indicate OTP delivery channel (email in email-only production), keep signup resend on `/auth/register`, and make the loading spinner visible/labeled. |
| MOB-04 | P1 | Delete Account & Notification Settings | **Confirmed live on Vivo (~15:20 IST):** `Delete Account` only asks for reason + `"Type DELETE to confirm"` (NO OTP step — backend requires `POST /api/v1/customer/me/deletion` with `{ otp, channel }`). `Notification Settings` footer still says `"Critical order and security updates are also sent by SMS."`. | Add OTP verification flow to `Delete Account` calling `POST /me/deletion` and remove false SMS claims in email-only production. |
| MOB-05 | P2 | Login & Register validation | After fixing `bad-email` / `12345` / empty Register fields (`A`, `55555`, `nopeAB`), red inline errors **remain stuck** until Submit is tapped again. | Clear error on edit or use `autovalidateMode: AutovalidateMode.onUserInteraction` after first submit. |
| MOB-06 | P2 | Register — Mobile field | On `720px` width, placeholder clips to **`"10-digit mobile numb..."`**. | Shorten placeholder (e.g. `"10-digit number"`). |
| MOB-07 | P2 | Register — Validator mismatch | Live APK rejects `"A"` with `"Use letters only (2–60 characters)"` and `"AB"` with `"Enter a valid code (4–12 letters or numbers)"`. Backend (`customerValidator.js`) allows `fullName` 2–150 chars (including non-Latin/Tamil names) and `referralCode` 1–20 uppercase alphanumeric chars. | Align client validators with backend schema so valid international/Tamil names and referral codes are not blocked client-side. |
| MOB-08 | P2 | Login — 422 error layout & stale banner | On unknown mobile (`422`) and unknown email (`422`), the error banner pushes `"Create account"` to the bottom edge (`y=1448..1490`) and Terms below the fold. Returning from Register via `"Log in"` keeps the stale Login error banner visible. No one-tap `"Use Email"` or `"Create account"` CTA exists inside the banner. | Add compact CTA action inside the error banner, tighten vertical spacing on `720x1544`, and clear stale error when navigating to/from Register. |
| MOB-09 | P2 | Login & Register — Links & Accessibility | `"Terms & Conditions"` and `"Privacy Policy"` are plain non-clickable text. In Register/OTP UI dump, the Back button and initial empty inputs/checkbox expose `NAF="true"` (no accessible label). | Make Terms & Privacy tappable (open policy screen/URL) and add semantic labels/hints. |
| MOB-10 | P3 | Minor polish (`Help Center`, `OTP`, `maskEmail`, permissions) | `Help Center` properly hides WhatsApp when `support.whatsapp` is `null` *(fixed vs older report)*, though email clips to `dealership@velsagrohub...` and `"PM"` wraps alone (`9 AM – 7\nPM`). OTP screen footer sits tight against bottom edge (`y=1476..1490`) with error banner shown. Mock `formatters.dart` leaves 1-char local-part emails unmasked. `android.permission.NFC` is granted — confirm if needed. | Fix wrapping/clipping, mask single-char local parts, add small bottom padding on OTP screen, and remove unused NFC permission if unintentional. |

### 8.2 Verified PASS on this run (APK + Live API + Web)

- **Login Email tab** invalid input (`bad-email`) -> inline `"Enter a valid email address"`, no navigation.
- **Login Mobile tab** invalid input (`12345`) -> inline `"Enter a valid 10-digit mobile number"`.
- **Login tab switch** clears Mobile error banner cleanly and preserves separate Email vs Mobile text controllers.
- **Login unknown mobile** (`9800000099`) -> backend `422 VALIDATION_FAILED`, app displays `"Mobile login unavailable. Try email verification."` (**Case 15 unknown mobile PASS**).
- **Login unknown email** (`qa-check@example.invalid`) -> backend `422 VALIDATION_FAILED`, app displays `"Login unavailable. Check your details or create an account."`.
- **Register empty submit** -> blocks submit, shows inline errors for Full Name, Mobile Number, Email Address, and Terms checkbox.
- **Register Terms checkbox** -> checking clears `"Please accept the terms to continue"`.
- **Register invalid inputs** -> blocks submit with inline errors on Name, Mobile, Email, and Referral Code; `"Log in"` navigates back to Login.
- **Full Signup -> OTP Verify -> Home -> Account -> Inbox -> Logout -> Mobile Login OTP (24 Dec 2026, ~15:16–15:23 IST):**
  - **Signup** with demo name + mobile + user-provided test email -> OTP sent, user entered emailed OTP -> Home opened (`"Hello, QA"`), Account matched submitted name & mobile, `Member since 24 Dec 2026`, inbox saved `"Welcome to Vels Agro! / Your account is ready."` (badge `1`).
  - **Help Center** properly hides WhatsApp when `support.whatsapp` is `null` (Call + Email shown).
  - **Log Out** shows `"Log out?"` confirmation dialog; `Cancel` keeps session safely; confirming `Log Out` returns to fresh Login screen.
  - **Mobile Login (`Case 12` & `Case 14`)** with registered mobile -> OTP requested, countdown reached `"Resend OTP"`, wrong OTP (`0000`) cleanly returned **`"Incorrect OTP. Please check and try again. 4 attempt(s) left."`**, cleared digits, disabled `"Verify & Continue"` until 4 digits typed, and restored focus. After entering emailed OTP -> Home opened (`"Hello, QA"`), same Account (`QA Auth Tester` / `+91 98000 00077`), inbox increased **`1 → 2`** (`"Welcome back! / You signed in to Vels Agro."`).
- **Live backend contract checks (`https://vels-agro.onrender.com`)**:
  - `POST /auth/otp/request` (`channel: "email"` + mobile only) -> `422 VALIDATION_FAILED` (`reqId: 64e977f9-7763-4019-9c10-e224f337cf83`).
  - `POST /auth/otp/request` (unknown mobile) -> `422 VALIDATION_FAILED` (`reqId: d02eecbb-2948-445f-9f59-17fb04fb1e06`).
  - `POST /auth/otp/request` (unknown email) -> `422 VALIDATION_FAILED` (`reqId: f62f01e2-b349-444a-9ae9-3f5f20add1ec`).
  - `POST /auth/register` (`acceptedTerms: false`) -> `422 VALIDATION_FAILED` (`reqId: 9c919845-fe3c-41fa-90cd-3812b3cff81b`).
  - `POST /auth/register` (`referralCode: "INVALID999"`) -> `422 REFERRAL_INVALID` (`reqId: 29f7086c-3a32-4604-8d86-286ea847c064`).
  - `POST /auth/otp/verify` (no active challenge for mobile) -> `422 VALIDATION_FAILED` (`reqId: 0b851a8a-6649-492e-8049-b60075efbf0d`).
  - `GET /me` and `GET /notifications/unread-count` without token -> `401 UNAUTHENTICATED`.
  - `GET /delivery/check?pincode=000000` -> `422 VALIDATION_FAILED`; `641006` -> `200` (2 days, DTDC Surface); `110001` -> `200` (3 days, Delhivery Air).
- **Previously fixed backend bugs now verified LIVE on Render:**
  - `API-001` (`/customer/catalog/machines`): `7` machines, **`0` null types** (all `"Paddy Transplanter"`).
  - `API-002` (`/products/1`): `related` now returns `1` item (previously `[]`).
  - `API-003` (`/brands`): Vels tagline trims cleanly with ellipsis (`"Official Vels OEM paddy transplanter spares, rotary planting arms, claws…"`).
  - `API-007` (`/customer/catalog/machines`): Part codes removed from `make: "Other"` (only `"NSPU-68C"` remains).
- **Local automated & website build checks:**
  - `node`: `npm run test:customer` **39/39 passed**, `emailOtp.test.js` **15/15 passed**.
  - Admin website (`frontend/`): `tsc --noEmit` **passed**, `vite build` **passed** (`3.07s`).
  - Dealer website (`dealorfrontend/`): `vite build` **passed** (`1.32s`).

### 8.3 Backend / live data items status (updated after Admin API + code fixes, 24 Dec 2026)

**Fixed & verified LIVE on `https://vels-agro.onrender.com` via `/api/v1/admin/auth/login`:**
- **Coupon `KISAN500`** created (`FLAT ₹500`, min order `₹3,000`, `audience: ALL`, active 1 year) — verified live in `GET /api/v1/customer/coupons` and in the app's **Apply Coupon** screen (`Add ₹1,820 more to unlock` on `₹1,180` cart).
- **Banner `id: 2`** title updated from `"Demo"` → **`"Season Deals on Claws & Wear Kits"`** — verified live in API and on phone (`8 products`).
- **Banner `id: 285161`** subtitle updated from `"wertyui"` → **`"OEM oil seals, bearings & overhaul kits for wet-field durability"`**.
- **Brand `id: 43734` (`John Deere`)** description updated from `"good brand"` → **`"Genuine John Deere-compatible agricultural machinery spares & precision replacement parts."`** — verified live in **Shop by Brand** on phone.
- **Product `1` gallery** cleaned from 8 images → **`2` unique real photos** (`60006` primary + `60004`); deleted **3× John Deere logo PNG** (`60001`, `60002`, `60003`, SHA-256 `A6C19CA507C2`) and **3× duplicates** (`30001`, `60005`, `30002`) — verified **`1/2`** on phone.
- **Deals of the Day** activated on 4 products (`1`, `2`, `30001`, `30002`, 7-day window until `2026-12-31T10:01:13Z`) — verified `dealsOfDay: 4` live.
- **Previous API fixes verified live on Render:** `API-001` (Machine Finder `type: "Paddy Transplanter"` -> Steps 1–3 & 7 compatible parts pass on Vivo!), `API-002` (`Related Products` renders cleanly), `API-003` (Vels tagline truncated cleanly with `…`), `API-007` (fake part codes removed from `make: "Other"`).

**Fixed LOCALLY in `node/` (commit, push & deploy to Render to go live):**
- **`node/src/services/appConfigService.js`** — Do **not** cache fallback `{ phone: null, email: null, whatsapp: null }` for 5 minutes when `prisma.dealership.findFirst()` rejects on a transient DB error. *(Verified with new unit test in `node/tests/unitFunctions.test.js`.)*
- **`node/src/controllers/productController.js`** — Backfill `relatedRows` from active catalog whenever `relatedRows.length < 6` (not only when `=== 0`), so single-category/2-item products return up to 6 unique related items. *(Updated regression test in `node/tests/unitFunctions.test.js`.)*
- **Automated checks passed (24 Dec 2026):** `node` `npm test` **557/557 passed**, `npm run test:customer` **39/39 passed**, `frontend` `tsc --noEmit` + `vite build` **passed** (`2.17s`), `dealorfrontend` `vite build` **passed** (`872ms`).

**Still open (Backend / Ops / Env — not mobile code):**
- `/app-config` returns `support.whatsapp: null` — confirm real WhatsApp number and set **`SUPPORT_WHATSAPP`** in Render Dashboard.
- Real SMS provider integration (`API-005`) before switching `NODE_ENV=production`.
- Razorpay webhook live check, Shiprocket AWB/cancel live check, daily DB backup + restore test.

### 8.4 Still blocked (requires rebuilt APK / live SDK / delivered order)

- **Auth remaining:** Signup Resend (`Cases 03–05`), existing email login + resend (`Case 06`), paste/leading-zero (`Case 07`), expiry (`Case 08`), 5-attempt lock & 429 (`Case 09`), offline/provider failure (`Case 10`), dual-contact SMS fallback (`Case 11`), unverified-inbox mobile login (`Case 15`), and Delete Account OTP flow (`MOB-04`).
- **Push notifications:** Foreground / background / terminated app delivery & deep-link tap (`MOB-01`).
- **Commerce & post-order:** Real Razorpay SDK checkout (`APK-002`), COD option (`APK-005`), delivered-order return/replace & review editing, out-of-stock `Notify me` alert (all 8 live products currently have `inStock: true`).

## 9. Complete Mobile APK Issue Backlog (Master List for Flutter Developer)

All mobile-side issues discovered during this QA cycle and prior device report (`com.vels.agro` `v1.0.0`, Vivo 1901 `720x1544`, build installed `2026-12-21`).

| ID | Priority | Module | Summary & Required Fix |
|---|---|---|---|
| **MOB-01** | **P0** | Push Notifications | Foreground alerts never post in Android tray (`numPostedByApp` stayed `1` while inbox grew `0 → 1 → 2` on signup & login). Only `fcm_fallback_notification_channel` exists. **Fix:** Integrate [vels_foreground_alerts.dart](vels_foreground_alerts.dart) + `flutter_local_notifications`, create `vels_alerts` channel, set `default_notification_channel_id`. |
| **MOB-11** | **P0** | Auth — Signup OTP | Email-only signup sends OTP by email, yet screen shows **`"Verify mobile number"`** and **`"+91 98•••••077"`**. `Verify & Continue` hides behind keyboard on `720x1544`. **Fix:** Drive title, subtitle, and change button from returned `data.channel`; keep CTA reachable with keyboard open. |
| **AUTH-RESEND** | **P0** | Auth — Signup Resend | Reviewed Flutter helper calls login endpoint (`/auth/otp/request`) for signup resend instead of repeating full `/auth/register`. **Fix:** Pass explicit signup resend callback preserving consent + referral (Section 4). |
| **APK-001** | **P0** | Auth — Unregistered Login | Older build allowed `{ registrationRequired: true }` (no tokens) to bypass registration and enter Home as `"Guest"` firing `401`s. **Fix:** Confirm live build redirects to **Create account** whenever no tokens are returned. |
| **APK-002** | **P0** | Checkout — Payment (`ORD-2612-7A80C857EB` & `ORD-2612-D42B761550`) | **Reproduced twice identically.** Installed APK (`2026-12-21`) **does** include `com.razorpay.CheckoutActivity` and calls live Render, where `RAZORPAY_KEY`/`RAZORPAY_SECRET`/`RAZORPAY_WEBHOOK_SECRET` are all set. Render logs: (1) `ORD-2612-7A80C857EB` (`120001`): `POST /orders` `201` **`ms=29997`** → `POST /orders/120001/payment` **`200` `ms=3851`** → `GET /orders/120001` `200` `ms=3143`; (2) `ORD-2612-D42B761550` (`150001`): `POST /orders` `201` **`ms=30071`** → `POST /orders/150001/payment` **`200` `ms=3915`** → `GET /orders/150001` `200` `ms=5318`. Zero `/verify-payment` calls, zero native crashes in logcat, yet `CheckoutActivity` never launched and the app showed **`"Payment could not be started. Please try again."`** (not a backend string) and marked UI Payment `Failed`. Also: `Order ID` clips (`ORD-2612-7A8...`), card values misalign, refund message shows even though payment never started, and `Cart (1)` badge stays stale after server clears cart on `placeOrder`. **Fix:** (1) Parse `data.razorpay.{keyId, gatewayOrderId, amountPaise, currency}` from both `POST /orders` and `POST /orders/:id/payment`; (2) log exact exception from `_razorpay.open(options)` instead of swallowing it; (3) add Razorpay ProGuard/R8 keep rules for release APK; (4) increase checkout HTTP timeout above 30s (or handle `paymentInitFailed: true` cleanly); (5) refresh cart after `placeOrder`; (6) fix `OrderResultScreen` truncation, alignment, and misleading refund copy. |
| **MOB-02** | **P1** | Auth — Mobile Login Copy | Mobile tab helper says `"We will send a 4-digit code by SMS."` even below the 422 banner `"Mobile login unavailable. Try email verification."`. Live Case 12 OTP screen shows `"+91 98•••••077"` & `"Change mobile number"`. **Fix:** Show registered-email prompt in email-only production. |
| **MOB-03** | **P1** | Auth — Register Screen | No hint/selector for which contact receives OTP. Submit loading button shows only a tiny dot/spinner inside grey bar. **Fix:** Clearly indicate email delivery in email-only mode and label/center the loading spinner. |
| **MOB-04** | **P1** | Account — Delete & Notif Copy | Live **Delete Account** only asks for reason + `"DELETE"` (no OTP; backend requires `POST /api/v1/customer/me/deletion` with `{ otp, channel }`). Live **Notification Settings** says `"Critical order and security updates are also sent by SMS."`. **Fix:** Add OTP step and remove false SMS claims. |
| **MOB-12** | **P1** | Account — Profile Verification | After email-only signup (`mobileVerifiedAt: null`), **both** unverified phone `+91 98000 00077` AND email show green verified checkmarks! **Fix:** Drive each badge strictly from backend `mobileVerified` / `emailVerified`. |
| **MOB-13** | **P1** | Home — Deals of the Day | When backend returned `dealsOfDay: 0` (`isDealOfDay: false`), APK fabricated `"Deals of the Day"` with local countdown (`08:41:33`) using regular products. **Fix:** Hide section when backend `dealsOfDay` is empty. |
| **MOB-14** | **P1** | Auth / Home — Transient Offline & Stale 401 | On launch, transient `"No internet connection"` logged a signed-in user out to the Login screen (`qa_p2_03_home.png`). Right after OTP login, Home showed **`"Your session has expired. Please log in again."`** (even after tapping `Try again`) while **`Orders` tab loaded cleanly** (`qa_p2_07_in.png` → `qa_p2_09_orders.png`). **Fix:** Do not clear tokens on network errors; reset/re-fetch Home provider with the fresh access token immediately after login. |
| **APK-003** | **P1** | Orders — Timeline | Verified on auto-cancelled `ORD-2612-7A80C857EB` (`qa_p2_10_cancelled_detail.png`): timeline now cleanly shows only red `✗ Cancelled` (`24 Dec, 4:34 PM`) — no false green checkmarks! *(Keep checking on manually cancelled & delivered orders too; note `Order #ORD-2612-7A80C857...` truncates slightly beside the status pill.)* |
| **APK-004** | **P1** | Cart / Shipping / Order Summary | Cart shows hardcoded **`₹79`** shipping without an address selected (once a TN address `641006` is saved, live Cart/Checkout/Order Details correctly show `₹60` + `₹850` total matching backend `computeShipping()`). Ensure `/checkout/quote` and `order.summary` are always used, and add horizontal gap before price on Checkout item row (`"Vels Eccentric Bushing & Pivo... ₹790"`). |
| **APK-005** | **P1** | Checkout — COD Option | Confirmed live (`qa_o11_payment.png` + scroll): backend `/app-config` enables `["ONLINE", "COD"]`, yet Payment screen hides Cash on Delivery completely (`// COD hidden for now.`). **Fix:** Render COD when enabled by `/app-config` and cart eligibility. |
| **APK-006** | **P2** | Orders — Invoice PDF | Tax Invoice opens for failed/unpaid orders, `Download PDF` does nothing, and table columns wrap mid-number. **Fix:** Hide invoice on unpaid orders, wire working PDF download/share, widen table columns. |
| **APK-007** | **P2** | Product Details | `Rate Product` is enabled for non-buyers (`0 Orders`), letting users fill a full review before failing at submit. Also remove hardcoded bank offer text. **Fix:** Gate review button on verified-purchase eligibility and source offers from backend. |
| **APK-008** | **P2** | Catalog — Clear Filters | On empty subcategory (`Claw Tips`), tapping `Clear filters` resets filter sheet but leaves `Claw Tips` selected with no reset button. **Fix:** Clear selected subcategory chip or keep `Show all` visible. |
| **APK-009** | **P2** | Addresses — `Area` Field | Confirmed live (`qa_g17_add_addr_errors.png`): `Area, village, taluk` lacks `*` required mark and allows empty submit even though backend requires `area` (causing `cityDistrict` to duplicate as `Coimbatore, Coimbatore`). **Fix:** Mark `Area` required with inline validation (no silent copy). |
| **MOB-05** | **P2** | Auth — Stuck Errors | Typing valid values into Login/Register fields leaves red errors stuck until Submit is tapped again. **Fix:** Use `AutovalidateMode.onUserInteraction` after first submit or clear error on change. |
| **MOB-06** | **P2** | Auth — Truncated Hint | Register Mobile field clips to `"10-digit mobile numb..."` on `720px`. **Fix:** Shorten to `"10-digit number"`. |
| **MOB-07** | **P2** | Auth — Validator Mismatch | Client blocks non-ASCII/Tamil names and >60 chars (backend: 2–150) and referral codes outside 4–12 chars (backend: 1–20). **Fix:** Align validators with backend `customerValidator.js`. |
| **MOB-08** | **P2** | Auth — Login 422 Layout | Banner pushes `"Create account"` to bottom edge (`y=1448..1490`), Terms below fold, and stale Login error stays after returning from Register. **Fix:** Add compact `"Use Email"` / `"Create account"` CTA inside banner, tighten spacing, clear stale error on pop. |
| **MOB-09** | **P2** | Auth — Links & A11y | Login/Register Terms & Privacy are plain text. Multiple buttons/fields (Register Back, empty inputs/checkbox, OTP Back, Cart/Wishlist icons) dump `NAF="true"`. **Fix:** Link Terms/Privacy and add semantic labels/tooltips. |
| **MOB-10** | **P3** | Polish & Permissions | Machine Finder: `"1 compatible parts"` pluralization, `"All"` make chip on row 2 instead of first, `"Parts for Kubota SP..."` / `"Season Deals on Cl..."` title truncation. Help Center: email clips (`dealership@velsagrohub...`), `"PM"` wraps alone. OTP footer sits tight (`y=1476..1490`) with error banner. Mock `maskEmail` leaves 1-char local parts unmasked. `android.permission.NFC` granted — remove if unused. |

### 9.1 Verified PASS across full live QA pass (0 crashes in logcat)

- **Auth:** Login/Register validation, tab isolation, unknown mobile/email `422`, Signup → Email OTP → Home, Welcome Inbox, Log Out dialog + Cancel safety, Case 12 Mobile Login, Wrong OTP `0000` (`4 attempt(s) left`), Case 14 Mobile Login verify (same customer, no duplicate).
- **Home, Catalog & Machine Finder:** Updated banners (`Season Deals on Claws & Wear Kits`, `KISAN500`), **Machine Finder Steps 1 → 2 (`Kubota`, `Vels`, `Other`, `Yanmar`, `All`, `VST`) → 3 (`Kubota SPV-6MD`, `Kubota NSPU-68C`) → `7 products`**, **Shop by Brand** (updated `John Deere` tagline), **Product 1** (`1/2` clean images, no John Deere logo, `Deal of the Day` badge, `Related Products` rendered without stuck skeleton).
- **Cart, Coupons, Wishlist & Inbox:** Add to Cart, `Save for later` → Wishlist (`"Moved to wishlist"`), **Apply Coupon** showing live `KISAN500` (`Add ₹1,820 more to unlock`), `VELS100` (`APPLY`), `HARVEST10` (`Add ₹320 more to unlock`), free delivery threshold consistent at `₹2,000`, Notifications **Mark all read** (unread dots cleared).
- **Help Center:** Properly hides WhatsApp button when `support.whatsapp: null`.
- **Saved Addresses:** Empty state + Add Address validation displayed cleanly (`City / district is required` wraps without clipping).

## 7. Show both the inbox entry and an Android notification

**Vivo 1901, Vels Agro 1.0.0, 24 December 2026** — The phone allowed notifications. Pop on screen was off for Miscellaneous (FCM fallback channel). It was turned on and channel importance changed from 3 to 4. In a foreground login retest, device registration returned HTTP 200 and FCM accepted welcome alert 150007 at 12:45:59 IST. The inbox increased from two to three entries and showed Welcome back. Android's posted count stayed at four and no active Vels Agro notification appeared. FCM acceptance alone does not confirm receipt on the device. Check the foreground callback in the real build. Background delivery passed in the separate test below.

**Background test passed on the same Vivo** — On 24 December 2026 the Android launcher was active at 12:55:11 IST, before login verification succeeded at 12:55:14. FCM accepted welcome alert 150008 at 12:55:29. Android posted tag `welcome-150008` at importance 4, unmuted. The system tray showed “Vels Agro / Welcome back! / You signed in to Vels Agro.” The app was backgrounded with Home. This test does not cover a terminated app or confirm audible sound. Keep background delivery with Android and implement local display only for foreground messages to avoid duplicates.

**Flutter changes** — Use [vels_foreground_alerts.dart](vels_foreground_alerts.dart) in the actual app. This is integration code, uncompiled in this workspace. The local mobile copy lacks the real Firebase wiring, pubspec and Android project. The backend already sends notification plus data. No server token or Firebase service account belongs in the app.

1. Configure [flutter_local_notifications](https://pub.dev/packages/flutter_local_notifications) 23.2.x for Android, including its Gradle requirements and a white transparent drawable named ic_stat_vels. Keep the existing Firebase initialization. Request notification permission with user consent on supported Android versions. Respect denied permission and muted channels.
2. Before registering the signed-in device, initialize the local notification plugin once with AndroidInitializationSettings('ic_stat_vels'). Keep the existing tap callback. Copy the helper into lib and connect it to app-level session and inbox state. Example with illustrative app bindings:

```dart
await VelsForegroundAlerts.start(
  notifications: initializedLocalNotifications,
  isSignedIn: () => auth.currentCustomer != null,
  refreshInbox: () => inbox.invalidate(),
);
```

3. Keep registration on login and token refresh. Stop the helper on logout and restart for the next session. Replace any existing duplicate foreground display listener. Preserve the backend inbox even when notification permission is denied.
4. Inside AndroidManifest.xml's application element, use the channel created by the helper for background FCM delivery. Update an existing entry if present.

```xml
<meta-data android:name="com.google.firebase.messaging.default_notification_channel_id"
           android:value="vels_alerts" />
```

5. [Firebase foreground handling](https://firebase.google.com/docs/cloud-messaging/flutter/receive-messages) requires explicit presentation. Show one local alert on onMessage. Let Android display background notification payloads. Do not also call show in the background handler. Handle local taps, local cold starts, onMessageOpenedApp and getInitialMessage through a shared authenticated route handler. Validate deep links and fall back to the inbox.
6. Retest foreground, background and closed app (without force-stop). Expect one saved inbox row and one Android notification per enabled event. Tap to open the right screen. With permission denied, expect inbox only. If onMessage never fires, check token rotation, Firebase project, connectivity and Vivo background restrictions. Record only notificationId and callback stage, never tokens or OTPs.
