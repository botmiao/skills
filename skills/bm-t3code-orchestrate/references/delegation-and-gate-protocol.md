# T3Code delegation, anti-drift gate, and E2E brief protocol

Reference handbook for [`../SKILL.md`](../SKILL.md). Keep [`../SKILL.md`](../SKILL.md) concise so it remains inexpensive to re-read after context compaction, and consult this file for exact CLI usage, prompt headers, `[GATE-ANCHOR]` templates, and E2E checklists.

## 1. Session-isolated gate CLI (`scripts/t3-gate.mjs`)

[`../scripts/t3-gate.mjs`](../scripts/t3-gate.mjs) stores per-conversation state strictly in `os.tmpdir()` (`t3code-orchestrate-<SESSION_ID>.json`). It requires zero project or global `PreToolUse` hooks, leaves Git working trees clean, never affects other conversations in the same repo, and works identically across macOS, Linux, and Windows.

### Pre-flight initialization
Run once at Pre-flight after resolving `Advisor`, `Reviewer`, `Frontend`, `E2E`, and timing settings:
```bash
node <skill-dir>/scripts/t3-gate.mjs init --advisor "<provider/model>" --reviewer "<provider/model>" --frontend "<main|provider/model>" --e2e "<browser|non-ui|both|main-direct|skip>" --review-timing "<per-subtask|per-parent>" --test-timing "<per-subtask|per-parent>"
```
Save the printed `SESSION_ID=<id>` for all subsequent dispatches in this conversation.

### Mandatory pre-dispatch hard check
Run before **every** `delegate_task` call:
```bash
node <skill-dir>/scripts/t3-gate.mjs check --session "<SESSION_ID>" --id "<clientRequestId>"
```
- **Exit `0` (`ALLOW`):** Proceed with `delegate_task`, echo the printed `[GATE-ANCHOR | ...]` line at the end of `Main Worker`'s turn, and include `REVIEWER_BRIEF_HEADER` if printed (on `r5`). If a non-blocking `WARNING:` prints (`test-timing=per-subtask` sees a prior reviewed sub-task with no Subagent E2E recorded), dispatch `<TaskID>-e2e-r1` before advancing unless docs-only or `[!]`. On `adv-d-final` with `e2e=main-direct`, obey the printed `NOTE:` and inline real black-box E2E evidence.
- **Exit `2` (`BLOCKED`):** **Do NOT call `delegate_task` with that ID.** Obey the printed directive immediately:
  - Missing session -> verify `SESSION_ID` or run `init` first (fail-closed; never bypass).
  - Skipped Reviewer round (e.g., `r4` before `r2`/`r3`) -> dispatch the next sequential round.
  - Missing `adv-b` / `adv-arb` before `r3+` -> dispatch `<Scope>-adv-b` (root cause) or `<Scope>-adv-arb` (dispute) first (`<Scope>` is `<TaskID>` or `PARENT`).
  - `r6+` or post-`adv-r5` dispatch -> dispatch `<Scope>-adv-r5` (if not run yet) or finalize `<Scope>` (`[x]` / `[!]`) and move to the next task.
  - `*-fe-r1..` when Frontend owner is bound to `main` -> implement UI/design directly in `Main Worker` (do not dispatch `Frontend Worker`), or re-`init` if switching owner.
  - `*-fe-r6+` / `fe-r6+` -> Frontend Worker round cap (`5`) exceeded; resolve remaining UI issues directly in `Main Worker` or escalate via `Advisor`.
  - `e2e-r4+` / `<TaskID>-e2e-r4+` -> mark `[!]` with E2E repro evidence and proceed to `adv-d-final`.
  - `adv-d-final` missing Reviewer audit, missing Subagent E2E (or missing Browser / Non-UI System channel when `e2e=both`), or missing per-subtask E2E when `test-timing=per-subtask` -> dispatch the missing verification first.

### Transient dispatch failure rollback
If `t3-gate.mjs check` returned `ALLOW` but `delegate_task` failed before starting (rate limit, timeout, transient error), roll back the recorded round:
```bash
node <skill-dir>/scripts/t3-gate.mjs rollback --session "<SESSION_ID>" --id "<clientRequestId>"
```

### Post-compaction recovery
Whenever context compaction occurs or round state feels uncertain, run:
```bash
node <skill-dir>/scripts/t3-gate.mjs status --session "<SESSION_ID>"
```
Then re-read [`../SKILL.md`](../SKILL.md) to restore exact workflow rules into fresh context.

## 2. Pre-sleep `[GATE-ANCHOR]` & `Reviewer` round-echo templates

