#!/usr/bin/env python3
"""
Batch renders 8 completely distinct style variations covering all 8 visual dimensions
(themes, hook/proof/editorial/color layouts, caption styles, transitions, cover layouts, BGM & letterbox)
from a SINGLE pre-built Remotion bundle for maximum speed!
"""

import json
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
ROOT = STUDIO.parent
OUT_DIR = ROOT / "06_exports" / "batch_8_styles"
AUDIO_DIR = STUDIO / "public" / "audio_product"
MEDIA_DIR = STUDIO / "public" / "media"
TIMELINE_PATH = STUDIO / "src" / "product_timeline.json"
BUNDLE_DIR = Path("/tmp/ai_video_factory_bundle")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

SR = 48000

THEMES = {
    "warm_editorial": {
        "darkBg": "#161210",
        "paperBg": "#F6F1E9",
        "paperCard": "#FFFDF9",
        "ink": "#1D1714",
        "accent": "#E8A86B",
        "highlight": "#F6C97E",
        "cta": "#D95338",
        "surfaceGlass": "rgba(24, 19, 16, 0.80)",
    },
    "brutalist_pop": {
        "darkBg": "#0B0C10",
        "paperBg": "#FFE033",
        "paperCard": "#FFFFFF",
        "ink": "#0E1014",
        "accent": "#FFE033",
        "highlight": "#FFE033",
        "cta": "#FF3B30",
        "surfaceGlass": "rgba(12, 14, 18, 0.86)",
    },
    "minimal_gallery": {
        "darkBg": "#18191C",
        "paperBg": "#F9F9F7",
        "paperCard": "#FFFFFF",
        "ink": "#141517",
        "accent": "#B58454",
        "highlight": "#E8C38E",
        "cta": "#141517",
        "surfaceGlass": "rgba(20, 21, 24, 0.78)",
    },
    "midnight_cinema": {
        "darkBg": "#090B10",
        "paperBg": "#131722",
        "paperCard": "#1B2130",
        "ink": "#F4F6FA",
        "accent": "#38BDF8",
        "highlight": "#FBBF24",
        "cta": "#F97316",
        "surfaceGlass": "rgba(11, 15, 24, 0.84)",
    },
}

