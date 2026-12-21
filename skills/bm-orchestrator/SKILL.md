---
name: bm-orchestrator
description: "Agent-agnostic multi-role coding orchestration with dynamic live-catalog model routing, deterministic anti-drift gate (orch-gate.mjs), 4-gate read-only Advisor, 5-round Reviewer cap, optional parallel disjoint write-only Stage 2 workers, and mandatory black-box E2E across T3Code, Paseo, Antigravity, or generic subagent runtimes. Use for /bm-orchestrator, $bm-orchestrator, /bm-orchestrator init, '多模型编排', '编排开发', '选模型', or '换模型'."
---
# Agent-agnostic multi-role orchestration

Coordinate multi-role engineering execution on any agent runtime via thin runtime adapters ([`references/adapters/`](references/adapters/t3code.md)), deterministic gate CLI [`scripts/orch-gate.mjs`](scripts/orch-gate.mjs), and [`references/gate-and-e2e-protocol.md`](references/gate-and-e2e-protocol.md). Never hardcode model slugs or external skill names: discover live capabilities from the host runtime, recommend by role traits, enforce read-only `Advisor`/`Reviewer` boundaries, and require real black-box E2E for executable code.

## 1. Runtime adapter & role topology

Detect the active host runtime and load the matching adapter before discovering models or dispatching:
- **T3Code** (`orchestrator_capabilities`, `delegate_task` MCP): [`references/adapters/t3code.md`](references/adapters/t3code.md)
- **Paseo** (`paseo` skill / saved Agent Profiles): [`references/adapters/paseo.md`](references/adapters/paseo.md)
- **Antigravity** (`invoke_subagent` `teamwork`/`self`/`research`): [`references/adapters/antigravity.md`](references/adapters/antigravity.md)
- **Other subagent or CLI host** (Claude Code, Codex, Pi, OpenCode, or local CLI): [`references/adapters/generic-subagent.md`](references/adapters/generic-subagent.md)

| Role | Responsibility & Boundaries | Effort (if exposed) |
|---|---|---|
| **Main Worker** | Current thread. Owns queue, shared contracts, coding (plus UI if `frontend=main`), unified Stage 2 checks, `Reviewer` triage, `orch-gate.mjs`, commits/pushes, and final checklist. | Host model |
| **Frontend Worker** *(optional)* | Write-scoped subagent editing ONLY listed UI, styling, component, and `DESIGN.md` files. No backend edits, git writes, or nested delegation. | `medium` |
| **Slice Worker** *(optional, `parallel-disjoint`)* | Concurrent write-only Stage 2 worker owning strictly disjoint file paths (`code + unit tests`), returning immediately without running build/test/git writes. | `medium` |
| **Advisor** | Read-only consultation at **4 gates only** (`(a)`-`(d)`, incl. arbitration & `r5` closure). No edits, delegation, or scope creep. | `medium` |
| **Reviewer** | Read-only `git diff` audit per-subtask (`<TaskID>-r1..r5`) or per-parent (`PARENT-r1..r5`, **NO `r6`**) for requirement/`DESIGN.md` bugs and omissions only (never reject for style/enhancements). | `high` |
| **E2E Tester** | Mandatory black-box verification for executable code (unless `main-direct` or docs-only `skip`): **Browser E2E** (`DESIGN.md`-aware) and/or **Non-UI System E2E** (API/CLI/MCP/SDK/Pipeline). No tracked edits/git/delegation; scratch in system temp dir; cleans processes. | `high` |

## 2. Dynamic capability discovery, `init`, & startup confirmation

### Capability-trait recommendation policy (zero hardcoded model slugs)
Resolve each role in strict priority order: **`Explicit prompt > Saved routing table > Live catalog trait recommendation`**. Never hardcode specific model names or assume a tool permanently lacks native read-only/`plan` mode:
1. **Discover live catalog** via the active adapter (`Discover` primitive). Keep runnable targets and inspect native read-only/`plan` capability flags. Only query hidden/omitted models for targets saved in the routing table or when the user chooses `Custom / Search hidden models`.
2. **Recommend from live catalog by role traits:**
   - **Advisor:** Prefer runnable cross-provider target (different model family from `Main Worker`) with native read-only/`plan` support and strong reasoning.
   - **Reviewer:** Prefer runnable cross-provider target (distinct from `Main Worker`, and distinct from `Advisor` when 3+ providers exist) with native read-only/`plan` support.
   - **Frontend Worker:** Present `Main Worker` alongside strong frontend/multimodal coding candidates from the live catalog.
   - **E2E Tester:** Recommend strong tool-use / browser / vision-capable candidates from the live catalog.
   - **Single-model runtimes:** If the host only supports inherited/single-model subagents, operate in **same-model role-isolated mode** (fresh context per role) while keeping all gates, caps, and E2E requirements intact.

