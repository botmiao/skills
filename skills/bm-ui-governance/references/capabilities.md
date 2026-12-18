# Discover capabilities before recommending tools

## Determine the data boundary first

Apply user and project restrictions to all operations, including previews, screenshots, dependencies and helper tools. Governance level does not relax them.

| Profile | Allowed approach |
|---|---|
| Ordinary / 普通 | Use authorized resources. Confirm new destinations or data transfers outside the approved scope. |
| Intranet / 企业内网 | Prefer local checks and approved internal endpoints. Confirm any permitted external transfer separately, including payload and recipient. |
| Offline / 离线 | Use local artifacts and permitted local previews only. No outbound calls, remote inference, external fonts or automatic downloads. Require telemetry off. Skip any tool with uncertain egress. |

If unclear, inspect local declarations only. Ask about the boundary only when it affects the next operation. Check whether a built-in browser is remote and can reach the intended preview safely. Never tunnel, publish or upload local content to make a check work. A local CLI or MCP process can still send data externally.

## Select per capability

1. Enumerate host-provided tools, the existing preview and native browser controls. Check the relevant subset below, starting with the built-in browser. Distinguish a listed capability from a successful probe.
2. For gaps, check project scripts, component catalogs, local design files, configured integrations, CI and existing tests. Preserve required project gates even if the browser handles interactive checks.
3. Next inspect relevant device tools and user-level registrations without reading unrelated settings. Identify active provider, version if known, installation location, effective configuration scope, duplicates, shadowing and inaccessible runtimes. Record unknown precedence rather than guessing.
4. If sufficient, stop looking for additions. Otherwise record the missing operation, blocked check, alternatives and fallback. Consult the candidate catalog for that gap only. Missing an optional feature alone does not justify setup.

| Capability | Minimal evidence on an authorized target |
|---|---|
| Navigation and screenshot | Open the intended route and capture the relevant state in memory. Distinguish a DOM snapshot from rendered pixels. |
| DOM and computed styles | Resolve a component and inspect actual dimensions or a computed style if supported. |
| Interaction | Exercise applicable click, keyboard, input, drag and scroll paths with safe fixture data. |
| Viewport | Verify the effective dimensions after resizing. Never infer narrow-layout support from a single desktop view. |
| Console and network | Inspect relevant messages and request outcomes. Omit sensitive URLs, headers, payloads and identifiers. |
| Performance | Confirm trace or timing access for the specific symptom. Do not infer trace support from a screenshot. |
| Visual comparison | Confirm access to both the approved reference and the rendered result. Identify manual, agent-assisted or deterministic comparison. |
| Design and components | Verify a supplied node, local artifact, token source or component example. Distinguish read, export and edit rights without testing writes. |

Example: a host can render, resize and click but cannot collect traces. Complete the responsive review there. Only investigate a tracing tool if a performance issue actually needs tracing.

## State the evidence

Use one row per needed operation and provider. Record status, version, program and config scopes, probe, limitation and fallback. Preserve evidence of installation/configuration on failure.

| Status | Meaning |
|---|---|
| 未检测 / unchecked | Probe unnecessary, blocked by policy, unsafe or awaiting an input. Explain why. |
| 未发现 / not found | Absent from named discovery sources. Limit the claim to those sources. |
| 已安装 / installed | Executable or dependency resolved locally. |
| 已配置 / configured | Integration declared, no successful operation yet. |
| 可调用 / verified | The relevant operation succeeded here on an authorized resource. |
| 部分可用 / partial | Some requested operations succeeded. List the unsupported or unverified ones individually. |
| 不可用 / unavailable | A probe failed or access was denied. Give a sanitized reason. |

Review actual declarations and safe existing commands before invocation. No package runner that could download, no install or write probe, no credential requests, no broad enumeration of private design assets. If no preview or authorized target exists, finish static analysis.
