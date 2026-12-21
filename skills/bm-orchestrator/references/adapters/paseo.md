# Paseo Runtime Adapter

Use this adapter when running inside Paseo or when Paseo subagent management tools/skills are available.

## 1. Discover
- Inspect saved Paseo Agent Profiles (including each profile's `When to use` / `notes` field) and available providers/models via the host's Paseo capability/profile listing.
- Match roles to profiles in order: explicit user override -> closest `When to use` (`notes`) match -> available provider/model fallback (clearly reported in the 1-step startup confirmation table).

## 2. Dispatch
- Run all subagents inside the **same workspace by default** (do not create separate git worktrees unless explicitly requested).
- For `parallel-disjoint` Stage 2, partition `Allowed Write Paths` cleanly across concurrent Backend/Frontend/Slice workers with the `[SLICE WORKER / 仅写隔离文件快返]` write-only header.
- Pass self-contained briefs (goal, PRD/`DESIGN.md`, frozen contracts, `git diff` range, and `clientRequestId` tracking).

## 3. Wait / Wake
- Use Paseo's native subagent completion wait or callback mechanism; avoid tight polling loops.
- When pausing between async turns, print `[GATE-ANCHOR | ...]` as the last line of `Main Worker`'s turn.

## 4. Read-Only / Sandbox
- For `Advisor` and `Reviewer`, select a read-only profile if configured; otherwise prepend `[STRICT READ-ONLY AUDIT / 严格只读审查 - NO NATIVE READ-ONLY MODE]` and run `git status --porcelain` / `git diff` after return.
- For `Frontend Worker` and `Slice Worker`, enforce `Allowed Write Paths` and audit `git diff --stat` before running unified Stage 2 build/test.
