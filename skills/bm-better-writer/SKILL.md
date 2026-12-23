---
name: bm-better-writer
description: "Opinionated WeChat Official Account (公众号) writing workflow skill. Aligns stance and outputs a 4-style title matrix + 3-part outline first, then waits for finalization ('定稿') before emitting the 1,000-1,500 char essay: upfront conclusion, opinionated body with crisp section subheadings (no first-person '我' by default, no deep tech dumps), and deferred tech references. Supports paste-ready WeChat inline HTML, direct 2.35:1 covers, and post-finalization multi-platform video derivation (视频号/小红书/抖音/YouTube) with dimension guidance and environment-aware method selection (AI/Google Flow + Code, Code-only, Pure AI/Flow, or Production Pack). Triggers on /bm-better-writer, bm-better-writer fast|html|cover|video, '写公众号', '公众号文章', or '出公众号标题'."
---
# Opinionated WeChat Official Account writer (`bm-better-writer`)

Turn a raw topic and personal viewpoints into a sharp, human-sounding WeChat Official Account (`公众号`) essay through a gated workflow. Prioritize upfront clarity for fast scanners, structured section subheadings with candid insights and creative ideas over textbook tutorials in the main body, clean deferral of concrete technical references to the closing block, and optional multi-platform video derivation after finalization.

## Quick shortcuts

| Shorthand | Mode | Behavior |
|---|---|---|
| `/bm-better-writer` (default) | **Gated Workflow** | Output Core Verdict + 4-style Candidate Title Matrix + 3-Part Outline (including proposed section subheadings) first; refine angles interactively and emit full article prose only when the user confirms `"定稿"` (defaulting to clean Markdown), then offer optional video derivation. |
| `/bm-better-writer fast` | **Single-Turn Draft** | Skip the Gate 1 pause and deliver the Candidate Title Matrix + full 3-part Markdown draft in one turn when the user explicitly wants an immediate first draft. |
| `/bm-better-writer html` (or `"生成公众号HTML"`) | **WeChat Inline HTML** | Compile the finalized article into a 100% inline-styled, `mp.weixin.qq.com`-pasteable HTML preview with a 1-click rich-text copy toolbar per [`references/wechat-html-and-cover.md`](references/wechat-html-and-cover.md). |
| `/bm-better-writer cover` (or `"生成2.35:1封面图"`) | **`2.35:1` Cover Image** | Directly generate a text-free `2.35:1` hero cover image (with a centered `1:1` share-card safe zone) matching the article's core metaphor per [`references/wechat-html-and-cover.md`](references/wechat-html-and-cover.md). |
| `/bm-better-writer video [platform]` (or `"生成视频"`) | **Multi-Platform Video** | Probe current environment capabilities first, guide platform/dimension (`视频号`/`小红书`/`抖音`/`YouTube`) and generation method (Hybrid AI/Google Flow + Code, Code-only, Pure AI/Flow, or Production Pack), then execute via a 2-phase storyboard gate per [`references/video-derivation-spec.md`](references/video-derivation-spec.md). |

---

## Core editorial constraints (enforce across every draft)

WeChat Official Account readers are browsing on mobile for fresh perspectives, sharp judgments, candid frustrations (`发牢骚`), and creative sparks, not reading API manuals or CSDN tutorials:

1. **Three-part structural anatomy (1,000 to 1,500 Chinese characters total):**
   - **Part 1: Upfront Verdict (`开篇亮底牌`, 100 to 180 chars):** State the overall conclusion, core judgment, or central critique in the opening 2 to 4 sentences so fast readers grasp the point within 15 seconds. Ban throat-clearing industry openings (`"随着大模型技术的飞速发展..."`, `"近年来..."`).
   - **Part 2: Insights, Critiques & Creative Ideas (`观点与随笔展开`, 800 to 1,150 chars):**
     - **Mandatory section subheadings (`必须有分段标题`):** Structure Part 2 with **2 to 4 crisp, opinionated `##` section subheadings** (6 to 16 Chinese chars each) that carry each section's core judgment, rant, or insight for effortless mobile scanning. **Ban** textbook numbering (`1.1`, `1.2`, `一、`, `二、`) and hollow bureaucratic labels (`背景介绍`, `深入分析`, `核心原理`, `总结展望`).
     - Unpack the reasoning, real-world friction, candid rants, counter-consensus observations, and creative proposals. Translate technical mechanisms into everyday or pop-culture analogies ("说人话") in 1 to 2 sentences rather than diving into implementation weeds. **Hard ban in Part 2:** zero code blocks, zero CLI flag tables, and zero mathematical derivations.
   - **Part 3: Deferred Technical Appendix (`延伸与技术参考`, 100 to 250 chars):** Collect the concrete technical details, open-source repositories, papers, protocol specs, or architecture notes referenced indirectly in Part 2 into 3 to 5 compact items at the very end under `## 延伸与技术参考`, visually separated from the essay prose.
