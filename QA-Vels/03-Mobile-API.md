# Mobile API • Test cases

Customer base /api/v1/customer • local test fixtures. SMS simulation applies only to test mode. Payment, mail and push transports use test doubles.

Pass **86**

P0 covers critical access and transaction paths. P1 covers key workflows. P2 covers secondary checks. Priorities are QA estimates.
Use disposable accounts and sandbox providers. Never record OTPs, tokens or private keys. No production writes are required.

## Execution checklist

### MA-customerAccount-01 · /auth/otp/request
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 179
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 1 and its assertions.
- **Expected outcome** — Rejects a bad mobile and unknown fields • HTTP 422
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 1
- **Source** — node/tests/customerAccount.test.js:179

### MA-customerAccount-02 · /auth/otp/request
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 188
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 2 and its assertions.
- **Expected outcome** — Sends an OTP, stores only its hash and blocks an immediate resend
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 2
- **Source** — node/tests/customerAccount.test.js:188

### MA-customerAccount-03 · /auth/otp/verify
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 196
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 3 and its assertions.
- **Expected outcome** — Locks the OTP after five wrong attempts
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 3
- **Source** — node/tests/customerAccount.test.js:196

### MA-customerAccount-04 · /auth/otp/verify
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 206
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 4 and its assertions.
- **Expected outcome** — Rejects an expired OTP
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 4
- **Source** — node/tests/customerAccount.test.js:206

### MA-customerAccount-05 · /auth/otp/verify
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 213
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 5 and its assertions.
- **Expected outcome** — Asks an unregistered number to register, once per OTP
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 5
- **Source** — node/tests/customerAccount.test.js:213

### MA-customerAccount-06 · /auth/referral/mec0102, /auth/referral/MEC0999
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 222
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 6 and its assertions.
- **Expected outcome** — Checks referral codes
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 6
- **Source** — node/tests/customerAccount.test.js:222

### MA-customerAccount-07 · /auth/register, /auth/otp/verify
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 228
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 7 and its assertions.
- **Expected outcome** — Registers first and creates the account when the OTP is verified
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 7
- **Source** — node/tests/customerAccount.test.js:228

### MA-customerAccount-08 · /auth/register, /auth/otp/verify
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 257
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 8 and its assertions.
- **Expected outcome** — Accepts 10-digit mobile and empty optional email/referralCode on register • HTTP 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 8
- **Source** — node/tests/customerAccount.test.js:257

### MA-customerAccount-09 · /auth/register, /auth/otp/verify
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 284
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 9 and its assertions.
- **Expected outcome** — Does not carry register data into a later login OTP
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 9
- **Source** — node/tests/customerAccount.test.js:284

### MA-customerAccount-10 · /auth/refresh, /me
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 294
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 10 and its assertions.
- **Expected outcome** — Rotates refresh tokens and revokes the session on late reuse • HTTP 200, 401
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 10
- **Source** — node/tests/customerAccount.test.js:294

### MA-customerAccount-11 · /auth/otp/verify, /auth/logout, /me
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 305
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 11 and its assertions.
- **Expected outcome** — Logs an existing customer in and out • HTTP 200, 401
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 11
- **Source** — node/tests/customerAccount.test.js:305

### MA-customerAccount-12 · /me
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 323
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 12 and its assertions.
- **Expected outcome** — Shows and updates the profile but never the mobile
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 13
- **Source** — node/tests/customerAccount.test.js:323

### MA-customerAccount-13 · /devices
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 336
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 13 and its assertions.
- **Expected outcome** — Registers a push token • HTTP 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 14
- **Source** — node/tests/customerAccount.test.js:336

### MA-customerAccount-14 · /devices
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 343
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 14 and its assertions.
- **Expected outcome** — Accepts a concurrent token insert only for the same session • HTTP 200, 409
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 15
- **Source** — node/tests/customerAccount.test.js:343

