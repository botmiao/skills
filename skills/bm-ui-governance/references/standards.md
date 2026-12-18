# Project standards and conflict resolution

Apply this guide only to approved guidance or a proposed plan. Write project rules in the project's language. Prefer the narrowest applicable file and small, reviewable changes.

## Decide which source governs

Respect binding instructions, safety, accessibility obligations, security and project gates. Within those constraints use this order for design choices.

1. Current user direction and confirmed decisions for the exact scope.
2. Approved prototype and acceptance criteria for this screen and state.
3. Canonical design guidance and tokens.
4. Shared components, page templates and verified examples.
5. Stack-specific recommendations.
6. General web best practices.
7. Aesthetic suggestions and creative preferences.

When two sources clash, show the exact discrepancy, affected states and practical choices. For example, an approved frame has a 36px toolbar, the shared control uses 40px, and a required hit target may be affected. Check if a supported compact variant satisfies both. Otherwise offer a local exception, reviewed system change or preserving the standard. Defer disputed changes. Never silently override accessibility or replace a shared control to satisfy an external guide.

Check overlapping triggers and helpers that auto-edit code, bootstrap tools, update instructions or refresh baselines. Select one authority per operation and record when to skip a helper. A local instruction cannot guarantee that an auto-triggered third-party skill will obey it. If incompatible, recommend isolating or disabling it with separate approval.

## Choose one mode per scope

| Mode | Trigger | Allowed freedom |
|---|---|---|
| Fidelity | Explicit approved reference for this view | Match the agreed layout, tokens, density, content and interactions. Flag missing states. Do not restyle. |
| Consistency | Default when extending an existing product without an explicit reference | Use the closest verified project pattern and explain any gap. |
| Creative | Explicit request for exploration or redesign | Propose alternatives within the brief. Keep experiments separate from accepted baselines. |

## Derive rules from project assets

| Layer | Project rule |
|---|---|
| L1 Tokens | Link canonical variables for color, type, spacing, radius, shadow and layering. Require explicit exceptions. |
| L2 Controls | Use existing controls and supported variants. Check keyboard, focus and disabled behavior. |
| L3 Composites | Prefer existing forms, tables and toolbars. Document differences in data and states. |
| L4 Patterns | Follow approved shells, navigation and density. Define narrow-window behavior. |
| L5 Flows | Compose controls to meet business goals. Preserve behaviors outside the requested change. |

## Merge selected files

- `AGENTS.md`: if approved for workflow, encode mode selection, reference retrieval, component lookup, composition, relevant checks, built-in-first rendering, comparison, correction and reporting. List verified commands, actual paths, optional helpers with triggers and fallback, and what CI truly enforces. If pointer only, link an existing canonical page. Omit UI guidance if declined.
- `DESIGN.md`: preserve frontmatter and token schema. Link actual sources, states, patterns, exceptions and owners. Only include verified values. Mark open decisions clearly. Do not invent a visual system for an empty project.
- Optional `components.md`, `patterns.md` and `examples.md`: add when approved and a real discovery gap exists. Reference live stories and code paths, include when to reuse or avoid with reasons. Avoid copying entire catalogs.
- Keep approved design assets in the project's existing location. Do not create placeholder files, duplicate authoritative rules, copy third-party skills or require this governance skill for daily development.
