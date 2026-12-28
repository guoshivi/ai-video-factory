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
| `AgentFlowReel` *(v0.9 Agent UI motion blocks)* | **Clean developer / AI-workflow motion kit** (`src/agent-ui/AgentUiKit.tsx`, patterns adapted from `flohoeller/affectui` MIT for deterministic React 18 + `useCurrentFrame()`): `OdometerTicker` rolling digits, `AgentToolCallCard` (`running` → `success` live timer & JSON preview), `TraceWaterfall` Gantt bars, `ShimmerBar`, `SpotlightGridBg` (`midnight_dev` / `clean_light` themes, customizable via `inputProps`) | `06_exports/v09_agent_ui/agent_flow_12s.mp4` + `.gif` | *(silent vector demo; add narration track as needed)* |
| `FusionMasterReel` *(v0.8.1 modular fusion matrix — S-Grade)* | **20 modular Act architectures (4 per Act) × 2 narrative arcs (`classic` / `spec_first`) × 5 cohesive accents × 3 transition packs (2,048+ compatible combinations)** via `scripts/fusion_director.py` (`./render_fusion.sh --random` / `--matrix`, or `--preset 05_classic_lookbook_editorial`): swaps REAL structures per Act (Hook: kinetic slam / split-screen lightning / Polaroid flash / editorial banner; Proof: chalk circle / 2.0× optical loupe / laser scanner / frosted glass spec rows; Specs: warm lab bars / blueprint SVG donuts / Vogue 500g bento / Polaroid paper report; Colors+Size: 3D carousel / 3D fan wall + height ruler / rising 3D monoliths / high-res 2×2 lookbook grid; CTA: glass arrow / buyer review bubbles / split poster / frosted luxury outro card) while guaranteeing 90+/100 S-Grade commercial completeness | `06_exports/v08_fusion_matrix/*.mp4` + `.gif` + `v08_matrix_scorecard.json` | `remotion-studio/scripts/build_fusion_audio.py` |
| `FastCutAd` *(v0.6 zero-card fast cut)* | 22s Douyin/Qianchuan performance ad: zero cards/boxes, rapid mid-beat jump cuts, kinetic stroke typography, `@remotion/lottie` shockwaves & sparkles, kick SFX | `06_exports/v06_archetypes/01_fast_cut_22s.mp4` + `.gif` | `remotion-studio/scripts/build_archetype_audio.py` |
| `NativeUGCReel` *(v0.6 creator hand-drawn)* | 40s Xiaohongshu native try-on review: zero hard boxes, live `@remotion/paths` (`evolvePath`) hand-drawn circles & curved arrows, `@remotion/lottie` checkmarks & sparkles, floating polaroids | `06_exports/v06_archetypes/02_native_ugc_40s.mp4` + `.gif` | `remotion-studio/scripts/build_archetype_audio.py` |
| `Showcase3DReel` *(v0.6 true 3D gallery)* | 31s `@remotion/three` Three.js studio stage: deterministic frame-driven 3D camera, metallic-bezel 3D product slabs, 4-color 3D rotating carousel, dual-depth fabric showcase (`--gl=angle`) | `06_exports/v06_archetypes/03_showcase_3d_31s.mp4` + `.gif` | `remotion-studio/scripts/build_archetype_audio.py` |
| `ProductAdReel` + `ProductCover3x4` *(e-commerce JSON-driven)* | 100% driven by `remotion-studio/src/product_config.json` + `./render_product.sh`: real try-on video hooks, slow-mo fabric proof, warm editorial fit sheet, 4-color lookbook grid + size guide, 3:4 cover | `06_exports/product_ad_9x16.mp4` + `06_exports/product_cover_3x4.png` | `remotion-studio/scripts/build_product_audio.py` |
| `EditorialCinemaReel` + `Cover3x4` | Anti-PPT editorial cinema: real video B-roll, warm magazine paper (`#F4EFE6`) contrast cuts, 3-style product showcase, `@remotion/transitions`, `@remotion/noise` handheld drift, word-by-word karaoke captions | `06_exports/editorial_cinema_9x16.mp4` + `06_exports/cover_3x4.png` | `remotion-studio/scripts/build_cinema_audio.py` |
| `CombineReel` | Dual-engine E-commerce × AI dark motion-graphics reel | `06_exports/ecom_ai_reel_9x16.mp4` | `remotion-studio/scripts/build_reel_audio.py` |
| `ShowcaseVideo` | 6-scene tech architecture showcase | `06_exports/showcase_9x16.mp4` | `remotion-studio/scripts/build_audio.py` |

## Absorbed Official Remotion & Motion Design References

- **Official Remotion rules (`remotion-dev/skills`)** under `references/remotion-official/` (`3d.md`, `lottie.md`, `light-leaks.md`, `text-highlights.md`, `transitions.md`):
  - Inside `<ThreeCanvas>`, **never** use `useFrame()` — drive all 3D motion strictly from `useCurrentFrame()` and wrap `THREE.TextureLoader` with `delayRender()`/`continueRender()`.
  - Pass `--gl=angle` when rendering 3D compositions on macOS headless Chrome.
- **Universal Motion Design principles (`LottieFiles/motion-design-skill`, MIT)** under `references/motion-design/` (`director/`, `patterns/`, `reference/`):
  - Consult `timing-easing-tables.md`, `choreography.md`, and `disney-principles.md` when designing new Remotion templates or Act transitions.

## v1.0 Preprocessing & QA Toolkit

Run from `remotion-studio/` (Python deps listed in root `requirements.txt`):
- **Smart shot picker (`PySceneDetect` + OpenCV)**:
  `python3 scripts/smart_shot_picker.py --input <video_or_dir> --top 8 --out-dir <out_dir>`
  Splits clean shot boundaries, penalizes blur/bad exposure, and outputs `top_shots.json` + `top_shots_grid.jpg`.
- **BGM beat detector (`Librosa`)**:
  `python3 scripts/beat_detect.py --audio <bgm.mp3> --fps 30 --out <beats.json>`
  Extracts BPM, beat timestamps, frame numbers, and strong accent drops for beat-synced cutting.
- **Talking-head silence trimmer (`auto-editor`)**:
  `python3 scripts/trim_silence.py --input <raw.mp4> --output <trimmed.mp4>`
  Removes dead air safely before passing real talking-head clips into Whisper + Remotion overlays.
- **GIF preview exporter (`gifenc`)**:
  `node scripts/make_gif_preview.mjs <in.mp4> <out.gif>`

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

5. **Mandatory Visual Frame QA & Automated Scoring (Gate 5)**
   - Verify codec/duration/resolution with `ffprobe`.
   - Extract at least 1 peak frame per visual beat with `ffmpeg -ss <t> -i <mp4> -frames:v 1` and visually inspect EVERY frame for text clipping, overlap, contrast, or subtitle overflow before delivering to the user.
   - Run the automated **6-Dimension Commercial Video Scorecard** (`python3 remotion-studio/scripts/score_video.py --benchmark` or `--video <mp4> --profile <key>`) and target **90+/100 (S-Grade)** across Hook, Luminance/Rhythm Contrast, Conversion Specs, Motion Craft, Audio/Captions, and Platform Safe-Zone.
   - Label any illustrative/demo metrics clearly before publishing.