### MA-customerAccount-15 · /addresses
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 359
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 15 and its assertions.
- **Expected outcome** — Keeps exactly one default address and repeats safely • HTTP 422, 201, 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 16
- **Source** — node/tests/customerAccount.test.js:359

### MA-customerAccount-16 · /addresses, /default
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 378
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 16 and its assertions.
- **Expected outcome** — Validates the address and hides other customers records • HTTP 404
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 17
- **Source** — node/tests/customerAccount.test.js:378

### MA-customerAccount-17 · /me/deletion, /me
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in customerAccount.test.js at line 388
- **Steps** — From node/ run node --test tests/customerAccount.test.js. Check case 17 and its assertions.
- **Expected outcome** — Deletes the account after an OTP and removes personal data • HTTP 200, 401
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerAccount.txt • line 18
- **Source** — node/tests/customerAccount.test.js:388

### MA-emailOtp-01 · /auth/otp/
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 195
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 1 and its assertions.
- **Expected outcome** — Disables console SMS and testing codes in production before issuing or accepting an OTP • HTTP 422
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 1
- **Source** — node/tests/emailOtp.test.js:195

### MA-emailOtp-02 · /auth/register, /auth/otp/verify, /auth/otp/request
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 212
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 2 and its assertions.
- **Expected outcome** — Registers via email OTP, sends random 4-digit code to inbox, re-logins via email, and deletes via email OTP • HTTP 200, 400
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 2
- **Source** — node/tests/emailOtp.test.js:212

### MA-emailOtp-03 · /auth/register, /auth/otp/verify
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 279
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 3 and its assertions.
- **Expected outcome** — Supports Create Account with both mobile and email when channel is email • HTTP 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 3
- **Source** — node/tests/emailOtp.test.js:279

### MA-emailOtp-04 · /auth/otp/request, /auth/otp/verify
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 301
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 4 and its assertions.
- **Expected outcome** — Asks unregistered email login to register first and validates channel fields • HTTP 422, 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 4
- **Source** — node/tests/emailOtp.test.js:301

### MA-emailOtp-05 · emailOtp
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 314
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 5 and its assertions.
- **Expected outcome** — Sends OTP email over HTTPS via Resend API when MAIL_MAILER=resend
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 5
- **Source** — node/tests/emailOtp.test.js:314

### MA-emailOtp-06 · emailOtp
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 364
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 6 and its assertions.
- **Expected outcome** — Sends OTP email over HTTPS via Brevo API v3 when MAIL_MAILER=brevo
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 6
- **Source** — node/tests/emailOtp.test.js:364

### MA-emailOtp-07 · emailOtp
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 416
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 7 and its assertions.
- **Expected outcome** — Sends OTP email via Google Apps Script HTTPS webhook when MAIL_MAILER=gas
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 7
- **Source** — node/tests/emailOtp.test.js:416

### MA-emailOtp-08 · emailOtp
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 469
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 8 and its assertions.
- **Expected outcome** — Sends OTP email via Official Gmail REST API (OAuth2 HTTPS) when MAIL_MAILER=gmail_api
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 8
- **Source** — node/tests/emailOtp.test.js:469

### MA-emailOtp-09 · emailOtp
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in emailOtp.test.js at line 532
- **Steps** — From node/ run node --test tests/emailOtp.test.js. Check case 9 and its assertions.
- **Expected outcome** — Sends OTP email via EmailJS HTTPS REST API when MAIL_MAILER=emailjs
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/emailOtp.txt • line 9
- **Source** — node/tests/emailOtp.test.js:532

### MA-customerSecurityPush-01 · customerSecurityPush
**P0 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 66
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 1 and its assertions.
- **Expected outcome** — Enforces deny-by-default 401 with request id and no-store on unknown customer URLs without a token • HTTP 401
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 1
- **Source** — node/tests/customerSecurityPush.test.js:66

### MA-customerSecurityPush-02 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 74
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 2 and its assertions.
- **Expected outcome** — Replaces an unsafe request id
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 2
- **Source** — node/tests/customerSecurityPush.test.js:74

