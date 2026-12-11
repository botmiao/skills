---
name: bm-t3code-orchestrate
description: "Orchestrate cross-model T3Code workflows with Main Worker sequential task-queue execution (context plan, TASKS.md/tasks.md, or fresh split), 4-gate read-only Advisor (medium), per-item 5-round read-only Reviewer (high, [!] breaker), and startup selection of an optional E2E Tester subagent for DESIGN.md-aware Browser and Local Tool E2E (default Codex terra high) via orchestrator_capabilities, delegate_task (mode=async, Completion Wake), and task_status. Enforces fail-closed model binding, init routing, and poteto-mode synergy. Use for /bm-t3code-orchestrate, $bm-t3code-orchestrate, /bm-t3code-orchestrate init, 'use t3code to orchestrate', '用 t3code 编排', '选模型', or '换模型'."
---
# T3Code cross-model orchestration

Coordinate T3Code coding tasks through a cross-model loop using `t3-code` Orchestrator V2 MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_status`, plus `preview_*` / `device_*`). One `Main Worker` executes ordered task items sequentially (from an in-context plan, `TASKS.md` / `tasks.md`, or fresh split), cross-model `Advisor` and `Reviewer` act as read-only checks, and an optional user-selected `E2E Tester` subagent runs Browser and/or Local Tool E2E. All delegated roles run via `delegate_task(mode: "async")` and callback to `Main Worker` via T3Code Completion Wake.

## 1. Role topology

| Role | Runtime & Dispatch | Default Target / Effort | Permissions & Boundaries |
|---|---|---|---|
| **Main Worker (Orchestrator & Implementer)** | Current T3Code thread | Parent thread model | Resolves/decomposes task queue, writes code and unit tests sequentially, runs local checks, dispatches `Advisor`, `Reviewer`, and `E2E Tester`, owns Git commits/pushes, and outputs Acceptance Checklist. |
| **Advisor (Read-only consultant)** | `delegate_task` (`role: "general"`, `mode: "async"`, `interactionMode: "plan"`) | Cross-provider; `medium` *(if exposed)* | Consulted **only at 4 gates** (`(a)`-`(d)`). Read-only. Judgment only: never edits files, delegates, rejects work, or expands scope. |
| **Reviewer (Read-only diff auditor)** | `delegate_task` (`role: "review"`, `mode: "async"`, `interactionMode: "plan"`) | Cross-provider; `high` *(if exposed)* | Audits each item's full `git diff` strictly for requirement/design-spec omissions and concrete bugs. Never rejects for optional enhancements or subjective style. Read-only; never delegates. |
| **E2E Tester (Delegated E2E subagent, user-selected)** | `delegate_task` (`role: "test"` if supported else `"general"`, `mode: "async"`, `interactionMode: "default"`) | Codex `terra` (`effort: high`) via catalog | Runs **Browser E2E** (`preview_*`/Playwright/dev servers, `DESIGN.md`-aware) and/or **Local Tool E2E** (CLI/scripts/local HTTP/MCP) within parent's `runtimeMode` ceiling to keep noisy logs out of `Main Worker`. Never edits tracked files, commits, pushes, or delegates; uses `/tmp` for scratch data and cleans up spawned test processes. |

## 2. Layered synergy with `poteto-mode`

When `poteto-mode` or `pstack` skills are available, partition responsibilities to avoid a double multi-model token tax:

1. **`poteto-mode` governs Main Worker discipline and code quality:** restate goal (`in-your-own-words`), trace unfamiliar code (`how`), design data shapes and boundaries first (`architect`, `principle-model-the-domain`, `principle-foundational-thinking`) **without** spawning `architect`'s multi-model arena subagents, keep diffs minimal (`principle-laziness-protocol`, `principle-subtract-before-you-add`), sequence verifiable units (`principle-sequence-verifiable-units`), verify against real artifacts (`principle-prove-it-works`), and clean comments/prose (`no-comments`, `unslop`).
2. **`bm-t3code-orchestrate` owns all subagent and cross-model dispatch:** suppress `poteto-mode`'s single-vendor subagents, `/arena` bakeoffs, and routine per-item `/interrogate` panels. Route `Advisor`, `Reviewer`, and `E2E Tester` exclusively via T3Code `delegate_task(mode: "async")` (fulfilling `principle-guard-the-context-window` and `principle-prove-it-works` by offloading heavy E2E runs).
3. **Root-cause hooks:** pair **Advisor Gate `(b)`** (2nd `Reviewer` rejection) with `principle-attack-the-premise`, and **Advisor Gate `(c)`** (2 failed debug rounds) with `principle-fix-root-causes` / `systematic-debugging` (reproduce first, trace to first bad state, discard disproven edits).
4. **On-demand `interrogate` evidence rule:** apply `interrogate`'s runnable-proof standard only for contested designs or high-risk final verification, never on routine task items.

## 3. Capability discovery, `init`, startup E2E choice, and fail-closed resolution

### Interactive model selection (`/bm-t3code-orchestrate init` or explicit model switch)
Trigger **only** for `/bm-t3code-orchestrate init`, `$bm-t3code-orchestrate init`, or explicit model-switch requests (`"选模型"`, `"换模型"`, `"choose models"`, `"configure models"`). Never interrupt normal runs with `Advisor`/`Reviewer` pickers unless a target is unavailable.

1. Call `orchestrator_capabilities` to list `providerInstances`, visible `models`, effort options, and `omittedModels` (search `terra` if hidden).
2. **Print the full catalog in chat first** before calling any question tool so all providers, models, and effort options are visible.
3. **Ask one question per role (`Advisor`, `Reviewer`, `E2E Tester`):**
   - `Advisor` (`medium`) and `Reviewer` (`high`): recommend distinct cross-provider models from Main Worker.
   - `E2E Tester`: recommend live-resolved **Codex `terra`** (`effort: high`) first, plus optional default E2E mode in `Notes`.
   - Always include `Custom model / Search hidden models` (`orchestrator_capabilities(search: "<keyword>")` when `omittedModels > 0`).
4. **Persist `## T3Code team routing`** in repository `AGENTS.md` or `~/.agents/t3code-team.md` (`| Role | Target | Effort | Notes |`). Stop after saving on `init`; continue on mid-task switch.

