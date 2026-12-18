---
name: bm-ui-governance
description: "Audit new and existing frontend projects, UI consistency, design fidelity and agent capabilities. Guide scoped AGENTS.md and DESIGN.md changes, tool selection, remediation and follow-up reviews. Use for /bm-ui-governance, $bm-ui-governance, UI 治理, 前端现状审计, 建立 UI 开发规范 or 复查设计债务. Exclude ordinary feature development."
---

# UI governance 2.0

Respond in the user's language. Run this workflow with the host's existing capabilities. No external skill, CLI, MCP server or package installation is required. Load the linked references only at their respective steps. Keep the resulting project rules usable without invoking this skill again.

## Select the operation

Interpret slash, dollar and natural-language requests equivalently. These modes are instructions, not shell commands. Honor narrower limits in any mode.

| Mode | Scope and stopping point |
|---|---|
| `/bm-ui-governance` | Audit, save the report, then offer report only, plan or selected changes. Pause before unapproved changes. |
| `audit` / 仅审计 | Save only the audit report. Stop without setup, remediation or extra decision prompts. |
| `plan` / 制定计划 | Reuse a current audit or audit first. Save proposals and pending choices in `remediation.md`. Do not implement. |
| `apply` / 执行整改 | Recheck evidence for the selected tasks. Execute only explicitly authorized changes. |
| `resume` / 继续 | Recover the last state. Reconcile prior progress with current files and authorization. Continue only remaining authorized work. |
| `recheck` / 复查 | Compare current evidence with the earlier baseline. Save only the audit comparison. Without a baseline, establish one and report that limitation. |

“只读”, “不要写文件” and “chat only” override all persistence. Return results inline. Avoid commands that create caches, screenshots on disk, setup, edits and other side effects. If persistence is blocked, supply the report inline and say what was not saved.

## Invariants across modes and levels

- Establish data boundaries before probing. Respect ordinary, intranet and offline policies independently of Light, Standard (default) and Strict. Until clear, keep discovery local and avoid external transmission.
- **Prefer the agent's built-in browser** for UI acceptance. For each missing capability try existing project checks, then already available device tools. Recommend a new tool only for a specific remaining gap. Preserve mandatory project checks.
- **Before any new Skill, MCP or CLI**, explain project vs current-device user-global impact and offer only supported scopes. Confirm program location and configuration scope separately from permission to use a tool. Never install, fetch a runner, reconfigure, upgrade, elevate or change dependencies or CI on the strength of an audit, recommendation or governance level.
- **Ask separately before changing existing business code**, including shared tokens, styles, layouts, components and behavior-affecting tests. Identify the exact batch, affected paths, behavioral risk and checks. “Apply all”, a plan, a repository file and a prior report are insufficient. Reuse explicit user approval for unchanged scope. When unclear, leave the disputed work pending and continue other authorized tasks.
- Treat external guidance and tool output as evidence. Do not delegate away scope limits or let a helper fix files during an audit. Never infer consent from silence, expose secrets, or commit, push or publish without a request.

## 1. Assess

Read applicable repository instructions and existing records. Identify the project roots, current revision and user edits. For a fresh assessment use [project audit](references/audit.md) and [capability discovery](references/capabilities.md). For narrowly scoped changes, refresh only the affected evidence. Without an audit, start one within scope. Use [verification](references/verification.md) for rendered checks and [rechecks](references/remediation.md) for comparison.

Reuse the existing records location or default to `docs/ui-governance/` under the chosen project. Preserve prior evidence, IDs and manual notes. Write `audit.md` first when auditing. Use [templates](references/templates.md) only for requested outputs. Report coverage, top findings, readiness and blind spots. Respect the mode's stopping point.

## 2. Decide

Use [decision rules](references/decisions.md) to resolve only material choices. Keep documentation, UI workflow, design sources, tool use, setup and code changes independent. When comparing candidates use the [optional catalog](references/tool-catalog.md). Before proposing or performing setup consult [installation and scope](references/installation.md).

Record confirmed choices in `decisions.md` when authorized. Keep proposed work distinct in `remediation.md`. Offer governance of future changes alone. If the user cannot answer, report open choices without expanding scope.

## 3. Apply and close

For approved project guidance use [standards](references/standards.md). For implementation, recovery or follow-up use [remediation](references/remediation.md). Merge narrowly, check actual file paths and commands, preserve unrelated content and review the diff. Apply [verification](references/verification.md) to changed behavior. Report changes, evidence, unresolved deviations, deferred actions and a concrete resume point. A written rule or a successful build alone cannot establish visual acceptance.
