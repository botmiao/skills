---
name: bm-t3code-orchestrate
description: "Orchestrate cross-model T3Code workflows: Main Worker sequential execution & triage, startup Frontend UI owner (Main Worker vs Frontend Worker, default gpt-6.3-astra medium) + Advisor + mandatory black-box E2E (DESIGN.md Browser & Non-UI System E2E via E2E Tester, default Codex terra high) + Review/E2E timing (per-subtask vs per-parent), 4-gate Advisor (medium, incl. arbitration & r5 blocking r6+), 5-round Reviewer (high), and scripts/t3-gate.mjs + [GATE-ANCHOR] via orchestrator_capabilities, delegate_task (async, Completion Wake), and task_status, with adaptive plan fallback and poteto-mode synergy. Use for /bm-t3code-orchestrate, $bm-t3code-orchestrate, /bm-t3code-orchestrate init, 'use t3code to orchestrate', '用 t3code 编排', '选模型', or '换模型'."
---
# T3Code cross-model orchestration

Coordinate T3Code via Orchestrator V2 MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_status`, `preview_*`, `device_*`), [`scripts/t3-gate.mjs`](scripts/t3-gate.mjs), and [`references/delegation-and-gate-protocol.md`](references/delegation-and-gate-protocol.md). Startup assigns UI/design to `Main Worker` or `Frontend Worker` (`gpt-6.3-astra` `medium`), enforces mandatory black-box E2E for executable code, and uses read-only `Advisor`/`Reviewer` via `delegate_task(mode: "async")` Completion Wake.

## 1. Role topology

| Role | Dispatch | Default / Effort | Boundaries |
|---|---|---|---|
| **Main Worker** | Current thread | Parent model | Owns queue, non-UI coding (plus UI if `frontend=main`), `Reviewer` triage, `t3-gate.mjs`, commits/pushes, Checklist. |
| **Frontend Worker** | `delegate_task` (`implement` else `general`, `async`, `default`) | `gpt-6.3-astra` (`medium`, `gpt-6.3-astra-medium`) *(if chosen)* | Edits ONLY scoped UI, design, styling, component & `DESIGN.md` files listed in brief; no backend edits, git writes, or delegation. |
| **Advisor** | `delegate_task` (`general`, `async`, Sec 4 mode) | User-selected runnable (`medium` if exposed) | **4 gates only** (`(a)`-`(d)`, incl. arbitration & `r5` closure). Read-only; no edits/delegation/scope creep. |
| **Reviewer** | `delegate_task` (`review`, `async`, Sec 4 mode) | Cross-provider (`high` if exposed) | Audits `git diff` per-subtask (`<TaskID>-r1..r5`) or per-parent (`PARENT-r1..r5`, **NO `r6`**) for requirement/`DESIGN.md` bugs & omissions only (no style/enhancement rejects). Read-only. |
| **E2E Tester** | `delegate_task` (`test` else `general`, `async`, `default`) | Codex `terra` (`high`) | Mandatory for code (unless Main direct). Runs **Browser E2E** (`DESIGN.md`-aware) & **Non-UI System E2E** (API/CLI/MCP/SDK/Pipeline). No tracked edits/git/delegation; `/tmp` scratch; cleans processes. |

## 2. Layered synergy with `poteto-mode`

When `poteto-mode` / `pstack` skills exist, split duties without double multi-model spend:

1. **Main Worker (`poteto-mode`):** `in-your-own-words`, `how`, `architect` (`principle-model-the-domain`, `principle-foundational-thinking`, **no** `architect` arena subagents), `principle-laziness-protocol`, `principle-subtract-before-you-add`, `principle-sequence-verifiable-units`, `principle-prove-it-works`, `no-comments`, `unslop`, merits-based triage, `principle-encode-lessons-in-structure` (`scripts/t3-gate.mjs`).
2. **Subagents (`bm-t3code-orchestrate`):** suppress `poteto-mode` subagents, `/arena`, routine `/interrogate`; route `Frontend Worker`/`Advisor`/`Reviewer`/`E2E Tester` via `delegate_task(mode: "async")` (`principle-guard-the-context-window`, `principle-prove-it-works`).
3. **Root-cause hooks:** Gate `(b2)` (`<Scope>-adv-b`) + `principle-attack-the-premise`; Gate `(c)` (`<TaskID>-adv-c`) + `principle-fix-root-causes` / `systematic-debugging`.
4. **On-demand `interrogate`:** contested designs or high-risk final checks only.

## 3. Capability discovery, `init`, startup selection, and fail-closed resolution

### Interactive setup (`/bm-t3code-orchestrate init` or model switch)
Trigger **only** on `/bm-t3code-orchestrate init`, `$bm-t3code-orchestrate init`, or `"选模型"` / `"换模型"` / `"choose models"` / `"configure models"`.

1. Call `orchestrator_capabilities` (`search` if `omittedModels > 0`) for runnable `providerInstances` (`canRunChildTask: true`, `driverKind`), models, effort, and `plan` support (`Pi` = `plan: unsupported -> prompt read-only`).
2. **Print full catalog**, ask per role (`Advisor` `medium` & `Reviewer` `high` recommending distinct cross-provider `plan`-capable tools; `Frontend Worker` `Main Worker` vs dedicated agent recommending live `gpt-6.3-astra` `medium`; `E2E Tester` Codex `terra` `high`; plus `Custom model / Search hidden models`), optionally saving default E2E mode & timing (`review=per-subtask|per-parent`, `e2e=per-subtask|per-parent`) in `Notes`.
3. **Save `## T3Code team routing`** in repo `AGENTS.md` or `~/.agents/t3code-team.md` (`| Role | Target | Effort | Notes |`). Stop on `init`; resume on mid-task switch.

