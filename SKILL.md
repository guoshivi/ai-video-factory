---
name: ai-video-factory
description: Zero-subscription local AI short-video factory built with Remotion 4, Edge-TTS neural voiceover, real B-roll/product photography, sidechain-ducked music, word-by-word karaoke captions, and automatic 3:4 high-CTR cover generation. Use when the user asks to produce an anti-PPT editorial/cinema vertical video, e-commerce multi-hook ad test variations, AI/tech showcase reels, or 3:4 covers using our local video factory.
---

# AI Video Factory — Agent Workflow SOP

Use this skill whenever the user wants to generate a **publish-ready vertical short video (1080×1920, 30fps)** plus a **3:4 cover (`1242×1660`)** and **`.srt` subtitle track** completely locally at `$0` subscription cost.

## Project Root & Compositions

Run all commands from the repository root (`<repo-root>`).

| Composition ID | Style | Output | Audio Generator |
| --- | --- | --- | --- |
| `ProductAdReel` + `ProductCover3x4` *(e-commerce JSON-driven)* | 100% driven by `remotion-studio/src/product_config.json` + `./render_product.sh`: real try-on video hooks, slow-mo fabric proof, warm editorial fit sheet, 4-color lookbook grid + size guide, 3:4 cover | `06_exports/product_ad_9x16.mp4` + `06_exports/product_cover_3x4.png` | `remotion-studio/scripts/build_product_audio.py` |
| `EditorialCinemaReel` + `Cover3x4` | Anti-PPT editorial cinema: real video B-roll, warm magazine paper (`#F4EFE6`) contrast cuts, 3-style product showcase, `@remotion/transitions`, `@remotion/noise` handheld drift, word-by-word karaoke captions | `06_exports/editorial_cinema_9x16.mp4` + `06_exports/cover_3x4.png` | `remotion-studio/scripts/build_cinema_audio.py` |
| `CombineReel` | Dual-engine E-commerce × AI dark motion-graphics reel | `06_exports/ecom_ai_reel_9x16.mp4` | `remotion-studio/scripts/build_reel_audio.py` |
| `ShowcaseVideo` | 6-scene tech architecture showcase | `06_exports/showcase_9x16.mp4` | `remotion-studio/scripts/build_audio.py` |

## 5-Step Production Gate (Do Not Skip QA)

1. **Brief & Visual Contrast Plan (Gate 0–1)**
   - Confirm target platform (Douyin / Xiaohongshu / Bilibili / Shorts), hook angle (first 3 seconds), and whether real product photos or B-roll clips are supplied (place private assets in `local_projects/` or `remotion-studio/public/media/`).
   - **Anti-Template Randomizer (v0.5)**: Before rendering a new variation or new product, run `python3 remotion-studio/scripts/randomize_style.py --avoid-current` (or `./render_product.sh --randomize`) to roll a fresh theme (`warm_editorial` / `brutalist_pop` / `minimal_gallery` / `midnight_cinema`), per-scene layouts (`split_screen`, `floating_tags`, `magazine_hero_top`, `vertical_strips`, etc.), caption style (`bold_stroke`, `highlight_tape`, `pill_dark`, `minimal_cinema`), transitions (`flip`, `clockWipe`, `wipe`, `slide`), cover layout (`full_bleed_inset`, `collage_triptych`, `brutalist_poster`), BGM, and voice.
   - Keep captions and key visuals inside vertical safe zones (`top >= 150px`, `bottom >= 240px`, right margin clear of platform action buttons).

2. **Audio & Word-Level Timing First (Gate 2)**
   - Update scene narration & short rhythm chunks in `remotion-studio/scripts/build_cinema_audio.py` (or create a dedicated script).
   - Run `python3 scripts/build_cinema_audio.py` (`edge-tts >= 7.4.2` via `python3 -m edge_tts`; voice default `zh-CN-YunxiNeural`, rate `+14%` to `+16%`).
   - Confirm real BGM is sidechain-ducked under speech (`bgm_real.wav`) and `src/cinema_timeline.json` + `01_script/*.srt` are regenerated.

3. **Scene & Cover Implementation (Gate 3)**
   - Edit scenes under `remotion-studio/src/scenes/` and `CoverStill.tsx`.
   - Use `lucide-react` icons (avoid raw emojis unless requested), `@remotion/transitions` (`TransitionSeries` with `wipe`/`slide`), and `HandheldCam` (`@remotion/noise`) for organic motion.
   - Always run `npx tsc --noEmit` inside `remotion-studio/` before rendering.

4. **Render Cover & MP4 (Gate 4)**
   - Render cover first (fast ~1s) and visually inspect it before rendering the full video:
     ```bash
     cd remotion-studio
     npx remotion still src/index.ts Cover3x4 ../06_exports/cover_3x4.png
     ```
   - Render full video (on macOS, pass `--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` if system Chrome is installed):
     ```bash
     npx remotion render src/index.ts EditorialCinemaReel ../06_exports/editorial_cinema_9x16.mp4 --codec=h264 --crf=18 --concurrency=4
     ```
   - Or run the all-in-one wrapper `./render_cinema.sh`.

5. **Mandatory Visual Frame QA (Gate 5)**
   - Verify codec/duration/resolution with `ffprobe`.
   - Extract at least 1 peak frame per visual beat with `ffmpeg -ss <t> -i <mp4> -frames:v 1` and visually inspect EVERY frame for text clipping, overlap, contrast, or subtitle overflow before delivering to the user.
   - Label any illustrative/demo metrics clearly before publishing.
