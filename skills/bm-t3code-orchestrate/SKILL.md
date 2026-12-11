---
name: bm-t3code-orchestrate
description: "Orchestrate T3Code workflows with a 3-role cross-model loop (Main Worker sequential task-queue implementation from an in-context plan, TASKS.md / tasks.md, or fresh decomposition; read-only Advisor at 4 consultation gates; and read-only Reviewer per-item diff audit with a 5-round [!] circuit breaker) using orchestrator_capabilities, delegate_task (mode=wait, interactionMode=plan), and task_status. Enforces strict fail-closed model selection, /bm-t3code-orchestrate init routing, and layered poteto-mode (pstack) synergy. Use for /bm-t3code-orchestrate, $bm-t3code-orchestrate, /bm-t3code-orchestrate init, 'use t3code to orchestrate', '用 t3code 编排', '选模型', or '换模型'."
---
# T3Code 3-role cross-model orchestration

Coordinate T3Code coding tasks through a strict 3-role cross-model loop using `t3-code` Orchestrator V2 MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_status`, plus `preview_*` / `device_*` when verifying UI or devices). One `Main Worker` implements ordered task items sequentially (from an already-planned context plan, `TASKS.md` / `tasks.md`, or fresh decomposition) while an external `Advisor` and `Reviewer` act as read-only cross-model checks.

## 1. Role topology

| Role | Runtime & Dispatch | Default Effort | Permissions & Boundaries |
|---|---|---|---|
| **Main Worker (Orchestrator & Implementer)** | Current T3Code thread | Parent thread model | Resolves or decomposes work into an ordered task queue (from an existing context plan, `TASKS.md` / `tasks.md`, or fresh requirements), writes all code and tests sequentially item-by-item, runs local builds/tests/verifications, dispatches `Advisor` and `Reviewer`, owns Git commits/pushes, and outputs the final Acceptance Checklist. |
| **Advisor (Read-only consultant)** | `delegate_task` (`role: "general"`, `mode: "wait"`, `interactionMode: "plan"`) | `medium` *(when catalog exposes effort)* | Consulted **only at 4 gates** (`(a)`-`(d)`). Read-only. Outputs judgment only: never edits files, never delegates further, never rejects work, and never expands scope. |
| **Reviewer (Read-only diff auditor)** | `delegate_task` (`role: "review"`, `mode: "wait"`, `interactionMode: "plan"`) | `high` *(when catalog exposes effort)* | Audits each completed task item's full `git diff` strictly for omissions against the task/PRD and concrete bugs. Never rejects for optional enhancements or style preferences. Never edits files and never delegates further. |

## 2. Layered synergy with `poteto-mode`

When `poteto-mode` or `pstack` skills are available, partition responsibilities to get rigorous engineering discipline without paying a double multi-model token tax:

1. **`poteto-mode` governs Main Worker engineering discipline and code quality:**
   - Restate the user's goal and smallest viable change (`in-your-own-words`).
   - Trace unfamiliar subsystems before editing (`how`).
   - Name core data shapes, state machines, and boundary types before writing logic (`architect` design discipline, `principle-model-the-domain`, `principle-foundational-thinking`), **without** spawning `architect`'s multi-model arena subagents.
   - Keep diffs minimal (`principle-laziness-protocol`, `principle-subtract-before-you-add`), sequence work into verifiable units (`principle-sequence-verifiable-units`), verify against real artifacts (`principle-prove-it-works`), and clean comments and prose (`no-comments`, `unslop`).
2. **`bm-t3code-orchestrate` owns all subagent and cross-model dispatch:**
   - Suppress `poteto-mode`'s single-vendor native subagents, `/arena` bakeoffs, and routine per-item `/interrogate` panels. Every cross-model review or consultation routes exclusively through T3Code `delegate_task` as `Reviewer` or `Advisor`.
3. **Root-cause hooks across Advisor gates:**
   - Pair **Advisor Gate `(b)`** (after the 2nd `Reviewer` rejection) with `principle-attack-the-premise`: write down the shared assumption behind the two failed fixes and test or challenge it before writing Fix 3.
   - Pair **Advisor Gate `(c)`** (after 2 failed debugging rounds) with `principle-fix-root-causes` / `systematic-debugging`: reproduce first, trace to the first bad state, and discard disproven exploratory edits.
4. **On-demand `interrogate` rule for contested designs or high-risk final verification:**
   - Borrow `interrogate`'s evidence standard ("a finding survives only when proven by a runnable command, failing test, or reproduction output") only when a design premise is contested or high-risk final verification needs adversarial stress-testing, never on routine task items.

## 3. Capability discovery, `init`, and fail-closed target resolution

### Interactive model selection (`/bm-t3code-orchestrate init` or explicit model switch)
Trigger interactive setup **only** when invoked as `/bm-t3code-orchestrate init`, `$bm-t3code-orchestrate init`, or when the user explicitly asks to choose or switch models (`"选模型"`, `"换模型"`, `"choose models"`, `"configure models"`). Never interrupt normal task runs with model-picker prompts.

1. Call `orchestrator_capabilities` to list connected `providerInstances`, visible `models`, exposed effort options, and any `omittedModels` counts.
2. **Print the full catalog in chat first.** Before calling any structured question tool, summarize every available `providerInstanceId` (`driverKind`), visible model slug, effort option support, and `omittedModels` count so the user is not restricted to truncated option lists.
3. **Ask one question per cross-model role (`Advisor`, then `Reviewer`):**
   - Recommend cross-provider models distinct from the Main Worker's model family (and distinct from each other when 3+ providers are connected).
   - Default recommended effort: `medium` for `Advisor` and `high` for `Reviewer`.
   - Always include a final option: `Custom model / Search hidden models` so the user can specify any `providerInstanceId/model` or trigger `orchestrator_capabilities(search: "<keyword>")` when `omittedModels > 0`.
4. **Persist the routing table:** Ask where to save (repository `AGENTS.md` project-scoped vs `~/.agents/t3code-team.md` user-wide) and write or update a `## T3Code team routing` markdown table:
   `| Role | Target | Effort | Notes |`
   Stop after saving when invoked as `init`; proceed with task execution if triggered mid-task.