### Pre-flight resolution, startup selection, fail-closed policy, & gate init
Run before finalizing the queue or editing files:

1. **Inspect runnable catalog:** Call `orchestrator_capabilities` (never guess IDs). Keep `canRunChildTask: true` instances, check `supportsPlanMode` (marking `pi`), search hidden slugs (`gpt-6.3-astra`, `terra`, saved targets) via `orchestrator_capabilities(search: "<slug>")` if `omittedModels > 0`.
2. **Startup selection (single grouped prompt unless inline or saved via `init`):**
   Print runnable Agent tools (`providerInstanceId`/`driverKind`, models, `[plan: supported]` vs `[plan: unsupported, prompt read-only]`) and ask Q1-Q5:
   - **Q1, `Advisor` (`medium`):** Runnable tools only; list saved target or recommended cross-provider **`plan`-capable** tool first alongside others (`Pi [no native plan -> prompt read-only]`) + `Custom model / Search hidden models`.
   - **Q2, E2E Mode:** **Executable code always requires real black-box E2E (Stage 2 build/unit tests are NOT E2E; no UI never means skip).** Tag matching Subagent option `(Recommended)` (UI+Backend -> `both`, UI -> `browser`, non-UI -> `non-ui`):
     1) `Subagent: Browser + Non-UI System E2E` (`both`)
     2) `Subagent: Browser E2E` (`browser`)
     3) `Subagent: Non-UI System E2E` (`non-ui`: API/Service, CLI/Script/MCP, SDK/Library, Pipeline)
     4) `Main Worker Direct E2E` (`main-direct`: Main Worker runs real black-box E2E)
     *(Offer `Skip E2E` (`skip`) ONLY for docs/static-config-only tasks, or honor explicit user opt-out with Sec 7 rationale.)*
   - **Q3, `E2E Tester` Model (`Subagent: ...`):** Default first option to live **Codex `terra` (`effort: high`)** (else saved/available alternatives) + `Custom model / Search hidden models`.
   - **Q4, Review & E2E Timing (`Review 与 E2E 测试时机`):** Run `Reviewer` & `E2E Tester` after **each sub-task (`per-subtask`)** or **current parent task (`per-parent`)**:
     1) `Review: per-subtask` + `E2E: per-parent` *(default balanced)*
     2) `Review: per-subtask` + `E2E: per-subtask` *(full sub-task gate)*
     3) `Review: per-parent` + `E2E: per-parent` *(parent batch gate)*
     4) `Custom` (`Review: per-parent` + `E2E: per-subtask` or milestones)
     *(Single indivisible tasks collapse to one Review + E2E cycle.)*
   - **Q5, Frontend UI & Design Owner (`前端 UI 与设计工作执行者`):**
     1) `Main Worker (main)` - Main Worker implements logic and frontend UI/design.
     2) `Dedicated Frontend Agent (frontend-worker)` - Write-scoped `Frontend Worker` owns UI, layout, styling & `DESIGN.md`; default first recommendation live **`gpt-6.3-astra` (`effort: medium` / `gpt-6.3-astra-medium`)** (if absent, state so and list runnable models without guessing; plus `Custom model / Search hidden models`).
