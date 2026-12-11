# Vels Agro App – Production-ல வரக்கூடிய Issues (235)

App live ஆன பிறகு நமக்கு வரக்கூடிய பிரச்சனைகள் இதுல இருக்கு. ஒவ்வொரு item-லயும் இருக்கிறது: என்ன நடக்கும், இப்போ என்ன நிலைமை.

**Status:**
- ✅ = Test பண்ணியாச்சு / fix பண்ணியாச்சு (security probe 126, race scenarios 203, 1000-user load test, unit 539, integration 18)
- ⚠️ = பாதி தான் / நீங்க check பண்ணணும் / config-ஐ பொறுத்தது
- ❌ = இன்னும் பண்ணல / test பண்ணல

> எல்லா test-ம் local server + test DB-ல ஓடினது. Live Render production-ல load test பண்ணல.

---

## A. Stock & Inventory (20)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 1 | 1 stock, 3 பேர் ஒரே நேரத்துல buy | ஒருத்தருக்கு மட்டும் order, stock 0 | ✅ |
| 2 | 1 stock, 25 பேர் ஒரே நேரத்துல | 1 order, 24 பேருக்கு OUT_OF_STOCK | ✅ |
| 3 | Stock negative-க்கு போறது | Conditional decrement, negative ஆகாது | ✅ |
| 4 | 5 stock, 6 பேர் qty 2 | 2 orders, stock 1 | ✅ |
| 5 | 2-item cart-ல ஒரு item தீர்ந்தா | Full rollback, மத்த item stock குறையாது | ✅ |
| 6 | Cart A+B, B+A deadlock | Lock order fix, எல்லாருக்கும் order போகுது | ✅ Fixed |
| 7 | Cancel பண்ணும்போதே மத்தவங்க buy | பழைய bug-ல stock தப்பா ஆச்சு, இப்போ atomic increment | ✅ Fixed |
| 8 | Admin stock குறைக்கும்போதே customer order | Stock negative ஆகாது, ledger சரி | ✅ |
| 9 | Admin 5 பேர் ஒரே நேரத்துல stock adjust | Row lock, சரியான count | ✅ |
| 10 | Unpaid online order stock-ஐ எப்பவுமே block பண்றது | 15+5 நிமிஷத்துல auto-cancel, stock திரும்ப வருது | ✅ Fixed |
| 11 | Return RECEIVED 4 தடவை click | Stock ஒரு தடவை மட்டும் திரும்ப வருது | ✅ |
| 12 | Cart-ல add பண்ண பிறகு stock குறைஞ்சது | Checkout-ல refuse, stock தொடப்படல | ✅ |
| 13 | Admin product edit form-ல stock field type பண்ணி save | அந்த நேரத்துல நடந்த orders-ஐ overwrite பண்ணலாம் | ⚠️ Admin "adjust stock" மட்டும் use பண்ணணும் |
| 14 | Offline shop sale-ஐ app stock-ல குறைக்க மறந்தா | App-ல இல்லாத stock-ஐ விக்கும் | ⚠️ Process |
| 15 | Low stock alert admin-க்கு போகுதா | `lowStockThreshold` இருக்கு, admin notify இல்ல | ❌ |
| 16 | "Notify me when in stock" alert | API இருக்கு, real push test பண்ணல | ⚠️ |
| 17 | Stock movement ledger match ஆகுதா | Test-ல எல்லா product-லயும் match ஆகுது | ✅ |
| 18 | Max per order மீறுறது | LIMIT_REACHED, parallel add-லயும் cap மீறல | ✅ |
| 19 | Bulk stock import (Excel) | Feature இல்ல | ❌ |
| 20 | Warehouse / multiple location stock | Single stock மட்டும் | ❌ (தேவைப்பட்டா) |

