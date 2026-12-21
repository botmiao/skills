# Generic Subagent & CLI Runtime Adapter

Use this adapter on hosts with a native subagent tool (such as Claude Code, Codex, Pi, OpenCode) or when orchestrating via local CLI agents.

## 1. Discover
- Inspect the host's live available subagent types/models, or detect installed local agent CLIs (e.g., `claude`, `codex`, `pi`, `opencode`) via `command -v` when cross-provider execution is desired.
- Build the live catalog dynamically without hardcoding model slugs. If only one model/provider is available, run in **same-model role-isolated mode** (fresh subagent context per role).

## 2. Dispatch
- **Native subagent tool:** Spawn a fresh subagent per `clientRequestId` with the role boundary header, self-contained brief, and explicit `Allowed Write Paths` (for write workers) or `git diff` range (for `Reviewer`/`Advisor`).
- **CLI fallback (when explicitly chosen for cross-provider review/advice):** Invoke the target CLI in non-interactive mode against the repo with read-only sandbox flags when supported (or strict read-only prompt header). Never run two write-capable CLIs on overlapping files simultaneously.

## 3. Wait / Wake
- If the host subagent call is synchronous, wait for its return and immediately run post-return checks.
- If asynchronous, print `[GATE-ANCHOR | ...]` as the final line of `Main Worker`'s turn and await completion without polling.

## 4. Read-Only / Sandbox
- Use native read-only / plan / sandbox flags whenever the host or CLI exposes them.
- Otherwise prepend `[STRICT READ-ONLY AUDIT / 严格只读审查 - NO NATIVE READ-ONLY MODE]` and always run `git status --porcelain` / `git diff` immediately after return to confirm zero workspace modifications.