### Pre-flight target resolution, startup E2E prompt, and fail-closed policy
Execute before finalizing the task queue or editing files on every normal run:

1. **Inspect live catalog first:** Call `orchestrator_capabilities`. **Never guess or hardcode provider or model IDs.** Bind exact `providerInstanceId` and `model` values; when `omittedModels > 0`, verify hidden slugs (`terra` or saved targets) with `orchestrator_capabilities(search: "<slug>")`.
2. **Resolve `Advisor` and `Reviewer` (`Prompt override -> Saved table -> Dynamic cross-provider`):**
   - Honor prompt overrides, then `## T3Code team routing` (repo `AGENTS.md`, then `~/.agents/t3code-team.md`), then available (`canRunChildTask: true`) cross-provider models distinct from Main Worker (two distinct external families when 3+ providers exist).
   - Set `Advisor` to `medium` and `Reviewer` to `high` only when the catalog exposes effort options for that model (unless overridden); omit effort otherwise.
3. **Startup E2E mode & `E2E Tester` model choice:**
   Unless the prompt already specifies both the E2E mode and `E2E Tester` model (or skips E2E), summarize the live catalog (highlighting resolved Codex `terra` and any saved `E2E Tester` entry) and ask the user via question tool or numbered prompt:
   - **Q1, E2E Mode (`端到端测试运行方式`):**
     - `Subagent: Browser + Local Tool E2E` (delegate both to `E2E Tester`, in parallel when independent)
     - `Subagent: Browser E2E` (delegate web/UI E2E via `preview_*` / browser tools)
     - `Subagent: Local Tool E2E` (delegate CLI / script / local service / MCP E2E)
     - `Main Worker Direct / Skip E2E (Build & Unit Only)` (no `E2E Tester` subagent)
   - **Q2, `E2E Tester` Model (when a `Subagent: ...` mode is chosen):**
     - **Default / first option:** live-resolved **Codex `terra` (`effort: high`)** from `orchestrator_capabilities` (e.g. `<codexProviderInstanceId>/gpt-6.1-terra`, `high`; surface any distinct saved `E2E Tester` target alongside it; if no `terra` slug exists, note that explicitly and list available models without guessing).
     - Additional catalog models + `Custom model / Search hidden models`.
