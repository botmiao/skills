---
name: bm-better-reader
description: "Unified progressive reading skill that compiles long technical docs, papers, PRDs, or codebases into a shared Cognitive IR and guides the user across three reading modes: chat (interactive progressive waterfall), html (100% offline zero-scroll Spatial Semantic Zoom reader across Overview/Map/Key Points/Details with unified minimal buttons and built-in 4 restrained styles in Light and Dark modes), and video (2-phase progressive storyboard and programmatic video across 6 selectable styles including 3b1b, fireship, whiteboard, kurzgesagt, keynote, and podcast). Triggers on /bm-better-reader, bm-better-reader, 'bm-better-reader chat|html|video', 'progressive reading', 'better reader', '渐进式阅读', '辅助阅读', '生成阅读HTML', or '生成讲解视频'."
---
# Progressive multi-modal reader (`bm-better-reader`)

Transform dense documents, technical reports, research papers, PRDs, or codebase walkthroughs into a concise, layered comprehension experience instead of a flat summary or noisy wall of text. First build a shared **Cognitive IR**, then guide the user to read via **Interactive Chat (`chat`)**, **Static Spatial-Zoom HTML (`html`)**, or **Progressive Storyboard & Programmatic Video (`video`)**.

## Quick mode shortcuts

When the user passes a mode explicitly, skip mode-selection questions and proceed straight to Stage 0 ingestion, Stage 1 IR compilation, and that mode's execution:

| Shorthand | Mode | Summary |
|---|---|---|
| `/bm-better-reader` (default) | **Guided Mode Selection** | Briefly profile the source (length, domain, density), recommend the best-fit mode, and let the user pick `html`, `chat`, or `video`. |
| `/bm-better-reader chat` (or `mode1`) | **Mode 1: Interactive Waterfall** | Progressive chat dialogue starting strictly at Overview + Map skeleton, with numbered drill-down menus and contextual follow-up. |
| `/bm-better-reader html` (or `mode2`) | **Mode 2: Spatial-Zoom HTML** | Zero-scroll 4-depth Spatial Semantic Zoom HTML (`概览/脉络/要点/细节`) with built-in 4 styles x Light/Dark switcher per [`references/html-reader-spec.md`](references/html-reader-spec.md). |
| `/bm-better-reader video [style]` (or `mode3`) | **Mode 3: Progressive Video** | Two-phase storyboard confirmation + programmatic video build across 6 visual styles per [`references/video-styles-guide.md`](references/video-styles-guide.md). |

---

## Stage 0: Ingest source and guide user choice

1. **Locate and read the source material:**
   - Accept a workspace file path, pasted text, URL, or codebase directory. Read the full source before summarizing or designing layers; for multi-file codebases, inspect entrypoints and architecture docs first.
   - Produce a **2-line Source Profile**: document type/domain, approximate size/density, and whether it contains math formulas, code, architecture graphs, or decision matrices.
2. **Guide mode selection (when mode was not explicitly specified):**
   - If an interactive question tool (`ask_question`) is available, ask one crisp selection question; otherwise output a concise numbered menu.
   - Recommend the default fit explicitly while presenting all three options:
     1. **Spatial-Zoom Interactive HTML (`html`) (Recommended for most long-form reading & review):** Starts cleanly at a concise 1-screen Overview (`概览`) and drills down cleanly through Map (`脉络`), Key Points (`要点`), and Details (`细节`), with a verbatim source drawer, 1-click prompt export, and 4 built-in styles (Light/Dark).
     2. **Interactive Progressive Chat (`chat`):** Fast back-and-forth waterfall starting at Overview + Map skeleton, ideal when you want live analogies tailored to your own project or debate-style Q&A.
     3. **Progressive Explainer Video (`video`):** Chaptered dynamic video preceded by a storyboard preview, ideal for spatial/algorithmic intuition, passive preview, or sharing.
3. **Guide video style selection (only when `video` is chosen without a style):**
   - Inspect [`references/video-styles-guide.md`](references/video-styles-guide.md), recommend the best-fit style for the document domain (`3b1b`, `fireship`, `whiteboard`, `kurzgesagt`, `keynote`, or `podcast`), and let the user pick before writing the storyboard.

---

## Stage 1: Compile the shared Cognitive IR

Before rendering any mode, reorganize the source by **cognitive dependency** rather than copying its raw linear headings (`H1/H2/H3`). Prioritize radical conciseness ("less text, higher signal"):

