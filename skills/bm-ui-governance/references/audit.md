# Evidence and audit report

## Establish coverage

1. Identify the app roots from manifests, workspace definitions, routing, entry points and build scripts. Separate apps sharing a design system. Classify each as greenfield, scaffold only, existing UI, or no UI found. If UI is planned, record confirmed requirements and open decisions. Skip coverage ratios for missing UI. Avoid prescribing a stack or creating a frontend for an unrelated backend.
2. Read applicable instructions, product requirements, design sources, prior decisions, UI tests and the last report. Record date, project-relative scope, revision and dirty state if available. Identify which rules apply to each root. Inventory existing checks and whether they actually run locally or in CI.
3. Enumerate routes or views. For a large project, group by layout, workflow and risk. Sample a frequently used view, an outlier and a complex interaction when present. Record what was sampled and omitted. Include any screens requested by the user.

## Inspect project evidence

| Area | What to verify |
|---|---|
| Foundations | Trace color, spacing, typography, radius, elevation, density and theme values to tokens, aliases and actual consumers. Separate token definitions and justified exceptions from isolated overrides. |
| Composition | Trace imports and call sites for controls, forms, tables, navigation and page shells. Compare APIs, semantics and behavior before calling implementations duplicates. Identify a good example and a counterexample with reasons. |
| Layout and behavior | Check alignment, hierarchy, resizing, overflow, focus order, keyboard operation, disabled, loading, empty, validation and failure states. Include long content, panels, nested scrolling and narrow windows where applicable. |
| Design fidelity | Match a specific approved frame, HTML prototype or screenshot to the same state and viewport. Inspect rendered bounds and computed styles for discrepancies. Record expected vs actual and the affected interaction. Without a reference, assess internal consistency only. |
| Agent guidance | Trace each important instruction to its canonical source, executable check or example. Flag conflicts, obsolete links, hidden setup requirements and rules contradicted by examples. Distinguish preferences from confirmed violations. |

Use project-native search and existing checks. Record the query or method, exclusions, unit and denominator for every count. Exclude vendored, generated and build outputs from authored code metrics. Report candidate matches separately from verified defects. Avoid inferring user impact from frequency alone.

## Inspect this environment

Inspect exposed tools, agent capabilities, relevant config **keys**, dependencies and available executables. Keep secrets, account details and raw config out of the report. Check these capability groups, including equivalents already in use.

- Design sources and editing: pen.dev, Figma, OpenDesign, local HTML, images or design files. Resolve names against the actual integration. Never infer a package, endpoint or a similarly named product from a label.
- Component discovery: project component catalog, Storybook, registry, design-to-code maps.
- Rendering and comparison: current preview, Playwright, Chrome DevTools MCP, native preview, existing visual snapshots.
- Enforcement: type checks, lint, interaction tests, accessibility checks, visual regression and CI.

Record one row per capability, with provider, evidence, scope, result and fallback. Separate read, edit and export capabilities. Use the strongest supported status.

| Status | Evidence needed |
|---|---|
| 未检测 / unchecked | No usable probe or out of scope. State why. |
| 未发现 / not found | No match in the enumerated discovery sources. Scope the claim to those sources. |
| 已安装 / installed | Local installation or dependency resolved. |
| 已配置 / configured | Integration declared. No successful capability probe yet. |
| 可调用 / verified | A safe, relevant operation succeeded on an authorized resource in this environment. |
| 不可用 / unavailable | Operation failed or access was denied. Preserve installation/config evidence and a sanitized reason. |

Use a read-only operation such as inspecting a supplied frame or opening a local fixture. Listing a tool proves discovery only. Do not enumerate unrelated private assets, install missing packages, change settings, upload project content or request credentials during discovery. If no comparable asset or login is available, name the missing prerequisite and continue.

## Render when possible

Inspect scripts before invoking them. Use a running authorized preview or an existing local command with available dependencies and test data. Avoid side effects, writes to source, snapshot refreshes, production mutations and real submissions. Stop only servers you started. If blocked, finish static work and mark runtime checks unverified.

Match viewport, font readiness, locale, theme, data, zoom and motion where feasible. Check actual interactions in a safe environment. Distinguish design-to-page fidelity from regression against an approved prior render. Never bless a newly captured screenshot as the target. Reference sanitized evidence with reproduction steps. Do not persist identifiable screen data or private URLs without permission.

## Report shape

Adapt this outline to existing project conventions. Use stable issue IDs across runs.

```markdown
# UI audit | date | scope | revision
## Summary
Project maturity, highest-impact issue, next decision, governance level
## Coverage
App / route / state / viewport / source / check result / omissions
## Environment
Capability / provider / scope / status / evidence / fallback
## Findings
ID / impact / location or reproduction / expected / observed / evidence / confidence / suggested fix
## Assets and rules
Reusable implementation / use when / avoid when / governing source / gaps
## Changes since previous audit
Resolved / persistent / new / reopened / not rechecked / incomparable
## Options
Recommendation / expected effect / affected paths / cost or risk / alternative
```

For a recheck, sample changes since the recorded revision plus previously failing cases. Verify whether new code follows adopted rules. Mark an issue resolved only after comparable evidence. Explain coverage changes. Recommend clarifying, retiring or automating rules that repeatedly fail. Do not silently change them.
