---
name: bm-t3code-orchestrate
description: "Orchestrate cross-model T3Code workflows with Main Worker sequential task-queue execution (context plan, TASKS.md/tasks.md, or fresh split), startup Advisor Agent tool/model and E2E mode selection (optional E2E Tester for DESIGN.md-aware Browser and Local Tool E2E, default Codex terra high), 4-gate Advisor (medium), and per-item 5-round Reviewer (high, [!] breaker) via orchestrator_capabilities, delegate_task (mode=async, Completion Wake), and task_status. Adapts interactionMode (plan when supported, default + strict read-only prompt for non-plan tools like Pi) with fail-closed binding and poteto-mode synergy. Use for /bm-t3code-orchestrate, $bm-t3code-orchestrate, /bm-t3code-orchestrate init, 'use t3code to orchestrate', '用 t3code 编排', '选模型', or '换模型'."
---
# T3Code cross-model orchestration

Coordinate T3Code coding tasks via `t3-code` Orchestrator V2 MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_status`, `preview_*`, `device_*`). One `Main Worker` implements task items sequentially (context plan, `TASKS.md`/`tasks.md`, or fresh split), cross-model `Advisor` and `Reviewer` act as read-only checks, and an optional user-selected `E2E Tester` runs Browser and/or Local Tool E2E. Delegated roles use `delegate_task(mode: "async")` with Completion Wake callbacks.

## 1. Role topology

| Role | Runtime & Dispatch | Default Target / Effort | Permissions & Boundaries |
|---|---|---|---|
| **Main Worker** | Current T3Code thread | Parent thread model | Resolves/splits queue, writes code and unit tests sequentially, runs local checks, dispatches subagents, owns Git commits/pushes, outputs Acceptance Checklist. |
| **Advisor** | `delegate_task` (`role: "general"`, `mode: "async"`, adaptive `plan`/`default` per Sec 4) | User-selected available Agent tool & model (`medium` if exposed) | Consulted **only at 4 gates** (`(a)`-`(d)`). Read-only judgment only: never edits files, delegates, rejects work, or expands scope. |
| **Reviewer** | `delegate_task` (`role: "review"`, `mode: "async"`, adaptive `plan`/`default` per Sec 4) | Cross-provider; `high` *(if exposed)* | Audits each item's full `git diff` strictly for requirement/design-spec omissions and concrete bugs. Never rejects for optional enhancements or style. Read-only; never delegates. |
| **E2E Tester** | `delegate_task` (`role: "test"` else `"general"`, `mode: "async"`, `interactionMode: "default"`) | Codex `terra` (`effort: high`) via catalog | Runs **Browser E2E** (`preview_*`/Playwright/dev servers, `DESIGN.md`-aware) and/or **Local Tool E2E** (CLI/scripts/local HTTP/MCP) within parent's `runtimeMode`. Never edits tracked files, commits, pushes, or delegates; puts scratch data in `/tmp` and cleans up test processes. |

## 2. Layered synergy with `poteto-mode`

When `poteto-mode` or `pstack` skills exist, split duties to avoid duplicate multi-model token cost:

1. **`poteto-mode` governs Main Worker quality:** restate goal (`in-your-own-words`), trace code (`how`), design data shapes first (`architect`, `principle-model-the-domain`, `principle-foundational-thinking`) **without** `architect` arena subagents, keep diffs small (`principle-laziness-protocol`, `principle-subtract-before-you-add`), sequence verifiable units (`principle-sequence-verifiable-units`), prove against real artifacts (`principle-prove-it-works`), and clean comments/prose (`no-comments`, `unslop`).
2. **`bm-t3code-orchestrate` owns all subagents:** suppress `poteto-mode`'s single-vendor subagents, `/arena` bakeoffs, and routine `/interrogate` panels; route `Advisor`, `Reviewer`, and `E2E Tester` via `delegate_task(mode: "async")` (`principle-guard-the-context-window`, `principle-prove-it-works`).
3. **Root-cause hooks:** pair Gate `(b)` (2nd `Reviewer` rejection) with `principle-attack-the-premise`, and Gate `(c)` (2 failed debug rounds) with `principle-fix-root-causes` / `systematic-debugging` (reproduce first, trace root cause, discard disproven edits).
4. **On-demand `interrogate` rule:** apply its runnable-proof requirement only to contested designs or high-risk final verification, never routine items.

## 3. Capability discovery, `init`, startup selection, and fail-closed resolution

### Interactive setup (`/bm-t3code-orchestrate init` or explicit model switch)
Trigger **only** on `/bm-t3code-orchestrate init`, `$bm-t3code-orchestrate init`, or explicit model-switch cues (`"选模型"`, `"换模型"`, `"choose models"`, `"configure models"`).

1. Call `orchestrator_capabilities` to list connected `providerInstances` (`driverKind`, `providerInstanceId`, `canRunChildTask`), visible `models`, effort options, `omittedModels` (search `terra` if hidden), and `plan` support (marking non-`plan` tools like `Pi` as `plan: unsupported -> prompt read-only`).
2. **Print the full catalog in chat first** before any question tool so every tool, model, `plan` status, and effort option is visible.
3. **Ask one question per role (`Advisor`, `Reviewer`, `E2E Tester`):**
   - `Advisor` (`medium`) & `Reviewer` (`high`): recommend distinct cross-provider, `plan`-capable tools/models from Main Worker while listing all installed available Agent tools.
   - `E2E Tester`: recommend live-resolved **Codex `terra`** (`high`) first, plus optional default E2E mode in `Notes`.
   - Always include `Custom model / Search hidden models` (`orchestrator_capabilities(search: "<keyword>")` when `omittedModels > 0`).
4. **Persist `## T3Code team routing`** in repo `AGENTS.md` or `~/.agents/t3code-team.md` (`| Role | Target | Effort | Notes |`). Stop after saving on `init`; resume task on mid-task switch.

