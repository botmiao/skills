# Plan, execute, resume and recheck

## Plan a small first batch

Reuse issue IDs and give each task a stable ID such as `UI-003`. Include the objective, finding IDs, exact files and consumers, dependencies, impact, risk, approval boundary, checks, rollback and next action. Keep approval separate from execution status. Do not schedule every suggestion as a defect.

| Priority | Typical work |
|---|---|
| P0 | Broken critical interaction, unusable layout or severe global conflict |
| P1 | Tokens and controls with broad, proven drift |
| P2 | Composites, page patterns and inconsistent interactions |
| P3 | Remaining migrations and confirmed dead implementations |
| P4 | Optional modernization with measurable benefit |

Adjust for real risk and prerequisites. Separate behavior-preserving consolidation from redesign, tooling changes and docs. Offer future-only governance and a representative pilot before wider work. Planning creates no implementation authority.

## Apply a named batch

1. Re-read relevant user decisions. Inspect current revision, dirty state and downstream consumers. Confirm that the reference and file list still match. A checked box, agent-authored report or approved plan alone cannot authorize existing code changes. Request a separate explicit scope decision if missing.
2. Capture the relevant behavior and a permitted before view. Protect uncommitted work. Do not revert unrelated edits. Apply only approved changes. If a shared dependency expands impact beyond the agreed consumers, pause that part and explain the new impact.
3. Inspect the diff and run applicable checks. Compare the same flows before and after. Record outcomes per acceptance dimension. Do not change snapshots to silence a failure. Record remaining risks, a safe rollback and next check.
4. Mark the task done only when required checks and review pass. Otherwise keep blocked, in progress, failed or awaiting verification. Update only the approved records. Never silently mark all consuming screens verified after one pilot.

## Resume safely

Read the report, decisions and plan, then match recorded paths, versions and task outcomes to actual files. Skip completed unchanged work. If work exists without evidence, verify it before editing. Refresh only stale findings. Ask about changed choices or missing permission, preserving valid prior approval. Resume at the first ready task and report the next pending ID. If no record exists, start with a scoped audit.

## Recheck without remediation

Use the recorded revision or an explicitly chosen baseline. Compare changed files, previous failure cases, a representative new page and approved exceptions. Review whether rules were followed, whether installed helpers were actually effective, and whether scope, versions, telemetry, configuration or trigger conflicts changed.

Classify each finding as new, persistent, resolved, reopened, not rechecked or incomparable. Require comparable evidence to close. Example: a previously failing narrow view only tested at desktop remains not rechecked. A changed design target makes the prior comparison incomparable. If there is no prior report, explain that the current audit is the first baseline.

Update the audit comparison only. Preserve earlier evidence. Explain coverage changes and recommend clarifying, retiring or automating rules that repeatedly fail. Never rewrite policy, mutate task status, install tools or refresh visual baselines during recheck.
