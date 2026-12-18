# botmiao/skills

Personal workflow skills (namespaced with `bm-` for collision-free installation and `/bm-` autocomplete grouping) covering multi-agent orchestration (**Paseo**, **T3Code**, and **Antigravity Teamwork**), holistic **code-documentation alignment** (including `AGENTS.md` pitfall archiving), **frontend UI governance**, **repository guardrails** (`pre-commit` per-file token limit), **version release & cross-device Git sync**, **multi-modal progressive reading** (chat, interactive HTML, storyboarded programmatic video, and delayed-reveal inductive fables), and **opinionated WeChat Official Account writing** (title matrix, conclusion-first essays with deferred technical references, paste-ready inline HTML, and `2.35:1` covers). External skills (such as `paseo` and `pstack`) are referenced softly via prompt instructions so this repository stays lightweight and self-contained.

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
PASS: Validated 10 skills (bm-agents-maintain, bm-agy-teamwork, bm-better-reader, bm-better-writer, bm-doc-review, bm-paseo-orchestrate, bm-release-flow, bm-t3code-orchestrate, bm-token-guard, bm-ui-governance) and 26 markdown files.
```

## Skill catalog

| Skill | Trigger | What it does |
|---|---|---|
| [`bm-paseo-orchestrate`](skills/bm-paseo-orchestrate/SKILL.md) | `/bm-paseo-orchestrate`, "use paseo to orchestrate" | Loads the `paseo` skill, matches roles to saved Agent Profiles via user selection or `When to use` (`notes`), and coordinates a 4-stage shared-workspace pipeline: contract definition, parallel Backend/Frontend coding + unit test authoring (write-only without running builds/tests), unified build/unit-test/review by the Main Agent (plus optional read-only review agent), and multimodal integration/device testing. |
| [`bm-t3code-orchestrate`](skills/bm-t3code-orchestrate/SKILL.md) | `/bm-t3code-orchestrate`, `$bm-t3code-orchestrate`, `/bm-t3code-orchestrate init`, "use t3code to orchestrate" | Drives T3Code Orchestrator V2 MCP tools (`orchestrator_capabilities`, `delegate_task`, `task_status`, `preview_*`, `device_*`) in a cross-model loop backed by [`scripts/t3-gate.mjs`](skills/bm-t3code-orchestrate/scripts/t3-gate.mjs) (enforcing `--frontend` & `*-fe-r1..r5`, `r<=5`, `r2->adv-b/arb`, `adv-r5` lock, `E2E<=3`, and `adv-d-final` Reviewer + Subagent E2E prereqs) + `[GATE-ANCHOR]` anti-drift guards and [`references/delegation-and-gate-protocol.md`](skills/bm-t3code-orchestrate/references/delegation-and-gate-protocol.md): sequential execution & review triage by `Main Worker`, startup/`init` Frontend UI & design owner selection (`Main Worker` vs write-scoped `Frontend Worker` defaulting to `gpt-6.3-astra` `medium`), `Advisor` tool/model (`effort=medium`), Review/E2E timing (`per-subtask` vs `per-parent`), mandatory real black-box E2E for executable code (`DESIGN.md`-aware Browser E2E and/or Non-UI System E2E for API/Service, CLI/Script/MCP, SDK/Library, Pipeline via `E2E Tester` defaulting to Codex `terra` `high`), 4-gate read-only `Advisor` (incl. dispute arbitration & `<Scope>-adv-r5` closure), and `r1..r5` `Reviewer` diff gate (`effort=high`). Adapts `plan` vs `default` + strict read-only prompt (`Pi`), uses `async` Completion Wake, integrates `poteto-mode`, and outputs an acceptance checklist. |
| [`bm-agy-teamwork`](skills/bm-agy-teamwork/SKILL.md) | `/bm-agy-teamwork`, "use teamwork to orchestrate" | Builds a structured **Milestone Contract** (ordered milestones, `Workspace: "inherit"` file ownership boundaries, and runnable pass/fail verification commands) before dispatching work to Antigravity's `teamwork` sentinel (`invoke_subagent(TypeName="teamwork")`) or `self`/`research` subagents. |
| [`bm-doc-review`](skills/bm-doc-review/SKILL.md) | `/bm-doc-review`, "review all docs against code" | Audits all repository documentation against the current codebase across five buckets: **Database docs**, **API docs**, **Technical/Architecture docs**, **`README.md`**, and **Requirement/PRD docs**. Updates factual docs directly from source truth, surfaces PRD-vs-code discrepancies in a decision table for human confirmation, and chains `bm-agents-maintain`. |
| [`bm-agents-maintain`](skills/bm-agents-maintain/SKILL.md) | `/bm-agents-maintain`, "clean up AGENTS.md" | Audits every rule and historical pitfall in `AGENTS.md` (and `CLAUDE.md`) against current code into four states: `ACTIVE` (keep and tighten), `RESOLVED -> ARCHIVE` (move resolved historical pitfalls into `docs/archive/agents-history.md`), `HARDEN -> ARCHIVE` (convert prose warnings into types/lints/tests, then archive), and `OBSOLETE -> DELETE`. |
| [`bm-release-flow`](skills/bm-release-flow/SKILL.md) | `/bm-release-flow`, `bm-release-flow mode1\|mode2\|mode3`, "版本发布", "同步代码换设备" | General-purpose SemVer release and Git sync workflow across three modes: **Mode 1 (`mode1`)** local temporary test release (no remote push/tags), **Mode 2 (`mode2`)** cross-device code sync without version bumps or tags, and **Mode 3 (`mode3`)** formal remote release with SemVer bump, pre-release verification gates, `CHANGELOG.md` update, CI/CD release-script detection (and interactive scaffolding if missing), annotated tag, and targeted push. |
| [`bm-token-guard`](skills/bm-token-guard/SKILL.md) | `/bm-token-guard`, `/bm-token-guard local`, `/bm-token-guard audit`, "创建限制文件token的pre-commit hook" | Installs and verifies a Git `pre-commit` hook ([`check-staged-tokens.sh`](skills/bm-token-guard/scripts/check-staged-tokens.sh)) that blocks staged agent-authored files over 5,000 tokens (`tokens = bytes / 4 = 20,000` bytes), ignores lockfiles/codegen/binaries/`.gitattributes`/`.token-guard-ignore`, integrates cleanly with Husky, Lefthook, `pre-commit`, or tracked `.githooks/pre-commit` (plus `--local` mode), and outputs explicit file-splitting instructions when rejecting a commit. |
| [`bm-better-reader`](skills/bm-better-reader/SKILL.md) | `/bm-better-reader`, `bm-better-reader chat\|html\|video\|fable`, "progressive reading", "渐进式阅读", "生成阅读HTML", "生成讲解视频", "用寓言讲" | Compiles dense technical docs, papers, PRDs, codebases, or bare concept/algorithm/theorem names into a shared Cognitive IR (with an optional delayed-reveal Inductive Fable Lens) across three delivery modes plus a direct fable shortcut: **Mode 1 (`chat`)** progressive waterfall starting at Overview + Map, **Mode 2 (`html`)** 100% offline zero-scroll Spatial Semantic Zoom reader (`概览`/`脉络`/`要点`/`细节`, unified minimal buttons, SVG dependency map, glossary, confusion chips, conditional `原文` and two-stage `寓言` drawers, prompt export, and built-in 4 styles x Light/Dark switching), **Mode 3 (`video`)** 2-phase storyboard + programmatic video across 6 selectable styles (`3b1b`, `fireship`, `whiteboard`, `kurzgesagt`, `keynote`, `podcast`), and **`fable`** single-shot graduate-level delayed-reveal fable + 1:1 metaphor mapping + metaphor boundary. |
| [`bm-better-writer`](skills/bm-better-writer/SKILL.md) | `/bm-better-writer`, `bm-better-writer fast\|html\|cover`, "写公众号", "公众号文章", "出公众号标题" | Gated WeChat Official Account (`公众号`) writing workflow: aligns stance and outputs an 8-10 title matrix (across 4 styles) + 3-part outline first, then emits the full 1,000-1,500 char article upon `"定稿"` (upfront overall verdict for fast readers, concise opinionated/creative essay body without forced first-person `"我"` or deep tech dumps, and concrete technical references parked at the end), with optional 100% inline-styled WeChat HTML export and direct `2.35:1` cover image generation. |
| [`bm-ui-governance`](skills/bm-ui-governance/SKILL.md) | `/bm-ui-governance`, `$bm-ui-governance`, "UI 治理", "前端现状审计" | UI governance 2.0 audits new and existing apps, prioritizes built-in browser checks, and guides independent decisions on docs, tool scopes and existing business code. |

### UI governance examples

Use the bare command for a guided audit and choices. Add a mode to limit the work. No additional packages are required by the skill. Use the matching trigger syntax supported by your agent.

```text
/bm-ui-governance audit     Save findings only. Add "chat only" to skip file writes.
/bm-ui-governance plan      Save proposed tasks without implementing them.
/bm-ui-governance apply     Apply approved changes within the agreed scope.
/bm-ui-governance resume    Recheck prior decisions and continue pending tasks.
/bm-ui-governance recheck   Compare with the prior audit and report drift.
```

Choose Light, Standard (default) or Strict independently of ordinary, intranet or offline data restrictions. Start with the built-in browser. Fill specific gaps from the project, then the device. Before adding a Skill, MCP server or CLI, review the program and configuration scopes separately, including project vs user-global effects. Existing business code requires its own scoped approval.

For example, ask `$bm-ui-governance plan 只为 apps/web 制定标准级离线治理计划` or `$bm-ui-governance audit 只读，不写文件`. Reports default to `docs/ui-governance/audit.md` unless you request inline results. Adopted instructions work without this skill during daily development.

## Project structure

- [`skills/bm-paseo-orchestrate/SKILL.md`](skills/bm-paseo-orchestrate/SKILL.md): Paseo multi-agent orchestration skill.
- [`skills/bm-t3code-orchestrate/SKILL.md`](skills/bm-t3code-orchestrate/SKILL.md), [`references/delegation-and-gate-protocol.md`](skills/bm-t3code-orchestrate/references/delegation-and-gate-protocol.md), & [`scripts/t3-gate.mjs`](skills/bm-t3code-orchestrate/scripts/t3-gate.mjs): T3Code cross-model orchestration skill (sequential delivery + independent triage, startup/`init` Frontend UI owner `Main Worker` vs write-scoped `Frontend Worker` defaulting to `gpt-6.3-astra` `medium`, `Advisor` tool/model, Review/E2E timing `per-subtask` vs `per-parent`, mandatory black-box `DESIGN.md`-aware Browser & Non-UI System E2E via `E2E Tester`, adaptive `plan` vs strict read-only fallback, 4-gate `Advisor` incl. dispute arbitration & `<Scope>-adv-r5` blocking `r6+`, `r1..r5` `Reviewer`, `async` Completion Wake, and session-isolated anti-drift gate CLI w/ `--frontend` / `*-fe-r1..r5` & `adv-d-final` prereqs + `[GATE-ANCHOR]`).
- [`skills/bm-agy-teamwork/SKILL.md`](skills/bm-agy-teamwork/SKILL.md): Antigravity `teamwork` orchestration skill.
- [`skills/bm-doc-review/SKILL.md`](skills/bm-doc-review/SKILL.md): Holistic code-vs-documentation review and alignment skill.
- [`skills/bm-agents-maintain/SKILL.md`](skills/bm-agents-maintain/SKILL.md): `AGENTS.md` pruning and historical pitfall archiving skill.
- [`skills/bm-release-flow/SKILL.md`](skills/bm-release-flow/SKILL.md): General-purpose version release (local test & remote tag + CI check) and cross-device Git sync skill.
- [`skills/bm-token-guard/SKILL.md`](skills/bm-token-guard/SKILL.md) & [`skills/bm-token-guard/scripts/check-staged-tokens.sh`](skills/bm-token-guard/scripts/check-staged-tokens.sh): Git `pre-commit` 5,000-token staged file limit skill and portable checker script.
- [`skills/bm-better-reader/SKILL.md`](skills/bm-better-reader/SKILL.md), [`references/html-reader-spec.md`](skills/bm-better-reader/references/html-reader-spec.md), [`references/video-styles-guide.md`](skills/bm-better-reader/references/video-styles-guide.md), & [`references/fable-lens-spec.md`](skills/bm-better-reader/references/fable-lens-spec.md): Unified multi-modal progressive reading skill (`chat`, `html`, `video` with 6 visual styles, and `fable` delayed-reveal inductive lens with concept-only support).
- [`skills/bm-better-writer/SKILL.md`](skills/bm-better-writer/SKILL.md) & [`references/wechat-html-and-cover.md`](skills/bm-better-writer/references/wechat-html-and-cover.md): Gated WeChat Official Account writing workflow skill (`fast`, `html` paste-ready inline styling, and direct `2.35:1` cover generation).
- [`skills/bm-ui-governance/SKILL.md`](skills/bm-ui-governance/SKILL.md), [audit checklist](skills/bm-ui-governance/references/audit.md), [capability checks](skills/bm-ui-governance/references/capabilities.md), [optional tools](skills/bm-ui-governance/references/tool-catalog.md) and [setup choices](skills/bm-ui-governance/references/installation.md). The main skill links all nine on-demand references.
- [`scripts/validate-skills.mjs`](scripts/validate-skills.mjs): Zero-dependency validator for `bm-` namespace prefixes, YAML frontmatter, markdown links, and formatting rules.
- [`scripts/install.sh`](scripts/install.sh): Idempotent installer linking skills into `~/.gemini/skills`, `~/.agents/skills`, `~/.claude/skills`, `~/.cursor/skills`, or `~/.codex/skills` (and pruning stale symlinks).

## Development and verification

```bash
node scripts/validate-skills.mjs
node skills/bm-t3code-orchestrate/scripts/t3-gate.mjs --self-test
bash skills/bm-token-guard/scripts/check-staged-tokens.sh --self-test
bash scripts/install.sh --dry-run
```