1. **Pre-sleep `[GATE-ANCHOR]` final line:**
   Right before `Main Worker` ends its turn to await T3Code Completion Wake, output the exact anchor line from `t3-gate.mjs` as the **last line** of the assistant message so it sits immediately above the incoming wake message and survives compaction:
   ```text
   [GATE-ANCHOR | Session: <SESSION_ID> | Task: <Scope> | Dispatched: <clientRequestId> (Reviewer <k>/5) | Timing: rev=<per-subtask|per-parent>,e2e=<per-subtask|per-parent> | FE=<main|agent> | Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6)]
   ```
2. **`Reviewer` round-echo requirement:**
   Add this instruction to every `Reviewer` brief:
   - For `k = 1..4`: `This is Review Round <k>/5. Start your reply with [ROUND <k>/5 VERDICT: PASS | REJECT].`
   - For `k = 5`: `This is Review Round 5/5 (FINAL Reviewer round; NO r6 is allowed). Start your reply with [ROUND 5/5 FINAL VERDICT: PASS | REJECT - NO r6 ALLOWED].`

## 3. Adaptive `interactionMode` & role boundary headers

Prepend the matching boundary block on line 1 of every `delegate_task` `task` prompt:

### `Advisor` (`role: "general"`) & `Reviewer` (`role: "review"`) when `plan` IS supported (`interactionMode: "plan"`)
```text
[READ-ONLY / 只读] Do not create, modify, stage, or delete any files. Do not run mutating commands. Do not delegate further (no delegate_task, no subagents).
```

### `Advisor` & `Reviewer` when `plan` is NOT supported (`supportsPlanMode: false` or provider rejecting `plan`; `interactionMode: "default"`)
Never pass `interactionMode: "plan"` to that Agent tool again in this session. Pass `interactionMode: "default"` and prepend:
```text
[STRICT READ-ONLY AUDIT / 严格只读审查 - NO NATIVE PLAN MODE] Your agent tool runs without native plan-mode sandboxing. Operate strictly read-only: NEVER create, edit, format, delete, stage, or commit any file; NEVER write temporary files inside the workspace; NEVER run state-changing, build-mutating, package-installing, or git-write shell commands (only read-only file views, rg/grep, and git status/diff/log/show are allowed); NEVER call delegate_task or spawn subagents. Return analysis and judgment text only.
```
**Mandatory post-wake check:** After any `interactionMode: "default"` `Advisor` or `Reviewer` wake returns, `Main Worker` runs `git status --porcelain` / `git diff` to verify zero workspace files were altered.

### `Frontend Worker` (`role: "implement"` else `"general"`, `interactionMode: "default"`)
```text
[FRONTEND WORKER / 仅改前端与设计文件] Implement ONLY the scoped frontend UI, design, styling, component, and UI-test files listed in this brief. Follow the provided API/data contracts and DESIGN.md strictly. Do NOT modify backend/shared files outside the owned file list. Do NOT run git commit, git push, or git reset. Do NOT delegate further (no delegate_task, no subagents).
```
**Mandatory brief contents:** include (a) task goal, (b) relevant PRD/`DESIGN.md` excerpt, (c) frozen API/data contracts (types, endpoints, payloads), (d) explicit owned file/directory allowlist, and (e) safe local UI check commands (optional).
**Mandatory post-wake check:** After `Frontend Worker` wake returns, `Main Worker` runs `git status --porcelain` / `git diff` to verify zero out-of-scope edits outside the owned allowlist, then runs Stage 2 local build/typecheck/lint/tests before dispatching Stage 3 `Reviewer`.

### `E2E Tester` (`role: "test"` else `"general"`, `interactionMode: "default"`)
```text
[E2E TESTER / 不改业务代码] Run end-to-end verification only. Do not modify, stage, or commit tracked repository files. Keep scratch data in the system temp directory, clean up temporary test processes you start, and do not delegate further (no delegate_task, no subagents).
```

## 4. Arbitration & Round-5 `Advisor` brief templates (`<Scope>` = `<TaskID>` or `PARENT`)

1. **Dispute Arbitration (`<Scope>-adv-arb`):**
   Present both sides neutrally: (a) task goal + relevant PRD/`DESIGN.md` excerpt, (b) `git diff` range, (c) `Reviewer`'s exact finding, and (d) `Main Worker`'s concrete counter-evidence / test or runtime proof. Request an explicit binding ruling (`UPHOLD_REVIEWER` or `OVERRULE_REVIEWER`) plus one-sentence rationale.
   When reopening a subsequent round only for other fixed findings, prepend:
   `[ADVISOR ARBITRATION RULING - CLOSED: <summary>]`
2. **Round-5 Final Decision (`<Scope>-adv-r5`, triggered when `Reviewer` `r5` fails; `r6` is forbidden):**
   Provide goal, PRD/`DESIGN.md` excerpt, `git diff` range, `r1..r5` history, and remaining `r5` findings. Ask `Advisor` to pick **exactly one** closure decision:
   - `FINAL_FIX_AND_CLOSE`: Specify one bounded final target for `Main Worker` to fix, verify locally, mark `[x]`, commit, and advance without `r6`.
   - `OVERRULE_AND_PASS`: Overrule remaining non-blocking items, mark `[x]`, commit with rationale, and advance.
   - `STOP_AND_MARK_[!]`: Declare unresolved blocker, mark `[!]`, document unresolved issue, commit (and push working branch if upstream exists and allowed), and advance.

