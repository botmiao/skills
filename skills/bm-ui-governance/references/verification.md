# UI acceptance

Choose checks proportionate to the selected level and actual change. Give each required check an input, observable expectation and evidence. Preserve existing gates. Never infer acceptance from compilation or a tool being installed.

## Run safely

1. Start with the agent's built-in browser on the permitted preview. Reuse existing project checks and device tools to fill specific gaps. Respect offline and read-only limits. Inspect existing scripts before running them. Avoid downloads, production submissions, source edits and snapshot refreshes during assessment.
2. Use safe fixtures. Record route or component, browser, viewport, zoom, pixel ratio, theme, fonts, data, locale and state where relevant. Wait for stable content and fonts. Avoid comparing different states or hiding dynamic defects. Stop only servers you started.
3. Reproduce the target action. Include narrow layout, keyboard, panel resizing, long text or an error path where relevant. Inspect actual bounds or computed styles when available. If blocked, continue independent checks and name missing evidence.
4. Attach permitted, sanitized evidence or give reproducible steps and measured differences. Keep private screenshots in memory unless storage is authorized. In strict read-only mode do not persist any screenshots.

## Keep five verdicts distinct

| Check | Compare against | Evidence and boundaries |
|---|---|---|
| Prototype fidelity | Approved frame, HTML or screenshot | Compare matching states side by side. Localize spacing, hierarchy, assets and typography deviations. Static images alone cannot establish interactions. No approved target means no fidelity claim. |
| Design consistency | Applicable design rules, tokens and components | Trace actual imports and rendered values to a supported variant. Check equivalent views and justified exceptions. |
| Visual regression | Approved previous render in a comparable environment | Preserve baseline identity. A first capture is only a candidate. Never overwrite, bless or mask differences to force a pass. Use agreed tolerances, no universal threshold. |
| Interaction | Business outcome and expected states | Check what changed after the action, including focus, data, recovery, and error behavior. Avoid destructive real actions. |
| Engineering | Project commands, supported browsers, performance and accessibility requirements | Record command outcomes, console issues and measurements. Pair automated accessibility checks with relevant keyboard and focus checks. No universal compliance claims. |

Report **pass**, **fail**, **unverified**, or **not applicable with reason** separately per check. If evidence is missing for a required check, keep overall acceptance pending. A known failure remains a failure. For Strict, include review by an independent authorized reviewer, or leave pending. Do not claim independence for the author reviewing their own change.

In audit, recheck or plan mode, report deviations only. In an approved implementation batch, correct only in-scope problems and repeat affected checks. Stop on a new permission boundary or repeated lack of progress. Document remaining gaps.