4. **Strict Fail-Closed Rule (No Silent Substitution):**
   - Applies to `Advisor`, `Reviewer`, and (when selected) `E2E Tester`.
   - If a requested, saved, or selected target is missing, marked `canRunChildTask: false`, or fails at runtime (`provider_unavailable`, `model_unavailable`, auth, or quota error), **STOP IMMEDIATELY**, report the unavailable target and catalog state, and **never** silently swap or downgrade models.
   - If `Advisor`/`Reviewer` are unconfigured and no usable cross-provider target exists, stop at pre-flight and ask the user to connect providers or run `/bm-t3code-orchestrate init`.

## 4. T3Code `delegate_task` async protocol & Completion Wake

All `Advisor`, `Reviewer`, and `E2E Tester` calls use stateless `delegate_task(mode: "async")`. Never use `t3_thread_send` or `t3_thread_launch` for these roles.

1. **Role parameters & boundary headers (first line of every `task` prompt):**
   - **`Advisor` (`role: "general"`, `mode: "async"`, `interactionMode: "plan"`) & `Reviewer` (`role: "review"`, `mode: "async"`, `interactionMode: "plan"`):**
     `[READ-ONLY / 只读] Do not create, modify, stage, or delete any files. Do not run mutating commands. Do not delegate further (no delegate_task, no subagents).`
   - **`E2E Tester` (`role: "test"` if supported else `"general"`, `mode: "async"`, `interactionMode: "default"`):**
     `[E2E TESTER / 不改业务代码] Run end-to-end verification only. Do not modify, stage, or commit tracked repository files. Keep scratch data in /tmp, clean up temporary test processes you start, and do not delegate further (no delegate_task, no subagents).`
2. **Fresh session & self-contained brief:** Each call starts a new child thread with zero parent history. Inline all context (goal, PRD/acceptance excerpt, `DESIGN.md` path/rules if UI applies, exact paths, `git diff` range, test/error logs, startup/E2E commands, and prior round findings).
3. **Deterministic `clientRequestId` per call:**
   - `Reviewer`: `<TaskID>-r<round>` (`T01-r1`, `T07-r2`..`T07-r5`, `e2e-fix-r1`..).
   - `Advisor`: `adv-a-tasks`, `<TaskID>-adv-b`, `<TaskID>-adv-c`, `adv-d-final` (append `-2` if needed).
   - `E2E Tester`: `e2e-r<round>`, parallel `e2e-browser-r<round>` + `e2e-tool-r<round>`, or `<TaskID>-e2e-r<round>`.
4. **Completion Wake callback lifecycle (no `wait` blocking, no polling):**
   - After calling `delegate_task(mode: "async")` (including parallel fan-out such as `e2e-browser-r1` + `e2e-tool-r1` in one batch), save `taskId`(s), stop editing scoped files, **do not poll `task_status`**, and **end the `Main Worker` turn immediately**.
   - T3Code's **Completion Wake** automatically callbacks and resumes `Main Worker` (`parentThreadId`) when child runs finish (arbitrary third-party callback threads are not supported by `delegate_task`).
   - Use `task_status(taskId: "<taskId>")` **only** to inspect an existing `taskId` after an abnormal wake/interruption. Never re-invoke `delegate_task` for an in-flight task.

## 5. Execution lifecycle