2. **Voice and perspective (`默认不用第一人称`):**
   - **Do not use first-person `"我"` / `"我们"` (`"我认为"`, `"我觉得"`, `"我最近..."`) by default.** State critiques, observations, irony, and creative ideas directly in crisp, confident, conversational prose.
   - Use first-person `"我"` **only** when the user explicitly asks for first-person narration or dictates a personal story that expressly requires keeping `"我"`.
3. **Anti-slop discipline:**
   - Apply the `unslop`, `in-your-own-words`, and `sharpen` skills if available.
   - Strip corporate/AI filler (`赋能`, `抓手`, `闭环`, `心智`, `总而言之`, `不仅如此`, `一方面...另一方面...`, `不是...而是...` spam), mechanical 3-bullet parallelisms, pictorial emojis in prose, and em-dash (`U+2014`) abuse. Preserve the rough edges and sharpness of the user's original opinion instead of smoothing it into neutral boilerplate.

---

## Stage 1: Stance alignment, candidate title matrix & 3-part outline (Gate 1)

Unless `/bm-better-writer fast` was explicitly requested, **do not output full article prose in Stage 1**:

1. **Anchor the core stance:**
   - **Topic + user opinions/rants provided:** Treat the user's stated viewpoint as the spine of the piece. Distill a crisp 1-2 sentence **Core Verdict (`核心底牌`)** without watering down the attitude.
   - **Bare topic only (no opinion provided):** Propose **2 to 3 distinct, non-obvious opinionated stances** (for example: a candid practitioner critique, a counter-consensus trade-off, or a creative future reframe) so the user picks a real angle before drafting.
2. **Generate 8 to 10 candidate titles grouped across 4 WeChat styles** (ban cheap clickbait like `"震惊！"` or `"99%的人不知道"`):
   - **`直亮底牌型` (Direct Verdict):** Puts the contrarian conclusion directly in the title.
   - **`吐槽共鸣型` (Candid Critique):** Voices unspoken friction, industry irony, or practitioner frustration.
   - **`脑洞洞察型` (Creative Reframe):** Introduces an unexpected analogy, fresh concept, or provocative hypothesis.
   - **`克制短句型` (Crisp & Minimal):** Punchy 8 to 15 character headline built for long-term editorial authority.
3. **Present a 3-part micro-outline (`三段脉络预览`):**
   - **开篇底牌**: 1 line stating the upfront conclusion for fast scanners.
   - **主体分段**: 2 to 4 proposed section subheadings (`分段标题`), each paired with a 1-line summary of its critique, observation, creative idea, or plain-language analogy.
   - **文末技术参考**: 1 line listing which concrete technical concepts, repos, or papers will be parked at the bottom.
4. **Pause for user steering:**
   - Invite the user to pick/remix a title, add or adjust viewpoints/section subheadings, or say **`"定稿"`** when ready to generate the full article (and optionally specify `"生成公众号HTML"` or `"生成2.35:1封面图"`).

---

## Stage 2: Iterative angle & outline refinement (Pre-finalization loop)

While the user debates angles, adds rants, or tweaks the title/outline without saying `"定稿"` (or explicitly asking for the full body):

- Update only the affected titles, core verdict, or 3-part micro-outline concisely.
- Hold back full prose generation until the user confirms **`"定稿"`** (or asks to write the full text), keeping iteration fast and token-lean.

---

## Stage 3: Finalization (`"定稿"`) and companion deliverables

When the user says **`"定稿"`** (or confirms final output after any draft adjustments):