3. **Resolve `Reviewer` (`Prompt -> Saved table -> Cross-provider`):**
   Check prompt, `## T3Code team routing` (`AGENTS.md`, then `~/.agents/t3code-team.md`), then runnable cross-provider models distinct from Main Worker (**preferring `plan`-capable tools** over `Pi`). Pass effort (`medium` `Advisor`, `high` `Reviewer`) when exposed.
4. **Fail-Closed vs `plan` adaptation:**
   - Missing/unavailable providers, `canRunChildTask: false`, auth/quota errors: **STOP**, report target + catalog, **never** silently swap tools/models.
   - **Lacking `plan` mode:** Keep exact tool/model; use `interactionMode: "default"` + strict read-only audit prompt.
5. **Init isolated gate:**
   Run `node <skill-dir>/scripts/t3-gate.mjs init --advisor "<advisor>" --reviewer "<reviewer>" --frontend "<main|provider/model>" --e2e "<browser|non-ui|both|main-direct|skip>" --review-timing "<per-subtask|per-parent>" --test-timing "<per-subtask|per-parent>"` and save `SESSION_ID` (`/tmp/t3code-orchestrate-<SESSION_ID>.json`, zero hooks).

## 4. T3Code `delegate_task` async protocol & Anti-Drift Guards

Use stateless `delegate_task(mode: "async")` (never `t3_thread_send`/`t3_thread_launch`). Consult [`references/delegation-and-gate-protocol.md`](references/delegation-and-gate-protocol.md) for verbatim prompt headers, timing matrix, templates, and E2E checklists.

1. **Three anti-drift invariants:**
   - **Pre-dispatch check:** Run `node <skill-dir>/scripts/t3-gate.mjs check --session "<SESSION_ID>" --id "<clientRequestId>"` first. On `BLOCKED` (exit `!= 0`), obey its directive and do NOT dispatch. Obey any `WARNING:` / `NOTE:`.
   - **Pre-sleep `[GATE-ANCHOR]` & round echo:** Output `[GATE-ANCHOR | ...]` from `t3-gate.mjs` as the **last line of `Main Worker`'s turn** before Completion Wake; instruct `Reviewer` to open with `[ROUND <k>/5 VERDICT: PASS | REJECT]` (`[ROUND 5/5 FINAL VERDICT: PASS | REJECT - NO r6 ALLOWED]` on `r5`).
   - **Post-compaction recovery:** Run `node <skill-dir>/scripts/t3-gate.mjs status --session "<SESSION_ID>"` and re-read this `SKILL.md`.
2. **Adaptive `interactionMode` & headers:**
   - **`Advisor` (`general`) & `Reviewer` (`review`):** `interactionMode: "plan"` + `[READ-ONLY / 只读]` when supported; for non-`plan` tools (`Pi`), `interactionMode: "default"` + `[STRICT READ-ONLY AUDIT / 严格只读审查 - NO NATIVE PLAN MODE]` + post-wake `git status --porcelain` / `git diff`.
   - **`Frontend Worker` (`implement` else `general`, `default`):** `[FRONTEND WORKER / 仅改前端与设计文件]` + post-wake `git status --porcelain` / `git diff` scope verification.
   - **`E2E Tester` (`test` else `general`, `default`):** `[E2E TESTER / 不改业务代码]`.
3. **Fresh brief & IDs:** Inline context. IDs: `Reviewer` `<TaskID>-r1..r5`, `PARENT-r1..r5`, `<TaskID>-e2e-fix-r1..r5`, `e2e-fix-r1..r5`; `Frontend Worker` `<TaskID>-fe-r1..r5`, `fe-r1..r5`; `Advisor` `adv-a-tasks`, `<Scope>-adv-arb`, `<Scope>-adv-b`, `<TaskID>-adv-c`, `<Scope>-adv-r5`, `adv-d-final`; `E2E Tester` `e2e-r1..r3`, `e2e-browser-r1..r3`, `e2e-non-ui-r1..r3`, `<TaskID>-e2e-r1..r3`, `<TaskID>-e2e-browser-r1..r3`, `<TaskID>-e2e-non-ui-r1..r3`.
4. **Completion Wake (no `wait`, no polling):** Save `taskId`(s), pause edits, **never poll `task_status`**, print `[GATE-ANCHOR]`, end turn (`task_status` only on abnormal wake).

## 5. Execution lifecycle

