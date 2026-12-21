# Antigravity Runtime Adapter

Use this adapter when running in Antigravity with `invoke_subagent` (`TypeName: "teamwork" | "self" | "research"`) and `send_message`.

## 1. Discover
- Antigravity subagents typically run with `Workspace: "inherit"` and `Model: "inherit"`.
- Unless the host explicitly exposes multiple selectable models, operate in **same-model role-isolated mode** (fresh context window per role, preserving full 4-gate Advisor, `r1..r5` Reviewer, and black-box E2E discipline).

## 2. Dispatch
- Map roles to `invoke_subagent`:
  - `Advisor` & `Reviewer`: `TypeName: "research"` (read-only), `Workspace: "inherit"`, `Model: "inherit"`.
  - `Frontend Worker`, `Slice Worker`, & `E2E Tester`: `TypeName: "self"`, `Workspace: "inherit"`, `Model: "inherit"`.
  - Long-running multi-milestone supervision (optional): `TypeName: "teamwork"`, `Role: "Project Sentinel"`, passing the full Milestone Contract, file ownership boundaries, and verification commands.
- Always pass `Allowed Write Paths` and forbid `git checkout`/`git reset`/`git rebase` while sibling subagents are active in the shared checkout.

## 3. Wait / Wake
- Reactive coordination only: never poll subagent status in a loop. End the turn with `[GATE-ANCHOR | ...]` as the final line and wait for the runtime wake notification.
- Forward user updates or answers to an active subagent using `send_message` with its conversation ID.

## 4. Read-Only / Sandbox
- `TypeName: "research"` provides native read-only isolation for `Advisor` and `Reviewer`; still prepend `[READ-ONLY / 只读]`.
- After `self` workers return, audit `git status --porcelain` and `git diff --stat` before Stage 2 verification or Stage 3 review.