### MA-customerSecurityPush-03 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 79
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 3 and its assertions.
- **Expected outcome** — Is not limited by the shared admin limit • HTTP 401
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 3
- **Source** — node/tests/customerSecurityPush.test.js:79

### MA-customerSecurityPush-04 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 85
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 4 and its assertions.
- **Expected outcome** — Rejects broken and oversized JSON in the customer error shape • HTTP 422
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 4
- **Source** — node/tests/customerSecurityPush.test.js:85

### MA-customerSecurityPush-05 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 97
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 5 and its assertions.
- **Expected outcome** — Allows the idempotency header from browsers
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 5
- **Source** — node/tests/customerSecurityPush.test.js:97

### MA-customerSecurityPush-06 · customerSecurityPush
**P0 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 105
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 6 and its assertions.
- **Expected outcome** — Accepts only tokens issued for the customer app
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 6
- **Source** — node/tests/customerSecurityPush.test.js:105

### MA-customerSecurityPush-07 · customerSecurityPush
**P0 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 173
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 7 and its assertions.
- **Expected outcome** — Claims a welcome once on the phone registering that session
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 8
- **Source** — node/tests/customerSecurityPush.test.js:173

### MA-customerSecurityPush-08 · customerSecurityPush
**P0 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 189
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 8 and its assertions.
- **Expected outcome** — Retries a rejected welcome after backoff and stops after acceptance
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 9
- **Source** — node/tests/customerSecurityPush.test.js:189

### MA-customerSecurityPush-09 · customerSecurityPush
**P0 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 204
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 9 and its assertions.
- **Expected outcome** — Does not replay a welcome if the FCM response was lost
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 10
- **Source** — node/tests/customerSecurityPush.test.js:204

### MA-customerSecurityPush-10 · customerSecurityPush
**P0 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 213
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 10 and its assertions.
- **Expected outcome** — Includes the Flutter order number, numeric reference and notification kind
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 11
- **Source** — node/tests/customerSecurityPush.test.js:213

### MA-customerSecurityPush-11 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 226
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 11 and its assertions.
- **Expected outcome** — Uses the same destinations for phone pushes and inbox entries
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 12
- **Source** — node/tests/customerSecurityPush.test.js:226

### MA-customerSecurityPush-12 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 242
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 12 and its assertions.
- **Expected outcome** — Signs in with a signed assertion and sends string data
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 13
- **Source** — node/tests/customerSecurityPush.test.js:242

### MA-customerSecurityPush-13 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 253
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 13 and its assertions.
- **Expected outcome** — Turns off a device that is no longer registered
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 14
- **Source** — node/tests/customerSecurityPush.test.js:253

### MA-customerSecurityPush-14 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 259
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 14 and its assertions.
- **Expected outcome** — Keeps the device on other errors
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 15
- **Source** — node/tests/customerSecurityPush.test.js:259

### MA-customerSecurityPush-15 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 265
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 15 and its assertions.
- **Expected outcome** — Retries when Firebase is unavailable and gives up after three tries
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 16
- **Source** — node/tests/customerSecurityPush.test.js:265

### MA-customerSecurityPush-16 · customerSecurityPush
**P0 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 275
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 16 and its assertions.
- **Expected outcome** — Renews an expired access token once
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 17
- **Source** — node/tests/customerSecurityPush.test.js:275

### MA-customerSecurityPush-17 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 281
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 17 and its assertions.
- **Expected outcome** — Sends nothing to a blocked customer or without configuration, and never throws
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 18
- **Source** — node/tests/customerSecurityPush.test.js:281

### MA-customerSecurityPush-18 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 290
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 18 and its assertions.
- **Expected outcome** — Rejects credentials for a different project before contacting Firebase
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 19
- **Source** — node/tests/customerSecurityPush.test.js:290