### Pre-flight target resolution and strict fail-closed policy
Execute this pre-flight on every normal task run before finalizing the task queue or editing files:

1. **Inspect live catalog first:** Call `orchestrator_capabilities`. **Never guess or hardcode provider or model IDs.** Bind exact `providerInstanceId` and `model` values returned by the live catalog. When `omittedModels > 0` and a named or saved model is not in the initial list, verify it with `orchestrator_capabilities(search: "<slug>")`.
2. **Resolve `Advisor` and `Reviewer` in priority order:**
   - **Step 1 (Prompt override):** Honor any provider, model, or effort explicitly named in the current prompt.
   - **Step 2 (Saved routing table):** Read `## T3Code team routing` from repository `AGENTS.md` first, then `~/.agents/t3code-team.md`.
   - **Step 3 (Dynamic cross-provider selection when unconfigured):** Pick available models (`canRunChildTask: true`) from provider families distinct from the Main Worker (preferring two distinct external provider families when 3+ providers are connected, or at least a non-Main-Worker provider family).
3. **Effort configuration:** When `orchestrator_capabilities` exposes effort/reasoning options (for example `options.reasoningEffort` or `effort`) for the resolved model, set `Advisor` to `medium` and `Reviewer` to `high` unless overridden in Step 1 or Step 2. Omit the effort field if the catalog does not expose effort options for that model.
4. **Strict Fail-Closed Rule (No Silent Substitution):**
   - If a requested or saved `Advisor` or `Reviewer` provider/model is missing from `orchestrator_capabilities`, marked unavailable (`canRunChildTask: false`), or if `delegate_task` fails due to `provider_unavailable`, `model_unavailable`, authentication/login error, or quota exhaustion, **STOP IMMEDIATELY at that step**. Report the exact missing/failed target and the live catalog summary. **NEVER swap, downgrade, or fall back to another model silently.**
   - If unconfigured and `orchestrator_capabilities` has no usable cross-provider target (for example, only a single provider/model is connected and available), **stop at pre-flight and report**, asking the user to connect providers or configure explicit models via `/bm-t3code-orchestrate init`.

## 4. T3Code `delegate_task` call protocol

All `Advisor` and `Reviewer` calls use T3Code's stateless `delegate_task` contract. Do **not** use stateful `t3_thread_send`, `t3_thread_launch`, or non-T3Code worker tools for `Advisor` or `Reviewer`.

1. **Fixed parameters:**
   - Always pass `mode: "wait"` and `interactionMode: "plan"`.
   - Pass `role: "general"` for `Advisor` and `role: "review"` for `Reviewer`.
   - Pass the exact resolved `target` (`providerInstanceId`, `model`, plus effort option only if exposed in `orchestrator_capabilities`).
2. **Mandatory read-only & non-delegation header in every `task` brief:**
   Start every `task` prompt with an explicit boundary block:
   `[READ-ONLY / 只读] Do not create, modify, stage, or delete any files. Do not run mutating commands. Do not delegate further (no delegate_task, no subagents).`
3. **Fresh session & self-contained brief:**
   Every `delegate_task` call launches a new child thread with zero access to the parent conversation or prior child sessions. Every `task` prompt must be completely self-contained and inline all needed context (goal, PRD/acceptance excerpt, exact file paths, `git diff` range or diff inspection command, test/error output, and prior round findings on re-reviews).
