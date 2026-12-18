# AGENTS.md

Operational rules for coding agents maintaining `botmiao/skills`.

## Commands

Run these from the repository root (`/home/antigravity/botmiao/skills`):

| Task | Command | Pass condition |
|---|---|---|
| Validate skills and links | `node scripts/validate-skills.mjs` | Exits `0` and prints `PASS:` |
| Dry-run installer | `bash scripts/install.sh --dry-run` | Exits `0` |
| Install into active environment | `bash scripts/install.sh` | Exits `0` and links the 10 `bm-*` skills into `~/.gemini/skills` and `~/.agents/skills` (pruning stale symlinks) |
| Self-test bundled token-guard script | `bash skills/bm-token-guard/scripts/check-staged-tokens.sh --self-test` | Exits `0` and prints `PASS:` |
| Self-test bundled T3Code gate script | `node skills/bm-t3code-orchestrate/scripts/t3-gate.mjs --self-test` | Exits `0` and prints `PASS:` |

## Architecture and module boundaries

- [`skills/bm-paseo-orchestrate/`](skills/bm-paseo-orchestrate/SKILL.md): Paseo multi-agent orchestration skill. Invokes the `paseo` skill, matches tasks to saved Agent Profiles via their `When to use` (`notes`) field (or explicit user choice), and runs workers inside the same workspace by default with strict file write boundaries.
- [`skills/bm-t3code-orchestrate/`](skills/bm-t3code-orchestrate/SKILL.md): T3Code cross-model orchestration skill (`Main Worker` sequential execution from context plan or `TASKS.md` / `tasks.md` with independent review triage + startup/`init` Frontend UI & design owner selection between `Main Worker` and write-scoped `Frontend Worker` defaulting to `gpt-6.3-astra` `medium` + read-only `Advisor` at 4 consultation gates incl. dispute arbitration `<Scope>-adv-arb` and Round-5 closure `<Scope>-adv-r5` blocking `r6+` + read-only `Reviewer` `r1..r5` diff gate per-subtask or per-parent + startup/`init` selection of `Advisor` tool/model, Review/E2E timing `per-subtask` vs `per-parent`, mandatory black-box E2E mode for executable code covering `DESIGN.md`-aware Browser E2E and/or Non-UI System E2E for API/CLI/MCP/SDK/Pipeline, and `E2E Tester` defaulting to Codex `terra` `high`) backed by session-isolated [`scripts/t3-gate.mjs`](skills/bm-t3code-orchestrate/scripts/t3-gate.mjs) (enforcing `--frontend` ownership & `*-fe-r1..r5`, `r<=5`, `r2->adv-b/arb`, `adv-r5` lock, `E2E<=3`, and `adv-d-final` Reviewer + Subagent E2E prereqs) + `[GATE-ANCHOR]` anti-drift guards and [`references/delegation-and-gate-protocol.md`](skills/bm-t3code-orchestrate/references/delegation-and-gate-protocol.md), using `orchestrator_capabilities`, `delegate_task` (`mode="async"` with Completion Wake), `task_status`, adaptive `interactionMode` (`plan` vs `default` + strict read-only prompt for `Pi`), and `poteto-mode` (`pstack`) synergy.
- [`skills/bm-agy-teamwork/`](skills/bm-agy-teamwork/SKILL.md): Antigravity multi-agent orchestration skill. Frames a structured Milestone Contract with shared-workspace file isolation and runnable verification gates before dispatching to the `teamwork` sentinel (`invoke_subagent(TypeName="teamwork")`).
- [`skills/bm-doc-review/`](skills/bm-doc-review/SKILL.md): Holistic code-vs-documentation review skill. Audits Database, API, Technical, `README.md`, and Requirement (PRD/Spec) documents against the codebase, repairs factual drift, surfaces requirement gaps for human confirmation, and chains `bm-agents-maintain`.
- [`skills/bm-agents-maintain/`](skills/bm-agents-maintain/SKILL.md): `AGENTS.md` governance and archiving skill. Audits every rule and pitfall in `AGENTS.md` against current code, moves resolved historical pitfalls into `docs/archive/agents-history.md`, and hardens recurring traps into types, lints, or tests.
- [`skills/bm-release-flow/`](skills/bm-release-flow/SKILL.md): General-purpose version release and Git sync skill (`/bm-release-flow mode1|mode2|mode3`). Supports `mode1` local temporary test releases, `mode2` cross-device code sync without version bumps or tags, and `mode3` formal SemVer remote tag releases with verification gates, `CHANGELOG.md` updates, and CI/CD release-script detection/scaffolding.
- [`skills/bm-token-guard/`](skills/bm-token-guard/SKILL.md): Git `pre-commit` staged file token limit skill (`/bm-token-guard`, `/bm-token-guard local`, `/bm-token-guard audit`), paired with [`scripts/check-staged-tokens.sh`](skills/bm-token-guard/scripts/check-staged-tokens.sh). Enforces a 5,000-token (`bytes / 4 = 20,000` bytes) ceiling on staged agent-authored index blobs, ignores lockfiles/codegen/binaries, and outputs explicit file-splitting instructions.
- [`skills/bm-better-reader/`](skills/bm-better-reader/SKILL.md): Unified multi-modal progressive reading skill (`/bm-better-reader`, `/bm-better-reader chat|html|video|fable`). Compiles dense documents, codebases, or bare concept/theorem/algorithm names into a shared Cognitive IR (with an optional delayed-reveal Inductive Fable Lens per [`references/fable-lens-spec.md`](skills/bm-better-reader/references/fable-lens-spec.md)), guiding users across Mode 1 interactive waterfall chat, Mode 2 zero-scroll Spatial Semantic Zoom HTML (`概览`/`脉络`/`要点`/`细节`, unified minimal buttons, SVG dependency map, glossary, confusion chips, symmetric `原文` and two-stage `寓言` drawers, prompt export, and 4 selectable styles x Light/Dark modes per [`references/html-reader-spec.md`](skills/bm-better-reader/references/html-reader-spec.md)), Mode 3 2-phase storyboard + programmatic video across 6 styles (`3b1b`, `fireship`, `whiteboard`, `kurzgesagt`, `keynote`, `podcast` per [`references/video-styles-guide.md`](skills/bm-better-reader/references/video-styles-guide.md)), and direct single-shot `/bm-better-reader fable` outputs.
- [`skills/bm-better-writer/`](skills/bm-better-writer/SKILL.md): Gated WeChat Official Account (`公众号`) writing workflow skill (`/bm-better-writer`, `/bm-better-writer fast|html|cover`). Aligns stance and generates a 4-style candidate title matrix + 3-part outline first, then emits the full 1,000-1,500 char essay upon finalization (`"定稿"`): upfront overall verdict, opinionated/creative essay body without forced first-person `"我"` or deep technical dumps, and deferred technical references at the bottom, plus optional 100% inline-styled WeChat HTML and direct `2.35:1` dual-crop cover image generation per [`references/wechat-html-and-cover.md`](skills/bm-better-writer/references/wechat-html-and-cover.md).
- [`skills/bm-ui-governance/`](skills/bm-ui-governance/SKILL.md) keeps UI governance in one Markdown-only entry point. Preserve [built-in browser priority](skills/bm-ui-governance/references/capabilities.md), [separate program and configuration scopes](skills/bm-ui-governance/references/installation.md), [explicit approval for existing code](skills/bm-ui-governance/references/decisions.md) and [five independent acceptance checks](skills/bm-ui-governance/references/verification.md).
- [`scripts/validate-skills.mjs`](scripts/validate-skills.mjs): structural validator for `bm-` namespace prefixes, YAML frontmatter, markdown links, and `/unslop` formatting rules.
- [`scripts/install.sh`](scripts/install.sh): idempotent installer for Antigravity, Paseo, T3Code, Claude Code, Cursor, and Codex skill directories (with automatic stale-symlink pruning).