## B. Orders & Checkout (20)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 21 | "Place order" 5 தடவை tap | 1 order மட்டும் | ✅ Fixed |
| 22 | ஒரே user 2 phones-ல ஒரே நேரத்துல order | 1 order மட்டும் | ✅ Fixed |
| 23 | Network போய் app அதே request-ஐ retry பண்றது | Idempotency-Key-ல அதே order replay ஆகுது | ✅ (app key அனுப்பணும்) |
| 24 | Flutter app Idempotency-Key அனுப்பலனா | Customer lock இருக்கிறதால double order வராது, ஆனா replay இல்ல | ⚠️ Teammate-கிட்ட சொல்லணும் |
| 25 | Quote-க்கு அப்புறம் price மாறினது | 409 QUOTE_CHANGED | ✅ |
| 26 | Product off / delete ஆனது checkout நடுவுல | Refuse, stock தொடப்படல | ✅ |
| 27 | Empty cart-ல order | 409 CART_EMPTY | ✅ |
| 28 | அடுத்தவர் address-க்கு order | 404 | ✅ |
| 29 | Delete பண்ண address-க்கு order | 404 | ✅ |
| 30 | ஒரே order-ஐ 5 தடவை cancel | 1 success, stock ஒரு தடவை | ✅ Fixed |
| 31 | Delivered order cancel | 409 | ✅ |
| 32 | Courier pickup ஆன பிறகு cancel | 409 | ⚠️ Logic இருக்கு, live Shiprocket-ல test பண்ணல |
| 33 | Order number duplicate | Random 10 hex, chance ரொம்ப குறைவு + unique key | ✅ |
| 34 | Order number-ல month UTC-ல இருக்கு | India நேரம் 1-ஆம் தேதி காலை 5:30 வரை பழைய மாசம் வரும் | ⚠️ Minor |
| 35 | Order total = items − discount + shipping | DB check pass | ✅ |
| 36 | Total negative ஆகுறது | Pass, ≥ 0 | ✅ |
| 37 | Client price / grandTotal அனுப்பி மாத்துறது | 422 reject | ✅ |
| 38 | Order history 1000+ orders இருக்கும்போது | Pagination இருக்கு, index இருக்கு | ✅ |
| 39 | Order search (q) slow | Small data-ல சரி, லட்சம் orders-க்கு test பண்ணல | ⚠️ |
| 40 | Partial cancel (ஒரு item மட்டும்) | Feature இல்ல, whole order cancel மட்டும் | ❌ (தேவைப்பட்டா) |

## C. Online Payment – Razorpay (22)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 41 | Verify payment 5 தடவை | 1 invoice, PLACED ஒரு தடவை | ✅ |
| 42 | App verify + webhook ஒரே நேரத்துல | 1 invoice | ✅ |
| 43 | அதே webhook 6 தடவை வர்றது | 1 invoice | ✅ |
| 44 | Fake signature | 400 PAYMENT_FAILED | ✅ |
| 45 | வேற order-ஓட valid signature | Refuse | ✅ |
| 46 | Webhook fake signature | Reject | ✅ |
| 47 | 15 நிமிஷம் கழிச்சு verify | 409 PAYMENT_LATE | ✅ |
| 48 | Cancel + pay ஒரே நேரத்துல | Valid ending, பணம் காணாம போகாது | ✅ Fixed |
| 49 | Cancel பண்ண பிறகு பணம் வர்றது | Invoice இல்ல, REFUNDED + "refund required" | ✅ Fixed |
| 50 | Expire ஆன பிறகு பணம் வர்றது | Same, refund flag | ✅ Fixed |
| 51 | Capture-க்கு அப்புறம் "payment.failed" webhook | PAID மாறாது | ✅ |
| 52 | Refund உண்மையா Razorpay-க்கு போகுதா | இல்ல, flag மட்டும். Admin கையால refund பண்ணணும் | ❌ Auto refund API இல்ல |
| 53 | "Refund required" payments-ஐ admin பாக்குறது | Admin panel-ல list / filter இல்ல | ❌ Admin UI-ல வேணும் |
| 54 | Razorpay webhook URL dashboard-ல set பண்ணலனா | App close ஆனா order PAYMENT_PENDING-ல நின்னு expire ஆகும், பணம் போயிருக்கும் | ⚠️ Razorpay dashboard check |
| 55 | `RAZORPAY_WEBHOOK_SECRET` Render-ல இல்லனா | எல்லா webhook-ம் reject | ⚠️ Env check |
| 56 | Live key-க்கு பதிலா test key | பணம் வராது | ⚠️ Go-live checklist |
| 57 | Razorpay down | Order create fail, user-க்கு error | ⚠️ PROVIDER_DOWN message |
| 58 | Payment retry (அதே order-க்கு மறுபடி pay) | API இருக்கு | ⚠️ Real Razorpay-ல test பண்ணல |
| 59 | UPI pending (பல நிமிஷம் கழிச்சு success) | Grace 5 நிமிஷம், அதுக்கு மேல ஆனா refund flag | ⚠️ Grace போதுமா பாக்கணும் |
| 60 | Amount mismatch (Razorpay amount ≠ order total) | Webhook amount check பண்றதில்ல | ⚠️ Check பண்ணலாம் |
| 61 | Settlement reconciliation | Report இல்ல | ❌ |
| 62 | Real Razorpay live end-to-end test | பண்ணல | ❌ |