4. **Deterministic `clientRequestId` per call:**
   Always generate a fresh `clientRequestId` combining the task ID and round or gate:
   - `Reviewer` rounds: `<TaskID>-r<round>` (for example `T01-r1`, `T07-r2`, up to `T07-r5`).
   - `Advisor` gates: `adv-a-tasks`, `<TaskID>-adv-b`, `<TaskID>-adv-c`, `adv-d-final` (append `-2` only if a distinct follow-up consultation occurs at that gate).
5. **`wait` timeout recovery via `task_status` (never re-send):**
   - A `delegate_task(mode: "wait")` timeout is **not** a failure; the child run continues executing in T3Code.
   - Save the returned `taskId` and check the **same `taskId`** via `task_status(taskId: "<taskId>")` until it reaches a terminal state.
   - **Never** re-invoke `delegate_task` with a new `clientRequestId` for a timed-out in-flight task, and never edit scoped files while `Reviewer` is running.

## 5. Execution lifecycle

### Stage 1: Task queue resolution & Advisor Gate `(a)`
Resolve the ordered task queue (`T01`, `T02`, ...) from the first matching source before writing production code:
1. **Existing plan in conversation context:** If the conversation already holds an agreed plan or step list (for example from Plan Mode or user instructions), adopt it directly without re-planning from scratch or creating an unwanted `TASKS.md` / `tasks.md` file on disk (unless the user or repo conventions ask to persist one). Normalize its steps into numbered verifiable items (`T01`, `T02`, ...) with target scope, acceptance criteria, and local verification command(s).
2. **Existing task or plan file (`TASKS.md`, `tasks.md`, `TODO.md`, or user-named plan file):** Load its items in order (`T01`, `T02`, ...), adding or clarifying concrete verification commands in place where missing.
3. **Fresh requirement (no context plan or task file):** Inspect the PRD/acceptance doc, project conventions, and affected entry points (`how` if unfamiliar), then decompose into atomic, verifiable items (`T01`, `T02`, ...). Write `TASKS.md` / `tasks.md` only when the repository uses file-backed task tracking, the user asks for it, or multi-session handoff needs disk persistence; otherwise track the queue in the active session ledger / todo tool.
4. **Advisor Gate `(a)` (`clientRequestId: "adv-a-tasks"`):** Before modifying production code, send the goal, relevant PRD/context, codebase overview, and resolved task queue (`T01`..`Tn`) to `Advisor` to audit granularity, ordering, and missing edge cases (skip Gate `(a)` only when the user explicitly directs executing an already-reviewed plan as-is). Refine the task queue for valid findings (if you decline a suggestion, record the reason so it goes into the next relevant commit message).

### Stage 2: Sequential implementation & local verification per item
Work through the resolved task queue (`T01`, `T02`, ...) strictly **one item at a time** in the `Main Worker`:
1. Apply `poteto-mode` design principles (name data shapes first, keep changes minimal, keep changes scoped to the active item).
2. Implement the item and its tests.
3. Run build, typecheck, linter, and targeted tests locally (`principle-prove-it-works`).
4. **Debugging circuit breaker (Gate `(c)`):** If an item hits an unexpected bug or failing check, apply `systematic-debugging` / `principle-fix-root-causes`. If **2 debugging rounds fail to identify the root cause**, stop guessing and invoke **Advisor Gate `(c)`** (`<TaskID>-adv-c`) with the failing symptom, error logs, diff, and ruled-out hypotheses before attempting Fix 3.

### Stage 3: Per-item `Reviewer` diff gate (max 5 rounds + `[!]` circuit breaker)
Once an item passes all local checks, run the `Reviewer` gate before moving on:
1. **Dispatch `Reviewer` (`<TaskID>-r1`):**
   - Pass the active task item, relevant PRD/acceptance criteria, and exact `git diff` range (for example `git diff <base-sha>..HEAD` plus unstaged diff or exact working-tree commands if uncommitted, or commit range `<prev-sha>..<head-sha>`).
   - Include this strict review mandate in the brief:
     - Read the **entire diff** (do not skim or sample).
     - Hunt **exclusively for requirement omissions and concrete bugs/regressions**.
     - **Do not reject for optional "suggested enhancements", micro-optimizations, or stylistic preferences (`不得以"建议增强"打回`).**
     - Return a clear verdict (`PASS` or `REJECT`) with exact file, line, and defect evidence for every blocking finding.