# 8 carefully designed presets covering EVERY SINGLE option across all 8 dimensions!
VARIANTS = [
    {
        "slug": "01_warm_editorial",
        "reuse_mp4": ROOT / "06_exports" / "product_ad_9x16.mp4",
        "reuse_cover": ROOT / "06_exports" / "product_cover_3x4.png",
        "theme": "warm_editorial",
        "style": {
            "theme": "warm_editorial",
            "hookLayout": "top_banner",
            "proofLayout": "glass_bars",
            "editorialLayout": "polaroid_left",
            "colorLayout": "grid_2x2",
            "captionStyle": "pill_dark",
            "transitionPack": "editorial_wipe",
            "coverLayout": "full_bleed_inset",
            "letterbox": False,
        },
        "bgmAudio": "audio_product/bgm_c_ducked.wav",
    },
    {
        "slug": "02_brutalist_pop",
        "reuse_mp4": ROOT / "06_exports" / "product_ad_v2_9x16.mp4",
        "reuse_cover": ROOT / "06_exports" / "product_cover_v2_3x4.png",
        "theme": "brutalist_pop",
        "style": {
            "theme": "brutalist_pop",
            "hookLayout": "split_screen",
            "proofLayout": "floating_tags",
            "editorialLayout": "magazine_hero_top",
            "colorLayout": "vertical_strips",
            "captionStyle": "bold_stroke",
            "transitionPack": "flip_pop",
            "coverLayout": "brutalist_poster",
            "letterbox": False,
        },
        "bgmAudio": "audio_product/bgm_a_ducked.wav",
    },
    {
        "slug": "03_minimal_gallery",
        "theme": "minimal_gallery",
        "style": {
            "theme": "minimal_gallery",
            "hookLayout": "center_kinetic",
            "proofLayout": "bottom_sheet",
            "editorialLayout": "swiss_poster",
            "colorLayout": "featured_plus_3",
            "captionStyle": "minimal_cinema",
            "transitionPack": "kinetic_slide",
            "coverLayout": "collage_triptych",
            "letterbox": False,
        },
        "bgmAudio": "audio_product/bgm_c_ducked.wav",
    },
    {
        "slug": "04_midnight_cinema",
        "theme": "midnight_cinema",
        "style": {
            "theme": "midnight_cinema",
            "hookLayout": "center_kinetic",
            "proofLayout": "glass_bars",
            "editorialLayout": "swiss_poster",
            "colorLayout": "vertical_strips",
            "captionStyle": "minimal_cinema",
            "transitionPack": "mixed_dynamic",
            "coverLayout": "collage_triptych",
            "letterbox": True,
        },
        "bgmAudio": "audio_product/bgm_b_ducked.wav",
    },
    {
        "slug": "05_highlight_tape_split",
        "theme": "warm_editorial",
        "style": {
            "theme": "warm_editorial",
            "hookLayout": "split_screen",
            "proofLayout": "floating_tags",
            "editorialLayout": "swiss_poster",
            "colorLayout": "featured_plus_3",
            "captionStyle": "highlight_tape",
            "transitionPack": "flip_pop",
            "coverLayout": "brutalist_poster",
            "letterbox": False,
        },
        "bgmAudio": "audio_product/bgm_a_ducked.wav",
    },
    {
        "slug": "06_gallery_floating_strips",
        "theme": "minimal_gallery",
        "style": {
            "theme": "minimal_gallery",
            "hookLayout": "top_banner",
            "proofLayout": "floating_tags",
            "editorialLayout": "magazine_hero_top",
            "colorLayout": "vertical_strips",
            "captionStyle": "highlight_tape",
            "transitionPack": "mixed_dynamic",
            "coverLayout": "full_bleed_inset",
            "letterbox": False,
        },
        "bgmAudio": "audio_product/bgm_b_ducked.wav",
    },
    {
        "slug": "07_pop_cinema_sheet",
        "theme": "brutalist_pop",
        "style": {
            "theme": "brutalist_pop",
            "hookLayout": "center_kinetic",
            "proofLayout": "bottom_sheet",
            "editorialLayout": "polaroid_left",
            "colorLayout": "featured_plus_3",
            "captionStyle": "pill_dark",
            "transitionPack": "kinetic_slide",
            "coverLayout": "collage_triptych",
            "letterbox": True,
        },
        "bgmAudio": "audio_product/bgm_a_ducked.wav",
    },
    {
        "slug": "08_midnight_bold_stroke",
        "theme": "midnight_cinema",
        "style": {
            "theme": "midnight_cinema",
            "hookLayout": "split_screen",
            "proofLayout": "bottom_sheet",
            "editorialLayout": "magazine_hero_top",
            "colorLayout": "grid_2x2",
            "captionStyle": "bold_stroke",
            "transitionPack": "editorial_wipe",
            "coverLayout": "brutalist_poster",
            "letterbox": True,
        },
        "bgmAudio": "audio_product/bgm_c_ducked.wav",
    },
]