## D. COD (8)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 63 | COD இல்லாத product-க்கு COD | 422 | ✅ |
| 64 | Fake COD orders (வாங்காம விடுறது) | Limit இல்ல | ⚠️ COD limit / OTP confirm யோசிக்கலாம் |
| 65 | COD fee | இப்போ 0 | ⚠️ Business decide |
| 66 | COD max amount limit | இல்ல | ⚠️ |
| 67 | COD collected status update | Admin மூலமா | ⚠️ Admin UI |
| 68 | COD RTO (return to origin) cost | Track பண்றதில்ல | ❌ |
| 69 | ஒரே customer பல COD orders refuse பண்றது | Block logic இல்ல | ❌ |
| 70 | COD-க்கு invoice timing | Place order-லயே invoice | ✅ |

## E. Coupons (14)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 71 | Limit 1 coupon, 5 பேர் ஒரே நேரத்துல | 1 பேருக்கு மட்டும் | ✅ |
| 72 | Limit 3, 10 பேர் | 3 பேர் | ✅ |
| 73 | Per customer limit | 2வது தடவை refuse | ✅ |
| 74 | Cancel ஆனா coupon திரும்ப வருது | ✅ | ✅ |
| 75 | Expired / not started / inactive | 422 | ✅ |
| 76 | Min order not met | 422 | ✅ |
| 77 | Flat discount order-ஐ விட அதிகம் | Total ≥ 0 | ✅ |
| 78 | Percent cap | Max discount respect ஆகுது | ✅ |
| 79 | Quote-க்கும் pay-க்கும் நடுவுல coupon off | Refuse | ✅ |
| 80 | Coupon code brute force (guess பண்றது) | Rate limit இருக்கு | ⚠️ Validate-coupon limit check |
| 81 | Coupon social media-ல leak | Usage limit தான் protection | ⚠️ Total limit வைக்கணும் |
| 82 | Free shipping coupon | Quote-ல shipping 0 | ✅ (unit test) |
| 83 | Return பண்ணா coupon share refund-ல கழியுது | Refund = paid share | ✅ |
| 84 | Admin Free Shipping coupon UI | Backend ready, admin UI நீங்க பண்ணணும் | ❌ (நாளைக்கு plan) |

