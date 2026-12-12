# botmiao/skills

Personal workflow skills (namespaced with `bm-` for collision-free installation and `/bm-` autocomplete grouping) covering multi-agent orchestration (**Paseo**, **T3Code**, and **Antigravity Teamwork**), holistic **code-documentation alignment** (including `AGENTS.md` pitfall archiving), **repository guardrails** (`pre-commit` per-file token limit), **version release & cross-device Git sync**, and **multi-modal progressive reading** (chat, interactive HTML, and storyboarded programmatic video). External skills (such as `paseo` and `pstack`) are referenced softly via prompt instructions so this repository stays lightweight and self-contained.

## Quickstart

Prerequisites: Node.js 20+ and `bash`.

### Option A: Install via `npx skills`

```bash
npx skills add botmiao/skills
```

### Option B: Validate and install from a local checkout

```bash
node scripts/validate-skills.mjs
bash scripts/install.sh
```

Expected validation output:

```text
PASS: Validated 8 skills (bm-agents-maintain, bm-agy-teamwork, bm-better-reader, bm-doc-review, bm-paseo-orchestrate, bm-release-flow, bm-t3code-orchestrate, bm-token-guard) and 12 markdown files.
```

## Skill catalog

| Skill | Trigger | What it does |
|---|---|---|
| [`bm-paseo-orchestrate`](skills/bm-paseo-orchestrate/SKILL.md) | `/bm-paseo-orchestrate`, "use paseo to orchestrate" | Loads the `paseo` skill, matches roles to saved Agent Profiles via user selection or `When to use` (`notes`), and coordinates a 4-stage shared-workspace pipeline: contract definition, parallel Backend/Frontend coding + unit test authoring (write-only without running builds/tests), unified build/unit-test/review by the Main Agent (plus optional read-only review agent), and multimodal integration/device testing. |
| [`bm-t3code-orchestrate`](skills/bm-t3code-orchestrate/SKILL.md) | `/bm-t3code-orchestrate`, `$bm-t3code-orchestrate`, `/bm-t3code-orchestrate init`, "use t3code to orchestrate" | Drives T3Code Orchestrator V2 MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_status`, `preview_*`, `device_*`) in a cross-model loop: sequential task-queue implementation by `Main Worker` (from an in-context plan, `TASKS.md` / `tasks.md`, or fresh decomposition), startup selection of `Advisor` Agent tool/model (`effort=medium`, filtered to live runnable providers) and `DESIGN.md`-aware Browser / Local Tool E2E via an optional `E2E Tester` subagent (default Codex `terra` `high`), 4-gate read-only `Advisor`, and per-item 5-round read-only `Reviewer` (`effort=high`, `[!]` circuit breaker). Uses `plan` mode when supported or `default` + reinforced strict read-only audit prompt for non-`plan` tools (such as `Pi`), `/bm-t3code-orchestrate init`, strict fail-closed model validation, `delegate_task` (`mode="async"`) Completion Wake callbacks, layered `poteto-mode` (`pstack`) synergy, and final acceptance checklist delivery. |
| [`bm-agy-teamwork`](skills/bm-agy-teamwork/SKILL.md) | `/bm-agy-teamwork`, "use teamwork to orchestrate" | Builds a structured **Milestone Contract** (ordered milestones, `Workspace: "inherit"` file ownership boundaries, and runnable pass/fail verification commands) before dispatching work to Antigravity's `teamwork` sentinel (`invoke_subagent(TypeName="teamwork")`) or `self`/`research` subagents. |
| [`bm-doc-review`](skills/bm-doc-review/SKILL.md) | `/bm-doc-review`, "review all docs against code" | Audits all repository documentation against the current codebase across five buckets: **Database docs**, **API docs**, **Technical/Architecture docs**, **`README.md`**, and **Requirement/PRD docs**. Updates factual docs directly from source truth, surfaces PRD-vs-code discrepancies in a decision table for human confirmation, and chains `bm-agents-maintain`. |
| [`bm-agents-maintain`](skills/bm-agents-maintain/SKILL.md) | `/bm-agents-maintain`, "clean up AGENTS.md" | Audits every rule and historical pitfall in `AGENTS.md` (and `CLAUDE.md`) against current code into four states: `ACTIVE` (keep and tighten), `RESOLVED -> ARCHIVE` (move resolved historical pitfalls into `docs/archive/agents-history.md`), `HARDEN -> ARCHIVE` (convert prose warnings into types/lints/tests, then archive), and `OBSOLETE -> DELETE`. |
| [`bm-release-flow`](skills/bm-release-flow/SKILL.md) | `/bm-release-flow`, `bm-release-flow mode1\|mode2\|mode3`, "版本发布", "同步代码换设备" | General-purpose SemVer release and Git sync workflow across three modes: **Mode 1 (`mode1`)** local temporary test release (no remote push/tags), **Mode 2 (`mode2`)** cross-device code sync without version bumps or tags, and **Mode 3 (`mode3`)** formal remote release with SemVer bump, pre-release verification gates, `CHANGELOG.md` update, CI/CD release-script detection (and interactive scaffolding if missing), annotated tag, and targeted push. |
| [`bm-token-guard`](skills/bm-token-guard/SKILL.md) | `/bm-token-guard`, `/bm-token-guard local`, `/bm-token-guard audit`, "创建限制文件token的pre-commit hook" | Installs and verifies a Git `pre-commit` hook ([`check-staged-tokens.sh`](skills/bm-token-guard/scripts/check-staged-tokens.sh)) that blocks staged agent-authored files over 5,000 tokens (`tokens = bytes / 4 = 20,000` bytes), ignores lockfiles/codegen/binaries/`.gitattributes`/`.token-guard-ignore`, integrates cleanly with Husky, Lefthook, `pre-commit`, or tracked `.githooks/pre-commit` (plus `--local` mode), and outputs explicit file-splitting instructions when rejecting a commit. |
| [`bm-better-reader`](skills/bm-better-reader/SKILL.md) | `/bm-better-reader`, `bm-better-reader chat\|html\|video`, "progressive reading", "渐进式阅读", "生成阅读HTML", "生成讲解视频" | Compiles dense technical docs, papers, PRDs, or codebases into a shared Cognitive IR and guides the user across three modes: **Mode 1 (`chat`)** progressive waterfall starting at Overview + Map, **Mode 2 (`html`)** 100% offline zero-scroll Spatial Semantic Zoom reader (`概览`/`脉络`/`要点`/`细节`, unified minimal buttons, SVG dependency map, glossary, confusion chips, verbatim source drawer, prompt export, and built-in 4 styles x Light/Dark switching), and **Mode 3 (`video`)** 2-phase storyboard + programmatic video across 6 selectable styles (`3b1b`, `fireship`, `whiteboard`, `kurzgesagt`, `keynote`, `podcast`). |

## Project structure

- [`skills/bm-paseo-orchestrate/SKILL.md`](skills/bm-paseo-orchestrate/SKILL.md): Paseo multi-agent orchestration skill.
- [`skills/bm-t3code-orchestrate/SKILL.md`](skills/bm-t3code-orchestrate/SKILL.md): T3Code cross-model orchestration skill (sequential task-queue delivery from context plan or `TASKS.md` / `tasks.md`, startup selection of live `Advisor` Agent tool/model and `DESIGN.md`-aware Browser/Local Tool E2E subagent defaulting to Codex `terra` `high`, adaptive `plan` mode vs strict read-only fallback for tools like `Pi`, 4-gate Advisor, 5-round per-item Reviewer, `delegate_task` `async` Completion Wake callbacks, fail-closed capability routing, and poteto-mode synergy).
- [`skills/bm-agy-teamwork/SKILL.md`](skills/bm-agy-teamwork/SKILL.md): Antigravity `teamwork` orchestration skill.
- [`skills/bm-doc-review/SKILL.md`](skills/bm-doc-review/SKILL.md): Holistic code-vs-documentation review and alignment skill.
- [`skills/bm-agents-maintain/SKILL.md`](skills/bm-agents-maintain/SKILL.md): `AGENTS.md` pruning and historical pitfall archiving skill.
- [`skills/bm-release-flow/SKILL.md`](skills/bm-release-flow/SKILL.md): General-purpose version release (local test & remote tag + CI check) and cross-device Git sync skill.
- [`skills/bm-token-guard/SKILL.md`](skills/bm-token-guard/SKILL.md) & [`skills/bm-token-guard/scripts/check-staged-tokens.sh`](skills/bm-token-guard/scripts/check-staged-tokens.sh): Git `pre-commit` 5,000-token staged file limit skill and portable checker script.
- [`skills/bm-better-reader/SKILL.md`](skills/bm-better-reader/SKILL.md), [`references/html-reader-spec.md`](skills/bm-better-reader/references/html-reader-spec.md), & [`references/video-styles-guide.md`](skills/bm-better-reader/references/video-styles-guide.md): Unified 3-mode progressive reading skill (`chat`, `html`, and `video` with 6 visual styles).
- [`scripts/validate-skills.mjs`](scripts/validate-skills.mjs): Zero-dependency validator for `bm-` namespace prefixes, YAML frontmatter, markdown links, and formatting rules.
- [`scripts/install.sh`](scripts/install.sh): Idempotent installer linking skills into `~/.gemini/skills`, `~/.agents/skills`, `~/.claude/skills`, `~/.cursor/skills`, or `~/.codex/skills` (and pruning stale symlinks).

## Development and verification

```bash
node scripts/validate-skills.mjs
bash skills/bm-token-guard/scripts/check-staged-tokens.sh --self-test
bash scripts/install.sh --dry-run
```