### Stage 1: Queue, design spec, & Advisor Gate `(a)`
Record `BASE_SHA` before `T01`; resolve ordered queue (`T01..Tn`) from first match:
1. **Context plan:** Normalize into `T01..Tn` directly (no unwanted `TASKS.md`/`tasks.md`).
2. **Task file (`TASKS.md`, `tasks.md`, `TODO.md`, named plan):** Load & clarify missing checks in place.
3. **Fresh requirement:** Trace entry points (`how`), split `T01..Tn` (write `TASKS.md` only if standard/requested/cross-session; else ledger).
4. **Design spec (UI):** Detect `DESIGN.md` / `.stitch/DESIGN.md` / `docs/DESIGN.md` for coding, `Frontend Worker`, `Reviewer`, and Browser E2E.
5. **Advisor Gate `(a)` (`adv-a-tasks`):** `t3-gate.mjs check` -> dispatch goal, PRD, design spec, codebase overview, queue -> `[GATE-ANCHOR]` -> end turn (skip only on pre-reviewed plans).

### Stage 2: Sequential implementation & local checks per sub-task
Execute `T01..Tn` sequentially:
1. **Execution split (`main` vs dedicated `Frontend Worker`):**
   - Non-UI tasks (or UI when `frontend=main`) run in `Main Worker` following `poteto-mode` and `DESIGN.md` tokens/typography/layout.
   - When `frontend` binds `Frontend Worker` and `T<k>` touches UI/design/styling: `Main Worker` freezes data/API contracts first, runs `t3-gate.mjs check --id "<TaskID>-fe-r1"`, dispatches `Frontend Worker` with PRD/`DESIGN.md`, contracts, and strict file allowlist, prints `[GATE-ANCHOR]`, and ends turn; after wake, checks `git status`/`git diff` scope before local checks.
2. Author unit tests; run Stage 2 build, typecheck, linter, targeted tests (`principle-prove-it-works`).
3. **Debugging Gate `(c)`:** After **2 failed root-cause rounds** (`systematic-debugging`), run `t3-gate.mjs check` -> `<TaskID>-adv-c` before Fix 3.
4. **Cadence branching (Sec 5 matrix in [`references/delegation-and-gate-protocol.md`](references/delegation-and-gate-protocol.md)):**
   - `reviewTiming=per-subtask`: Stage 3 (`<Scope>=<TaskID>`) after Stage 2 (plus Stage 4 `<TaskID>-e2e-*` if `testTiming=per-subtask`) before next sub-task.
   - `reviewTiming=per-parent`: commit/record `T<k>` (plus Stage 4 `<TaskID>-e2e-*` after Stage 2 if `testTiming=per-subtask`), finish `Tn`, then Stage 3 once (`<Scope>=PARENT`, `BASE_SHA..HEAD`).

### Stage 3: `Reviewer` diff gate (`r1..r5`), triage, & `Advisor` `r5` closure (`<Scope>` = `<TaskID>` or `PARENT`)
Run `t3-gate.mjs check` before every dispatch:
1. **Dispatch `Reviewer` (`<Scope>-r1`..`r5`):** Send item(s), PRD/`DESIGN.md`, exact `git diff` range, round-echo prompt; `[GATE-ANCHOR]` -> end turn. Hunt **requirement/`DESIGN.md` omissions and bugs only** (**`不得以"建议增强"打回`**).
2. **`Main Worker` triage on `REJECT` (`r1..r4`):** Judge against PRD, `DESIGN.md`, runtime/test proof; reject false positives/enhancements:
   - **Disputed:** Dispatch `<Scope>-adv-arb`. `Reviewer` upheld -> fix + `<Scope>-r<N+1>`. `Main Worker` upheld -> `PASS` (if no valid items remain) or prepend `[ADVISOR ARBITRATION RULING - CLOSED: <summary>]` to `<Scope>-r<N+1>`.
   - **Valid defect:** Fix directly (or `<TaskID>-fe-r<N>`, max 5, for `Frontend Worker`-owned files), Stage 2, `<Scope>-r<N+1>` (after `r2` valid bounce, mandatory `<Scope>-adv-b` before `r3` with `principle-attack-the-premise`).
3. **`PASS`:** Mark `[x]`, commit (noting declined advice/rulings), advance.
4. **`REJECT` on `r5` -> `Advisor` Final Decision (`<Scope>-adv-r5`, NO `r6`):** Never send `r6`. Dispatch `<Scope>-adv-r5` (`r1..r5` history + diff + findings) for **one** call:
   - **`FINAL_FIX_AND_CLOSE`:** Apply single bounded target, Stage 2 (`principle-prove-it-works`), `[x]`, commit noting `r5` closure, advance **without `r6`**.
   - **`OVERRULE_AND_PASS`:** Non-blocking; `[x]`, commit with rationale, advance.
   - **`STOP_AND_MARK_[!]`:** Stop edits, mark `[!]` + summary, `git commit` (and `git push` working branch if allowed), advance.

