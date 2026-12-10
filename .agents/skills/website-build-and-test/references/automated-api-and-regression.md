# Automated API Contracts, Security & Browser Regression

Use when verifying full-stack changes, scaling acceptance suites (500+ targeted checks), or preventing regressions across API routes, Zod/schema validators, RBAC permissions, and SPA browser UIs.

## 1. Layered Test Pyramid for Full-Stack Apps

| Layer | What to test | Expected guarantees |
|---|---|---|
| Schema & Boundary Fuzzing | Every request body, query, and URL param validator | Valid coercions normalize cleanly; invalid ranges, bad MIME/URLs (`javascript:`, `http://`, relative paths), `price > mrp`, strict extra keys, and empty patch bodies fail consistently (`400`/`422`). |
| Core Unit & Security Helpers | Crypto (AES-GCM), JWT/session hashing, bcrypt, RBAC role maps, shipping/tax calculations, HTML/XSS escaping, webhook HMACs, binary image dimension parsers | Deterministic outputs, tampered ciphertexts/HMACs throw or reject, cross-audience JWTs fail verification, role boundaries enforce least privilege. |
| Complete Endpoint Matrix (`app` HTTP harness) | Every protected route unauthenticated + every public allowlist route + staff RBAC routes + CORS/headers/JSON parser/health degraded | **Every** non-allowlisted endpoint returns `401` with no token; zero-permission staff gets `403`; wrong-role/cross-customer reads return `403`/`404`; malformed JSON returns `400`; untrusted CORS origin gets `403`; DB outage returns `503`. |
| Human Browser & SPA Verification (Playwright) | Visible user flows, theme & responsive viewports, modals/drawers, cascades, view toggles, image uploads/presets, toast recovery | Zero console/page errors, zero failed unexpected APIs, persisted writes survive reload and show accurately on storefront/public consumers. |

## 2. Common SPA & Admin Dashboard Failure Modes to Check Explicitly

1. **Toast / Dialog DOM Coupling:** If toast notifications are appended inside `<dialog id="modal">` or `<dialog id="drawer">`, overwriting `modal.innerHTML` or closing removes `.toast` and throws on the next validation error. Always rescue `.toast` to `document.body` before re-rendering/closing, or recreate it lazily.
2. **Router Clobbering by Lazy Feature Imports:** Ensure secondary/shared router utilities never overwrite a live `window.navigateTo` registered by the root shell, and check query parameters (`?parent=...`, `?categoryId=...`) whenever updating subtabs.
3. **Relative Preview Paths Sent as `imageUrl`:** Default/preset preview URLs (`/assets/sample.jpg`) fail `https://`-only validators on API submit (`400`). Either keep `imageUrl` empty unless external `https://`, or convert selected same-origin presets cleanly via `<canvas>` to square `imageDataUrl` payloads before POST/PATCH.
4. **Cascading Dropdowns (Brand -> Category -> Subcategory):** Switching parent select must strictly re-filter child `<select>` options and cascade down to grandchild `<select>` without falling back silently to unrelated items.
5. **GSAP / Layout Transition Cleanup:** After `Flip` Grid/List toggles, reset inline transforms/positioning (`clearProps: 'all'`) so cards never overlap; on sticky table columns (`position: sticky; left: 0`), animate opacity rather than `transform: translateY` on `<tr>`.
6. **Hard-Coded Empty/Demo Badges vs Live Data:** Sync sidebar low-stock/pending counters and modal dropdowns from live API responses, and remove contradictory `Confirm` calls (`window.confirm`) in favor of accessible async modal confirmation dialogs.

## 3. Acceptance Disposition Standard

Always record executed verification in scenario rows with:
- **Case ID & Flow**, **Viewport / Role**, **Steps Performed**, **Observed Result & Evidence** (HTTP status, DOM state, DB/API persistence, screenshot path, exact test command counts), and **Disposition** (`Pass` / `Fail` / `Partial` / `Blocked`).
- Never claim checks passed without running them after the final edit; keep disposable test records cleaned up after verification.

## 4. Playwright Human-Style Testing Prerequisites & Execution Checklist

Before running Stage 2 (Playwright manual-style browser execution):
1. **Written Test Plan Ready:** Every scenario already has an ID, steps, and expected UI + persisted state BEFORE the script runs.
2. **Safe Environment & Servers Running:** Local frontend (e.g., `http://localhost:5173`) and local backend + disposable test DB running — never create/delete destructive fixtures on live production unless explicitly requested as read-only smoke QA.
3. **Browser Launch Fallback:** If Playwright's bundled headless browser is not downloaded locally, fall back cleanly to installed `chrome` or `msedge` channels via `{ channel: 'chrome' | 'msedge', headless: true }` (or `headless: false` when visual interactive debugging/login is needed).
4. **Evidence Capture:** Record `console` errors, uncaught `pageerror`, unexpected `4xx/5xx` responses, before/after DB or API reads, reload persistence, horizontal overflow (`scrollWidth <= innerWidth`), and screenshots per major view/breakpoint.

