# Governance decisions

Lead with the highest-impact finding and one concrete example. Use the user's language. Ask at most two or three relevant questions at once, with a recommendation, impact, alternatives and deferral. Skip settled choices. During report-only or plan-only work record open questions without blocking the output.

## Independent axes

Choose the governance level separately from the data profile in the capability guide. Keep binding project checks at every level. No level gives permission to install or edit.

| Profile | Preparation | Acceptance evidence |
|---|---|---|
| Light / 宽松 | Locate comparable UI and prefer reuse. | Existing targeted checks, primary smoke path if runnable, list unverified items. Optional review. |
| Standard / 标准 (default) | Identify the reference or accepted example, components to reuse, states and expected exceptions. | Relevant project checks, rendered comparison when a prototype exists, typical viewport plus a constrained size when relevant, primary path and an edge or error state. Independent review as needed. |
| Strict / 严格 | Agree on references, viewports, states, keyboard paths, exceptions and independent reviewer. Justify component exceptions. | Require evidence for the agreed matrix and actual independent review. Pending if required evidence or a reviewer is missing. Never pass by self-certification. |

Use ordinary, intranet or offline restrictions across all levels. For example, Strict + Offline may require review by a local teammate. Do not silently change the data boundary to obtain that review.

## Choose only relevant changes

1. **Direction.** Offer stop after report, save a plan, or implement selected changes. Recommend a level based on risk. For new work resolve the first flow and target platforms. For existing UI offer future changes only, a pilot, or phased migration.
2. **Documents.** Decide separately for `AGENTS.md` and `DESIGN.md`. Offer create, merge, reuse the canonical source or leave untouched as applicable. Separately select workflow and constraints, a link only or no UI instructions. Decide whether complex projects need additional component, pattern or example indexes.
3. **Design and reuse.** Identify the approved design source and its owner. Offer existing sources or no tool. Choose keep, consolidate or introduce a component system. Decide whether a reference is mandatory and how to handle deviations.
4. **Acceptance.** Prefer the built-in browser. Choose required checks, evidence, independent reviewer and authorized alternatives if capabilities are missing. Keep current automated checks or plan improvements separately.
5. **Setup.** Show tool options only for uncovered needs. Distinguish use, setup guidance and execution. Follow the installation guide for each new or changed integration. Record any explicit external transfer permissions separately.
6. **Existing code.** Request a separate scoped decision even when the user selected all recommendations. No response leaves the batch pending. Retain a prior explicit approval for unchanged scope.

Example choices:

> 建议采用标准级，给当前应用的 AGENTS.md 增补 UI 开发流程，继续使用主题文件。可以仅更新这段说明、只保存计划，或保持原状。以上都不安装工具，也不改业务代码。

> UI-03 涉及任务列表及对应测试，准备改用共享分页组件。需要保留查询参数、页码和键盘焦点。是否允许只修改列出的两个文件，还是暂缓该任务？

Record the choices and exceptions in the agreed location. Keep proposed, accepted, deferred, rejected and superseded decisions distinct. Use task IDs for later review.