### Pre-flight target resolution, startup Advisor & E2E selection, and fail-closed policy
Run before finalizing the task queue or editing files on every normal run:

1. **Inspect live catalog & filter to available Agent tools:** Call `orchestrator_capabilities`. **Never guess provider/model IDs.** Only expose and use `providerInstances` that are connected and runnable (`canRunChildTask: true`). Inspect `driverKind` and advertised capabilities/modes (plus known non-`plan` drivers like `pi`) to set `supportsPlanMode` (`true`/`false`). When `omittedModels > 0`, verify hidden slugs (`terra` or saved targets) via `orchestrator_capabilities(search: "<slug>")`.
2. **Startup interactive selection (`Advisor` Agent tool + `E2E` mode/model):**
   Unless already specified inline in the prompt, summarize live available Agent tools (`providerInstanceId` / `driverKind`, top models, `[plan: supported]` vs `[plan: unsupported, prompt read-only]`) and ask:
   - **Q1, `Advisor` Agent Tool & Model (`Advisor 使用的 Agent 工具与模型`, default `medium`):**
     - Show **only currently available (`canRunChildTask: true`) Agent tools** from `orchestrator_capabilities`.
     - List saved `Advisor` target (if available) or recommended cross-provider **`plan`-capable** tool (e.g. `Claude Code`, `Codex`) first, alongside other connected tools (e.g. `Pi [no native plan -> prompt read-only]`) + `Custom model / Search hidden models`.
   - **Q2, E2E Mode (`端到端测试运行方式`):**
     - `Subagent: Browser + Local Tool E2E` (parallel when independent)
     - `Subagent: Browser E2E` (`preview_*` / browser tools)
     - `Subagent: Local Tool E2E` (CLI / script / local service / MCP)
     - `Main Worker Direct / Skip E2E (Build & Unit Only)`
   - **Q3, `E2E Tester` Agent Tool & Model (when a `Subagent: ...` mode is chosen):**
     - **Default / first option:** live-resolved **Codex `terra` (`effort: high`)** (e.g. `<codexProviderInstanceId>/gpt-6.1-terra`, `high`; surface any distinct saved `E2E Tester` target alongside it; if no `terra` slug exists, note that explicitly and list available models without guessing) + `Custom model / Search hidden models`.
