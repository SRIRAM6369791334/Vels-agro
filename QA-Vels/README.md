# Vels Agro QA • 22 December 2026

**Latest mobile results** — [Manual Android release report](05-Manual-Mobile-Run.md). The workbook and table below are the original baseline. Use the manual report for the release decision.

Open Vels-Agro-QA.xlsx and select a suite on Run summary. Filter Status by Prior fail and Not run to plan the next run. The Markdown files are snapshots. Record new results on a copy of the workbook.

| Suite | Planned | Passed this run | Not run | Prior pass | Prior fail |
|---|---:|---:|---:|---:|---:|
| Admin Panel | 67 | 14 | 53 | 0 | 0 |
| Admin API | 110 | 110 | 0 | 0 | 0 |
| Mobile API | 86 | 86 | 0 | 0 | 0 |
| Mobile App | 24 | 1 | 16 | 5 | 2 |
| Total | 287 | 211 | 69 | 5 | 2 |

## Scope and next run

1. Admin panel • Use a disposable Superadmin and restricted staff account in an isolated QA tenant. Start with UI-F-001 to UI-F-003, then the 43 authenticated route checks and remaining workflows. The browser smoke run used local Vite and Chrome. Only font requests were permitted outside localhost. The first run blocked fonts and is retained as admin-offline.json.
2. Admin API • Login validation, fixtures and route access rules passed locally. Repeat authorized create, update and cleanup flows against a disposable database before release. Dealer portal results are supplemental only.
3. Mobile API • Customer contracts, service logic and mocked provider checks passed locally. Live payment, email and Firebase delivery are outside this run. Test SMS fixtures do not enable production SMS.
4. Android • A fresh USB check verified four unique inbox demos. See evidence/prior-device.md for earlier checks. Retest MOB-01 (foreground tray) and MOB-02 (product destination) on the next signed APK. No source code is needed for device testing. Keep a separate device or account for permission changes and sandbox checkout.

## Reproduction

Use checkout db2298e with dependencies installed. Run node QA-Vels/admin-smoke.mjs from the repository root. In node/ run node ../QA-Vels/admin-validation.mjs and node --test --test-reporter=tap tests/<suite>.test.js using the suite name from the evidence file. Use an isolated local test environment. Each suite may include additional cases outside this register. Counts include only the mapped assertions. No production customer data changes, new pushes or purchases were requested during this run.

The evidence folder contains screenshots of guest UI only, filtered test outputs and a redacted device summary. No APK, credentials or raw device logs are included.
