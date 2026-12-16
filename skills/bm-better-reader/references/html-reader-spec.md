# Static Interactive HTML Reader Specification (`Mode 2`)

This specification governs Mode 2 of `bm-better-reader`. Use a **Zero-Outer-Scroll Spatial Semantic Zoom** (`100dvh` desktop shell) as the default layout, guiding readers through four natural progressive depths (`Overview -> Map -> Key Points -> Details`, or in Chinese: `概览 -> 脉络 -> 要点 -> 细节`) with minimal copy and zero internal jargon.

## 1. Natural depth labels and strict conciseness rules

Never leak internal IR names (`L0`, `L1`, `L2`, `L3`, or `P1`-`P5`) into visible buttons, menus, headings, cards, or exported prompts. Map the four depths to natural, concise user-facing labels and enforce strict copy limits ("less text, higher signal"):

| Internal IR | User-Facing Label (ZH / EN) | Default Screen & Strict Copy Budget | Rule |
|---|---|---|---|
| Depth 0 (**Default on fresh load**) | `概览` / `Overview` | Framed cover card over subtle concentric depth rings: small kicker, short title, 1 crisp core verdict (`<= 45` chars), 3 compact bucket tags, single `深入 →` button (`<= 150` visible chars total) | Always the initial landing view on empty storage; zero clutter |
| Depth 1 | `脉络` / `Map` | Zero-scroll 3-to-6 node spatial dependency DAG (3-column layout on desktop with live SVG Bezier connectors); each node has `01`..`0N`, short title (`<= 8` chars), and 1-line takeaway (`<= 18` chars) | Show status badge ONLY when explored (`已读`) or pinned (`已标疑`), never show `"未读"` noise |
| Depth 2 | `要点` / `Key Points` | **One focused node at a time** (sibling strip at top): max **3 crisp 1-line insights** (`<= 35` chars each) + clickable inline Glossary terms + **2-3 short confusion chips** (`<= 15` chars each; clicking reveals 1 concise answer) | Never dump all pillars together; keep copy tight |
| Depth 3 | `细节` / `Details` | Exact specs, equations, interactive micro-widgets (e.g. architecture layer clicker, filterable comparison table), cross-node jump links, and 1 collapsed self-check (`自检` + `展开`/`收起`) | Verbatim source excerpts live in the `原文` drawer; delayed-reveal fables live in the symmetric `寓言` drawer |

---

## 2. Unified minimal button dictionary and symmetric drawers

Keep all UI labels uniform and ultra-concise across every depth and view. Never invent varying phrasings for the same action:

- **Top depth bar (4 items):** `概览` · `脉络` · `要点` · `细节` (or `Overview` · `Map` · `Key Points` · `Details`)
- **Top right actions (3 compact controls only):**
  - `风格` (popover to switch among the 4 restrained built-in styles)
  - `浅色` / `深色` (Light / Dark mode toggle with minimal 14x14 icon, consistent across all 4 styles)
  - `追问` (Prompt Export modal trigger; display numeric count badge only when pinned count `> 0`)
- **Card & overlay actions (uniform everywhere):**
  - Drill deeper: `深入 →`
  - Step back one layer: `← 返回` (single left-aligned footer button, no multi-button footers)
  - Source drawer: `原文` (render **only** when verbatim source excerpts exist; hide cleanly in Concept-Synthesis Mode so empty or fabricated source drawers never appear)
  - Fable drawer: `寓言` (render adjacent to `原文` inside the focused `要点` / `细节` card header **only** on pillars where `fable_lens` is non-null per [`fable-lens-spec.md`](fable-lens-spec.md))
  - Pin doubt: `标疑` / `已标疑` (inside focused card header only, never duplicated in top bar)
  - Close any drawer/modal/callout: `关闭`
  - Toggle secondary or delayed-reveal block (table / self-check / fable mapping reveal): `展开` / `收起`
  - Copy prompt in export modal: `复制`

### Symmetric `原文` vs. `寓言` slide-over drawer mechanics

`原文` anchors downward to literal facts, while `寓言` maps outward to concrete intuition. Reuse the single right-side slide-over drawer container for both:

