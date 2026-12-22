#!/usr/bin/env python3
"""
v0.8 Constrained Fusion Director & Multi-Variant Batch Renderer.
Generates genuinely structurally distinct (NOT just color-swapped!) S-Grade Fusion recipes
by recombining 15 modular Act architectures x 2 narrative arcs x 4 cohesive accent palettes
x 3 transition choreographies (486+ compatible combinations) while guaranteeing conversion completeness.

Usage:
  python3 scripts/fusion_director.py --roll                  # Roll 1 fresh constrained random recipe
  python3 scripts/fusion_director.py --render-random         # Roll & render 1 fresh video + scorecard
  python3 scripts/fusion_director.py --render-matrix         # Render 3 new distinct structural variants (+ flagship = 4)
"""

import argparse
import json
import random
import subprocess
import sys
import time
from pathlib import Path
from typing import Dict, Any, List

STUDIO = Path(__file__).resolve().parent.parent
REPO = STUDIO.parent
OUT_DIR = REPO / "06_exports" / "v08_fusion_matrix"
HISTORY_FILE = STUDIO / ".fusion_roll_history.json"

ACCENTS = {
    "champagne_gold": {
        "name": "香槟暖金",
        "primary": "#FFE033",
        "paperBg": "#F4EFE6",
        "paperAccent": "#9C5B32",
        "paperInk": "#1C1917",
        "metalHex": "#D2B07E",
        "studioBg": "#0E0C0A",
    },
    "warm_terracotta": {
        "name": "暖棕杂志",
        "primary": "#E8C39E",
        "paperBg": "#F4EFE6",
        "paperAccent": "#C85A32",
        "paperInk": "#1A1816",
        "metalHex": "#D4A882",
        "studioBg": "#120E0C",
    },
    "nordic_cobalt": {
        "name": "硬核蓝图",
        "primary": "#38BDF8",
        "paperBg": "#EEF3F8",
        "paperAccent": "#1D4ED8",
        "paperInk": "#0F172A",
        "metalHex": "#93C5FD",
        "studioBg": "#080E1A",
    },
    "crimson_vogue": {
        "name": "高定绯红",
        "primary": "#FF5A36",
        "paperBg": "#FAF6F1",
        "paperAccent": "#B91C1C",
        "paperInk": "#181414",
        "metalHex": "#E2B59A",
        "studioBg": "#120B0B",
    },
    "mint_studio": {
        "name": "松弛薄荷",
        "primary": "#34D399",
        "paperBg": "#F2F7F4",
        "paperAccent": "#047857",
        "paperInk": "#111C18",
        "metalHex": "#A7D7C5",
        "studioBg": "#09120F",
    },
}

HOOK_MODULES = ["kinetic_slam", "split_compare", "magazine_flash", "editorial_banner"]
PROOF_MODULES = ["chalk_circle", "loupe_magnifier", "radar_scan", "glass_spec_rows"]
SPEC_MODULES = ["warm_lab_bars", "blueprint_tech", "editorial_bento", "polaroid_paper"]
COLOR3D_MODULES = ["carousel_3d", "fan_wall_3d", "runway_strips_3d", "lookbook_2x2"]
CTA_MODULES = ["glass_arrow_cta", "floating_review_cards", "countdown_poster_cta", "glass_outro_card"]
ARCS = ["classic", "spec_first"]
TRANSITIONS = ["editorial_wipe", "dynamic_flip", "clock_cinema"]

# Cohesive aesthetic pairing rules ("符合的随机性" — never clashes!)
COMPATIBLE_ACCENTS = {
    "blueprint_tech": ["nordic_cobalt", "mint_studio"],
    "editorial_bento": ["crimson_vogue", "champagne_gold", "warm_terracotta"],
    "warm_lab_bars": ["champagne_gold", "warm_terracotta", "mint_studio", "crimson_vogue"],
    "polaroid_paper": ["warm_terracotta", "champagne_gold", "crimson_vogue"],
}