## F. Shipping / Shiprocket (16)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 85 | Shiprocket live AWB generate | Test பண்ணல | ❌ |
| 86 | Shiprocket cancel API | Code இருக்கு, live test இல்ல | ❌ |
| 87 | Shiprocket token expire | Refresh logic இருக்கு | ⚠️ Live check |
| 88 | Shiprocket down | Delivery check fail ஆனா fallback? | ⚠️ |
| 89 | Pincode serviceable இல்ல | App-ல message | ✅ (live Render check pass) |
| 90 | Courier webhook token இல்லாம | 400/401 | ✅ |
| 91 | Courier webhook duplicate | Idempotent-ஆ இருக்கணும் | ⚠️ Test பண்ணல |
| 92 | Webhook status order தப்பா வர்றது (DELIVERED முன்னாடி வருது) | Backward move check | ⚠️ |
| 93 | Shipping weight தப்பு | Default 1 kg | ⚠️ Product weight fill பண்ணணும் |
| 94 | Heavy parts shipping cost அதிகம் | Rate table check | ⚠️ |
| 95 | Wrong address-ல delivery fail (NDR) | Handle பண்றதில்ல | ❌ |
| 96 | RTO stock திரும்ப வர்றது | Auto இல்ல | ❌ |
| 97 | Tracking page 404 | AWB இல்லனா | ⚠️ |
| 98 | Delivery estimate தப்பு | TN 2 days / மத்தது 5 days fixed | ⚠️ |
| 99 | Shiprocket wallet balance zero | Booking fail | ⚠️ Alert இல்ல |
| 100 | Pickup address மாறினது | Shiprocket dashboard-ல | ⚠️ Process |

## G. Returns & Refunds (12)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 101 | Return 5 தடவை tap | 1 return | ✅ |
| 102 | Cancel return 5 தடவை | 1 success | ✅ |
| 103 | Undelivered order return | 409 | ✅ |
| 104 | 7 நாள் கழிச்சு return | 409 | ✅ |
| 105 | Bought-ஐ விட அதிக qty | 422 | ✅ |
| 106 | Non-returnable product | 409 | ✅ |
| 107 | அடுத்தவர் order return | 404 | ✅ |
| 108 | Return spam | 429 | ✅ |
| 109 | Refund amount | Paid share (coupon கழிச்சு) | ✅ |
| 110 | Refund பணம் உண்மையா அனுப்புறது | Admin கையால, reference save | ⚠️ |
| 111 | Return photo upload | இல்ல | ❌ (app கேட்டா) |
| 112 | Return pickup Shiprocket-ல book | Auto இல்ல | ❌ |

## H. Login / OTP / Session (18)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 113 | OTP flood (SMS bill ஏறுறது) | 429 | ✅ |
| 114 | OTP guessing | Lock / 429 | ✅ |
| 115 | ஒரே OTP 5 தடவை submit | 1 login | ✅ |
| 116 | Refresh token 5 தடவை | 1 new token | ✅ |
| 117 | திருடின பழைய refresh token | 30 sec-க்கு அப்புறம் 401 + session kill | ✅ |
| 118 | Logout-க்கு அப்புறம் token | 401 | ✅ |
| 119 | All devices logout | மத்த phone kicked | ✅ |
| 120 | Blocked customer | 403 | ✅ |
| 121 | Expired / fake / alg:none token | 401 | ✅ |
| 122 | Production-ல `DEV_DEFAULT_OTP` / console SMS | எல்லாருக்கும் 1234 வேலை செய்யும் = பெரிய hole | ⚠️ Render env check கட்டாயம் |
| 123 | SMS provider down | Login முடியாது | ⚠️ Email fallback இருக்கு |
| 124 | SMS DLT template approve ஆகல | SMS போகாது | ⚠️ |
| 125 | Mobile number மாத்துறது | Flow check | ⚠️ |
| 126 | Account delete | API இருக்கு | ⚠️ App-ல test |
| 127 | JWT secret leak | எல்லா token-ம் forge ஆகும் | ⚠️ Secret rotate plan |
| 128 | Session table பெருசாகுறது | பழைய sessions clean job இல்ல | ❌ |
| 129 | OTP table பெருசாகுறது | Clean job இல்ல | ❌ |
| 130 | Single user 50 devices | Limit இல்ல | ⚠️ |