def write_wav(path: Path, data: np.ndarray):
    data = np.clip(data, -0.98, 0.98)
    pcm = (data * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def premaster_all_bgms():
    tl = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    fps = tl["fps"]
    total_sec = tl["totalSec"]
    n = int(total_sec * SR)
    env = np.zeros(n)
    for sc in tl["scenes"]:
        s0 = int((sc["effectiveStartFrame"] / fps) * SR)
        s1 = min(n, int((sc["effectiveStartFrame"] / fps + sc["voiceDurSec"]) * SR))
        if s1 > s0:
            env[s0:s1] = 1.0
    win = int(0.16 * SR)
    k = np.hanning(win); k /= k.sum()
    env = np.convolve(env, k, mode="same")

    t = np.arange(n) / SR
    fade_in = np.minimum(1.0, t / 0.35)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.3))
    gain = (0.42 - 0.23 * env[:n]) * fade_in * fade_out

    for name, src_name, start_s in [
        ("bgm_a_ducked.wav", "bgm_a.mp3", 4.0),
        ("bgm_b_ducked.wav", "bgm_b.mp3", 3.0),
        ("bgm_c_ducked.wav", "bgm_c.mp3", 2.0),
    ]:
        out = AUDIO_DIR / name
        if out.exists():
            continue
        raw = subprocess.check_output([
            "ffmpeg", "-v", "error",
            "-ss", f"{start_s:.2f}", "-t", f"{total_sec + 0.5:.3f}",
            "-i", str(MEDIA_DIR / src_name),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-f", "f32le", "-ac", "2", "-ar", str(SR), "-",
        ])
        audio = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
        if len(audio) < n:
            audio = np.vstack([audio, np.zeros((n - len(audio), 2))])
        else:
            audio = audio[:n]
        write_wav(out, audio * gain[:, None])
        print(f"Pre-mastered {out.name}")


def run(cmd, cwd=None):
    print("  $", " ".join(str(x) for x in cmd[:6]), "...")
    res = subprocess.run(cmd, cwd=cwd)
    if res.returncode != 0:
        raise RuntimeError(f"Failed ({res.returncode}): {cmd}")


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print("=== [1/3] Pre-mastering 3 sidechain-ducked BGM tracks ===")
    premaster_all_bgms()

    print("=== [2/3] Typechecking & bundling Remotion ONCE ===")
    run(["npx", "tsc", "--noEmit"], cwd=STUDIO)
    if BUNDLE_DIR.exists():
        shutil.rmtree(BUNDLE_DIR)
    run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE_DIR}"], cwd=STUDIO)

    browser_args = [f"--browser-executable={CHROME}"] if Path(CHROME).exists() else []

    print("=== [3/3] Rendering 8 distinct style variations ===")
    for idx, v in enumerate(VARIANTS, 1):
        slug = v["slug"]
        mp4_out = OUT_DIR / f"{slug}.mp4"
        cov_out = OUT_DIR / f"{slug}_cover.png"

        if "reuse_mp4" in v and v["reuse_mp4"].exists() and v["reuse_cover"].exists():
            shutil.copy2(v["reuse_mp4"], mp4_out)
            shutil.copy2(v["reuse_cover"], cov_out)
            print(f"[{idx}/8] Reused existing render -> {mp4_out.name} & {cov_out.name}")
            continue

        props = json.dumps({
            "styleProfile": v["style"],
            "palette": THEMES[v["theme"]],
            "bgmAudio": v["bgmAudio"],
        }, ensure_ascii=False)

        print(f"\n[{idx}/8] Rendering {slug} (theme={v['theme']}, hook={v['style']['hookLayout']}, color={v['style']['colorLayout']}, caption={v['style']['captionStyle']})...")
        run([
            "npx", "remotion", "still", str(BUNDLE_DIR), "ProductCover3x4", str(cov_out),
            f"--props={props}", *browser_args,
        ], cwd=STUDIO)
        run([
            "npx", "remotion", "render", str(BUNDLE_DIR), "ProductAdReel", str(mp4_out),
            "--codec=h264", "--crf=19", "--concurrency=6",
            f"--props={props}", *browser_args,
        ], cwd=STUDIO)
        print(f"  ✓ Done {mp4_out.name} ({mp4_out.stat().st_size / 1048576:.1f} MB)")

    shutil.rmtree(BUNDLE_DIR, ignore_errors=True)
    print(f"\nALL 8 VARIATIONS COMPLETE -> {OUT_DIR}")


if __name__ == "__main__":
    sys.exit(main())
