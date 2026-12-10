---
name: website-build-and-test
description: Build or fix website features and verify real user journeys in a browser. Use for implementation, acceptance QA, or regression plans involving navigation, forms, accounts, search, Cart, Checkout, admin publishing, uploads, or downstream state.
---

# Website Build and Human QA

Use the project's rules, user decisions, and existing behavior to establish the feature contract. The examples include lessons from a storefront and its admin dashboard. Adapt them to the current feature and environment.

## Choose the requested work

- **Build or fix** — Trace the ordinary entry point, implement within scope, and verify the visible outcome and relevant durable effects.
- **Test or audit** — Exercise the requested surface, reproduce failures with evidence, and report results. Change code when the request authorizes a fix.
- **Plan** — Define actions, expected outcomes, priorities and completion criteria. Mark execution as pending.

| When the feature touches | Read |
|---|---|
| Navigation, accounts, forms, search or lists | [Common website flows](references/common-website-flows.md) |
| Cart, payment, inventory, order lifecycle or reports | [Commerce](references/commerce.md) |
| Admin publishing, media, variants, design drafts or settings | [Publishing and media](references/publishing-and-media.md) |
| Scenario selection, recovery, devices, accessibility or regression evidence | [Human browser testing](references/human-browser-testing.md) |
| Fixtures, storage, schema compatibility or release verification | [Test data and releases](references/test-data-and-releases.md) |
| API route matrices, schema fuzzing, RBAC & SPA regression suites | [Automated API and regression](references/automated-api-and-regression.md) |

## Standard Execution Order (Write Cases -> Playwright Test)

Always run QA in two explicit stages:

1. **Stage 1 — Write Test Cases First:** Before launching Playwright, draft a structured table or `.md`/`.spec` list covering every target page and API flow:
   `Case ID | Role / Viewport | Route / Entry Point | Precondition & Test Data | Exact User Actions | Expected UI + Downstream / DB Result | Cleanup`.
   Include happy paths, mistyped/empty validation errors, cancel/backtrack safety, reload persistence, and mobile/theme checks.
2. **Stage 2 — Execute Using Playwright (Human-Style Verification):**
   - **Prerequisites needed before running:** Target URL (prefer local dev/preview + local test DB over production writes), non-destructive disposable test credentials, installed Playwright + browser binary (`chrome`/`msedge` fallback if Playwright Chromium isn't downloaded), and screenshot/log output folder.
   - Drive the browser strictly through real UI controls (login form, clicks, typing, modal buttons, filters, reload), capture console/page/4xx-5xx network responses, verify downstream API/DB state and desktop (`1366×820`) + mobile (`390×844`) viewports, take screenshot evidence, and clean up disposable rows.
   - Update each pre-written Case ID with observed evidence and `Pass` / `Fail` / `Partial` / `Blocked` status. If any step fails, fix and re-run that case plus its nearest normal & downstream checks.

## Decide what success means

1. Find the visible entry points and downstream consumers. Trace the UI through server validation to the authoritative read or write. Identify the actor, target ID, initial state, allowed transitions and expected effects. For a bug, capture the original failing action and known state before editing when possible.
2. Resolve business behavior from the user or project evidence. Material examples include guest merge rules, stock timing, paid status, permissions, and what users should see after a timeout. Ask only when a consequential choice remains unresolved. State routine assumptions.
3. Choose a small set of cases proportional to risk. Include the normal path, a likely mistake or boundary, and persistence or recovery if the action saves state. Include a second session or downstream surface if the feature crosses actor, app, cache, or integration boundaries.
4. Reuse the project's routes, permissions, validation, service boundaries and established checks. Validate authoritative state at the write boundary. Handle partial writes, retries, stale inputs and older records where relevant. Preserve recoverable input and return actionable errors.
5. Run relevant existing checks and use ordinary browser controls when available. Prove required effects through a fresh read, another role, an authorized local record, or parsed output. Label seeded, direct-route, mocked and emulated coverage precisely. Use disposable data and sandbox external effects within scope.
6. Retest the original failure, the nearest normal path and the relevant downstream or persistence effect. Report evidence by case. Include counts for each outcome and the remaining case identifiers when useful. Describe coverage limits that matter to the requested outcome.

Keep the entry point simple for a small UI edit. Use the detail references when the feature crosses state, roles, apps, file storage or external effects.

## Quick example

For “Add to Cart works,” start from the real listing or detail control. Add as a guest, check that a failed login preserves the guest basket, then sign in to a pre-existing basket. Compare line IDs, variant quantities and totals after reload. Try a retired variant or invalid quantity and verify recovery without an order write. If stock is consumed at checkout, verify the accepted order and expected stock change against the approved test payment path.