## I. Security (26)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 131 | Token இல்லாம private API | 401 | ✅ |
| 132 | IDOR (அடுத்தவர் order / address / return) | 404 | ✅ |
| 133 | SQL injection | 65 payloads, 0 leak | ✅ |
| 134 | XSS in invoice HTML | escapeHtml | ✅ |
| 135 | Mass assignment (status, price) | 422 | ✅ |
| 136 | 2 MB body | Refuse | ✅ |
| 137 | Stack trace leak | இல்ல | ✅ |
| 138 | Secret / OTP leak in /me | இல்ல | ✅ |
| 139 | Reviews-ல mobile / email leak | இல்ல | ✅ |
| 140 | Helmet headers | இருக்கு | ✅ |
| 141 | CORS unknown site | Block | ✅ |
| 142 | Customer token-ல admin API | 401 | ✅ |
| 143 | Admin password weak / no 2FA | Admin login protection | ⚠️ 2FA இல்ல |
| 144 | Admin panel brute force | Login limiter | ⚠️ Check |
| 145 | `.env` git-ல commit | Secrets leak | ⚠️ .gitignore check |
| 146 | Swagger production-ல public | API list எல்லாருக்கும் தெரியும் | ⚠️ Decide |
| 147 | Dependency vulnerabilities | `npm audit` ஓட்டல | ❌ |
| 148 | DDoS (பெரிய attack) | Rate limit மட்டும், Cloudflare இல்ல | ⚠️ |
| 149 | Rate limit memory-ல இருக்கு | Restart-ல reset, பல instances-ல தனித்தனி | ⚠️ Redis store |
| 150 | CGNAT users block | Catalogue limit 3000 | ✅ Fixed |
| 151 | Image upload-ல malware / huge file | 10 MB limit, mime check | ⚠️ Review |
| 152 | Admin audit log | இருக்கு | ✅ |
| 153 | DB backup encrypt / secure | Backups folder-ல plain SQL | ⚠️ |
| 154 | Production DB public internet-ல open | Hosting-ஐ பொறுத்தது | ⚠️ Check |
| 155 | Logs-ல personal data | Request bodies log பண்றதில்ல | ✅ |
| 156 | App APK reverse engineer பண்ணி API keys எடுக்குறது | App-ல secrets வைக்கக்கூடாது | ⚠️ Teammate check |

## J. Performance / Load (20)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 157 | 1000 users சாதாரண pace | 0 errors | ✅ (local) |
| 158 | 1000 users spike (sale notification) | 0 errors, 870 req/s | ✅ (local) |
| 159 | DB pool full | 503 SERVICE_BUSY + Retry-After | ✅ Fixed |
| 160 | Render free / small instance | Local-ஐ விட slow | ⚠️ Render-ல test பண்ணல |
| 161 | Render free tier sleep (cold start 30–60 s) | முதல் user-க்கு app hang ஆகும் | ⚠️ Paid plan / ping |
| 162 | Hosted MySQL max_connections குறைவு | Pool size × instances மீறினா errors | ⚠️ `DB_POOL_SIZE` set |
| 163 | Images DB-ல (MediumBlob) இருக்கு | DB load, slow images | ⚠️ CDN / storage-க்கு மாத்தலாம் |
| 164 | Product image cache header | Banner-க்கு இருக்கு, product image check | ⚠️ |
| 165 | Catalogue cache 30 s | Admin edit 30 sec late-ஆ தெரியும் | ⚠️ Known |
| 166 | Cache பல instances-ல தனித்தனி | Instance-க்கு instance சின்ன வித்தியாசம் | ⚠️ Known |
| 167 | 10,000+ products-ல search | Test பண்ணல | ⚠️ |
| 168 | Home API heavy | Cache + single flight | ✅ |
| 169 | Slow query log | Monitor இல்ல | ❌ |
| 170 | Node memory leak | Long run test இல்ல | ⚠️ |
| 171 | Shiprocket slow response API-ஐ slow பண்றது | Timeout check | ⚠️ |
| 172 | FCM push slow | Fire-and-forget | ✅ |
| 173 | Big order history response size | Pagination | ✅ |
| 174 | Swagger docs load | சரி | ✅ |
| 175 | Auto-scaling | Render plan-ஐ பொறுத்தது | ⚠️ |
| 176 | Load test on live | Approval இல்லாம பண்ணல | ❌ |