1. **Two-stage anti-spoiler layout inside `寓言`:**
   - **Upper block (visible immediately on open):** Display `fable_lens.story` in clean narrative paragraphs with zero technical jargon spoilers, ending on one brief reflection prompt so the reader mentally simulates the outcome first.
   - **Lower reveal block (collapsed by default on every fresh open of a node's `寓言` drawer):** Guarded by the standard `展开` / `收起` button. Expanding reveals `fable_lens.synthesis` (1-2 sentence formal definition), the compact 3-column 1:1 `mapping` table (`故事隐喻` | `对应概念/原文模块` | `约束条件与机制角色`), and `fable_lens.boundary` (1-2 sentence metaphor break condition).
2. **Clean dismissal:** Clicking `关闭`, clicking the backdrop, or pressing `Escape` closes the active drawer without losing current depth or node state.

Omit instructional helper subtitles (`点击...`, `按快捷键...`), redundant inner breadcrumb trails, and **all pictorial emojis** (`📌`, `✅`, `🔧`, `🛠️`, `❓`, `⚖️`, `🔍`, `⚠️`, etc.). Use minimal `14x14` `stroke="currentColor"` inline SVGs or crisp typography instead.

---

## 3. Built-in 4 restrained styles × Light/Dark switcher (Mandatory)

Every generated HTML reader MUST ship with **all 4 selectable visual styles**, each supporting both **Light (`浅色`)** and **Dark (`深色`)** modes via `body[data-style="..."][data-mode="..."]` CSS variables (never declare `:root` color overrides or `--chart-1..6` rainbow palettes):

| Style ID | Name | Light Palette (`浅色`) | Dark Palette (`深色`) | Accent & Typography Character |
|---|---|---|---|---|
| `zen` (Default) | `雾绿` | `#F4F6F5` bg, `#FFFFFF` card, `#E2E8E4` border, `#222825` ink, `#3A6B5C` accent | `#141816` bg, `#1B201E` card, `#2B332F` border, `#DCE3DF` ink, `#78A896` accent | Low-fatigue sage mist, rounded `14px` spatial lenses |
| `editorial` | `暖纸` | `#FAF8F4` bg, `#FFFFFF` card, `#E4DDD0` border, `#1F1D1A` ink, `#8C3B2B` accent | `#181715` bg, `#211F1C` card, `#35312C` border, `#E8E2D8` ink, `#C97A63` accent | Warm book paper, serif headings, subtle `10px` radius |
| `swiss` | `黑白` | `#FFFFFF` bg, `#F4F4F4` subtle, `#DFDFDF` border, `#111111` ink/accent | `#0D0D0D` bg, `#151515` card, `#2B2B2B` border, `#F2F2F2` ink/accent | **100% achromatic** (zero chromatic colors anywhere), sharp `4px` corners |
| `blueprint` | `蓝图` | `#F8FAFC` bg, `#FFFFFF` card, `#DCE4EE` border, `#0F172A` ink, `#1D4ED8` accent | `#0B1120` bg, `#111827` card, `#243247` border, `#E2E8F0` ink, `#60A5FA` accent | Technical RFC spec precision, crisp `8px` corners |

---

## 4. Zero-scroll spatial shell, delivery target, and resilience

1. **Zero outer desktop scroll:** Apply `height: 100dvh; overflow: hidden;` on `@media (min-width: 768px)` so `概览` and `脉络` fit cleanly within one viewport and `要点`/`细节` (plus slide-over drawers) scroll only inside their bounded panel body when needed. Adapt cleanly below `768px` with zero horizontal overflow.
2. **Keyboard navigation (disabled inside `input` / `textarea`):** `1`..`4` jump to `概览`/`脉络`/`要点`/`细节`; `Escape` closes active overlay or steps back 1 layer; `ArrowLeft`/`ArrowRight` switch sibling nodes in `要点`/`细节`.
3. **100% offline self-contained HTML:** Emit zero external `<script src="http...">` or `<link href="http...">` CDNs; inline all CSS, JS, and SVG. When creating a Host Artifact Preview (such as Antigravity), deliver as a standalone `UserFacing: true` HTML artifact without `<agent-embed>`.
4. **Resilient storage & clipboard:** Wrap `localStorage` in `try { ... } catch (e) {}` (default `depth: 0`, `style: "zen"`, `mode: "light"`). Include a readonly `<textarea>` + `document.execCommand("copy")` fallback alongside `navigator.clipboard.writeText`.
5. **Typography floor:** Keep all text including SVG `<text>` at `12px` or larger.

---

## 5. Automated self-verification check

Before delivering any generated HTML file, run an automated check verifying:
1. Inline `<script>` parses cleanly via `new Function(...)`, with zero external HTTP CDNs and zero pictorial emojis.
2. Zero UI jargon leaks (`/\b(?:L[0-3]|P[1-5])\b/` absent from visible body text across all 4 depths, drawers, and exported prompt).
3. All 4 styles × 2 modes (`zen`, `editorial`, `swiss`, `blueprint` × `light`, `dark`) switch cleanly with zero JS errors (`swiss` strictly achromatic).
4. Fresh load opens at `概览` (`depth === 0`) with zero desktop outer vertical scroll (`scrollHeight <= viewportHeight`) and zero mobile horizontal overflow.
5. Conditional drawer guards hold: `寓言` renders only on pillars with non-null `fable_lens` (with its mapping reveal collapsed behind `展开` by default and zero target-term spoilers inside `story`), and `原文` is hidden cleanly whenever verbatim source excerpts are empty.
