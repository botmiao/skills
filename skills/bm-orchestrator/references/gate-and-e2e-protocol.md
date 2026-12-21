# Orchestration gate, anti-drift, and E2E brief protocol

Reference handbook for [`../SKILL.md`](../SKILL.md). Keep [`../SKILL.md`](../SKILL.md) concise so it remains inexpensive to re-read after context compaction, and consult this file for exact CLI usage, prompt boundary headers, `[GATE-ANCHOR]` templates, timing cadence, and E2E checklists.

## 1. Session-isolated gate CLI (`scripts/orch-gate.mjs`)

[`../scripts/orch-gate.mjs`](../scripts/orch-gate.mjs) stores per-conversation state strictly in `os.tmpdir()` (`bm-orchestrator-<SESSION_ID>.json`). It requires zero project or global hooks, leaves Git working trees clean, isolates concurrent conversations, and runs identically across macOS, Linux, and Windows.

### Pre-flight initialization
Run once at Pre-flight after resolving adapter, `Advisor`, `Reviewer`, `Frontend`, `E2E`, `exec-mode`, and timing settings:
```bash
node <skill-dir>/scripts/orch-gate.mjs init --adapter "<adapter>" --advisor "<target>" --reviewer "<target>" --frontend "<main|target>" --e2e "<browser|non-ui|both|main-direct|skip>" --exec-mode "<sequential|parallel-disjoint>" --review-timing "<per-subtask|per-parent>" --test-timing "<per-subtask|per-parent>"
```
Save the printed `SESSION_ID=<id>` for all subsequent dispatches in this conversation.

### Mandatory pre-dispatch hard check
Run before **every** subagent dispatch:
```bash
node <skill-dir>/scripts/orch-gate.mjs check --session "<SESSION_ID>" --id "<clientRequestId>"
```
- **Exit `0` (`ALLOW`):** Proceed with dispatch, echo the printed `[GATE-ANCHOR | ...]` line at the end of `Main Worker`'s turn when awaiting an async wake, and include `REVIEWER_BRIEF_HEADER` if printed (on `r5`). Obey any `WARNING:` or `NOTE:`.
- **Exit `2` (`BLOCKED`):** **Do NOT dispatch that ID.** Obey the printed directive immediately:
  - Missing session -> verify `SESSION_ID` or run `init` first (fail-closed; never bypass).
  - Skipped Reviewer round (e.g., `r4` before `r2`/`r3`) -> dispatch the next sequential round.
  - Missing `adv-b` / `adv-arb` before `r3+` -> dispatch `<Scope>-adv-b` (root cause) or `<Scope>-adv-arb` (dispute) first.
  - `r6+` or post-`adv-r5` dispatch -> dispatch `<Scope>-adv-r5` (if not run yet) or finalize `<Scope>` (`[x]` / `[!]`) and advance.
  - `*-fe-r1..` when Frontend owner is bound to `main` -> implement UI in `Main Worker` or re-`init --frontend <target>`.
  - `*-wk-r1..` when `exec-mode` is not `parallel-disjoint` -> execute sequentially in `Main Worker` or re-`init --exec-mode parallel-disjoint`.
  - `*-fe-r6+` or `*-wk-r6+` -> delegated worker cap (`5`) exceeded; resolve directly in `Main Worker` or escalate via `Advisor`.
  - `e2e-r4+` / `<TaskID>-e2e-r4+` -> mark `[!]` with E2E repro evidence and proceed to `adv-d-final`.
  - `adv-d-final` missing Reviewer audit, missing Subagent E2E (or missing Browser / Non-UI channel when `e2e=both`), or missing per-subtask E2E when `test-timing=per-subtask` -> dispatch the missing verification first.

### Transient dispatch failure rollback
If `orch-gate.mjs check` returned `ALLOW`, but the runtime dispatch failed before the subagent actually executed (e.g., rate limit, network timeout, transient API error), roll back the recorded round so caps are not wasted:
```bash
node <skill-dir>/scripts/orch-gate.mjs rollback --session "<SESSION_ID>" --id "<clientRequestId>"
```

### Post-compaction recovery
Whenever context compaction occurs or round state feels uncertain, run:
```bash
node <skill-dir>/scripts/orch-gate.mjs status --session "<SESSION_ID>"
```
Then re-read [`../SKILL.md`](../SKILL.md) to restore exact workflow rules into fresh context.

## 2. Pre-sleep `[GATE-ANCHOR]` & `Reviewer` round-echo templates

1. **Pre-sleep `[GATE-ANCHOR]` final line:**
   Right before `Main Worker` ends its turn to await an async completion wake, output the exact anchor line from `orch-gate.mjs` as the **last line** of the assistant message so it sits immediately above the incoming wake message and survives compaction:
   ```text
   [GATE-ANCHOR | Session: <SESSION_ID> | Task: <Scope> | Dispatched: <clientRequestId> (Reviewer <k>/5) | Timing: rev=<per-subtask|per-parent>,e2e=<per-subtask|per-parent> | FE=<main|agent> | Exec=<sequential|parallel-disjoint> | Cap: r<=5 (r5 fail -> <Scope>-adv-r5, NO r6)]
   ```
2. **`Reviewer` round-echo requirement:**
   Add this instruction to every `Reviewer` brief:
   - For `k = 1..4`: `This is Review Round <k>/5. Start your reply with [ROUND <k>/5 VERDICT: PASS | REJECT].`
   - For `k = 5`: `This is Review Round 5/5 (FINAL Reviewer round; NO r6 is allowed). Start your reply with [ROUND 5/5 FINAL VERDICT: PASS | REJECT - NO r6 ALLOWED].`

## 3. Adaptive read-only & write-scope boundary headers

