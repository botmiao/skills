# Optional tools by unmet capability

This is a lookup table, not a dependency list. Check the host, project and existing device capabilities first. Recommend the smallest addition that covers a demonstrated gap. A project with adequate built-in verification needs no browser install. Match the actual stack and approved design source. Do not fetch every link, copy skills, or invoke a candidate just because it is listed.

## Design sources

| Candidate | Fit | Check before use |
|---|---|---|
| [pen.dev](https://docs.pen.dev/design-and-code/design-to-code) | Project-managed .pen designs and component libraries | Confirm the real file format, asset access and selected frame. Avoid canvas edits during inspection. |
| [Figma MCP and Code Connect](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/) | Approved Figma nodes, screenshots and mappings to code | Check read permissions, available mappings and external transfers. Separate retrieving a design from writing it. |
| [Figma Implement Design](https://github.com/openai/skills/tree/main/skills/.curated/figma-implement-design) | Implement a selected frame with a working Figma integration | Use only in an approved coding scope. Reviewers can compare existing artifacts directly. |
| [OpenDesign](https://github.com/nexu-io/open-design) | Explicit design exploration | Check provider, daemon, remote services and export paths. Treat generated designs as proposals. |

## Engineering and components

| Candidate | Use when | Limit |
|---|---|---|
| [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) | A platform choice, browser fallback or modernization needs evidence | Prefer focused search and retrieval. Reserve `legacy-scan` for requested broad modernization scans. Verify false positives, browser policy, auto-triggers, downloads and telemetry. |
| [Vercel Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | UI code review lacks interaction and usability checks | Inspect the installed version's rule source and network behavior. Review suggestions against project standards. |
| [Vercel React Best Practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) | React rendering or data-flow issues | Apply only relevant rules. Check behavior and measurements before recommending migration. |
| [shadcn Skills](https://ui.shadcn.com/docs/skills) | A shadcn project needs help locating or composing components | Inspect local configuration and variants. Avoid init, add and overwrite operations during audit. |
| [Storybook Skills](https://storybook.js.org/docs/ai) | A catalog exists or repeated component discovery failures justify evaluating one | Prefer existing component docs and stories. Authoring stories changes files. A UI review groups affected stories, it does not establish visual parity. |

## Design review

| Candidate | Use when | Limit |
|---|---|---|
| [Impeccable](https://github.com/pbakaus/impeccable) | Hierarchy, density or critique needs a second perspective | Check scripts for implicit writes. Separate critique from polish and redesign. |
| [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Creative exploration explicitly requested | Keep away from routine fidelity audits and maintenance. |
| [Pixelproof](https://github.com/keyvnchristian/pixelproof) | A visual comparison pilot needs overlays or geometry diagnostics | Validate locally against known differences before adoption. Check dependencies, output paths and capture handling. |

## Verification gaps

| Candidate | Specific gap |
|---|---|
| [Playwright CLI](https://github.com/microsoft/playwright-cli) | Current browser cannot exercise a required interaction or reproducible viewport. Check browser binaries and disk artifacts. |
| [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Targeted trace, network, CSS or accessibility diagnosis beyond current tools. Review browser session exposure, usage statistics and CrUX lookups. |
| [Playwright Test](https://playwright.dev/docs/test-snapshots) | Required repeatable regression or CI checks. First use may create files. Never regenerate approved expectations during audit. |
| [axe-core](https://github.com/dequelabs/axe-core) | Automated accessibility checks are missing. Prefer existing integration. Retain keyboard and manual review. |

## Resolve collisions before activation

Inspect the installed version's activation, side effects, file access, data flows and dependencies. A guide, scanner, editor and reviewer can have different permissions even in one package. Check whether a helper named “audit” auto-fixes files. Skip it if read-only behavior cannot be established. If two helpers prescribe different designs, apply the project's conflict policy and record the winner and excluded action.

For a restricted project, verify effective opt-outs before use. Examples to check against the installed versions include `telemetry: false` in Modern Web Guidance configuration and `--no-usage-statistics` with `--no-performance-crux` for Chrome DevTools MCP. These settings alone do not prove offline operation. Do not change them without permission.