### Interactive setup (`/bm-orchestrator init` or model switch)
Trigger only on `/bm-orchestrator init`, `$bm-orchestrator init`, or `"选模型"` / `"换模型"` / `"choose models"` / `"configure models"`:
1. Print the live runnable catalog (target ID, model, effort support, native read-only/`plan` support).
2. Ask the user to bind `Advisor`, `Reviewer`, `Frontend Worker` (`main` vs dedicated target), `E2E Tester`, and optional defaults (`e2e`, `review-timing`, `test-timing`, `exec-mode`).
3. Save `## Orchestrator team routing` in repo `AGENTS.md` or `~/.agents/orchestrator-team.md` (`| Role | Target | Effort | Notes |`). Stop on `init`; resume on mid-task switch.

### Pre-flight one-step startup confirmation & gate init
Before editing files:
1. Auto-detect repository delivery surface (`both` for UI+backend, `browser` for UI-only, `non-ui` for API/CLI/MCP/SDK/Pipeline, `skip` only for docs/static-config-only) and resolve recommended bindings from the live catalog or saved routing table.
2. Unless already specified inline or fully saved via `init`, print a compact **1-step confirmation table** covering:
   - `Advisor` & `Reviewer` targets (noting native read-only vs strict prompt read-only)
   - `Frontend UI Owner` (`main` vs dedicated target)
   - `Stage 2 Execution Mode` (`sequential` default vs `parallel-disjoint` write-only fast return)
   - `E2E Mode` & `E2E Tester` (`both` / `browser` / `non-ui` / `main-direct`; `skip` only for docs/static-config)
   - `Review & E2E Timing` (`review=per-subtask, e2e=per-parent` default balanced, or `per-subtask`/`per-parent` combinations)
   Ask the user to reply `"确认"` / `"go"` to start immediately, or override any row.
3. **Fail-Closed vs read-only adaptation:** If a requested/saved target is unavailable or fails auth/quota, **STOP** and report the live catalog (never silently swap). If a target lacks native read-only/`plan` mode, keep the target and use strict read-only prompt headers plus post-wake `git status`/`git diff` verification.
4. **Init isolated gate:**
   Run `node <skill-dir>/scripts/orch-gate.mjs init --adapter "<adapter>" --advisor "<advisor>" --reviewer "<reviewer>" --frontend "<main|target>" --e2e "<browser|non-ui|both|main-direct|skip>" --exec-mode "<sequential|parallel-disjoint>" --review-timing "<per-subtask|per-parent>" --test-timing "<per-subtask|per-parent>"` and record `SESSION_ID`.

## 3. Delegation protocol & anti-drift guards

Consult [`references/gate-and-e2e-protocol.md`](references/gate-and-e2e-protocol.md) for verbatim boundary headers, `[GATE-ANCHOR]` templates, timing matrix, and E2E checklists:
1. **Pre-dispatch hard check:** Run `node <skill-dir>/scripts/orch-gate.mjs check --session "<SESSION_ID>" --id "<clientRequestId>"` before every subagent dispatch. On `BLOCKED` (exit `!= 0`), obey the directive and do NOT dispatch. If the runtime dispatch fails transiently (rate limit, timeout, network error) before the subagent runs, run `orch-gate.mjs rollback --session "<SESSION_ID>" --id "<clientRequestId>"`.
2. **Pre-sleep `[GATE-ANCHOR]` & round echo:** When waiting on an async wake, print `[GATE-ANCHOR | ...]` from `orch-gate.mjs` as the **last line of `Main Worker`'s turn** and do not poll. Instruct `Reviewer` to start with `[ROUND <k>/5 VERDICT: PASS | REJECT]` (`[ROUND 5/5 FINAL VERDICT: PASS | REJECT - NO r6 ALLOWED]` on `r5`).
3. **Post-compaction recovery:** Run `node <skill-dir>/scripts/orch-gate.mjs status --session "<SESSION_ID>"` and re-read this `SKILL.md`.
4. **Post-wake workspace audit:** After any prompt-enforced read-only subagent, `Frontend Worker`, or `Slice Worker` returns, run `git status --porcelain` and `git diff --stat` to verify zero out-of-scope edits.
5. **Standard request IDs:**
   - `Reviewer`: `<TaskID>-r1..r5`, `PARENT-r1..r5`, `<TaskID>-e2e-fix-r1..r5`, `e2e-fix-r1..r5`
   - `Frontend Worker`: `<TaskID>-fe-r1..r5`, `fe-r1..r5`; `Slice Worker`: `<TaskID>-wk-r1..r5`, `wk-r1..r5`
   - `Advisor`: `adv-a-tasks`, `<Scope>-adv-arb`, `<Scope>-adv-b`, `<TaskID>-adv-c`, `<Scope>-adv-r5`, `adv-d-final`
   - `E2E Tester`: `e2e-r1..r3`, `e2e-browser-r1..r3`, `e2e-non-ui-r1..r3`, `<TaskID>-e2e-r1..r3`, `<TaskID>-e2e-browser-r1..r3`, `<TaskID>-e2e-non-ui-r1..r3`

