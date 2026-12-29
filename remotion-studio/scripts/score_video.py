#!/usr/bin/env python3
"""
AI Video Factory — Automated 6-Dimension Commercial Video Scoring & Critic System (100 pts).
Combines objective FFmpeg/FFprobe/OpenCV-free NumPy visual & audio analysis with
structural capability auditing to score any rendered video and output actionable upgrades.

Usage:
  python3 scripts/score_video.py --benchmark
  python3 scripts/score_video.py --video <path.mp4> --profile <profile_key>
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Dict, Any, List

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
REPO = STUDIO.parent


def run(cmd: List[str]) -> str:
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Cmd failed: {' '.join(cmd)}\n{res.stderr}")
    return res.stdout


def probe_video(mp4: Path) -> Dict[str, Any]:
    out = run([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate",
        "-of", "json",
        str(mp4),
    ])
    data = json.loads(out)
    v_stream = next((s for s in data["streams"] if s["codec_type"] == "video"), {})
    a_stream = next((s for s in data["streams"] if s["codec_type"] == "audio"), {})
    fps_parts = v_stream.get("r_frame_rate", "30/1").split("/")
    fps = float(fps_parts[0]) / max(1.0, float(fps_parts[1])) if len(fps_parts) == 2 else 30.0
    return {
        "duration": float(data["format"]["duration"]),
        "size_mb": round(int(data["format"]["size"]) / (1024 * 1024), 2),
        "width": int(v_stream.get("width", 0)),
        "height": int(v_stream.get("height", 0)),
        "fps": round(fps, 2),
        "has_audio": bool(a_stream),
    }


def analyze_visual_dynamics(mp4: Path, duration: float) -> Dict[str, Any]:
    """
    Samples 2fps low-res RGB frames across the entire video via FFmpeg pipe.
    Computes:
      - hook_motion_0_3s: mean frame-to-frame motion delta in first 3 seconds
      - overall_motion: mean motion delta across whole video
      - luminance_std: standard deviation of mean frame brightness (captures dark <-> light contrast!)
      - luminance_range: max - min scene brightness (high when fusing dark cinema + light editorial paper!)
      - scene_cuts_detected: strong visual cut count
      - frozen_frame_ratio: fraction of near-zero delta intervals
    """
    w, h = 135, 240
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error",
        "-i", str(mp4),
        "-vf", f"fps=2,scale={w}:{h}",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-",
    ])
    frame_bytes = w * h * 3
    n = len(raw) // frame_bytes
    if n < 4:
        return {
            "hook_motion_0_3s": 0.0,
            "overall_motion": 0.0,
            "luminance_std": 0.0,
            "luminance_range": 0.0,
            "scene_cuts_detected": 0,
            "frozen_frame_ratio": 1.0,
        }

    frames = np.frombuffer(raw[: n * frame_bytes], dtype=np.uint8).reshape(n, h, w, 3).astype(np.float32)
    luma = 0.299 * frames[:, :, :, 0] + 0.587 * frames[:, :, :, 1] + 0.114 * frames[:, :, :, 2]
    frame_means = luma.mean(axis=(1, 2))
    deltas = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2, 3))

    hook_deltas = deltas[: min(6, len(deltas))]
    cuts = int(np.sum(deltas > 24.0))
    frozen = float(np.mean(deltas < 0.8))

    # Safe zone legibility proxy: measure contrast (std of luma) in bottom caption band (y: 78%-90%)
    cap_band = luma[:, int(h * 0.78) : int(h * 0.90), :]
    cap_contrast = float(cap_band.std(axis=(1, 2)).mean())

    return {
        "frames_sampled": int(n),
        "hook_motion_0_3s": round(float(hook_deltas.mean()), 2),
        "overall_motion": round(float(deltas.mean()), 2),
        "luminance_std": round(float(frame_means.std()), 2),
        "luminance_range": round(float(frame_means.max() - frame_means.min()), 2),
        "scene_cuts_detected": cuts,
        "frozen_frame_ratio": round(frozen, 3),
        "caption_band_contrast": round(cap_contrast, 2),
        "sharpness_score": round(float(np.mean(np.abs(np.diff(luma, axis=2)))), 2),
        "color_saturation": round(float(np.mean(frames.max(axis=3) - frames.min(axis=3))), 2),
    }


def analyze_audio_rms(mp4: Path) -> Dict[str, Any]:
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error",
        "-i", str(mp4),
        "-f", "f32le", "-ac", "1", "-ar", "16000", "-",
    ])
    arr = np.frombuffer(raw, dtype=np.float32)
    if len(arr) == 0:
        return {"rms_db": -99.0, "peak_db": -99.0, "silence_ratio": 1.0}
    rms = float(np.sqrt(np.mean(arr ** 2)) + 1e-9)
    peak = float(np.max(np.abs(arr)) + 1e-9)
    # 0.25s chunks silence ratio
    chunk = 4000
    n_chunks = len(arr) // chunk
    chunks = arr[: n_chunks * chunk].reshape(n_chunks, chunk)
    chunk_rms = np.sqrt(np.mean(chunks ** 2, axis=1))
    silence_ratio = float(np.mean(chunk_rms < 0.015))
    return {
        "rms_db": round(20.0 * np.log10(rms), 2),
        "peak_db": round(20.0 * np.log10(peak), 2),
        "silence_ratio": round(silence_ratio, 3),
    }


# Structural capability declarations for each engine archetype in ai-video-factory
ENGINE_PROFILES: Dict[str, Dict[str, Any]] = {
    "v05_product_card": {
        "label": "v0.5 ProductAdReel (经典多风格商品模版)",
        "has_kinetic_hook": False,
        "has_real_video": True,
        "has_editorial_specs": True,
        "has_size_guide": True,
        "has_color_showcase": True,
        "has_trust_proof": True,
        "has_cta": True,
        "has_hand_drawn_svg": False,
        "has_lottie": False,
        "has_3d_stage": False,
        "has_sfx": True,
        "has_karaoke": True,
        "has_gif_and_cover": True,
        "archetype_fusion_count": 2,  # video + editorial paper
        "ideal_duration_range": (25, 48),
    },
    "v06_fast_cut": {
        "label": "v0.6 FastCutAd (零卡片极速卡点投流)",
        "has_kinetic_hook": True,
        "has_real_video": True,
        "has_editorial_specs": False,
        "has_size_guide": False,
        "has_color_showcase": True,
        "has_trust_proof": True,
        "has_cta": True,
        "has_hand_drawn_svg": False,
        "has_lottie": True,
        "has_3d_stage": False,
        "has_sfx": True,
        "has_karaoke": True,
        "has_gif_and_cover": True,
        "archetype_fusion_count": 1,  # pure fast-cut video
        "ideal_duration_range": (16, 28),
    },
    "v06_native_ugc": {
        "label": "v0.6 NativeUGCReel (小红书手绘种草)",
        "has_kinetic_hook": False,
        "has_real_video": True,
        "has_editorial_specs": False,
        "has_size_guide": False,
        "has_color_showcase": True,
        "has_trust_proof": True,
        "has_cta": True,
        "has_hand_drawn_svg": True,
        "has_lottie": True,
        "has_3d_stage": False,
        "has_sfx": True,
        "has_karaoke": True,
        "has_gif_and_cover": True,
        "archetype_fusion_count": 2,  # video + hand-drawn/polaroid
        "ideal_duration_range": (25, 45),
    },
    "v06_showcase_3d": {
        "label": "v0.6 Showcase3DReel (纯3D空间展馆)",
        "has_kinetic_hook": False,
        "has_real_video": False,
        "has_editorial_specs": False,
        "has_size_guide": False,
        "has_color_showcase": True,
        "has_trust_proof": True,
        "has_cta": True,
        "has_hand_drawn_svg": False,
        "has_lottie": True,
        "has_3d_stage": True,
        "has_sfx": True,
        "has_karaoke": True,
        "has_gif_and_cover": True,
        "archetype_fusion_count": 1,  # pure 3D studio
        "ideal_duration_range": (20, 36),
    },
    "v07_fusion_master": {
        "label": "v0.7 FusionMasterReel (全能融合旗舰版)",
        "has_kinetic_hook": True,
        "has_real_video": True,
        "has_editorial_specs": True,
        "has_size_guide": True,
        "has_color_showcase": True,
        "has_trust_proof": True,
        "has_cta": True,
        "has_hand_drawn_svg": True,
        "has_lottie": True,
        "has_3d_stage": True,
        "has_sfx": True,
        "has_karaoke": True,
        "has_gif_and_cover": True,
        "archetype_fusion_count": 4,  # FastCut + NativeUGC SVG + Editorial Specs + 3D Gallery!
        "ideal_duration_range": (28, 45),
    },
    "real_auto": {
        "label": "实测综合评分 (纯画面+音频客观分析)",
        "real_only": True,
    },
}


def _score_real_only(mp4: Path, meta: Dict[str, Any], vis: Dict[str, Any], aud: Dict[str, Any]) -> Dict[str, Any]:
    """Pure objective signal scoring (no static engine-profile bonus) for A/B horse-racing."""
    dur = max(0.5, meta["duration"])
    d1 = round(min(20.0, (vis["hook_motion_0_3s"] / 15.0) * 14.0 + (vis["overall_motion"] / 12.0) * 6.0), 1)
    cut_density = vis["scene_cuts_detected"] / max(1.0, dur / 10.0)
    luma_pts = min(8.0, (vis["luminance_range"] / 90.0) * 8.0)
    sat_pts = min(5.0, (vis.get("color_saturation", 0.0) / 70.0) * 5.0)
    pace_pts = min(7.0, (cut_density / 2.0) * 7.0)
    d2 = round(min(20.0, luma_pts + sat_pts + pace_pts), 1)
    if 15 <= dur <= 55:
        dur_pts = 14.0
    elif 8 <= dur < 15 or 55 < dur <= 75:
        dur_pts = 10.0
    else:
        dur_pts = 6.0
    dyn_pts = min(6.0, (1.0 - min(1.0, vis["frozen_frame_ratio"])) * 6.0)
    d3 = round(min(20.0, dur_pts + dyn_pts), 1)
    sharp = vis.get("sharpness_score", 0.0)
    d4 = round(min(15.0, (sharp / 14.0) * 15.0), 1)
    if not meta.get("has_audio"):
        d5 = 2.0
    else:
        rms = aud["rms_db"]
        if -20.0 <= rms <= -11.0:
            loud_pts = 9.0
        elif -28.0 <= rms < -20.0 or -11.0 < rms <= -6.0:
            loud_pts = 6.0
        else:
            loud_pts = 3.0
        flow_pts = max(0.0, (1.0 - min(1.0, aud["silence_ratio"] * 1.5)) * 6.0)
        d5 = round(min(15.0, loud_pts + flow_pts), 1)
    spec_pts = 5.0 if ((meta["width"], meta["height"]) in ((1080, 1920), (1920, 1080)) and meta["fps"] >= 29.5) else 2.5
    cap_pts = min(5.0, (vis["caption_band_contrast"] / 45.0) * 5.0)
    d6 = round(min(10.0, spec_pts + cap_pts), 1)
    total = round(d1 + d2 + d3 + d4 + d5 + d6, 1)
    strengths = []
    weaknesses = []
    if d1 >= 14:
        strengths.append(f"前3秒动态抓人（Hook 运动={vis['hook_motion_0_3s']:.1f}）")
    else:
        weaknesses.append(f"前3秒动态偏弱（Hook 运动={vis['hook_motion_0_3s']:.1f}）")
    if d4 >= 10:
        strengths.append(f"画面清晰度高（锐度指标={sharp:.1f}）")
    else:
        weaknesses.append(f"画面偏柔或细节不足（锐度指标={sharp:.1f}）")
    if d2 >= 13:
        strengths.append(f"明暗与节奏感良好（亮度跨度={vis['luminance_range']:.0f}，切镜={vis['scene_cuts_detected']}）")
    else:
        weaknesses.append(f"视觉反差或切镜密度偏低（跨度={vis['luminance_range']:.0f}，切镜={vis['scene_cuts_detected']}）")
    if not meta.get("has_audio"):
        weaknesses.append("无音轨（建议开启配音或 BGM 混音）")
    elif d5 >= 11:
        strengths.append(f"音轨响度与紧凑度佳（RMS={aud['rms_db']}dB，静音占比={aud['silence_ratio']*100:.0f}%）")
    else:
        weaknesses.append(f"音轨偏轻或静音偏多（RMS={aud['rms_db']}dB，静音占比={aud['silence_ratio']*100:.0f}%）")
    if d6 >= 8:
        strengths.append("符合高清规格且字幕区对比度清晰")
    return {
        "profile": "real_auto",
        "label": "实测综合评分 (纯客观信号)",
        "file": str(mp4.relative_to(REPO)) if mp4.is_relative_to(REPO) else str(mp4),
        "duration_sec": round(meta["duration"], 2),
        "size_mb": meta["size_mb"],
        "total_score": total,
        "grade": "S" if total >= 88 else ("A" if total >= 76 else ("B+" if total >= 64 else "B")),
        "dimensions": {
            "hook_20": d1,
            "contrast_rhythm_20": d2,
            "pacing_fit_20": d3,
            "clarity_15": d4,
            "audio_flow_15": d5,
            "tech_safezone_10": d6,
        },
        "metrics": {**vis, **aud},
        "strengths": strengths,
        "weaknesses": weaknesses,
    }


def score_video(mp4: Path, profile_key: str) -> Dict[str, Any]:
    prof = ENGINE_PROFILES[profile_key]
    meta = probe_video(mp4)
    vis = analyze_visual_dynamics(mp4, meta["duration"])
    aud = (
        analyze_audio_rms(mp4)
        if meta.get("has_audio")
        else {"rms_db": -99.0, "peak_db": -99.0, "silence_ratio": 1.0}
    )
    if prof.get("real_only"):
        return _score_real_only(mp4, meta, vis, aud)

    # 1. Hook Stopping Power (20 pts)
    hook_motion_pts = min(9.0, (vis["hook_motion_0_3s"] / 14.0) * 9.0)
    hook_kinetic_pts = 6.0 if prof["has_kinetic_hook"] else 2.5
    hook_video_pts = 5.0 if prof["has_real_video"] else 2.5
    d1 = round(min(20.0, hook_motion_pts + hook_kinetic_pts + hook_video_pts), 1)

    # 2. Visual Contrast & Rhythm Variety (20 pts)
    luma_swing_pts = min(7.0, (vis["luminance_range"] / 115.0) * 7.0)
    fusion_pts = min(8.0, prof["archetype_fusion_count"] * 2.0)
    cut_density = vis["scene_cuts_detected"] / max(1.0, meta["duration"] / 10.0)
    pacing_pts = min(5.0, (cut_density / 1.8) * 5.0)
    # Mild penalty if video runs overly long (> 50s)
    dur_penalty = max(0.0, (meta["duration"] - 50.0) * 0.25)
    d2 = round(max(0.0, min(20.0, luma_swing_pts + fusion_pts + pacing_pts - dur_penalty)), 1)

    # 3. Information & Conversion Clarity (20 pts)
    d3 = 0.0
    d3 += 6.0 if prof["has_editorial_specs"] else 1.5
    d3 += 5.0 if prof["has_size_guide"] else 1.0
    d3 += 4.0 if prof["has_color_showcase"] else 0.0
    d3 += 2.5 if prof["has_trust_proof"] else 0.0
    d3 += 2.5 if prof["has_cta"] else 0.0
    d3 = round(min(20.0, d3), 1)

    # 4. Motion Craft & Anti-Template Quality (15 pts)
    d4 = 3.0  # base Remotion spring/transition craft
    d4 += 4.0 if prof["has_hand_drawn_svg"] else 0.0
    d4 += 4.0 if prof["has_lottie"] else 0.0
    d4 += 4.0 if prof["has_3d_stage"] else 0.0
    d4 = round(min(15.0, d4), 1)

    # 5. Audio & Caption Polish (15 pts)
    aud_loud_pts = 5.0 if -22.0 <= aud["rms_db"] <= -10.0 else 3.0
    aud_flow_pts = 4.0 if aud["silence_ratio"] < 0.08 else 2.5
    sfx_pts = 3.0 if prof["has_sfx"] else 0.0
    kar_pts = 3.0 if prof["has_karaoke"] else 0.0
    d5 = round(min(15.0, aud_loud_pts + aud_flow_pts + sfx_pts + kar_pts), 1)

    # 6. Platform Safe-Zone & Technical Polish (10 pts)
    res_pts = 4.0 if (meta["width"] == 1080 and meta["height"] == 1920 and meta["fps"] >= 29.5) else 2.0
    no_freeze_pts = 3.0 if vis["frozen_frame_ratio"] < 0.08 else 1.5
    contrast_pts = 2.0 if vis["caption_band_contrast"] >= 28.0 else 1.2
    pack_pts = 1.0 if prof["has_gif_and_cover"] else 0.0
    d6 = round(min(10.0, res_pts + no_freeze_pts + contrast_pts + pack_pts), 1)

    total = round(d1 + d2 + d3 + d4 + d5 + d6, 1)

    # Auto-generated critique notes
    strengths = []
    weaknesses = []
    if d1 >= 17:
        strengths.append("前3秒视觉冲击与动态抓人")
    else:
        weaknesses.append("前3秒钩子爆发力偏弱（缺少高能量动态开场/快切）")
    if d2 >= 16:
        strengths.append(f"明暗反差强（亮度跨度 {vis['luminance_range']:.0f}）且多视觉语法切换丰富")
    else:
        reason = "视觉骨架融合度偏低或时长偏长" if vis["luminance_range"] >= 110 else f"明暗反差与视觉切换偏弱（亮度跨度仅 {vis['luminance_range']:.0f}）"
        weaknesses.append(reason)
    if d3 >= 17:
        strengths.append("卖点参数、四色与双裤长尺码结构清晰，带货转化完整")
    else:
        weaknesses.append("缺少结构化参数卡片与明确尺码指引，转化说服力不足")
    if d4 >= 12:
        strengths.append("综合运用手绘路径/Lottie/3D 等高阶动效，无廉价模板感")
    else:
        weaknesses.append("高阶动效维度不够立体（可融合手绘标注 / Lottie / 3D 镜头）")

    return {
        "profile": profile_key,
        "label": prof["label"],
        "file": str(mp4.relative_to(REPO)) if mp4.is_relative_to(REPO) else str(mp4),
        "duration_sec": round(meta["duration"], 2),
        "size_mb": meta["size_mb"],
        "total_score": total,
        "grade": "S" if total >= 90 else ("A" if total >= 82 else ("B+" if total >= 74 else "B")),
        "dimensions": {
            "hook_20": d1,
            "contrast_rhythm_20": d2,
            "conversion_specs_20": d3,
            "motion_craft_15": d4,
            "audio_captions_15": d5,
            "tech_safezone_10": d6,
        },
        "metrics": {**vis, **aud},
        "strengths": strengths,
        "weaknesses": weaknesses,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--benchmark", action="store_true", help="Score all available benchmark videos")
    ap.add_argument("--video", type=str, help="Single MP4 path")
    ap.add_argument("--profile", type=str, choices=list(ENGINE_PROFILES.keys()))
    ap.add_argument("--json-out", type=str, help="Optional JSON report path")
    args = ap.parse_args()

    results = []
    if args.benchmark:
        candidates = [
            (REPO / "06_exports/batch_8_styles/01_warm_editorial.mp4", "v05_product_card"),
            (REPO / "06_exports/v06_archetypes/01_fast_cut_22s.mp4", "v06_fast_cut"),
            (REPO / "06_exports/v06_archetypes/02_native_ugc_40s.mp4", "v06_native_ugc"),
            (REPO / "06_exports/v06_archetypes/03_showcase_3d_31s.mp4", "v06_showcase_3d"),
            (REPO / "06_exports/v07_fusion/fusion_master_9x16.mp4", "v07_fusion_master"),
        ]
        for path, key in candidates:
            if path.exists():
                results.append(score_video(path, key))
    elif args.video and args.profile:
        results.append(score_video(Path(args.video), args.profile))
    else:
        ap.error("Specify --benchmark or (--video and --profile)")

    print("\n" + "=" * 96)
    print(f"{'版本 / 引擎':<40} {'时长':>6} {'Hook':>5} {'反差':>5} {'参数':>5} {'动效':>5} {'音字':>5} {'安全':>5} | {'总分':>6} {'评级':>4}")
    print("-" * 96)
    for r in results:
        d = r["dimensions"]
        print(
            f"{r['label']:<38} {r['duration_sec']:>5.1f}s "
            f"{d['hook_20']:>5.1f} {d['contrast_rhythm_20']:>5.1f} {d.get('conversion_specs_20', d.get('pacing_fit_20', 0)):>5.1f} "
            f"{d.get('motion_craft_15', d.get('clarity_15', 0)):>5.1f} {d.get('audio_captions_15', d.get('audio_flow_15', 0)):>5.1f} {d['tech_safezone_10']:>5.1f} | "
            f"{r['total_score']:>6.1f}   {r['grade']:<2}"
        )
    print("=" * 96)
    for r in results:
        print(f"\n▶ {r['label']}  [{r['total_score']}/100 · {r['grade']}]  (Luma跨度={r['metrics']['luminance_range']:.0f}, Hook动感={r['metrics']['hook_motion_0_3s']:.1f}, RMS={r['metrics']['rms_db']}dB)")
        if r["strengths"]:
            print("  ✅ 优势: " + "；".join(r["strengths"]))
        if r["weaknesses"]:
            print("  ⚠️ 短板: " + "；".join(r["weaknesses"]))

    if args.json_out:
        Path(args.json_out).write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
