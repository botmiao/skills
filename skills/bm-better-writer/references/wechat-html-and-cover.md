# WeChat Official Account Inline HTML & `2.35:1` Cover Specification

This reference governs the two optional finalization deliverables of `bm-better-writer`: **WeChat-pasteable inline HTML (`html`)** and **direct `2.35:1` cover image generation (`cover`)**. Load this file whenever the user requests WeChat HTML formatting or a `2.35:1` cover image at or after finalization (`"定稿"`).

## 1. WeChat Official Account (`公众号`) inline HTML specification

WeChat's Official Account editor (`mp.weixin.qq.com`) strips `<style>` blocks, `<link>` stylesheets, `<script>` tags, CSS custom properties (`var(--...)`), CSS Grid, `position: fixed/absolute`, and external class rules upon paste. Every generated HTML file must separate an **outer browser helper toolbar** from a **100% inline-styled `#wechat-article-root` payload**.

### A. Sanitizer-safe DOM and inline CSS rules

1. **100% inline `style="..."` inside `#wechat-article-root`:**
   - Use only WeChat-safe tags inside `#wechat-article-root`: `<section>`, `<p>`, `<h2>`, `<h3>`, `<blockquote>`, `<ul>`, `<ol>`, `<li>`, `<strong>`, `<span>`, `<hr>`, and `<img>`.
   - Declare explicit inline styles on every element (never rely on `<style>` or `class` selectors for typography, spacing, borders, or backgrounds inside `#wechat-article-root`).
   - Do not output `<h1>` inside `#wechat-article-root` (WeChat renders the article title natively in its own header field; display the chosen title in the outer preview header with a separate 1-click title copy button).
2. **Restrained mobile-first editorial typography (default palette):**
   - Root `<section id="wechat-article-root">`: `max-width: 677px; margin: 0 auto; padding: 8px 4px; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; color: #222222; line-height: 1.78; font-size: 15px; letter-spacing: 0.4px; word-break: break-word;`.
   - **Part 1 - Upfront Conclusion Callout (`先亮底牌`):** `<section style="margin: 4px 0 24px 0; padding: 14px 16px; background-color: #F6F7F8; border-left: 3px solid #1F2937; border-radius: 4px;">` containing a short bold label (`核心结论` or `一句话结论`, `font-size: 13px; color: #6B7280; margin: 0 0 6px 0;`) and the upfront verdict (`font-size: 15px; color: #111827; font-weight: 500; line-height: 1.7; margin: 0;`).
   - **Part 2 - Essay Body (`观点与随笔`):**
     - Paragraphs `<p>`: `margin: 0 0 18px 0; font-size: 15px; line-height: 1.8; color: #262626;`. Keep paragraphs short (2 to 4 sentences each) so mobile screens breathe cleanly.
     - **Required section subheadings `<h2>` (2 to 4 crisp, opinionated subheadings across the essay, never numbered `1.1/1.2` or hollow labels like `"背景介绍"`):** `margin: 28px 0 14px 0; padding-bottom: 6px; border-bottom: 1px solid #E5E7EB; font-size: 17px; font-weight: 600; color: #111827; line-height: 1.45;`.
     - Key emphasis `<strong>`: `font-weight: 600; color: #111827;` (use sparingly; never highlight entire paragraphs).
   - **Part 3 - Deferred Technical Appendix (`延伸与技术参考`):**
     - Separate cleanly at the bottom: `<section style="margin: 32px 0 8px 0; padding: 14px 16px; background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 6px;">`.
     - Heading: `<p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 600; color: #4B5563; letter-spacing: 0.5px;">延伸与技术参考</p>`.
     - **WeChat external-link restriction rule:** Standard WeChat Official Accounts block clickable external `<a href="https://...">` links inside body prose. Format every external repo, paper, or technical note as `[1] 名称与简注: https://...` in `font-size: 13px; line-height: 1.65; color: #6B7280; margin: 0 0 6px 0;` with visible plain-text URLs so readers can copy or search them directly.
   - Ban decorative emojis, rainbow gradients, animated SVGs, and `<pre><code>` dumps in the essay body.

### B. One-click rich-text copy shell (outside `#wechat-article-root`)

Wrap `#wechat-article-root` in a clean offline preview shell containing a non-copied header bar (`复制标题`, `复制摘要`, and `一键复制公众号排版`):

1. **Rich-text clipboard copy implementation:**
   - Read `const html = document.getElementById("wechat-article-root").outerHTML;` and `const text = document.getElementById("wechat-article-root").innerText;`.
   - Primary path: `navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })])`.
   - Resilient fallback: select `#wechat-article-root` via `document.createRange()` + `window.getSelection()` and run `document.execCommand("copy")`, then clear selection and flash button status (`已复制，可直接粘贴至公众号后台`).
2. **Verification before delivery:**
   - Parse inline `<script>` via `node` (`new Function(...)`) to confirm zero JS syntax errors.
   - Verify zero `<style>` tags exist inside `#wechat-article-root`, at least 2 inline-styled `<h2>` section subheadings appear in Part 2, and every `<p>`, `<h2>`, and `<section>` inside `#wechat-article-root` carries an explicit `style="..."` attribute.

---

## 2. Direct `2.35:1` WeChat Hero Cover Image generation

WeChat Official Account headline cover images display at **`2.35:1`** on the article banner (official HD recommendation: `900 x 383` px or `1410 x 600` px) and auto-crop the **center `1:1` square** in chat share cards and subscription list thumbnails.

### Execution workflow

1. **Generate the image directly (do not stop at a text prompt when an image tool is available):**
   - Inspect available tools in the active harness (such as `image_gen:generate_image`, `generate_image`, or configured image MCP/CLI tools).
   - Design a concrete visual metaphor distilled from the article's core thesis (editorial conceptual illustration, minimalist architectural contrast, or crisp symbolic scene).
   - **Mandatory prompt constraints:**
     - **Dual-crop center safe zone:** Place the primary focal subject inside the **central `1:1` square (`middle 42%` horizontal band)** with atmospheric or contextual negative space extending gracefully across the left and right wings, so both the `2.35:1` banner and the `1:1` share card crop stay balanced.
     - **Strictly text-free:** Include `"clean composition, text-free, no letters, no typography, no labels, no watermarks"` to avoid garbled rendered characters.
   - **Aspect ratio selection & exact `2.35:1` crop:**
     - Pass the closest wide aspect ratio supported by the image tool (`"21:9"` is `2.33:1`, within `0.8%` of `2.35:1`; otherwise `"16:9"`).
     - When a local Python (`Pillow`) sandbox is available and the generated file is accessible on disk, center-crop and resize cleanly to exact **`1410 x 600` (`2.35:1`)** PNG/JPEG without stretching (`ImageOps.fit(img, (1410, 600), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))`) and verify dimensions before presenting. When the image tool renders directly in the host client without VM file access, `aspect_ratio="21:9"` satisfies WeChat's `2.35:1` upload cropper directly with zero noticeable trim.
2. **Fallback when running in a text-only CLI without image tools:**
   - State explicitly that no image generation tool is mounted in the current session, and output one copy-ready `2.35:1` (with `1:1` center safe zone, text-free) image prompt ready for external generation.