1. **Default output: Clean Markdown article (`markdown`)**
   - Emit the publication-ready Markdown document: `# <选定标题>`, a 1-line `> 摘要：...` (`<= 60` chars for the WeChat share description), **Part 1 (Upfront Verdict)**, **Part 2 (Opinionated Essay Body organized by 2 to 4 crisp `## <分段标题>` headers)**, and **Part 3 (`## 延伸与技术参考` with plain-text reference items/URLs)**.
   - Keep the article body itself free of meta-commentary so it can be copied directly into Obsidian / publishing hubs.
2. **Optional WeChat Inline HTML (`html` / `"生成公众号内联HTML"`):**
   - Load [`references/wechat-html-and-cover.md`](references/wechat-html-and-cover.md).
   - Build a self-contained `.html` file containing an outer 1-click copy toolbar (`复制标题`, `复制摘要`, `一键复制公众号排版`) and an inner `#wechat-article-root` `<section>` using **100% inline CSS `style="..."` attributes** (zero `<style>` dependencies inside the copied root, styled `<h2>` section subheadings, and visible plain-text URLs in the bottom reference card). Present the HTML file via the harness's file/Canvas preview tool when available.
3. **Optional `2.35:1` WeChat Hero Cover Image (`cover` / `"生成2.35:1封面图"`):**
   - Load [`references/wechat-html-and-cover.md`](references/wechat-html-and-cover.md).
   - Directly call the harness's image generation tool to create a **text-free `2.35:1` cover image** (`aspect_ratio="21:9"` or exact `1410x600` Pillow center-crop when VM image cropping is available) keeping the focal visual inside the **center `1:1` thumbnail safe zone**. Output a text prompt fallback **only** if no image generation tool exists in the active environment.
4. **Optional post-finalization video prompt (`video`):**
   - After delivering the finalized article (unless the user already asked for video in the same turn), append **one concise closing line** outside the article block asking whether to derive a companion video for **视频号 / 小红书 / 抖音 / YouTube** (with platform dimension guidance).
   - When the user agrees or invokes `/bm-better-writer video`, load [`references/video-derivation-spec.md`](references/video-derivation-spec.md):
     1. **Probe the active environment first** (native text-to-video tools, browser actuation for Google Flow, local `ffmpeg`/`MoviePy`/`Remotion`/`Manim` + TTS toolchain).
     2. **Interact before generating when platform or method is unspecified:** Present target platform dimensions/safe zones (`9:16`, `3:4`, `16:9`) and only the viable production modes detected in the environment (Hybrid AI/Google Flow + Code documentary mix, Code-only, Pure AI/Google Flow, or Production Pack only) for user selection.
     3. **Run the 2-phase gate:** Confirm the spoken script + shotlist first (Phase A), then execute rendering/generation and keyframe/dimension QA (Phase B).

---

## Stage 4: Quality verification gates

Apply `principle-prove-it-works` and `unslop` if available before delivering Stage 3 outputs:

1. **Editorial guardrail check:**
   - Confirm Part 1 states the core verdict within the first 180 characters with zero generic industry preamble.
   - Confirm Part 2 stays crisp (total article 1,000 to 1,500 Chinese chars unless requested otherwise), includes **2 to 4 crisp, opinionated `##` section subheadings** (with zero textbook numbering or hollow generic headings), contains **zero code blocks / CLI tables / formulas**, uses **zero unrequested first-person `"我"`**, and parks concrete tech citations cleanly in Part 3 (`## 延伸与技术参考`).
2. **WeChat HTML check (when requested):**
   - Parse inline `<script>` via `node` (`new Function(...)`) and confirm `#wechat-article-root` includes inline-styled `<h2>` section subheadings and relies strictly on inline `style="..."` attributes with visible plain-text reference URLs.
3. **Cover image check (when requested):**
   - Confirm the generated cover contains zero garbled text/watermarks, frames the main subject within the center `1:1` safe zone, and matches `2.35:1` (`21:9` native or `1410x600` exact crop).
4. **Video derivation check (when requested):**
   - Confirm environment capabilities were probed before proposing generation methods, target platform dimensions and safe zones match [`references/video-derivation-spec.md`](references/video-derivation-spec.md), Phase A storyboard was confirmed before rendering, and rendered outputs pass `ffprobe` dimension + keyframe inspection.
