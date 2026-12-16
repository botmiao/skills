---
name: bm-better-reader
description: "Unified progressive reading skill that compiles long technical docs, papers, PRDs, codebases, or bare concept/algorithm/theorem names into a shared Cognitive IR (with an optional delayed-reveal Inductive Fable Lens) across three delivery modes plus a direct fable shortcut: chat (interactive progressive waterfall), html (100% offline zero-scroll Spatial Semantic Zoom reader across Overview/Map/Key Points/Details with symmetric Source and Fable drawers and 4 restrained styles in Light and Dark modes), video (2-phase progressive storyboard and programmatic video across 6 styles), and fable (single-shot graduate-level delayed-reveal fable + 1:1 metaphor mapping + metaphor boundary). Triggers on /bm-better-reader, bm-better-reader, 'bm-better-reader chat|html|video|fable', 'progressive reading', 'better reader', '渐进式阅读', '辅助阅读', '生成阅读HTML', '生成讲解视频', '用寓言讲', or '寓言推演'."
---
# Progressive multi-modal reader (`bm-better-reader`)

Transform dense documents, technical reports, research papers, PRDs, codebase walkthroughs, or standalone abstract concepts into a concise, layered comprehension experience instead of a flat summary or noisy wall of text. Compile inputs into a shared **Cognitive IR** (augmented with an on-demand **Inductive Fable Lens** for counter-intuitive mechanisms), then deliver via **Interactive Chat (`chat`)**, **Static Spatial-Zoom HTML (`html`)**, **Progressive Storyboard & Programmatic Video (`video`)**, or the direct **Delayed-Reveal Fable shortcut (`fable`)**.

## Quick mode shortcuts

When the user passes a mode explicitly, skip mode-selection questions and proceed straight to Stage 0 ingestion, Stage 1 IR compilation, and that mode's execution:

| Shorthand | Mode | Summary |
|---|---|---|
| `/bm-better-reader` (default) | **Guided Mode Selection** | Profile the source doc or bare concept in 2 lines, keep the primary choice focused on the 3 delivery mediums (`html`, `chat`, `video`), and note `fable` when abstract mechanisms dominate. |
| `/bm-better-reader chat` (or `mode1`) | **Mode 1: Interactive Waterfall** | Progressive chat dialogue starting strictly at Overview + Map skeleton, marking fable-eligible pillars (`[可寓言推演]`) in the drill-down menu. |
| `/bm-better-reader html` (or `mode2`) | **Mode 2: Spatial-Zoom HTML** | Zero-scroll 4-depth Spatial Semantic Zoom HTML (`概览/脉络/要点/细节`) with symmetric `原文` and `寓言` drawers plus 4 styles x Light/Dark switching per [`references/html-reader-spec.md`](references/html-reader-spec.md). |
| `/bm-better-reader video [style]` (or `mode3`) | **Mode 3: Progressive Video** | Two-phase storyboard confirmation + programmatic video build across 6 visual styles per [`references/video-styles-guide.md`](references/video-styles-guide.md). |
| `/bm-better-reader fable` | **Direct Inductive Fable Lens** | Single-shot graduate-level delayed-reveal fable + formal synthesis + 1:1 metaphor mapping table + metaphor boundary per [`references/fable-lens-spec.md`](references/fable-lens-spec.md), accepting either a source doc/codebase or a bare concept name. |

---

## Stage 0: Ingest source or concept and guide user choice

1. **Classify and ingest the input (dual-input support):**
   - **Source-Grounded Mode:** When given a workspace file path, pasted text, URL, or codebase directory, read the full source before summarizing or designing layers (inspect entrypoints and architecture docs first on multi-file codebases).
   - **Concept-Synthesis Mode:** When given only a bare concept, theorem, algorithm, or mental model name with no attached document or URL (for example `"格雷欣法则"`, `"Raft leader election"`, or `"拜占庭将军问题"`), synthesize directly from the graduate-level canonical domain model per [`references/fable-lens-spec.md`](references/fable-lens-spec.md) without asking the user to upload a file.
   - Produce a **2-line Input Profile** (skip when executing `/bm-better-reader fable` directly): input mode + domain, approximate complexity/density, and presence of formulas, code, architecture graphs, or counter-intuitive game/state dynamics.