## Skill authoring conventions

1. **Prefix every local skill with `bm-`.** All agent harnesses share a flat `<skills-dir>/<name>` namespace; prefixing every skill directory and frontmatter `name` with `bm-` prevents collisions with built-in or third-party skills and groups personal workflows together in `/bm-` autocomplete.
2. **Soft-reference external skills by name in prose.** Do not bundle third-party skill files in this repository. When a workflow benefits from an external skill (such as `paseo` or `pstack`'s `how`, `unslop`, `in-your-own-words`, `sharpen`, `no-comments`, `correct`, `principle-prove-it-works`), reference it by name in the prompt instructions ("if the `<skill>` skill is available, apply it").
3. **Keep prose operational.** State the exact steps, tool calls, and verification checks. Avoid filler, marketing language, and em dashes (`U+2014`).

## Rule to enforcement table

Maintained by `bm-agents-maintain`.

| Rule | Enforced by | Added / verified |
|---|---|---|
| Every skill directory and YAML `name` under `skills/` must start with the `bm-` namespace prefix | `node scripts/validate-skills.mjs` | 2026-12-01 |
| Every skill directory under `skills/` must have a `SKILL.md` whose YAML `name` matches the directory name and a non-empty `description` | `node scripts/validate-skills.mjs` | 2026-11-09 |
| Every local markdown link inside `skills/`, `AGENTS.md`, and `README.md` must resolve to an existing file | `node scripts/validate-skills.mjs` | 2026-11-09 |
| No markdown file may contain the em-dash character (`U+2014`, rule 13 of `/unslop`) | `node scripts/validate-skills.mjs` | 2026-11-09 |
