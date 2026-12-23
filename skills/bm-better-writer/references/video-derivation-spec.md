# Multi-Platform Video Derivation Specification (`video`)

This reference governs the optional post-finalization video derivation branch of `bm-better-writer` (`/bm-better-writer video [platform]` or user confirmation after `"定稿"`). Never skip environment probing or start rendering before confirming the target platform(s), production method, and spoken storyboard with the user.

## 1. Platform aspect ratio, resolution & safe-zone matrix

Present the relevant platform specifications clearly whenever guiding the user's platform choice:

| Platform | Aspect Ratio & Resolution | Target Length | Cover Crop & Safe-Zone Guardrails |
|---|---|---|---|
| **视频号 (WeChat Channels)** | Vertical `9:16` (`1080 x 1920`) | 1 to 3 min | Feed auto-crops center **`3:4`** for the cover card; keep subtitles and focal annotations clear of the bottom `20%` and right-side action column. |
| **小红书 (Xiaohongshu)** | Vertical `3:4` (`1080 x 1440`) or `9:16` (`1080 x 1920`) | 1 to 2 min | `3:4` commands larger feed real estate; frame a clean first-frame cover visual and avoid bottom caption overlap. |
| **抖音 (Douyin)** | Vertical `9:16` (`1080 x 1920`) | 45s to 2 min | Lead with the article's upfront verdict in the first `3s`; keep text clear of the right-side engagement bar and bottom `22%` caption band. |
| **YouTube (Landscape)** | Horizontal `16:9` (`1920 x 1080` or `3840 x 2160`) | 3 to 8 min | Pair with a dedicated `16:9` thumbnail; keep lower-third subtitles inside the `8%` outer margin. |
| **YouTube Shorts** | Vertical `9:16` (`1080 x 1920`) | `<= 60s` (or up to 3 min vertical) | Reuse the `9:16` vertical master with bottom `20%` and right-side button clearance. |

**Multi-platform reuse rule:** When the user selects multiple vertical platforms together (for example `视频号 + 抖音 + YouTube Shorts`), author one shared `1080 x 1920` (`9:16`) master laid out inside the intersection of their safe zones (bottom `22%` clear, right `14%` clear, center `3:4` cover-safe), and only branch a separate render when mixing `3:4` (`小红书`) or `16:9` (`YouTube`).

---

## 2. Mandatory environment capability probe (run BEFORE asking generation method)

Whenever the user has **not** explicitly specified how to produce the video, probe the active environment first without guessing so every option offered is grounded in real capabilities:

1. **Native text-to-video / image-to-video tools:** Check whether built-in video generation tools (such as `video_generation:generate_video_from_inputs`, Veo, or mounted video MCP tools) are available in the active toolset.
2. **Browser automation & external web video studios (such as Google Flow):** Check whether interactive browser actuation (`web_browser_agent:actuate` or local Playwright/Chromium automation) is available to drive web studios like **Google Flow** when the user wants cloud cinematic clips.
3. **Code-as-Video local rendering toolchain:** If a shell is available, probe silently (`which ffmpeg ffprobe python3 node`, `python3 -c "import moviepy, PIL"`, `python3 -c "import manim"`, `npx remotion --version`) and available TTS / audio synthesis (`speech-generate` tool, `edge-tts`, `say`, or local TTS CLI).
4. **Image / screenshot capture capability:** Check whether real web screenshots (for documentary evidence highlights) and AI image generation (`image_gen:generate_image`) are available.

---

## 3. Interactive production-method selection (when unspecified)

Report the detected capabilities in 2 to 3 crisp lines, confirm the target platform(s) + dimensions from Section 1, and let the user choose among the viable production modes (use `ask_question` when available, otherwise a compact numbered menu):

1. **Hybrid: AI Video / Google Flow + Code Compositing (Recommended default for documentary commentary):**
   - Combine ~60% real web/source screenshots (with highlighted key passages and concise Chinese annotations) + ~40% AI-generated metaphor or B-roll clips (via native text-to-video or Google Flow), then assemble voiceover, timed safe-zone subtitles, and exact platform dimensions via code (`ffmpeg` / `MoviePy` / `Remotion`).
   - Best credibility and zero garbled text on factual claims.
2. **Code-Only (`Remotion` / `MoviePy` / `Manim` + `ffmpeg` + TTS):**
   - Fully deterministic programmatic video built from screenshots, motion typography, diagrams, and synchronized voiceover.
   - Zero visual hallucination, fastest iteration, exact safe-zone control.
3. **Pure AI Video / Google Flow:**
   - Generate clips primarily through native text-to-video tools or Google Flow (best for short visual hooks, conceptual metaphors, or atmospheric B-roll; note clearly that long narrated segments require stitching and that dense on-screen Chinese text should still be overlaid in post).
4. **Production Pack Only (Script + Shotlist + Prompts, no local render):**
   - Deliver the spoken script, scene-by-scene shotlist with safe-zone cues, per-platform titles/tags, and ready-to-paste Google Flow / Jianying (CapCut) prompts when the user prefers manual editing or local binaries are absent.

---

## 4. Two-phase execution gate

### Phase A: Spoken adaptation & storyboard confirmation (always first)

1. Convert the finalized article from written essay prose into natural spoken narration (shorter clauses, crisp opening hook within 3 seconds, preserving the article's non-first-person sharp voice unless the user requests `"我"` for camera/voiceover presence, and preserving factual boundaries).
2. Output a compact storyboard table: `Scene | Duration | Visual Source (Real Screenshot + Annotation / AI Clip / Motion Graphic) | Spoken Narration | On-Screen Subtitle / Safe-Zone Note`.
3. Include platform-adapted short title(s), hashtag suggestions, and cover-crop notes (`3:4` center crop for 视频号, `16:9` thumbnail for YouTube).
4. Pause for user confirmation before running renders, calling paid/quota video generators, or driving external web studios like Google Flow.

### Phase B: Execution, QA & delivery

1. **Audio-driven timing (Code / Hybrid modes):** Synthesize voiceover first, measure exact durations with `ffprobe`, and lock scene timing to narration + breathing padding.
2. **Visual & technical QA before delivery:**
   - Verify exact output dimensions (`ffprobe` width x height matching Section 1) and clean audio/video streams.
   - Inspect sampled keyframes (opening hook, annotated screenshot, AI B-roll transition, ending) to confirm zero text clipping, zero subtitle collision with platform UI overlays, and balanced `3:4` center crop for vertical covers.
3. **Honest fallback:** If a chosen toolchain binary or external studio login is unavailable mid-run, never fabricate a video file; deliver the verified script, shotlist, assets, and runnable local render script clearly.