CURATED_MATRIX: List[Dict[str, Any]] = [
    {
        "presetId": "02_blueprint_loupe_3dfan",
        "presetName": "实验室蓝图×光学放大镜×3D扇形展墙×买家口碑流",
        "seed": 20260802,
        "arc": "classic",
        "hookModule": "split_compare",
        "proofModule": "loupe_magnifier",
        "specModule": "blueprint_tech",
        "color3dModule": "fan_wall_3d",
        "ctaModule": "floating_review_cards",
        "accentKey": "nordic_cobalt",
        "accent": ACCENTS["nordic_cobalt"],
        "transitionPack": "dynamic_flip",
    },
    {
        "presetId": "03_vogue_bento_monolith",
        "presetName": "高定杂志快闪×参数前置Bento×激光扫绒×3D立柱流",
        "seed": 20260803,
        "arc": "spec_first",
        "hookModule": "magazine_flash",
        "proofModule": "radar_scan",
        "specModule": "editorial_bento",
        "color3dModule": "runway_strips_3d",
        "ctaModule": "countdown_poster_cta",
        "accentKey": "crimson_vogue",
        "accent": ACCENTS["crimson_vogue"],
        "transitionPack": "clock_cinema",
    },
    {
        "presetId": "05_classic_lookbook_editorial",
        "presetName": "经典暖棕杂志画册版 (源自 product_ad_9x16)",
        "seed": 20260805,
        "arc": "classic",
        "hookModule": "editorial_banner",
        "proofModule": "glass_spec_rows",
        "specModule": "polaroid_paper",
        "color3dModule": "lookbook_2x2",
        "ctaModule": "glass_outro_card",
        "accentKey": "warm_terracotta",
        "accent": ACCENTS["warm_terracotta"],
        "transitionPack": "editorial_wipe",
    },
]


def load_history() -> List[str]:
    if HISTORY_FILE.exists():
        try:
            return json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        except Exception:
            return []
    return []


def save_history(sig: str):
    hist = load_history()
    hist.append(sig)
    HISTORY_FILE.write_text(json.dumps(hist[-24:], ensure_ascii=False, indent=2), encoding="utf-8")


def roll_constrained_recipe(seed: int = None, avoid_sigs: List[str] = None) -> Dict[str, Any]:
    """
    Rolls a fresh, structurally varied, aesthetically harmonious Fusion recipe.
    Enforces compatibility constraints so every single random roll looks art-directed!
    """
    if seed is None:
        seed = int(time.time() * 1000) % 100_000_000
    rng = random.Random(seed)
    avoid = set(avoid_sigs or load_history())

    for _ in range(40):
        spec = rng.choice(SPEC_MODULES)
        accent_key = rng.choice(COMPATIBLE_ACCENTS[spec])
        hook = rng.choice(HOOK_MODULES)
        proof = rng.choice(PROOF_MODULES)
        color3d = rng.choice(COLOR3D_MODULES)
        cta = rng.choice(CTA_MODULES)
        arc = rng.choice(ARCS)
        trans = rng.choice(TRANSITIONS)

        # Smart aesthetic rule: avoid magazine_flash (light paper burst) -> spec_first (light paper immediately)
        if hook == "magazine_flash" and arc == "spec_first":
            arc = "classic"

        sig = f"{arc}|{hook}|{proof}|{spec}|{color3d}|{cta}|{accent_key}"
        if sig not in avoid:
            save_history(sig)
            return {
                "presetId": f"04_random_mint_fusion_{seed % 10000}",
                "presetName": f"智能随机导演版 ({ACCENTS[accent_key]['name']} · {arc})",
                "seed": seed,
                "arc": arc,
                "hookModule": hook,
                "proofModule": proof,
                "specModule": spec,
                "color3dModule": color3d,
                "ctaModule": cta,
                "accentKey": accent_key,
                "accent": ACCENTS[accent_key],
                "transitionPack": trans,
            }

    # Fallback deterministic fresh mint roll
    return {
        "presetId": "04_random_director_roll",
        "presetName": "智能随机导演版 (松弛薄荷 · spec_first)",
        "seed": seed,
        "arc": "spec_first",
        "hookModule": "kinetic_slam",
        "proofModule": "loupe_magnifier",
        "specModule": "warm_lab_bars",
        "color3dModule": "runway_strips_3d",
        "ctaModule": "floating_review_cards",
        "accentKey": "mint_studio",
        "accent": ACCENTS["mint_studio"],
        "transitionPack": "dynamic_flip",
    }


def run_cmd(cmd: List[str], cwd: Path = STUDIO):
    res = subprocess.run(cmd, cwd=str(cwd))
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}")