## K. Database / Data (16)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 177 | Local MariaDB, production MySQL 8 | சில behaviour வித்தியாசம் | ⚠️ MySQL 8-ல ஒரு தடவை test பண்ணணும் |
| 178 | Daily automatic backup | Manual backups மட்டும் | ❌ |
| 179 | Backup restore test | பண்ணல | ❌ |
| 180 | Migration deploy-ல fail | autoMigrate, rollback plan இல்ல | ⚠️ |
| 181 | Migration-க்கு முன் backup | Manual | ⚠️ |
| 182 | Timezone (DB UTC, India IST) | Report தேதிகள் 5:30 மணி நேரம் shift ஆகலாம் | ⚠️ |
| 183 | Soft delete பண்ண product பழைய orders-ல | Snapshot name / price இருக்கு | ✅ |
| 184 | Customer delete பண்ணா orders | Check | ⚠️ |
| 185 | Duplicate cart rows | இல்ல | ✅ |
| 186 | 2 default addresses | இல்ல | ✅ |
| 187 | Rating count தப்பு | Fix பண்ணியாச்சு | ✅ Fixed |
| 188 | Helpful count ≠ votes | Match ஆகுது | ✅ |
| 189 | Notifications table பெருசாகுறது | Cleanup இல்ல | ❌ |
| 190 | Audit / stock movement table வளர்றது | Archive plan இல்ல | ⚠️ |
| 191 | Disk full (blobs) | Images DB-ல இருக்கிறதால வேகமா நிறையும் | ⚠️ |
| 192 | Data export (GST filing, accounts) | Report இல்ல | ❌ |

## L. Mobile App Side (18)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 193 | Slow 2G / 3G network | Timeout-க்கு அப்புறம் double submit | ✅ Backend safe (key / lock) |
| 194 | App 503 handle பண்றதில்ல | User-க்கு "error" மட்டும் தெரியும் | ⚠️ Retry-After handle பண்ணணும் |
| 195 | App 409 QUOTE_CHANGED handle | Quote refresh பண்ணணும் | ⚠️ Teammate |
| 196 | App 429 handle | "Try later" message | ⚠️ |
| 197 | Token expire ஆனா auto refresh | App logic | ⚠️ |
| 198 | பழைய app version (force update) | app-config-ல version இருக்கு | ⚠️ App use பண்ணணும் |
| 199 | API change பழைய app-ஐ உடைக்குறது | Versioning `/api/v1` | ⚠️ Fields remove பண்ணக்கூடாது |
| 200 | Offline mode | Cache இல்ல | ⚠️ |
| 201 | Image load slow | Thumbnails இல்ல | ⚠️ |
| 202 | Razorpay SDK callback வராம app close | Webhook + expiry handle பண்ணும் | ✅ (webhook set பண்ணா) |
| 203 | Push notification real device | Test பண்ணல | ❌ |
| 204 | FCM token மாறுறது | Devices API இருக்கு | ⚠️ |
| 205 | iOS build | Plan? | ⚠️ |
| 206 | Play Store privacy policy / data safety form | தேவை | ⚠️ |
| 207 | Play Store account deletion URL | API இருக்கு, web page வேணும் | ⚠️ |
| 208 | Deep links (notification click → order) | referenceId அனுப்புறோம் | ⚠️ App |
| 209 | Tamil / English text | App side | ⚠️ |
| 210 | Crash reporting (Crashlytics) | App side | ⚠️ |