### Stage 1: Task queue resolution, design spec discovery, & Advisor Gate `(a)`
Resolve the ordered task queue (`T01`, `T02`, ...) from the first matching source before coding:
1. **Existing plan in context:** Adopt an agreed context plan directly without re-planning or writing an unwanted `TASKS.md` / `tasks.md` (unless requested or repo-standard). Normalize into `T01`, `T02`, ... with scope, acceptance criteria, and local checks.
2. **Existing task/plan file (`TASKS.md`, `tasks.md`, `TODO.md`, or named plan):** Load items in order and add missing check commands in place.
3. **Fresh requirement:** Inspect PRD/requirements and entry points (`how`), decompose into atomic items (`T01`, `T02`, ...), and write `TASKS.md` / `tasks.md` only if repo-standard, user-requested, or needed across sessions; else track in the session ledger.
4. **Design spec detection (for UI tasks):** Check for root `DESIGN.md` (or `.stitch/DESIGN.md`, `docs/DESIGN.md`, or a user-specified design spec) and record its path for implementation, `Reviewer`, and Browser E2E.
5. **Advisor Gate `(a)` (`adv-a-tasks`):** Dispatch with goal, PRD/context, detected design spec (if UI), codebase overview, and queue (`T01`..`Tn`), then end turn for Completion Wake (skip only if user directed executing an already-reviewed plan as-is). Refine valid findings; note declined advice for the commit message.

### Stage 2: Sequential implementation & local verification per item
Work through (`T01`, `T02`, ...) strictly **one item at a time** in `Main Worker`:
1. Apply `poteto-mode` discipline (data shapes first, minimal diff, scoped edits). For UI items, follow the detected design spec's tokens/typography/layout (or existing project CSS tokens if none exists).
2. Implement code and unit tests, then run local build, typecheck, linter, and targeted tests (`principle-prove-it-works`).
3. **Debugging circuit breaker (Gate `(c)`):** Apply `systematic-debugging` / `principle-fix-root-causes`. After **2 failed root-cause debugging rounds**, dispatch **Advisor Gate `(c)`** (`<TaskID>-adv-c`) with symptom, logs, diff, and ruled-out hypotheses, then end turn before Fix 3.

### Stage 3: Per-item `Reviewer` diff gate (max 5 rounds + `[!]` circuit breaker)
After each item passes local checks:
1. **Dispatch `Reviewer` (`<TaskID>-r1`):** Send active item, PRD/acceptance excerpt (plus detected design spec for UI diffs), and exact `git diff` range; end turn for Completion Wake. Require `Reviewer` to read the **entire diff**, hunt **exclusively for requirement/design-spec omissions and concrete bugs**, **never reject for optional enhancements or subjective style (`不得以"建议增强"打回`)**, and return `PASS` or `REJECT` with exact file, line, and defect evidence.
2. **Handle verdict:**
   - **`PASS`:** Mark `[x]` (in the tracked task file or session ledger), commit cleanly (add one-sentence rationale if `Advisor` advice was declined), and advance.
   - **`REJECT` (`r1`):** Fix concrete findings, re-verify locally, and dispatch `<TaskID>-r2` with updated diff and `r1` summary.
   - **`REJECT` (`r2`, 2nd rejection):** **Mandatory Advisor Gate `(b)` (`<TaskID>-adv-b`) before Fix 3.** Send goal, PRD excerpt, `r1`/`r2` findings, diff, and ruled-out assumptions; apply `principle-attack-the-premise`, fix, re-verify, and dispatch `<TaskID>-r3`.
   - **`REJECT` (`r3` / `r4`):** Fix, re-verify locally, and dispatch `<TaskID>-r4` / `<TaskID>-r5` with open-issue ledger.
   - **`REJECT` (`r5`, 5th round fails):** **Trigger `[!]` circuit breaker:** mark `[!]` and record unresolved problem + `r5` findings under the item in the task file (or in session ledger + commit body if context-backed), `git commit`, `git push` to working branch if upstream exists and allowed (never force-push), and continue to the next item.

