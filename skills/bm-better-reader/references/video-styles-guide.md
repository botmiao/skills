# Progressive Video Styles & Production Guide (`Mode 3`)

This reference governs Mode 3 of `bm-better-reader`. To prevent text hallucinations, illegible equations, and drifting diagrams common in end-to-end generative video models, build reading-comprehension videos via **Code-as-Video (programmatic scene rendering)** plus a mandatory **2-phase storyboard gate**.

## 1. Six selectable visual styles

Recommend the primary style based on the document's domain, while letting the user override:

| Style ID | Visual & Narrative Signature | Best-Fit Source Materials | Recommended Programmatic Stack |
|---|---|---|---|
| **`3b1b`** | Deep dark-blue/slate backdrop, glowing vector shapes, smooth formula morphing (`TransformMatchingTex`), dynamic coordinate geometry | Math proofs, ML/AI papers, control/IK algorithms, physics & signal processing | `Manim Community` (Python) + TTS + `ffmpeg` |
| **`fireship`** | High-tempo dark tech aesthetic, kinetic code line-by-line highlights, architecture node lights, rapid split-screen trade-off cards | Technical RFCs, architecture/codebase deep dives, framework comparisons | `Remotion` (React/TS + SVG + code highlighter) + TTS + `ffmpeg` |
| **`whiteboard`** | Warm paper canvas, progressive hand-drawn strokes, sticky notes, highlighter sweeps, mentor-at-board pacing | Product PRDs, business/strategy memos, system workflows, methodology docs | `Excalidraw` / `Rough.js` stroke animation inside `Remotion` + TTS |
| **`kurzgesagt`** | Saturated flat vector icons, clean geometric metaphors, animated bar/flow charts, macro-to-micro zoom storytelling | Industry research reports, broad science/economics explainers, market overviews | `Remotion` vector & chart components + TTS + `ffmpeg` |
| **`keynote`** | Ultra-clean big typography, Magic Move object continuity, one claim per slide, progressive highlight reveals (fastest & highest reliability) | Executive reports, legal/policy briefs, book syntheses, dense surveys | `Remotion` or `Slidev` + Playwright frame capture + TTS + `ffmpeg` |
| **`podcast`** | Two-host Q&A (Host A explains, Host B voices anticipated confusion points) paired with synchronized live summary board visuals | Commute pre-reading, opinion/debate essays, dry specs needing low-friction entry | Dual-voice TTS script + `Remotion` / `Canvas` synchronized board renderer |

### Auto-recommendation heuristic

- Contains differential equations, matrix kinematics, loss landscapes, or geometric proofs -> recommend **`3b1b`**.
- Contains software modules, APIs, benchmarks, and architectural trade-offs -> recommend **`fireship`** (or **`keynote`** for slower pacing).
- Contains workflows, product requirements, or multi-team processes -> recommend **`whiteboard`**.
- Contains macro industry trends or broad non-code concepts -> recommend **`kurzgesagt`** or **`podcast`**.

---

## 2. Progressive structure inside a linear video

Videos are linear by nature, so preserve progressive comprehension through **front-loaded overview + chapter navigation**:

1. **0:00 - 0:30 | Hook & L0+L1 Roadmap (Mandatory):**
   - State the 1-sentence core verdict (`l0_thesis`) and show the 3-6 pillar visual roadmap (`l1_pillars`). A viewer who stops at 30 seconds still walks away with the full mental map.
2. **0:30 - End | Chaptered Pillar Walkthroughs (`Chapter 1..N`):**
   - One chapter per Cognitive IR pillar, opening with a clear chapter title card and anchoring directly to the key mechanism (`l2_depth`) and primary confusion (`confusions`) rather than narrating every minor detail.
   - **Optional Inductive Fable Hook (`kurzgesagt`, `whiteboard`, `podcast`):** When a pillar carries a non-null `fable_lens` (see [`fable-lens-spec.md`](fable-lens-spec.md)) under these narrative styles, stage the chapter's opening 15 to 20 seconds as the concrete fable conflict before visually mapping its elements onto the formal system architecture diagram.
   - When rendering `.mp4`, embed chapter metadata (`ffmpeg -i input.mp4 -i chapters.txt -map_metadata 1`) so viewers can scrub directly to the pillar they care about.
3. **Final 15s | Synthesis & Actionable Decision:**
   - Summarize what to keep, adapt, or investigate next, matching the Cognitive IR verdict.

---

## 3. Mandatory two-phase workflow

### Phase 3A: Storyboard, Script & Toolchain Check (Always run first)

Before writing rendering code or invoking TTS/video renderers:

1. **Check local rendering toolchain:**
   - Probe availability without guessing: `which ffmpeg ffprobe python3 node`, `python3 -c "import manim"` (for `3b1b`), `npx remotion --version` (for Remotion styles), and available TTS tools (`edge-tts`, `say`, OpenAI/local TTS CLI).
2. **Present the Progressive Storyboard to the user:**
   - **Style & target runtime** (default 3 to 5 minutes for deep technical reports; 90 seconds for short summaries).
   - **Scene table:** `Scene ID | Time Window | Chapter (IR Pillar) | Visual Choreography (exact layout, diagram, equation, or code diff) | Narration Script`.
   - **Toolchain readiness note:** State explicitly whether full local rendering is ready or whether Phase 3B will output a self-contained runnable render project + storyboard if binaries (e.g. `manim`, `remotion`, or TTS) are missing.
3. **Wait for user confirmation** before executing Phase 3B rendering.

### Phase 3B: Programmatic Generation, Visual QA & Packaging

After the user confirms the storyboard:

1. **Generate voiceover first (Audio-Driven Timing):**
   - Synthesize narration per scene/chapter, measure exact duration with `ffprobe`, and pass exact durations (plus 0.4s breathing padding) into scene animations so narration and visuals never drift out of sync.
2. **Build programmatic scenes cleanly:**
   - Use generous margins (at least `8%` safe inset on all sides), large readable text (minimum equivalent `28px` at `1080p`), and explicit spatial zones (never place two text blocks or annotations in overlapping coordinates).
   - Keep at most 1 focal diagram/equation plus 1 concise caption per frame.
3. **Visual QA before final sign-off:**
   - Extract representative keyframes (`ffmpeg -ss <t> -i draft.mp4 -frames:v 1 frame.png`) from every scene transition and visually inspect them (using image viewing tools if available) to catch overlapping labels, cropped formulas, dark-on-dark contrast bugs, or clipped code blocks.
   - Fix layout issues and re-render affected scenes before delivering the final `.mp4` with chapter metadata.
4. **Fallback when rendering tools are missing:**
   - Never fake a video file. Write clean, syntax-checked Manim/Remotion source files, a `chapters.txt` metadata file, a `narration.md` script, and an exact `README` / `render.sh` command list so the user can render locally in one command.
