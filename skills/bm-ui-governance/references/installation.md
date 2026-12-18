# Setup and scope decision

Use for new Skills, MCP servers, CLIs, plugins and changes to existing installations. Discovery and recommendation confer no setup permission. During audit, plan and recheck, record the option only.

## Before offering a command

1. Name the unmet capability. Check existing versions and overlapping registrations. Prefer reuse or an existing equivalent. Diagnose a disabled integration before suggesting another installation.
2. Verify the exact upstream project, client, OS, distribution, version and supported scopes from approved documentation. Use trusted local docs offline. Avoid guessing a package from a display name. If support is unclear, flag it and defer execution.
3. Distinguish **where the program lives** from **where it is enabled/configured**. For a skill include discovery directories and agent clients. For MCP include server runtime and client registration. For CLI include binary resolution, working directory and config lookup.
4. Show a scoped proposal for every candidate before setup. List the actual targets and side effects, including transitive downloads, browser binaries, lockfiles, background processes and cross-project changes. Check whether the tool can automatically repair files or modify agent instructions.

## Explain the choices

Explicitly contrast project-local with current-device user-global every time. Mark unsupported scopes unavailable and never present them as selectable. Offer a narrower no-install fallback. For batches list per-tool choices and get unambiguous approval for each.

| Scope | Explain to the user |
|---|---|
| Project / 当前项目 | Which root and files change, whether tracked or ignored, effect on teammates and how to restore. Check workspace hoisting. |
| Global/User / 当前设备当前用户 | Which home directory, user config or PATH changes, and which other projects or clients can see it. |
| System / 当前设备所有用户 | Shared system paths, effects on other accounts and any elevation. Never default to it. |
| Temporary / 临时 | State any network download, cache, retained config or running service. A temporary runner with a persistent registration has two scopes. |

Recommend project scope for project-specific conventions and pinned dependencies. Consider user scope for a deliberately shared personal tool and temporary for a one-off operation. Never silently fall back to global if a project install fails.

## Ask in the user's language

Replace all fields with verified facts, or identify unknowns. Show only meaningful combinations.

```text
工具及来源 / 版本 / 类型
缺少的能力 / 已有替代方案 / 不安装的影响
程序位置与作用域 / 配置位置与作用域 / 受影响的客户端和项目
将执行的操作 / 改动文件 / 联网与遥测 / 数据接收方 / 费用与权限
冲突或覆盖风险 / 验证方法 / 卸载与恢复
请选择支持的组合，或仅查看指引、暂不安装。
```

Example for an already installed user-wide server: “程序已在当前设备的用户目录。建议只为当前项目注册。用户级注册会影响同一客户端的其他项目。是否仅添加项目配置、采用用户级配置，还是跳过？” Include paths and risks above the question. An approved project registration never authorizes a user-wide reinstall.

## After explicit selection

- Recheck the planned scope, data policy and exact changes. Ask again only if material facts changed. Never silently overwrite, upgrade, enable telemetry, obtain admin access or store credentials in project files.
- Execute only approved steps. Verify resolution from the target project, effective config, active version and a safe capability probe. Inspect changes for unexpected files or scope leaks. Record restart requirements and unverified states honestly.
- Record selected scopes, version, affected paths, result and rollback in the approved decision record without secrets. If setup fails, document partial changes, offer safe recovery and keep unaffected work moving. Never erase prior user configuration or install an alternative automatically.