2. **Handle `Reviewer` verdict:**
   - **`PASS`:** Mark the item `[x]` (in the tracked task file if file-backed, or in the session checklist/todo ledger if running from an in-context plan without creating a stray file), commit all changes for this item cleanly (include a one-sentence rationale in the commit message if any `Advisor` recommendation was declined on this item), and advance to the next item.
   - **`REJECT` on round 1 (`r1`):** Fix the concrete findings, re-verify locally, and dispatch a fresh `Reviewer` session (`<TaskID>-r2`) with the updated full diff and a concise summary of `r1` findings and fixes.
   - **`REJECT` on round 2 (`r2`):** **Mandatory Advisor Gate `(b)` (`<TaskID>-adv-b`) before coding Fix 3.** Send the goal, PRD excerpt, `r1` and `r2` findings, current diff, and hypotheses/attempts ruled out to `Advisor`. Apply `principle-attack-the-premise` if available to uncover the root cause, implement Fix 3, re-verify locally, and dispatch `<TaskID>-r3`.
   - **`REJECT` on round 3 or 4 (`r3` / `r4`):** Fix, re-verify locally, and dispatch `<TaskID>-r4` / `<TaskID>-r5` (with updated diff and cumulative open-issue ledger).
   - **`REJECT` on round 5 (`r5` fails):** **Trigger `[!]` circuit breaker:**
     1. If backed by a task file (`TASKS.md` / `tasks.md` / plan file), mark the item `[!]` and document the exact unresolved problem and `r5` `Reviewer` findings directly beneath that item. If running from an in-context plan without a task file, mark `[!]` in the session checklist/ledger and record the `[!]` tag, unresolved problem, and `r5` `Reviewer` findings in the commit message body instead of creating a stray file.
     2. Stage and `git commit` the item's state (including the updated task file when file-backed), and `git push` to the active working branch when a remote upstream is configured and pushing is permitted by branch/user safety rules (never force-push).
     3. Proceed to the next task item without spending a 6th review round.

## 6. Four-gate Advisor protocol

Consult `Advisor` **only** at these 4 moments. Do not invoke `Advisor` for routine coding questions or extra mid-item checks:

| Gate | Trigger Moment | `clientRequestId` | Required Self-Contained Payload |
|---|---|---|---|
| **(a)** | Task queue resolved (context plan, `TASKS.md` / `tasks.md`, or fresh split), before writing code | `adv-a-tasks` | Goal + PRD/context requirements + codebase overview + resolved task queue (`T01`..`Tn`) and order |
| **(b)** | An item is rejected by `Reviewer` for the **2nd time** (`r2` fails) | `<TaskID>-adv-b` | Goal + relevant PRD excerpt + `r1`/`r2` findings + `git diff` range + ruled-out assumptions |
| **(c)** | `systematic-debugging` / `principle-fix-root-causes` fails after **2 rounds** without a root cause | `<TaskID>-adv-c` | Goal + relevant PRD excerpt + exact error/repro output + diff + ruled-out hypotheses |
| **(d)** | All task items complete, before outputting the final Acceptance Checklist | `adv-d-final` | Goal + acceptance criteria + full change `git diff` range + task queue status (`[x]` and `[!]`) + verification outputs |

**Advisor authority boundaries:**
- `Advisor` provides **judgment only**: it never writes production patches, never issues `PASS`/`REJECT` review verdicts, and never expands project scope beyond the PRD.
- If the `Main Worker` decides **not** to adopt an `Advisor` recommendation, it **must** write a **one-sentence rationale** in the `git commit` message for that item explaining why.

## 7. Final delivery and acceptance checklist

After all task items in the resolved queue are either `[x]` or `[!]`:
1. Run the full project verification suite (build, lint, typecheck, unit/integration tests, plus T3Code `preview_*` / `device_*` checks if UI or native device behavior changed). If high-risk changes or contested design choices remain, optionally apply `interrogate`'s runnable-proof rule before closing.
2. Run **Advisor Gate `(d)`** (`clientRequestId: "adv-d-final"`) for the holistic final audit.
3. Apply `no-comments` and `unslop` if available, then deliver the final report with these four sections:
   - **Target binding summary:** Active Main Worker model, resolved `Advisor` (`providerInstanceId/model`, effort), and resolved `Reviewer` (`providerInstanceId/model`, effort).
   - **Acceptance checklist (`验收核对表`):** Row-by-row table mapped against the project acceptance doc, PRD, or agreed context plan:
     `| Requirement / Task ID | Status ([x] / [!]) | Verification Evidence & Commit | Review Rounds |`
   - **Advisor final audit conclusion (`终审结论`):** Gate `(d)` judgment summary plus any declined-advice commit rationales.
   - **Unresolved `[!]` items (`[!] 未解决条目单列`):** Dedicated section listing every `[!]` circuit-broken item with exact unresolved details and commit SHAs (or explicitly state `None` when zero `[!]` items exist).
