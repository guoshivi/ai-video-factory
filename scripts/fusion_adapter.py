#!/usr/bin/env python3
"""
Builds dynamic `FusionMasterReel` (5-Act flagship e-commerce engine) inputProps
from any `autovvvideo` job or single video + copy lines, without touching repo files.
"""

from __future__ import annotations

import random
import subprocess
import wave
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

HOOK_MODULES = ("kinetic_slam", "split_compare", "magazine_flash", "editorial_banner")
PROOF_MODULES = ("chalk_circle", "loupe_magnifier", "radar_scan", "glass_spec_rows")
SPEC_MODULES = ("warm_lab_bars", "blueprint_tech", "editorial_bento", "polaroid_paper")
COLOR_MODULES = ("carousel_3d", "fan_wall_3d", "runway_strips_3d", "lookbook_2x2")
CTA_MODULES = ("glass_arrow_cta", "floating_review_cards", "countdown_poster_cta", "glass_outro_card")
TRANSITION_PACKS = ("editorial_wipe", "dynamic_flip", "clock_cinema")
ARCS = ("classic", "spec_first")

# Proven S-grade recipe (90.4/100 on real Buyin fashion showcase reels)
SGRADE_RECIPES: Dict[str, Dict[str, str]] = {
    "sgrade_obsidian_video": {
        "presetName": "黑金画册 S级高视频版",
        "arc": "spec_first",
        "hookModule": "magazine_flash",
        "proofModule": "radar_scan",
        "specModule": "polaroid_paper",
        "color3dModule": "lookbook_2x2",
        "ctaModule": "floating_review_cards",
        "accentKey": "obsidian_gold",
        "transitionPack": "dynamic_flip",
    },
}

_REQUIRED_SFX = (
    "audio_archetypes/sfx/sfx_kick.wav",
    "audio_archetypes/sfx/sfx_marker.wav",
    "audio_archetypes/sfx/sfx_shimmer.wav",
    "audio_product/sfx_shutter.wav",
    "audio_product/sfx_whoosh.wav",
)


def _write_stereo_wav(path: Path, mono: np.ndarray, sr: int = 48000) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(mono, -1.0, 1.0) * 32767.0).astype(np.int16)
    stereo = np.column_stack([pcm, pcm]).reshape(-1)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(stereo.tobytes())


def ensure_fusion_sfx(public_dir: Path, sr: int = 48000) -> List[str]:
    """Generate clean fallback SFX WAVs if gitignored files are missing on a fresh clone.

    Existing user-supplied WAVs are never overwritten.
    """
    created: List[str] = []
    rng = np.random.default_rng(2026)

    for rel in _REQUIRED_SFX:
        dst = public_dir / rel
        if dst.is_file() and dst.stat().st_size > 100:
            continue
        if rel.endswith("sfx_kick.wav"):
            t = np.linspace(0, 0.28, int(sr * 0.28), endpoint=False)
            freq = 140.0 * np.exp(-t * 14.0) + 42.0
            sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t * 11.0) * 0.72
        elif rel.endswith("sfx_marker.wav"):
            t = np.linspace(0, 0.42, int(sr * 0.42), endpoint=False)
            sig = (np.sin(2 * np.pi * 880 * t) * 0.5 + np.sin(2 * np.pi * 1320 * t) * 0.3) * np.exp(-t * 9.0) * 0.38
        elif rel.endswith("sfx_shimmer.wav"):
            t = np.linspace(0, 0.55, int(sr * 0.55), endpoint=False)
            env = np.sin(np.pi * t / 0.55) ** 1.4
            sig = (
                np.sin(2 * np.pi * 1760 * t)
                + 0.6 * np.sin(2 * np.pi * 2349 * t)
                + 0.4 * np.sin(2 * np.pi * 3136 * t)
            ) * env * 0.16
        elif rel.endswith("sfx_shutter.wav"):
            t = np.linspace(0, 0.20, int(sr * 0.20), endpoint=False)
            noise = rng.standard_normal(len(t)).astype(np.float32)
            env = np.exp(-t * 38.0) + 0.4 * np.exp(-((t - 0.045) ** 2) / 0.00018)
            sig = noise * env * 0.32
        else:  # sfx_whoosh.wav
            t = np.linspace(0, 0.45, int(sr * 0.45), endpoint=False)
            noise = rng.standard_normal(len(t)).astype(np.float32)
            kernel = np.hanning(31)
            kernel /= kernel.sum()
            smooth = np.convolve(noise, kernel, mode="same")
            env = np.sin(np.pi * t / 0.45) ** 1.8
            sig = smooth * env * 0.85
        _write_stereo_wav(dst, sig.astype(np.float32), sr=sr)
        created.append(rel)
    return created


