# Decisions and implementation

## Offer a short choice set

Present the highest-impact finding first. Group applicable options into at most three short questions per turn. Recommend a concrete combination with evidence and cost, then offer alternatives and deferral. Skip settled choices. Match the user's language.

1. Choose report only, save plan, or implement a named scope. Recommend a level and say what it changes.
2. Select documents independently. For each of `AGENTS.md` and `DESIGN.md`, offer create if missing, merge if present, reuse another canonical source, or leave alone. Separately ask whether the agent file should specify UI workflow and constraints, contain a pointer only, or omit UI guidance.
3. Offer relevant design sources and verification methods. Contrast existing tools with a no-install option. Decide whether a tool is optional or required, who approves visual changes, and what to do when the tool is unavailable.

For a fresh project, ask about target platforms, core flows and available references only where they affect a choice. For an existing app, show one concrete drift example and the preferred implementation before proposing a rule. Offer to keep all existing conventions unchanged.

Keep independent approvals for tool changes and business code outside a general “accept recommendations” answer. When needed, ask only for the remaining choice. For example:

> 建议采用标准级，给现有 AGENTS.md 增补 UI 流程，沿用现有主题文件。是否按此更新文档、只保存计划，或自定义范围？本次不安装工具，不修改页面。

> 设置页和任务列表各有一套分页。是否允许仅对任务列表执行 UI-03，复用现有分页组件？涉及列表页和对应测试，保留查询参数、键盘操作和空状态。也可以只记录，暂不修改。

## Translate the level into checks

Apply the selected profile to the proposed project rules. Record approved exceptions. Existing binding requirements remain in force. All levels share the same approval boundaries.

| Level | Before a UI change | Evidence to deliver |
|---|---|---|
| Light / 宽松 | Locate a comparable page and existing components. | Existing targeted checks, smoke check if runnable, list unverified items. |
| Standard / 标准 (default) | Identify the prototype or accepted example, reusable components and key states. | Relevant project checks, rendered evidence at a representative viewport plus a constrained size where relevant, primary interaction and a relevant edge state. Explain deviations. |
| Strict / 严格 | Agree on reference, states, viewports, exceptions and review owner in advance. | Verify the agreed matrix, interactions and keyboard path. Compare with the approved reference, attach evidence and require independent review. If a required check or reviewer is unavailable, mark acceptance pending. |

Do not fabricate a score or a universal pixel threshold. If a project lacks an agreed reference, ask whether to nominate an existing page, use a supplied design, or defer fidelity sign-off.

## Write only the chosen outputs

- **Decisions**: record date, scope, selected level, choice, evidence, alternatives declined, exceptions, approval state and review trigger. Separate proposed, accepted, deferred and rejected. Keep the most recent explicit decision and record what it supersedes.
- **Plan**: map each task ID to findings, target files, dependencies, impact, rollback, checks, approval needed and status. Separate rule changes, tool setup, component migrations and deliberate redesigns. Pilot one representative flow before broad migration. Include an option to govern only future changes.
- **Agent instructions**: merge at the narrowest applicable scope. Link real sources and examples. If workflow was chosen, specify how to find components, compare with the reference, handle a mismatch, run verified project commands and report results. State which checks are advisory or required and which are actually enforced by CI. Keep the workflow usable without invoking this skill for routine work.
- **Design guidance**: preserve existing frontmatter, token syntax and naming. Point to canonical tokens, component variants, layout patterns, interaction states, examples, exceptions and accepted design sources. Keep unknowns explicit. Avoid copying volatile values or inventing a palette for an empty project.
- **Tools**: if a capability is missing, explain the gap, verified official setup source, configuration scope, access/data exposure, cost if known and fallback. Offer guided manual setup or an explicit scoped installation. Verify package identity and current instructions before giving commands. After authorized setup, repeat the probe. Never persist secrets.
- **Existing UI**: after specific permission, capture current behavior, apply the approved batch, inspect the diff, exercise affected states, compare before and after, and record remaining deviations. Stop before expanding scope. Preserve user edits. Do not resolve differences by replacing approved baselines.

For conflicting guidance, record the exact disagreement and affected scope. Follow governing instructions. If the design requests an exception to a shared pattern, offer a local variant, a reviewed system change or preserving the standard. Leave the disputed edit pending until resolved.
