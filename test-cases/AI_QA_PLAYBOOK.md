# Universal Multi-AI "Human-Style" QA Testing Playbook (`AI_QA_PLAYBOOK.md`)

> **Purpose:** This project is tested across **multiple AI tools** (Antigravity, Claude Code, Codex CLI, Cursor, Windsurf, etc.). Whenever one AI tool hits a token/quota limit, the user switches to another AI tool.
> **Rule #1 for EVERY AI Agent:** Read **this file (`AI_QA_PLAYBOOK.md`)** and **[QA_PROGRESS_TRACKER.md](./QA_PROGRESS_TRACKER.md)** FIRST before running a single command or browser click. Never repeat already-`PASS` checkpoints unless code changed or a blocker invalidated them.

---

## 1. Quick-Start Bootstrap for Any New AI Session (Takes 30 Seconds)

When the user asks you to start or resume testing:
0. **MANDATORY LIVE DEPLOY GATE (Check Previous Pushed Fixes First):** Check **"Pending Live Render Verification (Since Last Push)"** in [QA_PROGRESS_TRACKER.md](./QA_PROGRESS_TRACKER.md). If the user confirms they pushed the previous commits (`git push origin main`), you **MUST FIRST check the live production URLs** (`https://vels-agro-1.onrender.com/` + `https://vels-agro.onrender.com/`) using **Section 2 Safe Live Rules** (3-Layer visual + DevTools + screenshot proof, NO brute-force lockouts/floods/destructive mutations) to confirm those previously pushed fixes actually deployed and work in production **BEFORE** moving on to the next localhost bug fix or test batch!
1. Open [QA_PROGRESS_TRACKER.md](./QA_PROGRESS_TRACKER.md) and read the **Current Handoff Snapshot** table at the top to find the exact **`Next Resume Batch / Case ID`**.
2. Open the target suite file (`01` through `07` listed in [00-README-master-index.md](./00-README-master-index.md)).
3. Pick **1–2 small batches** (around 10–25 cases per batch) so you can finish cleanly, clean up temp DB records, and update `QA_PROGRESS_TRACKER.md` **before** your context/token window runs low.
4. Confirm whether the target is **Local** (`http://localhost:5173` + `http://localhost:5000`) or **Live Production** (`https://vels-agro-1.onrender.com` / `https://vels-agro.onrender.com`) and strictly obey **Section 2**.

---

## 2. Environment Safety Rules (Local vs Live Production)

| Rule | Local (`localhost:5173` & `localhost:5000`) | Live Production (`*.onrender.com`) |
|---|---|---|
| **Allowed Scope** | **ALL 460 cases** (`01`–`07`), brute-force lockout (`429`), rate limits, stress/concurrency, create/edit/delete | **Read-Only Smoke + 1 clean disposable `QA-*` roundtrip** ONLY if user explicitly requests live testing |
| **Forbidden Actions** | Never commit test `.env` edits or leave broken `QA-*` DB rows behind | **NEVER** trigger brute-force lockouts on real admin accounts, OTP SMS/email quota floods, high-concurrency DoS, or modify/delete seeded production data |
| **Credentials** | Read local `.env` / ask user if needed; NEVER copy live passwords or API keys into `.md` tracker logs | Prompt user or use session provided by user; never commit tokens to git |
| **Temp Data Naming** | Always prefix disposable test items with `QA-` or timestamp (e.g., `QA Brand 1700...`, `QACOUPON...`) and **delete them before finishing your batch** | Same `QA-*` prefix, verify deletion (`!includes(name)`) immediately |

---

## 3. The "Human QA Tester" 3-Layer Verification Method

Do **NOT** just look for HTTP `200` or click buttons blindly. Execute every UI/E2E test batch through **all 3 human layers**:

### Layer A — Visual & UX Inspection ("Human Eyes")
- Test at **Desktop (`1366×820`)** and **Mobile (`390×844`)**, plus **Light & Dark theme** (`<html data-theme="dark">`).
- Whenever opening a key view, modal, drawer, list view, or invoice preview, capture a screenshot (or inspect computed rects) and check:
  - Header/title/close `×` button fully visible (not clipped above viewport)
  - Zero horizontal page overflow (`document.documentElement.scrollWidth <= window.innerWidth + 2`)
  - No broken images (`img.complete && img.naturalWidth > 0`)
  - No overlapping cards, misaligned table headers, or invisible custom toggle checkboxes (e.g., click visible `.promo-switch` / `<label>` instead of hidden `0×0` checkbox inputs)
  - Real human interactions: slow scroll to bottom of long pages, test cancel/close `×`, use browser Back/Forward, paste long text, test empty/invalid forms (`sellingPrice > mrp`, non-square logos, non-`1200×400` banners).

### Layer B — Browser DevTools & API Telemetry ("DevTools Ear")
Attach passive listeners before interacting (whether using Playwright or browser automation):
- **Uncaught JS Errors:** `page.on('pageerror', ...)` — MUST be `0`.
- **Console Errors:** `page.on('console', msg => msg.type() === 'error')` — MUST be `0` (ignore nothing unless explicitly expected by a negative test like verifying UI handles a simulated `400`/`409`/`422`).
- **Unexpected Server 5xx:** Every `response.status() >= 500` during normal flows is an automatic **FAIL** (except explicit negative provider-down/health-503 simulations in `07`).
- **Latency Check:** Flag any standard read/list API taking `> 3000ms` as a performance warning in `QA_PROGRESS_TRACKER.md`.