## 4. Execution lifecycle

### Stage 1: Queue, contracts, design spec, & Advisor Gate `(a)`
Record `BASE_SHA` before `T01`; resolve ordered queue (`T01..Tn`) from context plan, existing task file (`TASKS.md`/`tasks.md`/`TODO.md`), or fresh requirement breakdown (trace entry points before splitting). Detect `DESIGN.md` / `.stitch/DESIGN.md` / `docs/DESIGN.md` for UI tasks. Run `orch-gate.mjs check --id "adv-a-tasks"` and dispatch **Advisor Gate `(a)`** (skip only on pre-reviewed plans).

### Stage 2: Implementation & local checks
- **Mode A: `sequential` (default):** Execute `T01..Tn` in order. Non-UI tasks (and UI when `frontend=main`) run in `Main Worker`. When `frontend` binds a dedicated `Frontend Worker` and `T<k>` touches UI/design, `Main Worker` freezes data/API contracts first, dispatches `<TaskID>-fe-r1` with an explicit file allowlist, verifies `git diff` scope on return, then runs local build, typecheck, lint, and unit tests.
- **Mode B: `parallel-disjoint` (optional for independent slices):**
  1. `Main Worker` lands shared contracts (types, schemas, OpenAPI/proto, routes, configs) first and partitions strictly disjoint `Allowed Write Paths` so no two workers touch the same file.
  2. Run `orch-gate.mjs check --id "<TaskID>-wk-r1"` (or `<TaskID>-fe-r1` for UI) per slice and launch concurrent **write-only fast-return** workers. Workers write implementation + unit test files and **return immediately without running builds, typechecks, tests, linters, or git writes** (preventing lock/cache contention).
  3. After all slices return, `Main Worker` audits `git status --porcelain` / `git diff --stat` and runs unified build, typecheck, lint, and unit tests once across the workspace.
- **Debugging Gate `(c)`:** After **2 failed root-cause rounds**, stop patching symptoms; run `orch-gate.mjs check --id "<TaskID>-adv-c"` and consult `Advisor` before Fix 3.
- **Cadence branching:** Follow the timing matrix in [`references/gate-and-e2e-protocol.md`](references/gate-and-e2e-protocol.md) Sec 5 (`per-subtask` vs `per-parent`).

### Stage 3: `Reviewer` diff gate (`r1..r5`), triage, & `Advisor` `r5` closure (`<Scope>` = `<TaskID>` or `PARENT`)
Run `orch-gate.mjs check` before every dispatch:
1. **Dispatch `Reviewer` (`<Scope>-r1..r5`):** Send task items, PRD/`DESIGN.md`, exact `git diff` range, and round-echo prompt. Hunt requirement/`DESIGN.md` omissions and real bugs only (**never reject for style or optional enhancements**).
2. **`Main Worker` triage on `REJECT` (`r1..r4`):** Verify findings against PRD, `DESIGN.md`, and runtime/test evidence:
   - **Disputed:** Dispatch `<Scope>-adv-arb`. `Reviewer` upheld -> fix + `<Scope>-r<N+1>`. `Main Worker` upheld -> `PASS` (if no valid items remain) or prepend `[ADVISOR ARBITRATION RULING - CLOSED: <summary>]` to `<Scope>-r<N+1>`.
   - **Valid defect:** Fix directly (or `<TaskID>-fe-r<N>` / `<TaskID>-wk-r<N>`, max 5, for delegated files), re-run Stage 2 checks, dispatch `<Scope>-r<N+1>`. After `r2` valid bounce, `<Scope>-adv-b` is mandatory before `r3`.