### Stage 4: End-to-end verification (mandatory black-box E2E for executable code)
Run per `testTiming` (`<TaskID>-e2e-*` per sub-task + cross-task regression `e2e-r1` after `Tn` when multi-task integration applies, OR `e2e-*` once after `Tn` and review) using [`references/delegation-and-gate-protocol.md`](references/delegation-and-gate-protocol.md) Sec 6:
1. **`Subagent: ...` (`browser`, `non-ui`, parallel `both`):** `t3-gate.mjs check` -> `E2E Tester` -> `[GATE-ANCHOR]` -> end turn. Browser checks journeys, console/network, + `DESIGN.md` screenshots/`getComputedStyle` (else objective layout/contrast defects). Non-UI System runs real API/Service, CLI/Script/MCP, SDK/Library, or Pipeline black-box checks (no mocked unit tests).
2. **On `FAIL`:** Fix directly (or `<TaskID>-fe-r<N>`, max 5, for `Frontend Worker`-owned UI/design; `Gate (c)` after 2 rounds), Stage 2 + `Reviewer` (`<TaskID>-e2e-fix-r1..` or `e2e-fix-r1..`, or folded into `PARENT-r1..` if pre-review), re-run E2E (max 3 rounds before `[!]`).
3. **`Main Worker Direct E2E` (`main-direct`):** Run real black-box Browser/Non-UI E2E yourself (never build/unit tests alone).
4. **`Skip E2E` (`skip`):** Docs/static-config-only or explicit user opt-out; log reason in Sec 7.

## 6. Advisor consultation & arbitration protocol (`<Scope>` = `<TaskID>` or `PARENT`)

Consult `Advisor` **only** at 4 gates (`t3-gate.mjs check` required):

| Gate | Trigger Moment | `clientRequestId` | Required Self-Contained Payload |
|---|---|---|---|
| **(a)** | Queue ready, before coding | `adv-a-tasks` | Goal + PRD/context + `DESIGN.md` (if UI) + codebase overview + queue (`T01..Tn`) |
| **(b)** | **(b1)** Dispute; **(b2)** 2nd valid bounce (`r2`); **(b3)** **`r5` fails (NO `r6`)** | `<Scope>-adv-arb` / `adv-b` / `adv-r5` | **(b1):** PRD/`DESIGN.md`, diff, finding, proof. **(b2):** `r1`/`r2`, diff, ruled-out assumptions. **(b3):** `r1..r5` + findings -> `FINAL_FIX_AND_CLOSE` / `OVERRULE_AND_PASS` / `[!]` |
| **(c)** | Debugging fails **2 rounds** | `<TaskID>-adv-c` | Goal + PRD + error/repro + diff + ruled-out hypotheses |
| **(d)** | All tasks, Review & E2E done (`t3-gate.mjs` enforces) | `adv-d-final` | Goal + acceptance criteria + full `git diff` + `[x]`/`[!]` + Stage 2 & E2E evidence |

- **Advisory (`(a)`, `(b2)`, `(c)`, `(d)`):** Judgment only (declining advice needs a **one-sentence commit rationale**).
- **Binding (`(b1)`, `(b3)`):** Ruling is **final** (read-only/no patches/no scope expansion), logged in commit and Sec 7.

## 7. Final delivery and acceptance checklist

1. Verify `t3-gate.mjs check --session "<SESSION_ID>" --id "adv-d-final"` allows Gate `(d)`, run **Advisor Gate `(d)`**, apply `no-comments` and `unslop` if available.
2. Deliver report with 4 sections:
   - **Target binding summary:** `Main Worker`, `Advisor` (tool/model, effort, `plan` vs prompt read-only), `Reviewer` (same), `Frontend UI owner` (`main` or `Frontend Worker` tool/model + effort), E2E mode + `E2E Tester` target (or skip reason), Review + E2E timing, `SESSION_ID`.
   - **Acceptance checklist (`验收核对表`):** `| Requirement / Task ID | Status ([x] / [!]) | Verification, Black-Box E2E & DESIGN Evidence / Commit | Review Rounds |`
   - **Advisor final audit conclusion (`终审结论`):** Gate `(d)` summary, any `<Scope>-adv-arb` / `<Scope>-adv-r5` rulings, and declined-advice commit rationales.
   - **Unresolved `[!]` items (`[!] 未解决条目单列`):** All `[!]` items with details & SHAs, or `None`.