1. **`meta`**: Title, source origin/license/date, target audience, and section anchor map (`§1`, `§2`, ...).
2. **`overview` (Depth 0)**: Short title, one crisp verdict (`<= 45` chars), and 2-3 ultra-short decision/impact buckets.
3. **`pillars` (`01`..`0N`, 3 to 6 cognitive nodes for Depth 1 Map)**: Each node has an index (`01`..`0N`), short title (`<= 8` chars), 1 concise takeaway line (`<= 18` chars), `depends_on` edges forming a small DAG, and mapped source section IDs.
4. **`key_points` (Depth 2)**: For each node, max **3 concise 1-line insights** (`<= 35` chars each), clickable inline terms, and **2-3 short confusion chips** (`<= 15` chars each) with tight 1-2 sentence answers.
5. **`details` (Depth 3)**: Exact file paths, equations, interactive specs, full comparison tables, 1 concise self-check, and verbatim source excerpts keyed by section ID for the `原文` drawer.
6. **`glossary`**: 6 to 12 domain terms (plain-language intuition + technical anchor).

### Naming and fidelity rules

- **No internal jargon in UI:** Never expose `L0`/`L1`/`L2`/`L3` or `P1`-`P5` in user-facing buttons, menus, breadcrumbs, chat headers, or exported prompts. Use natural labels (`概览`/`脉络`/`要点`/`细节` in Chinese, or `Overview`/`Map`/`Key Points`/`Details` in English) and `01`..`0N` numbering.
- **Source grounding:** Never invent benchmark numbers, file paths, APIs, versions, or caveats absent from the source. Mark explanatory analogies clearly when added.
- **No silent omissions of caveats:** Surface stated limitations and unsupported boundaries clearly in Overview and Map.

---

## Stage 2: Execute the chosen mode

### Mode 1: Interactive Progressive Waterfall (`chat`)

1. **First turn constraint (strict):** Output **only** the concise Overview verdict, the 3-6 Map nodes (`01`..`0N` short title + 1 crisp sentence each), and a numbered **Next Exploration Menu** listing the nodes plus the top 3 anticipated confusions. Never dump all detailed sections in Turn 1.
2. **Progressive drill-down turns:**
   - Deliver Key Points (and Details if requested) only for the slice the user selects, followed by cross-node links or a self-check.
   - Maintain a clean natural progress line (`Explored: <k>/<N> | Layer: Overview/Map/Key Points/Details`) and allow switching to `html` or `video` anytime.

### Mode 2: Zero-Scroll Spatial-Zoom HTML (`html`)

1. **Read the full specification first:** Load [`references/html-reader-spec.md`](references/html-reader-spec.md) before writing any HTML.
2. **Enforce Spatial Semantic Zoom & strict defaults:**
   - Start strictly at **`概览` (`Overview`)** with zero desktop outer scroll (`100dvh`), bidirectional drill-down (`概览 <-> 脉络 <-> 要点 <-> 细节`), unified minimal buttons (`深入 →`, `← 返回`, `原文`, `标疑`/`已标疑`, `追问`, `风格`, `浅色`/`深色`, `关闭`, `展开`/`收起`, `复制`), and zero pictorial emojis.
   - Bundle all **4 restrained styles** (`雾绿 Zen`, `暖纸 Editorial`, `黑白 Swiss`, `蓝图 Blueprint`), each with live **Light (`浅色`) and Dark (`深色`)** switching via `body[data-style][data-mode]` tokens.
   - Generate 100% offline self-contained single-file HTML (zero external CDNs). When running in an agent environment with standalone HTML artifact preview (such as Antigravity), deliver as a standalone `UserFacing: true` HTML artifact without `<agent-embed>`.

### Mode 3: Progressive Storyboard & Programmatic Video (`video`)

1. **Read the full guide first:** Load [`references/video-styles-guide.md`](references/video-styles-guide.md) before drafting scenes.
2. **Enforce the 2-phase confirmation gate:**
   - **Phase 3A (Storyboard & Script):** Check local tools (`manim`, `node`/`remotion`, `ffmpeg`, TTS engines), then deliver a complete progressive storyboard (`0:00-0:30` Overview+Map hook, chaptered scenes aligned to `01`..`0N`, narration script, visual choreography, and runtime). Pause for user confirmation before rendering.
   - **Phase 3B (Programmatic Render & QA):** Generate code-driven scenes, synthesize voiceover + chapter markers, visually inspect sampled keyframes for overlap or clipping, and deliver `.mp4` (or a clean runnable storyboard + render project if binaries are absent).

---

## Stage 3: Verification and quality gates

Apply the `principle-prove-it-works` and `unslop` skills if available before presenting final output:

1. **Factual grounding check (all modes):** Verify technical terms, file paths, versions, equations, and caveats against the original source.
2. **Mode 2 (`html`) automated check:** Parse extracted inline `<script>` via `node` (`new Function(...)`); confirm zero external HTTP CDNs, zero pictorial emojis, zero `/\b(?:L[0-3]|P[1-5])\b/` UI leaks, fresh load starting at `概览` with zero desktop outer scroll, and clean switching across all 4 styles x Light/Dark modes (`swiss` strictly achromatic).
3. **Mode 3 (`video`) check:** Verify scene timestamps sum cleanly in Phase 3A; inspect `ffprobe` streams and rendered keyframes in Phase 3B.