2. **Guide mode selection (only when mode was not explicitly specified and user did not explicitly ask for a fable/story):**
   - If an interactive question tool (`ask_question`) is available, ask one crisp selection question across the **3 primary delivery mediums** (`html`, `chat`, `video`); otherwise output a concise numbered menu (mentioning in one short note that `/bm-better-reader fable` is also available for pure story-first intuition on abstract concepts):
     1. **Spatial-Zoom Interactive HTML (`html`) (Recommended for most long-form reading & review):** Starts cleanly at a concise 1-screen Overview (`概览`) and drills down through Map (`脉络`), Key Points (`要点`), and Details (`细节`), with conditional `原文` and `寓言` drawers, 1-click prompt export, and 4 built-in styles (Light/Dark).
     2. **Interactive Progressive Chat (`chat`):** Fast back-and-forth waterfall starting at Overview + Map skeleton, supporting on-demand delayed-reveal fables and debate-style Q&A.
     3. **Progressive Explainer Video (`video`):** Chaptered dynamic video preceded by a storyboard preview, ideal for spatial/algorithmic intuition, passive preview, or sharing.
3. **Guide video style selection (only when `video` is chosen without a style):**
   - Inspect [`references/video-styles-guide.md`](references/video-styles-guide.md), recommend the best-fit style (`3b1b`, `fireship`, `whiteboard`, `kurzgesagt`, `keynote`, or `podcast`), and let the user pick before writing the storyboard.

---

## Stage 1: Compile the shared Cognitive IR

Before rendering any mode, reorganize the source or canonical concept by **cognitive dependency** rather than copying raw linear headings (`H1/H2/H3`). Prioritize radical conciseness ("less text, higher signal"):

1. **`meta`**: Title, input mode (`source` vs `concept`), origin/license/date (or canonical discipline in Concept-Synthesis Mode), target audience, and section anchor map (`§1`, `§2`, ... when `source`).
2. **`overview` (Depth 0)**: Short title, one crisp verdict (`<= 45` chars), and 2-3 ultra-short decision/impact buckets.
3. **`pillars` (`01`..`0N`, 3 to 6 cognitive nodes for Depth 1 Map; or 1 focal node on direct `/bm-better-reader fable`)**: Each node has an index (`01`..`0N`), short title (`<= 8` chars), 1 concise takeaway line (`<= 18` chars), `depends_on` edges forming a small DAG, mapped source section IDs, and an optional **`fable_lens`** (`story`, `synthesis`, `mapping`, `boundary`, or `null`) compiled strictly under the gate in [`references/fable-lens-spec.md`](references/fable-lens-spec.md).
4. **`key_points` (Depth 2)**: For each node, max **3 concise 1-line insights** (`<= 35` chars each), clickable inline terms, and **2-3 short confusion chips** (`<= 15` chars each) with tight 1-2 sentence answers.
5. **`details` (Depth 3)**: Exact file paths, equations, interactive specs, full comparison tables, 1 concise self-check, and verbatim source excerpts keyed by section ID for the `原文` drawer (leave `excerpts` empty in Concept-Synthesis Mode; never fabricate verbatim quotes).
6. **`glossary`**: 6 to 12 domain terms (plain-language intuition + technical anchor).

### Naming and fidelity rules

- **No internal jargon in UI:** Never expose `L0`/`L1`/`L2`/`L3` or `P1`-`P5` in user-facing buttons, menus, breadcrumbs, chat headers, or exported prompts. Use natural labels (`概览`/`脉络`/`要点`/`细节` in Chinese, or `Overview`/`Map`/`Key Points`/`Details` in English) and `01`..`0N` numbering.
- **Source grounding & metaphor boundaries:** Never invent benchmark numbers, file paths, APIs, versions, or caveats absent from a provided source. Every `fable_lens` must pair its story with an explicit 1:1 mapping table and a metaphor boundary statement.
- **No silent omissions of caveats:** Surface stated limitations and unsupported boundaries clearly in Overview, Map, and `fable_lens.boundary`.

---

## Stage 2: Execute the chosen mode

### Direct Inductive Fable (`/bm-better-reader fable`)

1. **Read the full specification first:** Load [`references/fable-lens-spec.md`](references/fable-lens-spec.md) before drafting.
2. **Deliver in one uninterrupted turn (zero mid-story pause):**
   - Identify the single core mechanism (or user-named concept) and output the complete 4-part structure in one response: (1) **Delayed-Reveal Story** opening directly in the concrete world with zero early concept-name or jargon spoilers until the ending climax, (2) **Mechanism Synthesis** at graduate-level precision, (3) **1:1 Isomorphic Mapping Table**, and (4) **Metaphor Boundary** (plus a 1-line offer to open the global `脉络` or `html` reader when backed by a multi-pillar document).

### Mode 1: Interactive Progressive Waterfall (`chat`)