## 5. Review & E2E timing cadence matrix

For a single indivisible task, `per-subtask` and `per-parent` collapse into one Review + E2E cycle. For multi-subtask plans (`T01..Tn`), record `BASE_SHA` before `T01` starts and follow the selected combination:

| `reviewTiming` | `testTiming` | Execution flow & `clientRequestId` cadence |
|---|---|---|
| `per-subtask` | `per-parent` | Each `T01..Tn`: implement + Stage 2 local checks -> `<TaskID>-r1..r5` (`<TaskID>-adv-b/arb/r5`). After `Tn` finishes: unified Stage 4 `e2e-r1..r3` (or parallel `e2e-browser-r1..r3` + `e2e-non-ui-r1..r3`) -> `e2e-fix-r1..` if failed -> `adv-d-final`. |
| `per-subtask` | `per-subtask` | Each `T01..Tn`: implement + Stage 2 local checks -> `<TaskID>-r1..r5` -> Stage 4 `<TaskID>-e2e-r1..r3` (or `<TaskID>-e2e-browser-r1..r3` + `<TaskID>-e2e-non-ui-r1..r3`); on E2E `FAIL`, fix + Stage 2 + `<TaskID>-e2e-fix-r1..r5` + re-run E2E. After `Tn` (if multi-task integration applies), run one brief cross-task regression E2E (`e2e-r1`) before `adv-d-final`. |
| `per-parent` | `per-parent` | Implement `T01..Tn` sequentially with Stage 2 local build/typecheck/lint/unit checks per item -> unified `Reviewer` `PARENT-r1..r5` (`PARENT-adv-b/arb/r5`) over full `BASE_SHA..HEAD` diff -> unified Stage 4 `e2e-r1..r3` (or parallel channels) -> `e2e-fix-r1..` if failed -> `adv-d-final`. |
| `per-parent` | `per-subtask` | Each `T01..Tn`: implement + Stage 2 local checks -> Stage 4 `<TaskID>-e2e-r1..r3` (fix + Stage 2 + re-run E2E on `FAIL`). After `Tn` finishes: unified `Reviewer` `PARENT-r1..r5` (`PARENT-adv-b/arb/r5`) over `BASE_SHA..HEAD` (plus `e2e-r1` if Review fixes touched code) -> `adv-d-final`. |

## 6. Stage 4 E2E brief checklist (UI & Non-UI mandatory black-box standards)

**Hard rule:** Build, typecheck, lint, and mocked unit tests are **Stage 2 local checks, NOT E2E**. Absence of UI never exempts executable code changes from real black-box E2E verification.

- **Browser / UI E2E (`preview_*` / `device_*` or Playwright/browser):**
  - App startup/URL steps, concrete user journeys, and console/network error assertions.
  - **When a design spec (`DESIGN.md`, `.stitch/DESIGN.md`, `docs/DESIGN.md`, or user design doc) exists:** instruct `E2E Tester` to inspect screenshots + `getComputedStyle` values (typography/font colors, palette hexes, spacing/alignment, border-radius/elevation, responsive breakpoints) and treat deviations as `FAIL`.
  - **When no design spec exists:** check **objective visual/layout defects only** (text clipping/overflow, overlap, broken responsive layout/horizontal scroll, unreadable contrast, clear CSS token inconsistency) without subjective style nitpicks.
- **Non-UI System E2E (by delivery surface):**
  - **API / Backend / Service:** boot the real service + local test DB/dependencies (using temp dir config/state if needed), send real HTTP/RPC/WebSocket requests covering auth, success/error status + payloads, and verify persisted DB/filesystem state plus clean teardown.
  - **CLI / Script / Hook / MCP Server:** invoke the real entrypoint as a child process against isolated temp fixtures or scratch repos; assert exact exit codes, `stdout`/`stderr`, generated/modified files, and failure paths.
  - **SDK / Library / Pure Module:** run an independent black-box consumer script in temp dir importing the public package/entrypoint (or built `dist/`) without internal mocks; verify core user scenarios, public error contracts, and boundary inputs.
  - **Worker / Data Pipeline / Migration:** execute the real job/migration end-to-end on realistic ephemeral test fixtures; verify output artifacts, schema/data invariants, and idempotency.
- **Required output:** structured `PASS` / `FAIL` report with exact commands/URLs run, observed outputs/screenshots/exit codes, design or contract audit results, cleanup confirmation, and minimal reproduction steps on failure.
