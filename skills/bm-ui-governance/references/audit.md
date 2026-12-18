# Project audit

## Establish a baseline

Read applicable instructions, manifests, routes, entry points, styles, design sources, tests and previous decisions. Record date, scope, revision and uncommitted changes if available. Use the capability discovery guide before any runtime probe. Review the current environment separately from the project itself.

| Project | Prioritize |
|---|---|
| Empty, UI planned | Confirm audience, platforms, first workflow and any approved reference. Report open choices. Avoid inventing palettes, defect counts or mandatory frameworks. |
| Scaffold | Distinguish generated examples from intentional patterns. Check where tokens, shared components and tests will live. |
| Small existing app | Trace common controls and compare representative screens. Prefer targeted reuse over new infrastructure. |
| Large existing app | Group routes by layout, risk and workflow. Sample a common flow, an outlier and a complex interaction plus requested screens. Document the omitted population. |
| Monorepo | Classify each affected app separately. Trace inherited instructions, shared tokens, packages and downstream consumers. Limit checks and writes to the selected scope. |
| No frontend found | Confirm planned UI only if relevant. Mark UI checks inapplicable and avoid creating a frontend for a backend project. |

## Evidence checklist

Use the applicable rows. Reference real files, symbols, call sites, line numbers or reproduction steps. Keep issue IDs stable across runs.

| ID | Inspect |
|---|---|
| A01 Architecture | Frameworks, build chain, dependency overlap, boundaries, styling approaches and source ownership. |
| A02 Tokens | Trace color, type, spacing, radius, shadow, elevation and density values through aliases to consumers. Separate token definitions from local overrides. |
| A03 Controls | Compare button, input and dialog imports, APIs, semantics and behavior before calling them duplicates. |
| A04 Composites | Identify repeated tables, toolbars, forms, pagination and selectors. Check reusable variants and missing states. |
| A05 Layout | Page structure, alignment, hierarchy, whitespace, data density and shared shells. |
| A06 Visual language | Compare equivalent views, themes, typography, icons and emphasis. Check intended differences. |
| A07 Interaction | Hover, focus, disabled, validation, loading, empty, failure, recovery and feedback for equivalent actions. |
| A08 Responsive behavior | Long content, constrained sizes, zoom, overflow, nested scrolling and resizable panels. |
| A09 Accessibility | Names, semantics, keyboard paths, focus visibility and contrast. Record manual checks separately. |
| A10 Performance | Loading, layout shifts, long tasks, large lists and interaction latency. Separate measured evidence from static suspects. |
| A11 Platform | Browser targets, compatibility, obsolete patterns and redundant dependencies. Retain justified fallbacks. |
| A12 Fidelity | Match approved frame, HTML or screenshot to rendered state. Compare geometry, typography and behavior where evidenced. Without a reference, assess consistency only. |
| A13 Reuse | Identify a verified example per important pattern, the source location, limitations and why it fits. Frequency alone is insufficient. |
| A14 Avoidance | Cite reproducible counterexamples, superseded APIs and the preferred alternative. Avoid penalizing necessary exceptions. |

Trace agent instructions and design docs to real examples, commands and checks. Identify obsolete paths, conflicting guidance, missing ownership and which checks actually run in CI. Review applicable external skills for automatic activation, writes, network use and conflicting goals.

## Findings

- Label each item **confirmed**, **suspected**, **justified exception**, **suggestion** or **unverified**. Separate user impact from confidence and migration cost. A static search match alone cannot establish a rendered defect.
- Give method, unit, exclusions, denominator and sample size for metrics. Exclude generated, vendored, build and fixture code from production totals. Avoid extrapolating from a sample or inventing a score.
- Associate each material issue with expected behavior, actual behavior, evidence, impact and a narrow fix or validation step. Keep private URLs, raw settings, personal data and credentials out of records.
- For example, two table toolbars use different heights. Check the density settings first. If one is an approved compact view, record an exception. If both claim the same density, capture the computed heights and trace their source.