Prepend the matching boundary block on line 1 of every subagent prompt:

### `Advisor` & `Reviewer` when native read-only / `plan` mode IS supported
```text
[READ-ONLY / 只读] Do not create, modify, stage, or delete any files. Do not run mutating commands. Do not delegate further (no subagents).
```

### `Advisor` & `Reviewer` when native read-only / `plan` mode is NOT supported
```text
[STRICT READ-ONLY AUDIT / 严格只读审查 - NO NATIVE READ-ONLY MODE] Your agent runs without native read-only sandboxing. Operate strictly read-only: NEVER create, edit, format, delete, stage, or commit any file; NEVER write temporary files inside the workspace; NEVER run state-changing, build-mutating, package-installing, or git-write shell commands (only read-only file views, grep/rg, and git status/diff/log/show are allowed); NEVER spawn subagents. Return analysis and judgment text only.
```
**Mandatory post-wake check:** Run `git status --porcelain` / `git diff` to verify zero workspace files were altered.

### `Frontend Worker` (write-scoped UI/design)
```text
[FRONTEND WORKER / 仅改前端与设计文件] Implement ONLY the scoped frontend UI, design, styling, component, and UI-test files listed in this brief. Follow the provided API/data contracts and DESIGN.md strictly. Do NOT modify backend/shared files outside the owned file list. Do NOT run git commit, git push, or git reset. Do NOT spawn subagents.
```
**Mandatory brief contents:** (a) task goal, (b) relevant PRD/`DESIGN.md` excerpt, (c) frozen API/data contracts (types, endpoints, payloads), (d) explicit `Allowed Write Paths` list, and (e) whether local UI check commands are allowed (forbid builds/tests when running in `parallel-disjoint`).

### `Slice Worker` (`parallel-disjoint` write-only fast return)
```text
[SLICE WORKER / 仅写隔离文件快返] Implement ONLY the files/directories in Allowed Write Paths (implementation + corresponding unit test files) strictly following the frozen Stage 1 contracts. NEVER edit files outside Allowed Write Paths. Do NOT run project builds, typechecks, linters, test runners, or git commit/checkout/stash/reset (Main Worker runs unified verification after all parallel workers return). Do NOT spawn subagents. Return immediately once files are written.
```
**Mandatory post-wake check:** Run `git status --porcelain` / `git diff --stat` to verify zero out-of-scope edits before unified Stage 2 build/test.

### `E2E Tester`
```text
[E2E TESTER / 不改业务代码] Run end-to-end verification only. Do not modify, stage, or commit tracked repository files. Keep scratch data in the system temp directory, clean up temporary test processes you start, and do not spawn subagents.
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
| `per-parent` | `per-parent` | Implement `T01..Tn` (sequentially or via `parallel-disjoint` slices) + Stage 2 local checks -> unified `Reviewer` `PARENT-r1..r5` (`PARENT-adv-b/arb/r5`) over full `BASE_SHA..HEAD` diff -> unified Stage 4 `e2e-r1..r3` (or parallel channels) -> `e2e-fix-r1..` if failed -> `adv-d-final`. |
| `per-parent` | `per-subtask` | Each `T01..Tn`: implement + Stage 2 local checks -> Stage 4 `<TaskID>-e2e-r1..r3` (fix + Stage 2 + re-run E2E on `FAIL`). After `Tn` finishes: unified `Reviewer` `PARENT-r1..r5` (`PARENT-adv-b/arb/r5`) over `BASE_SHA..HEAD` (plus `e2e-r1` if Review fixes touched code) -> `adv-d-final`. |

## 6. Stage 4 E2E brief checklist (UI & Non-UI mandatory black-box standards)

**Hard rule:** Build, typecheck, lint, and mocked unit tests are **Stage 2 local checks, NOT E2E**. Absence of UI never exempts executable code changes from real black-box E2E verification.

- **Browser / UI E2E (host browser tools, Playwright, or device simulator):**
  - App startup/URL steps, concrete user journeys, and console/network error assertions.
  - **When a design spec (`DESIGN.md`, `.stitch/DESIGN.md`, `docs/DESIGN.md`, or user design doc) exists:** instruct `E2E Tester` to inspect screenshots + `getComputedStyle` values (typography/font colors, palette hexes, spacing/alignment, border-radius/elevation, responsive breakpoints) and treat deviations as `FAIL`.
  - **When no design spec exists:** check **objective visual/layout defects only** (text clipping/overflow, overlap, broken responsive layout/horizontal scroll, unreadable contrast, clear CSS token inconsistency) without subjective style nitpicks.
- **Non-UI System E2E (by delivery surface):**
  - **API / Backend / Service:** boot the real service + local test DB/dependencies (using temp dir config/state if needed), send real HTTP/RPC/WebSocket requests covering auth, success/error status + payloads, and verify persisted DB/filesystem state plus clean teardown.
  - **CLI / Script / Hook / MCP Server:** invoke the real entrypoint as a child process against isolated temp fixtures or scratch repos; assert exact exit codes, `stdout`/`stderr`, generated/modified files, and failure paths.
  - **SDK / Library / Pure Module:** run an independent black-box consumer script in temp dir importing the public package/entrypoint (or built `dist/`) without internal mocks; verify core user scenarios, public error contracts, and boundary inputs.
  - **Worker / Data Pipeline / Migration:** execute the real job/migration end-to-end on realistic ephemeral test fixtures; verify output artifacts, schema/data invariants, and idempotency.
- **Required output:** structured `PASS` / `FAIL` report with exact commands/URLs run, observed outputs/screenshots/exit codes, design or contract audit results, cleanup confirmation, and minimal reproduction steps on failure.