### Layer C — Real Persistence & Downstream Proof ("F5 + DB Proof")
- Showing a green `"Saved!"` toast is **NOT** enough to mark a case `PASS`:
  1. Trigger a full **`page.reload()` (`F5`)** and verify the created/edited record still renders from MySQL/API.
  2. Cross-verify downstream consumers where relevant (e.g., Banner/Product marked inactive in Admin must disappear from public `/api/v1/banners` or `/api/v1/products`; Order cancelled in Admin must restore `stockQty` in Catalog).
  3. Clean up all temporary `QA-*` records and re-verify they are gone.

---

## 4. Which Execution Engine to Use (`Playwright` vs `AI Browser` vs `Node API`)

Use the fastest accurate engine available in your current AI tool:

| Target Suite | Recommended Engine | Why |
|---|---|---|
| `01` Auth/RBAC APIs, `04` Customer/Razorpay APIs, `06` Security/Auth Gate, `07` Concurrency/OOM | **`node --test` / Playwright API (`request`) / `curl`** | Deterministic `401`/`403`/`400`/`422`/`429` assertions, parallel `Promise.all` race-condition tests, HMAC crypto checks |
| `01` Login/Team UI, `02` Catalog UI, `03` Banners/Coupons/Orders UI, `05` 43 Routes + Mobile | **Playwright (`node tests/playwright_full_admin_qa.mjs` or targeted scripts)** | Fast repeatable Desktop + Mobile viewport switching, network/console interceptors, automated `naturalWidth` + `scrollWidth` audits |
| Interactive Visual QA / Exploratory "Chaos User" / Third-Party Flows | **Built-in Live Browser Agent / MCP Playwright / Chrome DevTools** | Best for human-like visual review, Slow-3G double-click checks, Swagger UI (`/api/docs`), inspecting screenshots & layout feel |

### Starting & Stopping Local Servers Safely (Windows PowerShell)
> **Critical Rule:** Never run `npm test` concurrently while `node server.js` holds port `5000` (port contention causes flaky `ECONNRESET`). Stop port `5000` daemon first before running `cd node; npm test`.

1. **API (`http://localhost:5000`):** `cd "e:\dashborad clone\node"; node server.js`
2. **Admin UI (`http://localhost:5173`):** `cd "e:\dashborad clone\frontend"; npx vite --port 5173`
3. **Baseline Check Commands:**
   - Full Backend Suite (with port 5000 server stopped): `cd "e:\dashborad clone\node"; npm test`
   - Full Admin Playwright Suite (with both servers running): `cd "e:\dashborad clone\node"; node tests/playwright_full_admin_qa.mjs`
   - Frontend Typecheck + Build check: `cd "e:\dashborad clone\frontend"; npm run typecheck; npm run build`

---

## 5. Human-Style Chaos & Edge Checks to Include While Testing

Whenever running manual/AI browser QA on any screen, mix in at least 2 of these real human behaviors:
1. **Impatient Double-Click (Slow 3G):** Throttle network briefly and double-click `Save` / `Create Order` / `Advance Status` -> verify no duplicate row or double charge occurs.
2. **Half-Filled Modal Escape:** Type invalid values -> close modal via `×` or `Cancel` -> reopen -> verify stale form errors and file input values (`fileInput.value`) reset cleanly.
3. **Long & Special Characters:** Enter 100+ char product titles, Tamil Unicode text, or commas/quotes in descriptions -> verify table/card layout wraps cleanly without breaking layout (`scrollWidth <= innerWidth`).
4. **Two-Tab Cross-Role Sync:** Create order via Customer API/Swagger in Tab 1 -> inspect `/orders/all` & `/products/catalog` stock in Tab 2 (`TC-RES-043`–`048`).
5. **Auth Expiry Recovery:** Remove `Vels:token` in `localStorage` mid-session -> click an admin save button -> verify app cleanly handles `401` and redirects to `/login` without crashing.

---

## 6. Mandatory Multi-AI Handoff & Token-Reset Protocol

**Every time you finish a batch OR notice your context/token budget getting tight, STOP adding new work and perform this 4-step handoff immediately:**

1. **Clean DB / Workspace State:** Delete any leftover `QA-*` test rows you created. Ensure no production `.js`/`.ts` files were unintentionally left dirty (`git status --short`).
2. **Record Exact Failures (if any):** Log bug ID, exact Case ID (`TC-...`), `file:line`, reproduction step, HTTP status / console error, and screenshot path in [QA_PROGRESS_TRACKER.md](./QA_PROGRESS_TRACKER.md). Do **NOT** mark a failing case as `PASS`.
3. **Update `QA_PROGRESS_TRACKER.md`:**
   - Update **Current Handoff Snapshot** (AI Tool Name, Date, Exact Last Completed Batch, **Exact Next Batch/Case ID to Resume**, **Pending Live Render Verification (Since Last Push)** listing any local bug fixes/commits that still need live Render confirmation after the user pushes, Environment Tested, Blockers).
   - Mark tested batches `PASS`, `FAIL`, `PARTIAL`, or `BLOCKED` with evidence summary.
4. **Give User a Short Resume Prompt:** End your chat reply with a 1-line copy-paste prompt the user can paste directly into the next AI tool:
   > *"Read `test-cases/AI_QA_PLAYBOOK.md` and `test-cases/QA_PROGRESS_TRACKER.md`, then resume testing from the Next Resume Point."*