3. **Resolve `Reviewer` (`Prompt override -> Saved table -> Dynamic cross-provider`):**
   - Honor prompt overrides, `## T3Code team routing` (repo `AGENTS.md`, then `~/.agents/t3code-team.md`), then available (`canRunChildTask: true`) cross-provider models distinct from Main Worker, **preferring a `plan`-capable cross-provider Agent tool** over non-`plan` tools like `Pi` when auto-selecting (else apply Sec 4 read-only fallback).
   - Pass effort (`medium` `Advisor`, `high` `Reviewer`) only when exposed by the catalog for that model (unless overridden).
4. **Fail-Closed Rule vs `plan`-mode adaptation:**
   - For missing/unavailable providers, `canRunChildTask: false`, `provider_unavailable`, `model_unavailable`, auth, or quota errors: **STOP IMMEDIATELY**, report the unavailable target and live catalog, and **never** silently swap tools or models.
   - **Permitted `plan`-mode adaptation:** If a user-selected Agent tool lacks `interactionMode: "plan"` (in capabilities or rejected by `delegate_task` as unsupported `interactionMode`/`plan`), **keep that exact Agent tool and model** and dispatch with `interactionMode: "default"` + Sec 4's Reinforced Strict Read-Only Audit Contract.

## 4. T3Code `delegate_task` async protocol & Completion Wake

All `Advisor`, `Reviewer`, and `E2E Tester` calls use stateless `delegate_task(mode: "async")`. Never use `t3_thread_send` or `t3_thread_launch` for these roles.

1. **Role parameters, adaptive `interactionMode`, & boundary headers (first line of `task`):**
   - **`Advisor` (`role: "general"`, `mode: "async"`) & `Reviewer` (`role: "review"`, `mode: "async"`):**
     - **When `plan` mode is supported:** pass `interactionMode: "plan"` and prepend:
       `[READ-ONLY / 只读] Do not create, modify, stage, or delete any files. Do not run mutating commands. Do not delegate further (no delegate_task, no subagents).`
     - **When `plan` mode is NOT supported (e.g. `Pi`, or provider rejecting `interactionMode: "plan"`):** pass `interactionMode: "default"` (never pass `"plan"` to it again in this session) and prepend:
       `[STRICT READ-ONLY AUDIT / 严格只读审查 - NO NATIVE PLAN MODE] Your agent tool runs without native plan-mode sandboxing. Operate strictly read-only: NEVER create, edit, format, delete, stage, or commit any file; NEVER write temporary files inside the workspace; NEVER run state-changing, build-mutating, package-installing, or git-write shell commands (only read-only file views, rg/grep, and git status/diff/log/show are allowed); NEVER call delegate_task or spawn subagents. Return analysis and judgment text only.`
     - **Post-wake check:** After any non-`plan` (`interactionMode: "default"`) `Advisor`/`Reviewer` turn wakes, `Main Worker` runs `git status --porcelain` / `git diff` to verify no workspace files changed.
   - **`E2E Tester` (`role: "test"` else `"general"`, `mode: "async"`, `interactionMode: "default"`):**
     `[E2E TESTER / 不改业务代码] Run end-to-end verification only. Do not modify, stage, or commit tracked repository files. Keep scratch data in /tmp, clean up temporary test processes you start, and do not delegate further (no delegate_task, no subagents).`
2. **Fresh session & self-contained brief:** Each call launches a clean child thread with zero parent history. Inline all context (goal, PRD excerpt, `DESIGN.md` path/rules if UI applies, file paths, `git diff` range, test/error logs, E2E commands, prior round findings).
3. **Deterministic `clientRequestId`:**
   - `Reviewer`: `<TaskID>-r<round>` (`T01-r1`, `T07-r2`..`T07-r5`, `e2e-fix-r1`..).
   - `Advisor`: `adv-a-tasks`, `<TaskID>-adv-b`, `<TaskID>-adv-c`, `adv-d-final` (`-2` if needed).
   - `E2E Tester`: `e2e-r<round>`, parallel `e2e-browser-r<round>` + `e2e-tool-r<round>`, or `<TaskID>-e2e-r<round>`.
4. **Completion Wake lifecycle (no `wait`, no polling):**
   - After dispatching `delegate_task(mode: "async")` (including parallel `e2e-browser-r1` + `e2e-tool-r1` in one batch), save `taskId`(s), stop editing scoped files, **do not poll `task_status`**, and **end the `Main Worker` turn immediately**.
   - T3Code's **Completion Wake** callbacks `Main Worker` (`parentThreadId`) once children finish (`delegate_task` cannot callback an arbitrary third-party thread).
   - Call `task_status(taskId: "<taskId>")` **only** to inspect an existing `taskId` after an abnormal wake/interruption. Never re-send an in-flight task.