### Stage 4: End-to-end verification (per chosen E2E mode)
Run after task items reach `[x]`/`[!]` and before Gate `(d)` (or at an item milestone when gated on E2E):
1. **When a `Subagent: ...` E2E mode was chosen:** `Main Worker` dispatches `E2E Tester` (`e2e-r1`) and ends turn for Completion Wake (for `Subagent: Browser + Local Tool E2E`, launch parallel `e2e-browser-r1` + `e2e-tool-r1` in one batch unless serialized by shared state):
   - **Browser E2E brief:** startup/URL steps, user journeys via `preview_*` / `device_*` or Playwright/browser tools, and console/network error checks. **Visual & layout audit:** when a design spec (`DESIGN.md`, etc.) exists, instruct `E2E Tester` to inspect screenshots + `getComputedStyle` values (typography/font colors, palette hexes, spacing/alignment, radius/elevation, breakpoints) and treat deviations as spec defects (`FAIL`). When no design spec exists, check **objective visual/layout defects only** (text clipping/overflow, overlap, broken responsive layout/horizontal scroll, unreadable contrast, clear CSS token inconsistency) without subjective style nitpicks.
   - **Local Tool E2E brief:** exact build/CLI/script/API/MCP invocations, realistic `/tmp` fixtures/inputs, exit codes, stdout/stderr, and state assertions.
   - Require a structured `PASS` / `FAIL` report with commands/URLs run, outputs/screenshots, design/layout audit results, and minimal repro steps.
2. **On `FAIL`:** `Main Worker` fixes code (Gate `(c)` after 2 failed root-cause rounds), passes local checks + `Reviewer` (`e2e-fix-r1`..), and re-dispatches `E2E Tester` (`e2e-r2`, max 3 rounds before marking `[!]` with E2E repro evidence).
3. **When `Main Worker Direct / Skip E2E` was chosen:** run direct E2E (including design spec check if UI changed) or proceed with build/unit suite.

## 6. Four-gate Advisor protocol

Consult `Advisor` **only** at these 4 moments via `delegate_task(mode: "async")` + Completion Wake:

| Gate | Trigger Moment | `clientRequestId` | Required Self-Contained Payload |
|---|---|---|---|
| **(a)** | Task queue resolved, before writing code | `adv-a-tasks` | Goal + PRD/context + `DESIGN.md` (if UI) + codebase overview + queue (`T01`..`Tn`) |
| **(b)** | Item rejected by `Reviewer` for the **2nd time** (`r2`) | `<TaskID>-adv-b` | Goal + relevant PRD excerpt + `r1`/`r2` findings + `git diff` range + ruled-out assumptions |
| **(c)** | Debugging fails after **2 rounds** without root cause | `<TaskID>-adv-c` | Goal + relevant PRD excerpt + error/repro output + diff + ruled-out hypotheses |
| **(d)** | All items & Stage 4 E2E complete, before final checklist | `adv-d-final` | Goal + acceptance criteria + full `git diff` range + `[x]`/`[!]` status + local & E2E verification outputs |

`Advisor` gives **judgment only** (no patches, no `PASS`/`REJECT`, no scope expansion). Declining `Advisor` advice requires a **one-sentence rationale in that item's commit message**.

## 7. Final delivery and acceptance checklist

1. Run final full-project verification and **Advisor Gate `(d)`** (`adv-d-final`). Apply `no-comments` and `unslop` if available.
2. Deliver the final report with four sections:
   - **Target binding summary:** `Main Worker` model, `Advisor` (`providerInstanceId/model`, effort), `Reviewer` (`providerInstanceId/model`, effort), and E2E mode + `E2E Tester` target (if enabled).
   - **Acceptance checklist (`验收核对表`):** `| Requirement / Task ID | Status ([x] / [!]) | Verification, E2E & DESIGN Evidence / Commit | Review Rounds |`
   - **Advisor final audit conclusion (`终审结论`):** Gate `(d)` judgment summary plus any declined-advice commit rationales.
   - **Unresolved `[!]` items (`[!] 未解决条目单列`):** All `[!]` items (from `Reviewer` 5-round or `E2E Tester` 3-round breakers) with details and commit SHAs, or `None`.