def render_recipes(recipes: List[Dict[str, Any]]):
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bundle_dir = Path("/tmp/ai_video_factory_v08_bundle")
    subprocess.run(["rm", "-rf", str(bundle_dir)], check=False)

    print("=== [1/3] Typechecking & single-bundling FusionMasterReel v0.8 ===")
    run_cmd(["npx", "tsc", "--noEmit"])
    run_cmd(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={bundle_dir}"])

    rendered = []
    for idx, rec in enumerate(recipes, 1):
        pid = rec["presetId"]
        mp4 = OUT_DIR / f"{pid}.mp4"
        gif = OUT_DIR / f"{pid}_preview.gif"
        props_file = Path(f"/tmp/props_{pid}.json")
        props_file.write_text(json.dumps({"recipe": rec}, ensure_ascii=False), encoding="utf-8")

        print(f"\n=== [2/3] ({idx}/{len(recipes)}) Rendering {pid}: {rec['presetName']} ===")
        print(
            f"    Modules: arc={rec['arc']} | hook={rec['hookModule']} | proof={rec['proofModule']} "
            f"| spec={rec['specModule']} | 3d={rec['color3dModule']} | cta={rec['ctaModule']} | accent={rec['accentKey']}"
        )
        run_cmd([
            "npx", "remotion", "render", str(bundle_dir), "FusionMasterReel", str(mp4),
            f"--props={props_file}",
            "--codec=h264", "--crf=18", "--concurrency=4", "--gl=angle",
        ])
        run_cmd([
            "node", "scripts/make_gif_preview.mjs", str(mp4), str(gif), "12.0", "3.4", "270", "10",
        ])
        props_file.unlink(missing_ok=True)
        rendered.append((rec, mp4))

    subprocess.run(["rm", "-rf", str(bundle_dir)], check=False)

    print("\n=== [3/3] Scoring every rendered Fusion variant with 6-Dimension Critic ===")
    from score_video import score_video
    scores = []
    if len(recipes) > 1:
        flagship = REPO / "06_exports/v07_fusion/fusion_master_9x16.mp4"
        if flagship.exists():
            s0 = score_video(flagship, "v07_fusion_master")
            s0["label"] = "01_flagship_editorial (旗舰暖金融合版)"
            scores.append(s0)
    for rec, mp4 in rendered:
        sc = score_video(mp4, "v07_fusion_master")
        sc["label"] = f"{rec['presetId']} ({rec['presetName']})"
        sc["recipe"] = {k: v for k, v in rec.items() if k != "accent"}
        scores.append(sc)

    (OUT_DIR / "v08_matrix_scorecard.json").write_text(
        json.dumps(scores, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print("\n" + "=" * 98)
    print(f"{'变体版本':<46} {'Hook':>5} {'反差':>5} {'参数':>5} {'动效':>5} {'音字':>5} {'安全':>5} | {'总分':>6} {'评级':>4}")
    print("-" * 98)
    for r in scores:
        d = r["dimensions"]
        print(
            f"{r['label'][:44]:<46} "
            f"{d['hook_20']:>5.1f} {d['contrast_rhythm_20']:>5.1f} {d['conversion_specs_20']:>5.1f} "
            f"{d['motion_craft_15']:>5.1f} {d['audio_captions_15']:>5.1f} {d['tech_safezone_10']:>5.1f} | "
            f"{r['total_score']:>6.1f}   {r['grade']:<2}"
        )
    print("=" * 98)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--roll", action="store_true", help="Print a fresh constrained random recipe JSON")
    ap.add_argument("--render-random", action="store_true", help="Roll and render 1 fresh random Fusion video")
    ap.add_argument("--render-matrix", action="store_true", help="Render curated presets + 1 live random Fusion variant")
    ap.add_argument("--preset", type=str, default=None, help="Render a specific curated presetId (e.g. 05_classic_lookbook_editorial)")
    ap.add_argument("--seed", type=int, default=None)
    args = ap.parse_args()

    if args.roll:
        rec = roll_constrained_recipe(args.seed)
        print(json.dumps(rec, ensure_ascii=False, indent=2))
        return 0

    if args.preset:
        found = next((r for r in CURATED_MATRIX if r["presetId"] == args.preset), None)
        if not found:
            print("Available presets:", [r["presetId"] for r in CURATED_MATRIX])
            return 1
        render_recipes([found])
        return 0

    if args.render_random:
        rec = roll_constrained_recipe(args.seed)
        render_recipes([rec])
        return 0

    if args.render_matrix:
        # Ensure live random roll picks a distinct mint/fresh combo not colliding with curated 01/02/03
        avoid_sigs = [
            "classic|kinetic_slam|chalk_circle|warm_lab_bars|carousel_3d|glass_arrow_cta|champagne_gold",
            "classic|split_compare|loupe_magnifier|blueprint_tech|fan_wall_3d|floating_review_cards|nordic_cobalt",
            "spec_first|magazine_flash|radar_scan|editorial_bento|runway_strips_3d|countdown_poster_cta|crimson_vogue",
        ]
        random_rec = roll_constrained_recipe(seed=args.seed, avoid_sigs=avoid_sigs)
        random_rec["presetId"] = "04_random_director_roll"
        render_recipes(CURATED_MATRIX + [random_rec])
        return 0

    ap.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