## M. Notifications (6)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 211 | FCM service account file Render-ல இல்லனா | Push போகாது, stored notification மட்டும் | ⚠️ |
| 212 | Push fail ஆனா API slow ஆகுதா | இல்ல, fire-and-forget | ✅ |
| 213 | Notification spam | Preferences இருக்கு | ✅ |
| 214 | Order status SMS | இல்ல | ❌ (தேவைப்பட்டா) |
| 215 | Email invoice | Check | ⚠️ |
| 216 | Expiry cancel notification | Send ஆகுது | ✅ |

## N. Admin Panel / Operations (12)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 217 | Product form new fields (discount, max per order, unit, highlights, warranty, deal, COD) | Backend ready | ❌ Admin UI pending |
| 218 | Returns screen | API ready | ❌ Admin UI pending |
| 219 | Machine models screen | API ready | ❌ Admin UI pending |
| 220 | Reviews moderation screen | API ready | ❌ Admin UI pending |
| 221 | "Refund required" / EXPIRED payments list | இல்ல | ❌ |
| 222 | Admin 2 பேர் ஒரே product edit | Last save wins | ⚠️ |
| 223 | Wrong role permissions | Seeded roles | ⚠️ Review |
| 224 | Daily order report / sales dashboard | Check | ⚠️ |

## O. Hosting / Deploy (8)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| 225 | Render deploy-ல downtime | Restart-ல சில requests fail | ⚠️ |
| 226 | Env variables மிஸ் (Razorpay, Shiprocket, FCM, JWT) | Feature fail | ⚠️ Go-live checklist |
| 227 | Health check / uptime monitor | `/health` இருக்கு, monitor இல்ல | ⚠️ UptimeRobot |
| 228 | Error alerts (Sentry) | இல்ல | ❌ |
| 229 | Logs retention | Render default | ⚠️ |
| 230 | Domain / SSL / API URL மாறுறது | App-ல hardcode ஆனா update வேணும் | ⚠️ |

## P. Legal / GST / Business (5 – bonus)

| # | Issue | என்ன நடக்கும் | Status |
|---|---|---|---|
| B1 | GST invoice number sequence (gap இல்லாம) | Format check | ⚠️ CA-கிட்ட confirm |
| B2 | Seller GSTIN default value | Dealership table fill பண்ணலனா fallback GSTIN வரும் | ⚠️ Fill பண்ணணும் |
| B3 | B2B GSTIN validation | Format மட்டும் | ⚠️ |
| B4 | Return / refund policy page | App + website-ல வேணும் | ⚠️ |
| B5 | Price display (incl. GST) | Tax included | ✅ |

---

## Summary

| Status | Count (தோராயமா) |
|---|---|
| ✅ Tested / Fixed | 106 |
| ⚠️ Check / Config / Partial | 95 |
| ❌ Not done | 34 |
| **Total** | **235** |

### Go-live-க்கு முன்னாடி கண்டிப்பா பண்ண வேண்டியது (Top 10)

1. #122: Render env-ல `DEV_DEFAULT_OTP` இருக்கக்கூடாது, `SMS_PROVIDER` real-ஆ இருக்கணும்.
2. #54, #55: Razorpay webhook URL + secret set பண்ணணும்.
3. #85, #86: Shiprocket live AWB / cancel ஒரு தடவை test பண்ணணும்.
4. #178, #179: Daily DB backup + ஒரு restore test.
5. #53, #221: Admin-ல "refund required" payments list.
6. #217–#220: Admin panel screens.
7. #194–#197: App 503 / 409 / 429 / token refresh handling.
8. #177: MySQL 8-ல ஒரு full test.
9. #161, #162: Render plan + `DB_POOL_SIZE`.
10. #203: FCM real device test.