## 5. Execution lifecycle

### Stage 1: Task queue resolution, design spec discovery, & Advisor Gate `(a)`
Resolve the ordered task queue (`T01`, `T02`, ...) from the first matching source before coding:
1. **Existing plan in context:** Adopt an agreed context plan directly without re-planning or writing an unwanted `TASKS.md` / `tasks.md` (unless requested or repo-standard). Normalize into `T01`, `T02`, ... with scope, acceptance criteria, and local checks.
2. **Existing task/plan file (`TASKS.md`, `tasks.md`, `TODO.md`, or named plan):** Load items in order and add missing check commands in place.
3. **Fresh requirement:** Inspect PRD/requirements and entry points (`how`), split into atomic items (`T01`, `T02`, ...), and write `TASKS.md` / `tasks.md` only if repo-standard, user-requested, or needed across sessions; else track in the session ledger.
4. **Design spec detection (for UI):** Check for root `DESIGN.md` (or `.stitch/DESIGN.md`, `docs/DESIGN.md`, or user design spec) and record it for implementation, `Reviewer`, and Browser E2E.
5. **Advisor Gate `(a)` (`adv-a-tasks`):** Dispatch goal, PRD/context, design spec (if UI), codebase overview, and queue (`T01`..`Tn`), then end turn for Completion Wake (skip only if user directed executing an already-reviewed plan as-is). Refine valid findings; note declined advice for the commit message.

### Stage 2: Sequential implementation & local verification per item
Work through (`T01`, `T02`, ...) **one item at a time** in `Main Worker`:
1. Apply `poteto-mode` discipline (data shapes first, minimal diff, scoped edits). For UI items, follow the detected design spec's tokens/typography/layout (or existing CSS tokens if absent).
2. Implement code and unit tests, then run local build, typecheck, linter, and targeted tests (`principle-prove-it-works`).
3. **Debugging circuit breaker (Gate `(c)`):** Apply `systematic-debugging` / `principle-fix-root-causes`. After **2 failed root-cause rounds**, dispatch **Advisor Gate `(c)`** (`<TaskID>-adv-c`) with symptom, logs, diff, and ruled-out hypotheses, then end turn before Fix 3.

### Stage 3: Per-item `Reviewer` diff gate (max 5 rounds + `[!]` circuit breaker)
After each item passes local checks:
1. **Dispatch `Reviewer` (`<TaskID>-r1`):** Send item, PRD/acceptance excerpt (plus design spec for UI diffs), and exact `git diff` range; end turn for Completion Wake. Require reading the **entire diff**, hunting **exclusively for requirement/design-spec omissions and concrete bugs**, **never rejecting for optional enhancements or subjective style (`不得以"建议增强"打回`)**, and returning `PASS` or `REJECT` with exact file, line, and evidence.
2. **Handle verdict:**
   - **`PASS`:** Mark `[x]` (task file or session ledger), commit cleanly (add one-sentence rationale if `Advisor` advice was declined), and advance.
   - **`REJECT` (`r1`):** Fix concrete findings, re-verify locally, and dispatch `<TaskID>-r2` with updated diff and `r1` summary.
   - **`REJECT` (`r2`, 2nd rejection):** **Mandatory Advisor Gate `(b)` (`<TaskID>-adv-b`) before Fix 3.** Send goal, PRD excerpt, `r1`/`r2` findings, diff, and ruled-out assumptions; apply `principle-attack-the-premise`, fix, re-verify, and dispatch `<TaskID>-r3`.
   - **`REJECT` (`r3` / `r4`):** Fix, re-verify locally, and dispatch `<TaskID>-r4` / `<TaskID>-r5` with open-issue ledger.
   - **`REJECT` (`r5`, 5th round fails):** **Trigger `[!]` circuit breaker:** mark `[!]` and record unresolved problem + `r5` findings under the item in the task file (or session ledger + commit body if context-backed), `git commit`, `git push` to working branch if upstream exists and allowed (never force-push), and advance.

