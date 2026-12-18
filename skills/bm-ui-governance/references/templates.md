# Adaptable project records

Use only the selected sections and existing project conventions. Replace prompts with concrete project facts. Preserve manual notes, prior evidence and stable IDs. Avoid empty scaffolding, absolute personal paths, credentials and confidential screenshots. Prefer relative links to actual sources.

## audit.md

```markdown
# UI audit | date | revision | project
## Summary
Project maturity, scope, level, data profile, largest user impact and next choice
## Coverage
App, view, state, viewport, design source, sample method, omissions and reason
## Capabilities
Operation, provider, status, version, program scope, configuration scope, evidence, limitation, fallback
## Findings
ID, classification, impact, expected, observed, location or reproduction, evidence, remedy
## Reuse and policy
Recommended examples, exceptions, counterexamples, conflicting guidance and active checks
## Acceptance
Check, reference, expected outcome, actual result, evidence, verdict, next step
## Comparison
Previous revision, coverage changes, finding IDs by status, changed tools and rule effectiveness
## Options
Unmet need, smallest change, risk, expected benefit and no-change option
```

## decisions.md and remediation.md

```markdown
# Decisions
ID | date | scope | state | decision | reason | exception | supersedes | revisit when
Tool | version | program location and scope | config location and scope | data destination | outcome | undo

# Remediation
Task ID | findings | priority | scope and paths | risk | dependencies | approval | status
Goal | preserved behavior | checks | rollback | evidence | next action
```

Separate the two records where the project does. Keep plans, decisions and approval evidence distinct. Reuse existing equivalents.

## AGENTS.md workflow pattern

Adapt to the chosen profile and actual project. Insert only approved sections. For a pointer-only decision, use a single verified link instead. Do not paste generic commands or unresolved placeholders.

```markdown
## UI changes

- Match the approved reference for the affected state. Otherwise extend the nearest approved page. Explore a new direction only on request.
- Check the shared controls, tokens and relevant example first. Explain any exception before introducing a competing pattern.
- Run the applicable project checks. Prefer the agent's built-in browser for rendered verification. Use existing alternatives for specific gaps.
- Compare the affected states and exercise the main interaction. Correct in-scope deviations and repeat the relevant checks. Preserve approved visual baselines.
- Report evidence, deviations and unverified checks. Never claim visual acceptance from a build alone.
```

Add actual source paths, agreed viewports, commands, fallback, data policy, review owner and evidence requirements where applicable. If a helper was selected, include its trigger, applicable scope, exclusions and no-tool fallback. Avoid rules that require loading the governance skill on every task.

## DESIGN.md and optional indexes

- Preserve the canonical token format and existing design rationale. Link approved frames, token definitions, variant examples, density rules, states and exceptions.
- For complex apps only, offer `components.md` for discovery, `patterns.md` for layout and interaction decisions, and `examples.md` for verified examples and counterexamples. Link upstream catalogs where available. Each entry should say when to use it, where it lives and what behavior it preserves.
- Keep unresolved choices in the decision record. Do not promote guesses, tool defaults or first-pass screenshots into standards.
