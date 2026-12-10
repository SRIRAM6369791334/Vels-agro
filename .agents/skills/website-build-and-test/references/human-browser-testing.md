# Human browser testing

Use for manual acceptance, regression verification or testing a new feature as a real user. Turn the requested scope into a small prioritized set of scenarios. Expand using the matrix when the feature spans roles, devices or persistent state.

## Start from an ordinary task

- Open the page a user knows, using the intended role and visible navigation. Follow the actual call to action, validation and confirmation. If a control is absent, report the missing entry. A direct route, seeded row or mocked response may verify a downstream branch if recorded as supplemental.
- Use a fresh tab, a reopened view or another session to check whether saved changes survive. Keep guest, buyer and admin sessions separate when ownership or cross-role state matters. Use a second record or fixture to detect accidental changes outside the target.
- Prioritize common flows that block work or write durable data. For each, try one successful path and the most relevant incorrect or interrupted path, then correct and finish the task.

## Pick realistic behaviors

| Behavior | What to try | Evidence |
|---|---|---|
| Mistyped or incomplete form | Empty required fields, whitespace, invalid format or conflicting range, then fix the same form. Change a parent choice after filling dependent fields. | Clear associated error, no unintended write, unrelated valid inputs retained, corrected save persists. |
| Boundaries and legacy data | Zero, minimum/maximum, one below/above, longest supported text, empty and old records. Choose only cases that apply to the contract. | Valid edges accepted, invalid edges explained, layouts and downstream consumers usable. |
| Cancel and backtracking | Escape, Cancel, browser Back, change mind during a picker or confirmation. Reopen and finish. | Focus returns as appropriate, previous content remains, cancellation causes no write, later success is visible. |
| Repeats and stale state | Double click/Enter, refresh during loading, delayed response, offline then reconnect, another tab edits the same object. | Feedback matches result, no duplicate or partial writes, user can recover with current data. |
| Small screen and keyboard | Check representative desktop, phone and short landscape. Reach actions by scrolling and by Tab/Shift+Tab, Enter, Space and Escape where relevant. For affected layouts, use actual long or localized content and try browser zoom. | Reachable actions, visible focus, useful label and error association, dialogs can close and restore focus. |
| Downstream agreement | Reopen in another role, decode image, parse download or inspect an authorized local record. | The same ID, state, amount or file appears on every required surface; a neighbor is unchanged. |

## Match the test to the browser capability

Viewport emulation can cover responsive geometry and some pointer behavior. A native soft keyboard needs an appropriate device or emulator. Accessibility tree inspection can verify name, role, focus, expansion and associated error; native screen-reader speech requires that screen reader. Browser Find, password-manager autofill, file chooser cancellation and native print preview each need the ordinary browser behavior to claim full coverage. If tooling supplies only a substitute, show what it covered and label the native branch Partial or Blocked as appropriate.

## Record and retest

Use one row per scenario with case ID, environment and role, starting state or fixture, exact user actions, expected UI and durable state, observed results, evidence, and disposition. Prefer screenshots for visible behavior and exact IDs, network status, local before/after counts, decoded bytes or parsed output when they establish the result. Capture only what the test needs.

| Status | Use when |
|---|---|
| Pass | The required entry point, actions and expected effects were observed. |
| Fail | A required behavior was exercised and differed from expected. |
| Partial | Some required behavior was observed and a named branch remains unverified. |
| Blocked | A dependency, environment, permission or unavailable entry prevents the required test. |
| Not applicable | The scenario has no requirement in the agreed product or test scope. |

After a fix, repeat the original trigger, the closest success case, and the affected downstream or persistence check. Report any pre-existing behavior separately if observed. If the task is a test plan, keep proposed cases distinct from executed results.

## Castbull examples

D3.16 and W6.30 exposed missing normal UI entry points despite supplemental form behavior. W2.10 used actual browser Find, W3.25 used a disposable native autofill profile, D8.22 used actual print preview, W11.9 required a mobile keyboard environment, and W11.10 verified the accessibility tree with native speech still unverified. E2 checked recovery after stale checkout and E11 matched two orders with different receipts.
