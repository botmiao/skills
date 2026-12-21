# T3Code Runtime Adapter

Use this adapter when T3Code Orchestrator V2 MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_status`, `preview_*`, `device_*`) are available.

## 1. Discover
- Call `orchestrator_capabilities` (never guess provider/model IDs).
- Filter to `canRunChildTask: true` instances and record `providerInstanceId`, `driverKind`, available models, exposed effort levels, and `supportsPlanMode`.
- If `omittedModels > 0`, call `orchestrator_capabilities(search: "<slug>")` only for targets saved in the routing table or when the user chooses `Custom model / Search hidden models`.

## 2. Dispatch
- Use stateless `delegate_task(mode: "async")` (never `t3_thread_send` or `t3_thread_launch`).
- Role mapping:
  - `Advisor`: `role: "general"`
  - `Reviewer`: `role: "review"`
  - `Frontend Worker` / `Slice Worker`: `role: "implement"` (fallback `"general"`)
  - `E2E Tester`: `role: "test"` (fallback `"general"`); pass `preview_*` / `device_*` context for Browser E2E when available.
- Pass `effort` (`medium` for `Advisor`/`Frontend`/`Slice`, `high` for `Reviewer`/`E2E Tester`) when exposed by the selected target.

## 3. Wait / Wake (Completion Wake)
- Save returned `taskId`(s), pause edits, and **never poll `task_status`** (call `task_status` only on abnormal wake or recovery).
- Output the exact `[GATE-ANCHOR | ...]` line from `orch-gate.mjs` as the **last line of `Main Worker`'s turn** and end the turn.

## 4. Read-Only / Sandbox
- If `supportsPlanMode: true`: pass `interactionMode: "plan"` + `[READ-ONLY / 只读]` header for `Advisor` and `Reviewer`.
- If `supportsPlanMode: false` (or the provider rejects `plan`): never pass `interactionMode: "plan"` to that target again in the session; pass `interactionMode: "default"` + `[STRICT READ-ONLY AUDIT / 严格只读审查 - NO NATIVE READ-ONLY MODE]` and verify `git status --porcelain` / `git diff` after wake.
- `Frontend Worker`, `Slice Worker`, and `E2E Tester` always use `interactionMode: "default"` plus their role boundary header.
