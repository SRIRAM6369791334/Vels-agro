# Ready-to-Use Prompts for Next AI Tool (`NEXT_AI_PROMPT.md`)

> Whenever one AI tool runs out of tokens or resets, open any new AI tool (Antigravity, Claude Code, Codex, Cursor, Windsurf, etc.) in `e:\dashborad clone` and copy-paste **Prompt 1**.

---

## Prompt 1 — Resume QA Testing (Checks Previous Live Push First, Then Next Localhost Work)

```text
Read test-cases/AI_QA_PLAYBOOK.md and test-cases/QA_PROGRESS_TRACKER.md first. First verify on the live Render URLs (https://vels-agro-1.onrender.com/ and https://vels-agro.onrender.com/) using safe non-destructive 3-Layer QA that any previously pushed fixes/commits actually work in production. Then follow the 3-Layer Human QA rules and resume testing from the "Next Resume Point" batch on localhost without repeating completed batches. Update QA_PROGRESS_TRACKER.md when done or before your tokens run out.
```

---

## Prompt 2 — Safe Read-Only + Single Disposable Check on Live Production

```text
Read test-cases/AI_QA_PLAYBOOK.md and test-cases/QA_PROGRESS_TRACKER.md first. Strictly follow Section 2 (Live Production safety rules — NO brute-force lockouts, NO OTP floods, NO concurrency DoS). Run a clean read-only visual + DevTools smoke check on https://vels-agro-1.onrender.com (and cleanup any single QA-* item if tested), then update test-cases/QA_PROGRESS_TRACKER.md.
```

---

## Prompt 3 — Fix Open Bugs Logged in Tracker

```text
Read test-cases/AI_QA_PLAYBOOK.md and test-cases/QA_PROGRESS_TRACKER.md first. Inspect the OPEN bugs in the Defect & Observation Log, fix only the smallest clean diff needed, re-test those exact batches on localhost following the 3-Layer Human QA rules, verify npm test + build pass, and update QA_PROGRESS_TRACKER.md to FIXED.
```