### Stage 4: End-to-end verification (per chosen E2E mode)
Run after task items reach `[x]`/`[!]` and before Gate `(d)` (or at an item milestone gated on E2E):
1. **When a `Subagent: ...` E2E mode was chosen:** `Main Worker` dispatches `E2E Tester` (`e2e-r1`) and ends turn for Completion Wake (for `Subagent: Browser + Local Tool E2E`, launch parallel `e2e-browser-r1` + `e2e-tool-r1` in one batch unless serialized by shared state):
   - **Browser E2E brief:** startup/URL steps, user journeys via `preview_*` / `device_*` or Playwright/browser, and console/network error checks. **Visual & layout audit:** when a design spec (`DESIGN.md`, etc.) exists, inspect screenshots + `getComputedStyle` values (typography/font colors, palette hexes, spacing/alignment, radius/elevation, breakpoints) and treat deviations as spec defects (`FAIL`). Without a design spec, check **objective visual/layout defects only** (text clipping/overflow, overlap, broken responsive layout/horizontal scroll, unreadable contrast, clear CSS token inconsistency) without subjective style nitpicks.
   - **Local Tool E2E brief:** exact build/CLI/script/API/MCP invocations, realistic `/tmp` fixtures/inputs, exit codes, stdout/stderr, and state assertions.
   - Require a structured `PASS` / `FAIL` report with commands/URLs run, outputs/screenshots, design/layout audit results, and minimal repro steps.
2. **On `FAIL`:** `Main Worker` fixes code (Gate `(c)` after 2 failed root-cause rounds), passes local checks + `Reviewer` (`e2e-fix-r1`..), and re-dispatches `E2E Tester` (`e2e-r2`, max 3 rounds before `[!]` with E2E repro evidence).
3. **When `Main Worker Direct / Skip E2E` was chosen:** run direct E2E (including design spec check if UI changed) or proceed with build/unit suite.

## 6. Four-gate Advisor protocol

Consult `Advisor` **only** at these 4 moments via `delegate_task(mode: "async")` + Completion Wake:

| Gate | Trigger Moment | `clientRequestId` | Required Self-Contained Payload |
|---|---|---|---|
| **(a)** | Task queue resolved, before writing code | `adv-a-tasks` | Goal + PRD/context + `DESIGN.md` (if UI) + codebase overview + queue (`T01`..`Tn`) |
| **(b)** | Item rejected by `Reviewer` for the **2nd time** (`r2`) | `<TaskID>-adv-b` | Goal + relevant PRD excerpt + `r1`/`r2` findings + `git diff` range + ruled-out assumptions |
| **(c)** | Debugging fails after **2 rounds** without root cause | `<TaskID>-adv-c` | Goal + relevant PRD excerpt + error/repro output + diff + ruled-out hypotheses |
| **(d)** | All items & Stage 4 E2E complete, before final checklist | `adv-d-final` | Goal + acceptance criteria + full `git diff` range + `[x]`/`[!]` status + local & E2E outputs |

`Advisor` gives **judgment only** (no patches, no `PASS`/`REJECT`, no scope expansion). Declining `Advisor` advice requires a **one-sentence rationale in that item's commit message**.

## 7. Final delivery and acceptance checklist

1. Run final full-project verification and **Advisor Gate `(d)`** (`adv-d-final`). Apply `no-comments` and `unslop` if available.
2. Deliver the final report with four sections:
   - **Target binding summary:** `Main Worker` model, `Advisor` (Agent tool/model, effort, `plan` vs prompt read-only mode), `Reviewer` (Agent tool/model, effort, `plan` vs prompt read-only mode), and E2E mode + `E2E Tester` target (if enabled).
   - **Acceptance checklist (`验收核对表`):** `| Requirement / Task ID | Status ([x] / [!]) | Verification, E2E & DESIGN Evidence / Commit | Review Rounds |`
   - **Advisor final audit conclusion (`终审结论`):** Gate `(d)` judgment summary plus any declined-advice commit rationales.
   - **Unresolved `[!]` items (`[!] 未解决条目单列`):** All `[!]` items (from `Reviewer` 5-round or `E2E Tester` 3-round breakers) with details and commit SHAs, or `None`.