def extract_frame(ffmpeg: str, video: Path, dst: Path, sec: float, env: Dict[str, str]) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            ffmpeg,
            "-y",
            "-ss",
            f"{max(0.0, sec):.3f}",
            "-i",
            str(video),
            "-frames:v",
            "1",
            "-q:v",
            "2",
            str(dst),
        ],
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        timeout=45,
        check=True,
    )


def pick_fusion_recipe(accent_key: str, seed_str: str = "") -> Dict[str, Any]:
    rng = random.Random(seed_str) if seed_str else random.Random()
    return {
        "presetId": "dynamic_bridge",
        "presetName": "联动旗舰随机版",
        "seed": rng.randint(100000, 999999),
        "arc": rng.choice(ARCS),
        "hookModule": rng.choice(HOOK_MODULES),
        "proofModule": rng.choice(PROOF_MODULES),
        "specModule": rng.choice(SPEC_MODULES),
        "color3dModule": rng.choice(COLOR_MODULES),
        "ctaModule": rng.choice(CTA_MODULES),
        "accentKey": accent_key,
        "transitionPack": rng.choice(TRANSITION_PACKS),
    }


def _karaoke_line(text: str, total_frames: int) -> List[Dict[str, Any]]:
    clean = (text or "").strip() or "实拍好物精选推荐"
    mid = max(1, len(clean) // 2)
    w1, w2 = clean[:mid], clean[mid:]
    f_mid = max(2, total_frames // 2)
    return [
        {
            "text": clean,
            "startFrame": 1,
            "endFrame": max(3, total_frames - 2),
            "words": [
                {"word": w1, "startFrame": 1, "endFrame": f_mid},
                {"word": w2 or clean, "startFrame": f_mid, "endFrame": max(3, total_frames - 2)},
            ],
        }
    ]


def build_fusion_props(
    title: str,
    brand_tag: str,
    lines: List[str],
    rel_video_files: List[str],
    rel_audio_files: List[str],
    rel_images: List[str],
    durations_sec: List[float],
    rel_bgm: str,
    accent_key: str,
    transition_frames: int = 8,
    fps: int = 30,
    width: int = 1080,
    height: int = 1920,
    seed_str: str = "",
) -> Dict[str, Any]:
    """Assemble exact `FusionMasterReel` props (config + timeline + recipe)."""
    def _pick(lst: List[str], idx: int, default: str = "") -> str:
        return lst[idx % len(lst)] if lst else default

    def _line(idx: int, fallback: str) -> str:
        if idx < len(lines) and (lines[idx] or "").strip():
            return lines[idx].strip()
        return fallback

    def _dur_frames(idx: int) -> int:
        d = durations_sec[idx] if idx < len(durations_sec) else 4.0
        return max(75, int(round(max(2.5, d) * fps)))

    prod_name = (title or _line(0, "精选好物实拍")).strip()[:20]
    img0 = _pick(rel_images, 0)
    img1 = _pick(rel_images, 1, img0)
    img2 = _pick(rel_images, 2, img0)
    img3 = _pick(rel_images, 3, img1)

    v0 = _pick(rel_video_files, 0)
    v1 = _pick(rel_video_files, 1, v0)
    v2 = _pick(rel_video_files, 2, v0)
    v_outro = rel_video_files[-1] if len(rel_video_files) >= 4 else v2

    config: Dict[str, Any] = {
        "projectId": "bridge-fusion",
        "productName": prod_name,
        "videoFile": v0,
        "fleeceImage": img1,
        "waistImage": img2,
        "colors": [
            {"name": "主推款", "image": img0, "swatch": "#C85A32"},
            {"name": "经典款", "image": img1, "swatch": "#F3EDE2"},
            {"name": "百搭款", "image": img2, "swatch": "#5B7C99"},
            {"name": "升级款", "image": img3, "swatch": "#8B5E3C"},
        ],
        "beats": [
            {
                "id": "F01",
                "kind": "fastcut_hook",
                "videoFile": v0,
                "videoStartSec": 0,
                "videoFile2": v1,
                "videoStartSec2": 0,
                "playbackRate": 1.04,
                "eyebrow": f"{brand_tag} · 实拍测评",
                "topTag": f"{brand_tag} · LOOKBOOK",
                "painBadge": "实拍直出 · 拒绝滤镜",
                "bigWordTop": prod_name[:8],
                "bigWordMain": prod_name[8:16] or "质感一目了然!",
                "subline": _line(0, "真实上镜细节，一眼就心动"),
                "accentColor": "#FFE033",
            },
            {
                "id": "F02",
                "kind": "ugc_fleece_proof",
                "videoFile": v1,
                "videoStartSec": 0,
                "playbackRate": 0.72,
                "proofBadge": "细节实拍 · 放大看质感",
                "macroLabel": "2.0× 细节实测",
                "circle": {"cx": 540, "cy": 960, "rx": 285, "ry": 215},
                "label": "核心细节",
                "sub": _line(1, "近景实拍 · 品质经得起看"),
                "labelX": 350,
                "labelY": 310,
                "arrowToX": 540,
                "arrowToY": 745,
                "proofRows": [
                    {"k": "外观质感", "v": "实拍还原 · 细节清晰"},
                    {"k": "核心卖点", "v": _line(1, "上镜效果出众 · 实用百搭")[:16]},
                    {"k": "品质把控", "v": "精选好料 · 经久耐用"},
                ],
                "scanTicks": [
                    {"k": "实拍度", "v": "100% 原相机直出"},
                    {"k": "细节分", "v": "做工扎实不凑合"},
                    {"k": "适配度", "v": "日常高频场景通吃"},
                ],
            },
            {
                "id": "F03",
                "kind": "editorial_specs",
                "issueTag": f"{brand_tag} · 核心亮点",
                "badge": "实测推荐",
                "headlineLine1": _line(2, "亮点一次看明白")[:10],
                "headlineLine2": _line(2, "省心更好用")[10:20] or "细节全到位",
                "photoMain": img2,
                "photoInset": img1,
                "insetCaption": "近景实拍细节",
                "barsTitle": "综合实测表现",
                "heroStat": "TOP",
                "heroTitle": prod_name,
                "heroSub": _line(2, "颜值与实用兼顾 · 入手不踩雷"),
                "figALabel": "FIG.A · 核心外观",
                "figBLabel": "FIG.B · 细节实测",
                "polaroidCaption": "FIG.01 · REAL LOOK",
                "polaroidRightTag": "REAL REVIEW",
                "polaroidSummaryTitle": "实测核心优势",
                "polaroidSummaryText": "质感在线 · 细节到位 · 高性价比",
                "fabricBars": [
                    {"label": "外观质感", "pct": 95, "desc": "上镜高清 · 实拍耐看", "color": "#262320"},
                    {"label": "实用程度", "pct": 92, "desc": "高频场景 · 轻松驾驭", "color": "#A36B42"},
                    {"label": "性价比", "pct": 90, "desc": "品质在线 · 闭眼入", "color": "#C98D3C"},
                ],
                "gauges": [
                    {"pct": 95, "num": "95%", "title": "质感表现", "sub": "实拍还原", "ringColor": "#C85A32"},
                    {"pct": 92, "num": "92%", "title": "实用评分", "sub": "场景百搭", "ringColor": "#0284C7"},
                    {"pct": 90, "num": "90%", "title": "口碑指数", "sub": "复购友好", "ringColor": "#0F766E"},
                ],
                "polaroidCards": [
                    {"tag": "实拍还原", "desc": "拒绝过度滤镜，所见即所得"},
                    {"tag": "细节扎实", "desc": "近景放大看依然干净利落"},
                    {"tag": "百搭耐看", "desc": "日常高频使用无压力"},
                ],
                "fitPills": ["实拍直出", "细节扎实", "闭眼不踩雷"],
            },
            {
                "id": "F04",
                "kind": "gallery_3d_size",
                "eyebrow": f"{brand_tag} · 多维实拍展示",
                "title": _line(3, "360° 展示 · 多场景适配"),
                "objectPositions": ["center 45%", "center 40%", "center 40%", "center 45%"],
                "rulerTitle": "场景与规格参考",
                "rulerSub": "多款多色可选",
                "rulerLeft": "主推款 · 经典百搭",
                "rulerRight": "升级款 · 细节更丰富",
                "sizeGuide": [
                    {"range": "日常入门", "pick": "主推款 / 经典款"},
                    {"range": "品质升级", "pick": "百搭款 / 升级款"},
                ],
            },
            {
                "id": "F05",
                "kind": "hybrid_trust_cta",
                "videoFile": v_outro,
                "videoStartSec": 0,
                "playbackRate": 0.96,
                "trustTitle": "真实口碑 · 综合要点",
                "trustSub": f"{brand_tag} · 值得反复看",
                "outroEyebrow": f"{brand_tag} · 精选推荐",
                "outroLine1": prod_name,
                "outroLine2": _line(4, "点击左下角了解更多"),
                "posterEyebrow": f"{brand_tag} · 好物清单",
                "posterHeadline": _line(4, "心动不如行动 · 赶紧入手"),
                "reviewsHeaderLeft": "核心反馈",
                "reviewsHeaderHighlight": "口碑在线",
                "perks": ["实拍直出", "质感在线", "高性价比"],
                "ctaText": "点左下角查看详情",
                "reviews": [
                    {"user": "质感反馈", "quote": "和实拍完全一致，细节很扎实", "x": 56, "y": 210, "rot": -1.5},
                    {"user": "使用体验", "quote": "日常很好搭，出镜效果很高级", "x": 140, "y": 415, "rot": 1.4},
                    {"user": "入手建议", "quote": "性价比很高，早买早享受", "x": 68, "y": 620, "rot": -1.2},
                ],
            },
        ],
    }

    tf = max(0, min(16, int(transition_frames)))
    beats_tl: List[Dict[str, Any]] = []
    cursor = 0
    for i in range(5):
        df = _dur_frames(i)
        txt = _line(i, config["beats"][i].get("subline") or prod_name)
        aud = rel_audio_files[i] if i < len(rel_audio_files) else ""
        beats_tl.append({
            "id": f"F0{i + 1}",
            "audioFile": aud,
            "effectiveStartFrame": cursor,
            "voiceDurSec": round(df / float(fps), 4),
            "durationSec": round(df / float(fps), 4),
            "durationInFrames": df,
            "karaoke": _karaoke_line(txt, df),
        })
        cursor += df - (tf if i < 4 else 0)

    timeline = {
        "fps": fps,
        "width": width,
        "height": height,
        "transitionFrames": tf,
        "totalFrames": max(1, cursor),
        "totalSec": round(max(1, cursor) / float(fps), 3),
        "bgmFile": rel_bgm,
        "beats": beats_tl,
    }

    recipe = pick_fusion_recipe(accent_key, seed_str=seed_str)
    return {"config": config, "timeline": timeline, "recipe": recipe}
