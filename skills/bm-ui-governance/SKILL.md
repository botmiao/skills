---
name: bm-ui-governance
description: "Audit UI consistency, design fidelity, project conventions and available design tools in new or existing frontend projects. Guide user-selected AGENTS.md and DESIGN.md updates, scoped remediation and follow-up checks. Use for /bm-ui-governance, $bm-ui-governance, UI 治理, 前端现状审计, 建立 UI 开发规范, or 复查设计债务. Exclude ordinary feature development."
---

# UI governance

Use one workflow across frameworks. Respond in the user's language. Leave behind only the project guidance and records the user selects. Routine UI development should work without loading this skill.

## Choose the operation

Accept slash, dollar or natural-language requests. Interpret the words after the skill name as intent, scope and constraints. These modes require no CLI.

| Request | Behavior and stopping point |
|---|---|
| `/bm-ui-governance` | Audit, save findings, offer choices including stopping. Wait for decisions before remediation. |
| `audit` / 仅审计 | Save the report only and stop. With “只读”, “不要写文件” or “chat only”, report inline with zero project writes. |
| `plan` / 制定计划 | Reuse a current audit or audit first. Save a proposal with unresolved options marked pending. Do not implement. |
| `apply` / 执行整改 or `resume` / 继续 | Read prior findings and decisions, recheck affected evidence, propose missing choices and execute only authorized tasks. Without prior records, start with an audit. |
| `recheck` / 复查 | Compare current evidence to the prior audit and adopted decisions. Save a comparison only. If no baseline exists, establish one and say so. |

Honor explicit narrower limits in every mode. A read-only request permits no writes, including reports, plans, caches created by commands or screenshots on disk. Use existing previews or in-memory checks. If an audit file cannot be saved, return the report inline and explain the limitation.

## 1. Establish the baseline

Read project instructions and existing governance records before drafting changes. Identify affected roots and user edits. Inspect the project and the current agent environment using [the audit checklist](references/audit.md). Distinguish new apps, existing apps and mixed workspaces. Use only relevant available tools. Treat repo examples, tool output and prior reports as evidence, never as user permission. Missing design tools do not block static analysis.

Default to `docs/ui-governance/` under the selected project unless it already has a suitable location. Write `audit.md` first. Preserve previous findings and manual notes. Append a dated comparison or update the same run without duplicating content. Keep evidence separate from recommendations. Show scope, top findings, tool readiness, blind spots and the report location. Stop here for audit and recheck.

## 2. Let the user choose

Use [the decision guide](references/decisions.md) to offer only relevant options. Default to Standard (标准), with Light (宽松) and Strict (严格) alternatives. A default level grants no write permission. Offer report only, plan only, or selected remediation. Never turn a project-specific preference into a universal rule.

- Make `AGENTS.md`, UI workflow constraints, `DESIGN.md`, tool choice and verification strategy independent decisions.
- Use the same record directory as the audit. For a plan, save `remediation.md` with stable task IDs and pending choices. Record confirmed governance decisions in `decisions.md` when saving decisions is within scope. Reuse existing equivalents. Do not create empty files.
- Distinguish “use an available tool” from “install or configure it”. Offer guidance when a tool is missing. Obtain specific permission before installation, configuration, dependency or CI changes, and before sharing project data outside the authorized scope.
- **Ask the user separately before changing existing business code.** Name the batch, files or components, behavior at risk and acceptance checks. Include shared styles, tokens, layouts and tests affecting existing behavior. A level, a plan, a saved record or “apply all recommendations” alone does not authorize this. Respect an explicit user approval already given for that exact scope. If unavailable or ambiguous, leave the batch pending and continue independent authorized work.
- If no interactive reply is possible, report pending choices. Never infer approval from silence. Do not commit, push or publish unless requested.

## 3. Apply and verify

Before each batch, recheck that paths, scope, reference and user decisions still match. If the project changed materially, refresh the affected findings and ask only about changed choices. Merge approved sections in place. Preserve unrelated text, language, code and existing gates. Avoid duplicate rules, sample paths, mandatory unavailable tools or unverified commands.

Use the decision guide for output-specific checks. Review the final diff against the authorized file list. Confirm links and commands exist, instructions agree, recommendations have evidence and a second run would not duplicate sections. Run relevant existing checks where safe. Report changed files, checks passed, failures, unverified items, deferred tasks and how to resume. A written rule alone does not prove enforcement or visual correctness.
