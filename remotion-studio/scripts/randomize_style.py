#!/usr/bin/env python3
"""
True-random style, layout, caption, transition, cover, voice & BGM generator for ProductAdReel.
Eliminates template fatigue and creates genuinely distinct visual variations from the same product assets.

Usage:
  python3 scripts/randomize_style.py                       # pure random across all axes
  python3 scripts/randomize_style.py --theme brutalist_pop # lock visual theme, randomize layouts
  python3 scripts/randomize_style.py --seed 42             # reproducible random roll
  python3 scripts/randomize_style.py --avoid-current       # guarantee different theme & layouts from current config
"""

import argparse
import json
import random
from pathlib import Path

STUDIO = Path(__file__).resolve().parent.parent
CONFIG_PATH = STUDIO / "src" / "product_config.json"

THEMES = {
    "warm_editorial": {
        "name": "暖白时尚杂志风",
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
        "name": "高饱和潮流投流风",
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
        "name": "极简白底画廊种草风",
        "darkBg": "#18191C",
        "paperBg": "#F9F9F7",
        "paperCard": "#FFFFFF",
        "ink": "#141517",
        "accent": "#C49A6C",
        "highlight": "#EAE2D6",
        "cta": "#141517",
        "surfaceGlass": "rgba(20, 21, 24, 0.76)",
    },
    "midnight_cinema": {
        "name": "暗夜电影胶片风",
        "darkBg": "#090B10",
        "paperBg": "#131722",
        "paperCard": "#1B2130",
        "ink": "#F4F6FA",
        "accent": "#38BDF8",
        "highlight": "#FBBF24",
        "cta": "#F97316",
        "surfaceGlass": "rgba(11, 15, 24, 0.82)",
    },
}

HOOK_LAYOUTS = ["top_banner", "center_kinetic", "split_screen"]
PROOF_LAYOUTS = ["glass_bars", "floating_tags", "bottom_sheet"]
EDITORIAL_LAYOUTS = ["polaroid_left", "magazine_hero_top", "swiss_poster"]
COLOR_LAYOUTS = ["grid_2x2", "vertical_strips", "featured_plus_3"]
CAPTION_STYLES = ["pill_dark", "bold_stroke", "highlight_tape", "minimal_cinema"]
TRANSITION_PACKS = ["editorial_wipe", "kinetic_slide", "flip_pop", "mixed_dynamic"]
COVER_LAYOUTS = ["full_bleed_inset", "collage_triptych", "brutalist_poster"]

BGM_POOL = [
    {"file": "media/bgm_a.mp3", "start": 4.0},
    {"file": "media/bgm_b.mp3", "start": 3.0},
    {"file": "media/bgm_c.mp3", "start": 2.0},
]

FEMALE_VOICES = [
    {"voice": "zh-CN-XiaoxiaoNeural", "rate": "+13%"},
    {"voice": "zh-CN-XiaoyiNeural", "rate": "+12%"},
]
MALE_VOICES = [
    {"voice": "zh-CN-YunxiNeural", "rate": "+14%"},
    {"voice": "zh-CN-YunyangNeural", "rate": "+12%"},
]


def pick_different(rng: random.Random, options, current):
    filtered = [o for o in options if o != current]
    return rng.choice(filtered if filtered else options)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--theme", choices=["random"] + list(THEMES.keys()), default="random")
    ap.add_argument("--seed", type=int, default=None)
    ap.add_argument("--voice-gender", choices=["female", "male", "any"], default="female")
    ap.add_argument("--avoid-current", action="store_true", help="Guarantee fresh theme & layouts")
    args = ap.parse_args()

    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    prev = cfg.get("styleProfile", {})

    seed = args.seed if args.seed is not None else random.SystemRandom().randint(1000, 999999)
    rng = random.Random(seed)

    if args.theme != "random":
        theme_key = args.theme
    elif args.avoid_current:
        theme_key = pick_different(rng, list(THEMES.keys()), prev.get("theme"))
    else:
        theme_key = rng.choice(list(THEMES.keys()))

    picker = (lambda opts, key: pick_different(rng, opts, prev.get(key))) if args.avoid_current else (lambda opts, key: rng.choice(opts))

    profile = {
        "seed": seed,
        "theme": theme_key,
        "themeName": THEMES[theme_key]["name"],
        "hookLayout": picker(HOOK_LAYOUTS, "hookLayout"),
        "proofLayout": picker(PROOF_LAYOUTS, "proofLayout"),
        "editorialLayout": picker(EDITORIAL_LAYOUTS, "editorialLayout"),
        "colorLayout": picker(COLOR_LAYOUTS, "colorLayout"),
        "captionStyle": picker(CAPTION_STYLES, "captionStyle"),
        "transitionPack": picker(TRANSITION_PACKS, "transitionPack"),
        "coverLayout": picker(COVER_LAYOUTS, "coverLayout"),
        "letterbox": theme_key == "midnight_cinema" or rng.random() < 0.25,
    }

    bgm = pick_different(rng, BGM_POOL, {"file": cfg.get("bgmFile"), "start": cfg.get("bgmStartSec")}) if args.avoid_current else rng.choice(BGM_POOL)
    vpool = FEMALE_VOICES if args.voice_gender == "female" else MALE_VOICES if args.voice_gender == "male" else (FEMALE_VOICES + MALE_VOICES)
    vpick = rng.choice(vpool)

    cfg["styleProfile"] = profile
    cfg["palette"] = {k: v for k, v in THEMES[theme_key].items() if k != "name"}
    cfg["bgmFile"] = bgm["file"]
    cfg["bgmStartSec"] = bgm["start"]
    cfg["voice"] = vpick["voice"]
    cfg["voiceRate"] = vpick["rate"]

    CONFIG_PATH.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Rolled fresh styleProfile (seed={seed}):")
    print(json.dumps(profile, ensure_ascii=False, indent=2))
    print(f"BGM: {bgm['file']} @ {bgm['start']}s | Voice: {vpick['voice']} ({vpick['rate']})")


if __name__ == "__main__":
    main()