### MA-customerSecurityPush-19 · customerSecurityPush
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSecurityPush.test.js at line 302
- **Steps** — From node/ run node --test tests/customerSecurityPush.test.js. Check case 19 and its assertions.
- **Expected outcome** — Supports inline FCM_SERVICE_ACCOUNT_JSON (raw JSON and base64-encoded) for Render env vars
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSecurityPush.txt • line 20
- **Source** — node/tests/customerSecurityPush.test.js:302

### MA-storefrontCartCouponApi-01 · /api/v1/storefront/home
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in storefrontCartCouponApi.test.js at line 696
- **Steps** — From node/ run node --test tests/storefrontCartCouponApi.test.js. Check case 1 and its assertions.
- **Expected outcome** — Returns live productCount on Brands/Categories and serves combined Storefront Home feed • HTTP 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/storefrontCartCouponApi.txt • line 1
- **Source** — node/tests/storefrontCartCouponApi.test.js:696

### MA-storefrontCartCouponApi-02 · /api/v1/customer/cart, /api/v1/coupons/validate, /api/v1/storefront/guest-session
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in storefrontCartCouponApi.test.js at line 719
- **Steps** — From node/ run node --test tests/storefrontCartCouponApi.test.js. Check case 2 and its assertions.
- **Expected outcome** — Requires authenticated customer for cart, wishlist & coupon validation and rejects removed guest-session route • HTTP 401, 200, 422, 201
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/storefrontCartCouponApi.txt • line 2
- **Source** — node/tests/storefrontCartCouponApi.test.js:719

### MA-storefrontCartCouponApi-03 · /api/v1/admin/coupons
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in storefrontCartCouponApi.test.js at line 828
- **Steps** — From node/ run node --test tests/storefrontCartCouponApi.test.js. Check case 3 and its assertions.
- **Expected outcome** — Supports Admin Coupons CRUD with duplicate-code guard & soft delete • HTTP 201, 409, 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/storefrontCartCouponApi.txt • line 3
- **Source** — node/tests/storefrontCartCouponApi.test.js:828

### MA-orderInvoiceApi-01 · /api/v1/customer/cart/items, /api/v1/customer/checkout/quote, /api/v1/customer/orders
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in orderInvoiceApi.test.js at line 560
- **Steps** — From node/ run node --test tests/orderInvoiceApi.test.js. Check case 1 and its assertions.
- **Expected outcome** — Completes ONLINE checkout quote -> place order -> payment verify -> intra-state CGST+SGST invoice & public tracking • HTTP 200, 201, 400
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/orderInvoiceApi.txt • line 1
- **Source** — node/tests/orderInvoiceApi.test.js:560

### MA-orderInvoiceApi-02 · /api/v1/customer/cart/items, /api/v1/customer/orders
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in orderInvoiceApi.test.js at line 662
- **Steps** — From node/ run node --test tests/orderInvoiceApi.test.js. Check case 2 and its assertions.
- **Expected outcome** — Places COD order (inter-state IGST), allows admin shipping & delivery, and restores stock/coupon on customer cancel • HTTP 201, 200, 409
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/orderInvoiceApi.txt • line 2
- **Source** — node/tests/orderInvoiceApi.test.js:662

### MA-orderInvoiceApi-03 · /api/v1/customer/cart/items, /api/v1/customer/orders
**P0 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in orderInvoiceApi.test.js at line 733
- **Steps** — From node/ run node --test tests/orderInvoiceApi.test.js. Check case 3 and its assertions.
- **Expected outcome** — Supports payment retry and signed Razorpay payment.captured webhook • HTTP 201, 200, 400
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/orderInvoiceApi.txt • line 3
- **Source** — node/tests/orderInvoiceApi.test.js:733

### MA-customerDbBusy-01 · customerDbBusy
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerDbBusy.test.js at line 14
- **Steps** — From node/ run node --test tests/customerDbBusy.test.js. Check case 1 and its assertions.
- **Expected outcome** — IsDbBusyError detects Prisma pool / transaction busy errors
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerDbBusy.txt • line 1
- **Source** — node/tests/customerDbBusy.test.js:14