1. **First turn constraint (strict):** Output **only** the concise Overview verdict, the 3-6 Map nodes (`01`..`0N` short title + 1 crisp sentence each, tagging pillars that carry `fable_lens` with `[可寓言推演]` / `[Fable available]`), and a numbered **Next Exploration Menu** listing the nodes plus the top 3 anticipated confusions. Never dump all detailed sections in Turn 1.
2. **Progressive drill-down turns:**
   - Deliver Key Points (and Details if requested) for the selected slice, or deliver the single-shot 4-part Inductive Fable per [`references/fable-lens-spec.md`](references/fable-lens-spec.md) whenever the user asks to explore a pillar via fable/story.
   - Maintain a clean natural progress line (`Explored: <k>/<N> | Layer: Overview/Map/Key Points/Details`) and allow switching to `html`, `video`, or `fable` anytime.

### Mode 2: Zero-Scroll Spatial-Zoom HTML (`html`)

1. **Read the full specifications first:** Load [`references/html-reader-spec.md`](references/html-reader-spec.md) and [`references/fable-lens-spec.md`](references/fable-lens-spec.md) before writing any HTML.
2. **Enforce Spatial Semantic Zoom, symmetric drawers & strict defaults:**
   - Start strictly at **`概览` (`Overview`)** with zero desktop outer scroll (`100dvh`), bidirectional drill-down (`概览 <-> 脉络 <-> 要点 <-> 细节`), unified minimal buttons (`深入 →`, `← 返回`, `原文`, `寓言`, `标疑`/`已标疑`, `追问`, `风格`, `浅色`/`深色`, `关闭`, `展开`/`收起`, `复制`), and zero pictorial emojis.
   - Render **`原文`** only when verbatim source excerpts exist (hide in Concept-Synthesis Mode), and render **`寓言`** adjacent to `原文` only on nodes with non-null `fable_lens` (opening a two-stage slide-over drawer where `story` is visible immediately and `synthesis` + `mapping` + `boundary` start collapsed behind `展开`).
   - Bundle all **4 restrained styles** (`雾绿 Zen`, `暖纸 Editorial`, `黑白 Swiss`, `蓝图 Blueprint`) x Light/Dark modes in a 100% offline self-contained single-file HTML (zero external CDNs; standalone `UserFacing: true` HTML artifact without `<agent-embed>` in Antigravity).

### Mode 3: Progressive Storyboard & Programmatic Video (`video`)

1. **Read the full guide first:** Load [`references/video-styles-guide.md`](references/video-styles-guide.md) (and [`references/fable-lens-spec.md`](references/fable-lens-spec.md) when pillars carry `fable_lens`) before drafting scenes.
2. **Enforce the 2-phase confirmation gate:**
   - **Phase 3A (Storyboard & Script):** Check local tools (`manim`, `node`/`remotion`, `ffmpeg`, TTS engines), then deliver a complete progressive storyboard (`0:00-0:30` Overview+Map hook, chaptered scenes aligned to `01`..`0N` using a 15-20s concrete fable conflict hook on `fable_lens` chapters in `kurzgesagt`/`whiteboard`/`podcast` styles, narration script, visual choreography, and runtime). Pause for user confirmation before rendering.
   - **Phase 3B (Programmatic Render & QA):** Generate code-driven scenes, synthesize voiceover + chapter markers, visually inspect sampled keyframes for overlap or clipping, and deliver `.mp4` (or a clean runnable storyboard + render project if binaries are absent).

---

## Stage 3: Verification and quality gates

Apply the `principle-prove-it-works` and `unslop` skills if available before presenting final output:

1. **Factual grounding & fable anti-spoiler check (all modes):** Verify technical terms, file paths, versions, equations, and caveats against the original source (or canonical domain model in Concept-Synthesis Mode). Confirm every `fable_lens.story` leaks zero target concept titles or raw code identifiers prior to the reveal, and includes `synthesis`, 3-column `mapping`, and `boundary`.
2. **Mode 2 (`html`) automated check:** Parse extracted inline `<script>` via `node` (`new Function(...)`); confirm zero external HTTP CDNs, zero pictorial emojis, zero `/\b(?:L[0-3]|P[1-5])\b/` UI leaks, fresh load starting at `概览` with zero desktop outer scroll, conditional `原文` / `寓言` button visibility with default-collapsed reveal inside the `寓言` drawer, and clean switching across all 4 styles x Light/Dark modes (`swiss` strictly achromatic).
3. **Mode 3 (`video`) check:** Verify scene timestamps sum cleanly in Phase 3A; inspect `ffprobe` streams and rendered keyframes in Phase 3B.