3. **`PASS`:** Mark `[x]`, commit (noting declined advice or rulings), and advance.
4. **`REJECT` on `r5` -> `Advisor` Final Decision (`<Scope>-adv-r5`, NO `r6`):** Never dispatch `r6`. Dispatch `<Scope>-adv-r5` (`r1..r5` history + diff + remaining findings) for one binding closure:
   - **`FINAL_FIX_AND_CLOSE`:** Apply single bounded fix, run Stage 2 checks, mark `[x]`, commit noting `r5` closure, advance without `r6`.
   - **`OVERRULE_AND_PASS`:** Non-blocking; mark `[x]`, commit with rationale, advance.
   - **`STOP_AND_MARK_[!]`:** Stop edits, mark `[!]` with details, commit (and push working branch if allowed), advance.

### Stage 4: Mandatory black-box E2E verification
Build, typecheck, lint, and mocked unit tests are **Stage 2 checks, NOT E2E**. Run per `testTiming` using [`references/gate-and-e2e-protocol.md`](references/gate-and-e2e-protocol.md) Sec 6:
1. **Subagent E2E (`browser`, `non-ui`, parallel `both`):** Check gate -> dispatch `E2E Tester`. Browser verifies real journeys, console/network errors, and `DESIGN.md` computed styles/screenshots (or objective visual defects). Non-UI System runs real API/Service, CLI/Script/MCP, SDK/Library, or Pipeline black-box checks.
2. **On `FAIL`:** Fix directly (or via delegated worker, max 5; Gate `(c)` after 2 failed rounds), run Stage 2 + `Reviewer` (`<TaskID>-e2e-fix-r1..` or `e2e-fix-r1..`, or fold into `PARENT-r1..` if pre-review), and re-run E2E (max 3 rounds before `[!]`).
3. **`main-direct`:** `Main Worker` executes real black-box E2E directly and records evidence.
4. **`skip`:** Docs/static-config-only tasks or explicit user opt-out; log rationale in Sec 6.

## 5. Advisor 4-gate consultation & arbitration protocol

Consult `Advisor` **only** at 4 gates (`orch-gate.mjs check` required):

| Gate | Trigger Moment | `clientRequestId` | Required Self-Contained Payload |
|---|---|---|---|
| **(a)** | Queue ready, before coding | `adv-a-tasks` | Goal + PRD/context + `DESIGN.md` (if UI) + codebase overview + queue (`T01..Tn`) |
| **(b)** | **(b1)** Dispute; **(b2)** 2nd valid bounce (`r2`); **(b3)** **`r5` fails (NO `r6`)** | `<Scope>-adv-arb` / `adv-b` / `adv-r5` | **(b1):** PRD/`DESIGN.md`, diff, finding, proof. **(b2):** `r1`/`r2`, diff, ruled-out assumptions. **(b3):** `r1..r5` + findings -> `FINAL_FIX_AND_CLOSE` / `OVERRULE_AND_PASS` / `[!]` |
| **(c)** | Debugging fails **2 rounds** | `<TaskID>-adv-c` | Goal + PRD + error/repro + diff + ruled-out hypotheses |
| **(d)** | All tasks, Review & E2E done (`orch-gate.mjs` enforces) | `adv-d-final` | Goal + acceptance criteria + full `git diff` + `[x]`/`[!]` + Stage 2 & E2E evidence |

- **Advisory (`(a)`, `(b2)`, `(c)`, `(d)`):** Judgment only (declining advice requires a one-sentence commit rationale).
- **Binding (`(b1)`, `(b3)`):** Ruling is final (read-only, no patches, no scope expansion), logged in commit and Sec 6.

## 6. Final delivery and acceptance checklist

1. Verify `orch-gate.mjs check --session "<SESSION_ID>" --id "adv-d-final"` allows Gate `(d)` and run **Advisor Gate `(d)`**.
2. Deliver report with 4 sections:
   - **Target binding summary:** Active adapter, `Main Worker`, `Advisor`, `Reviewer`, `Frontend UI owner`, Stage 2 `exec-mode`, E2E mode + `E2E Tester` (or skip reason), Review + E2E timing, `SESSION_ID`.
   - **Acceptance checklist (`验收核对表`):** `| Requirement / Task ID | Status ([x] / [!]) | Verification, Black-Box E2E & DESIGN Evidence / Commit | Review Rounds |`
   - **Advisor final audit conclusion (`终审结论`):** Gate `(d)` summary, any `<Scope>-adv-arb` / `<Scope>-adv-r5` rulings, and declined-advice commit rationales.
   - **Unresolved `[!]` items (`[!] 未解决条目单列`):** All `[!]` items with details & SHAs, or `None`.