### MA-customerDbBusy-02 · /orders
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerDbBusy.test.js at line 24
- **Steps** — From node/ run node --test tests/customerDbBusy.test.js. Check case 2 and its assertions.
- **Expected outcome** — Busy database answers 503 SERVICE_BUSY with Retry-After instead of 500 • HTTP 503
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerDbBusy.txt • line 2
- **Source** — node/tests/customerDbBusy.test.js:24

### MA-customerDbBusy-03 · /x
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerDbBusy.test.js at line 38
- **Steps** — From node/ run node --test tests/customerDbBusy.test.js. Check case 3 and its assertions.
- **Expected outcome** — Other unknown errors still answer 500 INTERNAL_ERROR • HTTP 500
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerDbBusy.txt • line 3
- **Source** — node/tests/customerDbBusy.test.js:38

### MA-customerSwagger-01 · customerSwagger
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSwagger.test.js at line 41
- **Steps** — From node/ run node --test tests/customerSwagger.test.js. Check case 1 and its assertions.
- **Expected outcome** — Describes exactly the routes of the customer router
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSwagger.txt • line 1
- **Source** — node/tests/customerSwagger.test.js:41

### MA-customerSwagger-02 · /addresses
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSwagger.test.js at line 49
- **Steps** — From node/ run node --test tests/customerSwagger.test.js. Check case 2 and its assertions.
- **Expected outcome** — Takes request fields from the validators
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSwagger.txt • line 2
- **Source** — node/tests/customerSwagger.test.js:49

### MA-customerSwagger-03 · customerSwagger
**P1 · Local contract / service · Pass**

- **Preconditions & data** — Test fixtures in customerSwagger.test.js at line 55
- **Steps** — From node/ run node --test tests/customerSwagger.test.js. Check case 3 and its assertions.
- **Expected outcome** — Serves the page and the JSON outside production • HTTP 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/customerSwagger.txt • line 3
- **Source** — node/tests/customerSwagger.test.js:55

### MA-401-001 · POST /api/v1/customer/auth/logout
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 1
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-002 · GET /api/v1/customer/me
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 2
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-003 · PATCH /api/v1/customer/me
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 3
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-004 · POST /api/v1/customer/me/deletion
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 4
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-005 · PUT /api/v1/customer/devices
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 5
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-006 · GET /api/v1/customer/addresses
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 6
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-007 · POST /api/v1/customer/addresses
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 7
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-008 · PUT /api/v1/customer/addresses/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 8
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-009 · DELETE /api/v1/customer/addresses/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 9
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-010 · POST /api/v1/customer/addresses/1/default
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 10
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-011 · GET /api/v1/customer/cart
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 11
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-012 · POST /api/v1/customer/cart/items
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 12
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-013 · PATCH /api/v1/customer/cart/items/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 13
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-014 · DELETE /api/v1/customer/cart/items/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 14
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-015 · DELETE /api/v1/customer/cart
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 15
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-016 · POST /api/v1/customer/cart/validate-coupon
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 16
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-017 · GET /api/v1/customer/wishlist
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 17
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-018 · POST /api/v1/customer/wishlist/items
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 18
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-019 · DELETE /api/v1/customer/wishlist/items/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 19
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-020 · DELETE /api/v1/customer/wishlist
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 20
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-021 · POST /api/v1/customer/checkout/quote
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 21
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-022 · POST /api/v1/customer/orders
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 22
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-023 · POST /api/v1/customer/orders/1/payment
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 23
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-024 · POST /api/v1/customer/orders/1/verify-payment
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 24
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-025 · GET /api/v1/customer/orders
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 25
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-026 · GET /api/v1/customer/orders/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 26
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-027 · POST /api/v1/customer/orders/1/cancel
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 27
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-028 · GET /api/v1/customer/orders/1/invoice
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 28
- **Source** — node/tests/apiMatrixAndRbac.test.js

### MA-401-029 · GET /api/v1/customer/orders/1/invoice/html
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 29
- **Source** — node/tests/apiMatrixAndRbac.test.js
