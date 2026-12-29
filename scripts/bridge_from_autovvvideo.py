#!/usr/bin/env python3
"""
Cross-platform bridge between `autovvvideo` and `ai-video-factory`.

Can be run in two modes:
  1) Called by `autovvvideo` post-render with `--job-dir <data/jobs/<id>>`
  2) Run standalone against a running `autovvvideo` API:
     python scripts/bridge_from_autovvvideo.py --api http://192.168.31.79:8765 --job-id <id> --product-id <pid> --score

Feature flags mirror the UI checkboxes (each works independently):
  --remotion     Render SentenceReel via Remotion 4 (reuses autovvvideo clips & Vox/Doubao WAVs)
  --cover-3x4    Render 1242x1660 SentenceCover3x4 PNG
  --ducking      Apply voice-envelope sidechain ducking to BGM when building Remotion audio
  --score        Run 6-dimension 100-pt commercial scorer (score_video.py)
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import random
import re
import shutil
import subprocess
import sys
import urllib.request
import uuid
import wave
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent
STUDIO_DIR = REPO_ROOT / "remotion-studio"
PUBLIC_DIR = STUDIO_DIR / "public"
SCORE_SCRIPT = STUDIO_DIR / "scripts" / "score_video.py"
DEFAULT_OUT = REPO_ROOT / "06_exports" / "bridge"

SR_OUT = 48000
FPS_DEFAULT = 30
TRANSITION_FRAMES = 8

STYLE_CHOICES = (
    "editorial",
    "vogue_split",
    "gallery_white",
    "noir_cinema",
    "fast_cut",
    "flash_impact",
    "punch_banner",
    "beat_zoom",
    "kinetic",
    "cyber_hud",
    "blueprint_grid",
    "prism_wipe",
    "ugc_polaroid",
    "diary_note",
    "warm_cafe",
    "soft_glass",
    "luxury_gold",
    "bento_spec",
    "sticker_pop",
    "price_tag",
)
ACCENT_CHOICES = (
    "champagne_gold",
    "warm_terracotta",
    "nordic_cobalt",
    "crimson_vogue",
    "mint_studio",
    "obsidian_gold",
    "cream_latte",
    "matcha_zen",
    "sakura_blush",
    "electric_yellow",
    "sunset_coral",
    "deep_burgundy",
    "lavender_mist",
    "arctic_ice",
    "forest_pine",
    "cyber_neon",
    "amber_honey",
    "indigo_denim",
    "mocha_velvet",
    "promo_scarlet",
)


def _env_with_tools(ffmpeg_dir: Optional[str]) -> Dict[str, str]:
    env = dict(os.environ)
    env.setdefault("PYTHONIOENCODING", "utf-8")
    if ffmpeg_dir:
        d = str(Path(ffmpeg_dir).resolve())
        env["PATH"] = d + os.pathsep + env.get("PATH", "")
    return env


def _find_tool(name: str, ffmpeg_dir: Optional[str]) -> str:
    if ffmpeg_dir:
        base = Path(ffmpeg_dir)
        for cand in (base / name, base / f"{name}.exe"):
            if cand.is_file():
                return str(cand)
    found = shutil.which(name) or shutil.which(f"{name}.exe") or shutil.which(f"{name}.cmd")
    return found or name


def _find_npx() -> str:
    for cand in ("npx.cmd", "npx"):
        found = shutil.which(cand)
        if found:
            return found
    return "npx"


def _run(cmd: List[str], cwd: Optional[Path] = None, env: Optional[Dict[str, str]] = None, timeout: int = 900) -> str:
    res = subprocess.run(
        [str(x) for x in cmd],
        cwd=str(cwd) if cwd else None,
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=timeout,
    )
    if res.returncode != 0:
        tail = (res.stderr or res.stdout or "")[-1200:]
        raise RuntimeError(f"Command failed ({res.returncode}): {' '.join(map(str, cmd[:6]))}\n{tail}")
    return res.stdout


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _probe_duration(ffprobe: str, path: Path, env: Dict[str, str]) -> float:
    out = _run(
        [
            ffprobe,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        env=env,
        timeout=30,
    ).strip()
    return max(0.0, float(out))


def _read_wav_mono_float(path: Path) -> Tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    if sw == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sw == 4:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    else:
        raise ValueError(f"Unsupported WAV sample width: {sw}")
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return data, sr


def _write_wav_stereo_48k(path: Path, mono_or_stereo: np.ndarray, sr: int = SR_OUT) -> None:
    arr = np.asarray(mono_or_stereo, dtype=np.float32)
    if arr.ndim == 1:
        arr = np.stack([arr, arr], axis=1)
    arr = np.clip(arr, -0.96, 0.96)
    pcm = (arr * 32767.0).astype(np.int16)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def sidechain_duck(voice_48k: np.ndarray, bgm_48k: np.ndarray, sr: int = SR_OUT, floor: float = 0.28) -> np.ndarray:
    """Smooth voice-envelope sidechain ducking for BGM (pure NumPy)."""
    n = len(bgm_48k)
    if n == 0:
        return bgm_48k
    v = np.zeros(n, dtype=np.float32)
    copy_n = min(n, len(voice_48k))
    v[:copy_n] = np.abs(voice_48k[:copy_n])

    # RMS window ~60ms
    win = max(1, int(sr * 0.06))
    kernel = np.ones(win, dtype=np.float32) / win
    env = np.sqrt(np.convolve(v * v, kernel, mode="same") + 1e-12)

    # Normalize speech activity into [0, 1]
    thresh = 0.025
    active = np.clip((env - thresh) / 0.10, 0.0, 1.0)

    # Smooth release so BGM doesn't pump harshly (~220ms)
    rel_win = max(1, int(sr * 0.22))
    rel_k = np.hanning(rel_win * 2 + 1).astype(np.float32)
    rel_k /= rel_k.sum()
    smooth_active = np.convolve(active, rel_k, mode="same")
    gain = 1.0 - (1.0 - floor) * np.clip(smooth_active, 0.0, 1.0)
    if bgm_48k.ndim == 2:
        return bgm_48k * gain[:, None]
    return bgm_48k * gain


def _build_karaoke_chunks(text: str, duration_frames: int) -> List[Dict[str, Any]]:
    """Distribute sentence text into evenly-paced karaoke word/phrase spans."""
    clean = (text or "").strip()
    if not clean:
        return []
    # Split on punctuation / spaces first; keep chunks punchy (2-6 chars for CJK)
    parts = [p.strip() for p in re.split(r"([，。！？；、,.!?;:\s]+)", clean) if p.strip()]
    tokens: List[str] = []
    for p in parts:
        if re.fullmatch(r"[，。！？；、,.!?;:\s]+", p):
            if tokens:
                tokens[-1] += p.strip()
            continue
        if len(p) <= 5 or re.fullmatch(r"[A-Za-z0-9\-_%+./]+", p):
            tokens.append(p)
        else:
            step = 4
            for i in range(0, len(p), step):
                tokens.append(p[i : i + step])
    if not tokens:
        return []
    usable = max(1, duration_frames - 4)
    weights = [max(1, len(re.sub(r"[，。！？；、,.!?;:\s]", "", t))) for t in tokens]
    total_w = sum(weights)
    cursor = 1
    out: List[Dict[str, Any]] = []
    for idx, (tok, w) in enumerate(zip(tokens, weights)):
        span = max(2, int(round(usable * w / total_w)))
        end = min(duration_frames, cursor + span) if idx < len(tokens) - 1 else duration_frames
        if end <= cursor:
            end = cursor + 1
        out.append({"word": tok, "startFrame": cursor, "endFrame": end})
        cursor = end
    return out


def _resample_wav_to_48k(ffmpeg: str, src: Path, dst: Path, env: Dict[str, str]) -> float:
    dst.parent.mkdir(parents=True, exist_ok=True)
    _run(
        [
            ffmpeg,
            "-y",
            "-i",
            str(src),
            "-ar",
            str(SR_OUT),
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(dst),
        ],
        env=env,
        timeout=60,
    )
    mono, sr = _read_wav_mono_float(dst)
    return len(mono) / float(sr)


def _stage_clip_segment(
    ffmpeg: str,
    src_video: Path,
    dst_video: Path,
    start_sec: float,
    duration_sec: float,
    width: int,
    height: int,
    env: Dict[str, str],
) -> None:
    dst_video.parent.mkdir(parents=True, exist_ok=True)
    dur = max(0.5, duration_sec + 0.5)
    vf = f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height},fps={FPS_DEFAULT},format=yuv420p"
    _run(
        [
            ffmpeg,
            "-y",
            "-ss",
            f"{max(0.0, start_sec):.3f}",
            "-t",
            f"{dur:.3f}",
            "-i",
            str(src_video),
            "-an",
            "-vf",
            vf,
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "19",
            "-g",
            "15",
            "-movflags",
            "+faststart",
            str(dst_video),
        ],
        env=env,
        timeout=180,
    )


def _extract_hero_frame(ffmpeg: str, src_video: Path, dst_jpg: Path, at_sec: float, env: Dict[str, str]) -> None:
    dst_jpg.parent.mkdir(parents=True, exist_ok=True)
    _run(
        [
            ffmpeg,
            "-y",
            "-ss",
            f"{max(0.0, at_sec):.3f}",
            "-i",
            str(src_video),
            "-frames:v",
            "1",
            "-q:v",
            "2",
            str(dst_jpg),
        ],
        env=env,
        timeout=60,
    )


def _load_job_from_dir(job_dir: Path) -> Tuple[Dict[str, Any], Dict[str, Any], Optional[Path]]:
    snap_path = job_dir / "factory" / "bridge_input.json"
    inp_path = job_dir / "input.json"
    rep_path = job_dir / "report.json"
    if snap_path.is_file():
        job_input = json.loads(snap_path.read_text(encoding="utf-8"))
    elif inp_path.is_file():
        job_input = json.loads(inp_path.read_text(encoding="utf-8"))
    else:
        raise FileNotFoundError(f"input.json not found in {job_dir}")
    report = json.loads(rep_path.read_text(encoding="utf-8")) if rep_path.is_file() else {}
    final_mp4 = job_dir / "final.mp4"
    if not final_mp4.is_file():
        cands = sorted(job_dir.glob("*.mp4"))
        final_mp4 = cands[0] if cands else None
    return job_input, report, final_mp4


def _load_job_from_api(api_base: str, job_id: str, product_id: str, out_dir: Path) -> Tuple[Dict[str, Any], Dict[str, Any], Optional[Path]]:
    base = api_base.rstrip("/")
    rep_url = f"{base}/api/reports/{job_id}?product_id={product_id}"
    with urllib.request.urlopen(rep_url, timeout=15) as r:
        report = json.loads(r.read().decode("utf-8"))
    res_url = f"{base}/api/results/{job_id}?product_id={product_id}"
    out_dir.mkdir(parents=True, exist_ok=True)
    mp4 = out_dir / f"source_{job_id[:8]}.mp4"
    with urllib.request.urlopen(res_url, timeout=60) as r, mp4.open("wb") as f:
        shutil.copyfileobj(r, f)
    # Synthesize minimal job_input from report timeline
    lines = [str(seg.get("text") or "").strip() for seg in (report.get("timeline") or [])]
    return {"lines": lines, "settings": {"width": 1080, "height": 1920}}, report, mp4


def _split_headline(title: str) -> Tuple[str, str]:
    clean = (title or "").strip().replace("\n", " ")
    if not clean:
        return "一眼心动的质感", "看完直接抄作业"
    if len(clean) <= 8:
        return clean, "实拍细节看这里"
    mid = min(8, len(clean) // 2)
    return clean[:mid], clean[mid : mid + 9]


def main() -> int:
    ap = argparse.ArgumentParser(description="Bridge autovvvideo outputs into ai-video-factory")
    ap.add_argument("--job-dir", type=str, help="Path to autovvvideo job directory (contains input.json, report.json, final.mp4)")
    ap.add_argument("--api", type=str, help="Standalone mode: running autovvvideo base URL (e.g. http://192.168.31.79:8765)")
    ap.add_argument("--job-id", type=str, help="Job ID (used with --api)")
    ap.add_argument("--product-id", type=str, help="Product ID (used with --api)")
    ap.add_argument("--video", type=str, help="Optional explicit MP4 override for cover/scoring")
    ap.add_argument("--title", type=str, default="", help="Optional product/video title")
    ap.add_argument("--brand-tag", type=str, default="实拍精选", help="Top masthead tag")
    ap.add_argument("--out-dir", type=str, default=str(DEFAULT_OUT), help="Output directory")
    ap.add_argument("--ffmpeg-dir", type=str, default="", help="Directory containing ffmpeg/ffprobe")
    ap.add_argument("--template", choices=("sentence", "fusion"), default="sentence", help="sentence (20 N-sentence styles) or fusion (5-act 3D flagship)")
    ap.add_argument("--style", choices=("auto",) + STYLE_CHOICES, default="editorial")
    ap.add_argument("--accent", choices=("auto",) + ACCENT_CHOICES, default="champagne_gold")
    ap.add_argument("--transition-frames", type=int, default=TRANSITION_FRAMES, help="Transition duration in frames (0-18)")
    ap.add_argument("--ducking-floor", type=float, default=0.28, help="BGM floor gain during speech (0.05-0.90)")
    ap.add_argument("--seed", type=str, default="", help="Optional deterministic random seed when style/accent is auto")
    ap.add_argument("--remotion", action="store_true", help="Render SentenceReel MP4 via Remotion 4")
    ap.add_argument("--cover-3x4", action="store_true", help="Render 1242x1660 SentenceCover3x4 PNG")
    ap.add_argument("--ducking", action="store_true", help="Sidechain-duck BGM against voice envelope")
    ap.add_argument("--score", action="store_true", help="Run 6-dimension 100-pt commercial scorer")
    ap.add_argument("--trim-silence", action="store_true", help="Auto-trim dead air/long pauses before rendering")
    ap.add_argument("--smart-shots", action="store_true", help="Score best shot segments into top_shots.json")
    ap.add_argument("--jianying-draft", action="store_true", help="Export Jianying handoff pack (jy14-headless-plan/v1 + SRT)")
    ap.add_argument("--keep-stage", action="store_true", help="Keep staged files under remotion-studio/public/bridge/")
    ap.add_argument("--concurrency", type=int, default=4)
    ap.add_argument("--timeout", type=int, default=900)
    args = ap.parse_args()

    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    env = _env_with_tools(args.ffmpeg_dir or None)
    ffmpeg = _find_tool("ffmpeg", args.ffmpeg_dir or None)
    ffprobe = _find_tool("ffprobe", args.ffmpeg_dir or None)
    npx = _find_npx()

    rng = random.Random(args.seed) if args.seed else random.Random()
    chosen_style = rng.choice(STYLE_CHOICES) if args.style == "auto" else args.style
    chosen_accent = rng.choice(ACCENT_CHOICES) if args.accent == "auto" else args.accent
    transition_frames = max(0, min(18, int(args.transition_frames)))
    ducking_floor = max(0.05, min(0.90, float(args.ducking_floor)))

    result: Dict[str, Any] = {
        "ok": True,
        "template": args.template,
        "style": chosen_style,
        "accent": chosen_accent,
        "requested_style": args.style,
        "requested_accent": args.accent,
        "transition_frames": transition_frames,
        "ducking_floor": ducking_floor,
        "flags": {
            "remotion": bool(args.remotion),
            "cover_3x4": bool(args.cover_3x4),
            "ducking": bool(args.ducking),
            "score": bool(args.score),
            "trim_silence": bool(args.trim_silence),
            "smart_shots": bool(args.smart_shots),
            "jianying_draft": bool(args.jianying_draft),
        },
        "outputs": {},
        "errors": {},
    }

    job_dir = Path(args.job_dir).resolve() if args.job_dir else None
    if job_dir:
        job_input, report, final_mp4 = _load_job_from_dir(job_dir)
    elif args.api and args.job_id and args.product_id:
        job_input, report, final_mp4 = _load_job_from_api(args.api, args.job_id, args.product_id, out_dir)
    elif args.video:
        job_input, report, final_mp4 = {"lines": [], "settings": {"width": 1080, "height": 1920}}, {}, Path(args.video).resolve()
    else:
        ap.error("Provide --job-dir, or (--api + --job-id + --product-id), or --video")

    if args.video:
        final_mp4 = Path(args.video).resolve()

    settings = job_input.get("settings") or {}
    lines: List[str] = list(job_input.get("lines") or [])
    timeline: List[Dict[str, Any]] = list(report.get("timeline") or [])
    highlights_all: List[Any] = list(job_input.get("highlights") or [])
    title = (args.title or job_input.get("product_name") or (lines[0][:14] if lines else "")).strip()

    width = int(settings.get("width") or 1080)
    height = int(settings.get("height") or 1920)
    tag = uuid.uuid4().hex[:10]
    stage_dir = PUBLIC_DIR / "bridge" / tag
    rel_prefix = f"bridge/{tag}"

    try:
        # 0) Optional zero-dependency preprocessing (trim silence / smart shot picker)
        if (args.trim_silence or args.smart_shots) and final_mp4 and final_mp4.is_file():
            sys.path.insert(0, str(REPO_ROOT / "scripts"))
            import preprocess_tools as _pt

            if args.trim_silence:
                try:
                    trimmed_mp4 = out_dir / "trimmed_input.mp4"
                    t_info = _pt.trim_silence(final_mp4, trimmed_mp4, ffmpeg_dir=args.ffmpeg_dir or "")
                    result["outputs"]["trim_silence"] = {"path": str(trimmed_mp4), **t_info}
                    if t_info.get("trimmed") and trimmed_mp4.is_file():
                        final_mp4 = trimmed_mp4
                except Exception as e:
                    result["errors"]["trim_silence"] = str(e)

            if args.smart_shots:
                try:
                    shots_info = _pt.smart_shots(final_mp4, top_n=6, ffmpeg_dir=args.ffmpeg_dir or "")
                    shots_json = out_dir / "top_shots.json"
                    shots_json.write_text(json.dumps(shots_info, ensure_ascii=False, indent=2), encoding="utf-8")
                    result["outputs"]["smart_shots"] = {"path": str(shots_json), "shot_count": len(shots_info.get("shots") or [])}
                except Exception as e:
                    result["errors"]["smart_shots"] = str(e)

        # 1) Render Remotion SentenceReel
        remotion_mp4: Optional[Path] = None
        if args.remotion:
            try:
                stage_dir.mkdir(parents=True, exist_ok=True)
                beats: List[Dict[str, Any]] = []
                voice_concat: List[np.ndarray] = []

                count = max(len(timeline), len(lines))
                if count == 0 and final_mp4 and final_mp4.is_file():
                    dur = _probe_duration(ffprobe, final_mp4, env)
                    clip_dst = stage_dir / "clip_000.mp4"
                    _stage_clip_segment(ffmpeg, final_mp4, clip_dst, 0.0, dur, width, height, env)
                    beats.append({
                        "id": "S01",
                        "videoFile": f"{rel_prefix}/clip_000.mp4",
                        "startSec": 0,
                        "playbackRate": 1,
                        "durationInFrames": max(30, int(round(dur * FPS_DEFAULT))),
                        "text": title or "",
                        "highlights": [],
                        "tag": "01 / 01",
                    })
                else:
                    for i in range(len(timeline) if timeline else len(lines)):
                        tl = timeline[i] if i < len(timeline) else {}
                        line = lines[i] if i < len(lines) else str(tl.get("text") or "")
                        start_s = float(tl.get("start") or 0.0)
                        end_s = float(tl.get("end") or (start_s + 3.0))
                        dur_s = max(0.8, end_s - start_s)
                        frames = max(24, int(round(dur_s * FPS_DEFAULT)))

                        # Prefer cutting directly from original source clip (clean, no baked FFmpeg subtitles)
                        sources = tl.get("sources") or []
                        src0 = sources[0] if sources and isinstance(sources[0], dict) else {}
                        clip_src_raw = src0.get("path") or tl.get("source") or tl.get("file") or tl.get("path")
                        clip_src = Path(clip_src_raw) if clip_src_raw else None
                        clip_start = float(src0.get("start") if src0.get("start") is not None else (tl.get("clip_start") or tl.get("in") or 0.0))
                        if (not clip_src or not clip_src.is_file()) and final_mp4 and final_mp4.is_file():
                            clip_src = final_mp4
                            clip_start = start_s

                        rel_video = ""
                        if clip_src and clip_src.is_file():
                            clip_dst = stage_dir / f"clip_{i:03d}.mp4"
                            _stage_clip_segment(ffmpeg, clip_src, clip_dst, clip_start, dur_s, width, height, env)
                            rel_video = f"{rel_prefix}/clip_{i:03d}.mp4"

                        # Reuse autovvvideo's Vox/Doubao voice WAV from job_input['voices'], voice-result.json, or known filenames
                        rel_audio = ""
                        if job_dir and settings.get("voice"):
                            cands: List[Path] = []
                            voices_list = list(job_input.get("voices") or [])
                            if not voices_list:
                                vr = job_dir / "voice-result.json"
                                if vr.is_file():
                                    try:
                                        voices_list = list((json.loads(vr.read_text(encoding="utf-8")) or {}).get("voices") or [])
                                    except Exception:
                                        voices_list = []
                            if i < len(voices_list):
                                v_entry = voices_list[i]
                                v_raw = v_entry.get("path") or v_entry.get("wav") or v_entry.get("file") if isinstance(v_entry, dict) else (v_entry if isinstance(v_entry, str) else "")
                                if v_raw:
                                    vp = Path(v_raw)
                                    cands.append(vp if vp.is_absolute() else (job_dir / vp))
                            cands.extend([
                                job_dir / f"voice_{i:03d}.wav",
                                job_dir / "voice" / f"line_{i:03d}.wav",
                                job_dir / f"line_{i:03d}.wav",
                            ])
                            for cand in cands:
                                if cand.is_file():
                                    aud_dst = stage_dir / f"voice_{i:03d}.wav"
                                    _resample_wav_to_48k(ffmpeg, cand, aud_dst, env)
                                    rel_audio = f"{rel_prefix}/voice_{i:03d}.wav"
                                    mono, _ = _read_wav_mono_float(aud_dst)
                                    voice_concat.append(mono)
                                    # Pad gap to match beat duration
                                    target_len = int(round(dur_s * SR_OUT))
                                    if len(mono) < target_len:
                                        voice_concat.append(np.zeros(target_len - len(mono), dtype=np.float32))
                                    break

                        raw_hl = highlights_all[i] if i < len(highlights_all) else []
                        hl_words: List[str] = []
                        if isinstance(raw_hl, list):
                            for item in raw_hl:
                                if isinstance(item, str) and item.strip():
                                    hl_words.append(item.strip())
                                elif isinstance(item, dict) and item.get("text"):
                                    hl_words.append(str(item["text"]).strip())

                        beats.append({
                            "id": f"S{i + 1:02d}",
                            "videoFile": rel_video,
                            "startSec": 0,
                            "playbackRate": 1,
                            "audioFile": rel_audio or None,
                            "durationInFrames": frames,
                            "text": line,
                            "highlights": hl_words,
                            "karaoke": _build_karaoke_chunks(line, frames),
                            "tag": f"{i + 1:02d} / {max(len(timeline), len(lines)):02d}",
                        })

                # Stage optional BGM (with sidechain ducking when --ducking is checked)
                rel_bgm = ""
                bgm_path_raw = settings.get("bgm_path")
                if bgm_path_raw and settings.get("bgm") and Path(bgm_path_raw).is_file():
                    bgm_raw = stage_dir / "bgm_raw.wav"
                    total_frames = sum(
                        b["durationInFrames"] - (min(transition_frames, b["durationInFrames"] // 3) if idx < len(beats) - 1 else 0)
                        for idx, b in enumerate(beats)
                    )
                    total_sec = max(1.0, total_frames / float(FPS_DEFAULT))
                    bgm_vol = max(0.0, min(1.0, float(settings.get("bgm_volume", 0.20))))
                    _run(
                        [
                            ffmpeg,
                            "-y",
                            "-stream_loop",
                            "-1",
                            "-i",
                            str(bgm_path_raw),
                            "-t",
                            f"{total_sec:.3f}",
                            "-ar",
                            str(SR_OUT),
                            "-ac",
                            "2",
                            "-af",
                            f"volume={bgm_vol:.3f}",
                            str(bgm_raw),
                        ],
                        env=env,
                        timeout=60,
                    )
                    if args.ducking and voice_concat:
                        with wave.open(str(bgm_raw), "rb") as wf:
                            raw_b = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
                            bgm_st = raw_b.reshape(-1, 2)
                        voice_full = np.concatenate(voice_concat)
                        ducked = sidechain_duck(voice_full, bgm_st, sr=SR_OUT, floor=ducking_floor)
                        bgm_final = stage_dir / "bgm_ducked.wav"
                        _write_wav_stereo_48k(bgm_final, ducked, sr=SR_OUT)
                        rel_bgm = f"{rel_prefix}/bgm_ducked.wav"
                    else:
                        rel_bgm = f"{rel_prefix}/bgm_raw.wav"

                if args.template == "fusion":
                    sys.path.insert(0, str(REPO_ROOT / "scripts"))
                    import fusion_adapter as _fa

                    sfx_created = _fa.ensure_fusion_sfx(PUBLIC_DIR)
                    if sfx_created:
                        print(f"[fusion] auto-generated fallback SFX: {sfx_created}", file=sys.stderr, flush=True)

                    rel_imgs: List[str] = []
                    base_vid = final_mp4 if (final_mp4 and final_mp4.is_file()) else None
                    if base_vid:
                        vdur = max(1.0, _probe_duration(ffprobe, base_vid, env))
                        for k, frac in enumerate((0.12, 0.35, 0.62, 0.84)):
                            img_dst = stage_dir / f"fusion_img_{k}.jpg"
                            _fa.extract_frame(ffmpeg, base_vid, img_dst, vdur * frac, env)
                            rel_imgs.append(f"{rel_prefix}/fusion_img_{k}.jpg")
                    fusion_props = _fa.build_fusion_props(
                        title=title,
                        brand_tag=args.brand_tag,
                        lines=lines or [b["text"] for b in beats],
                        rel_video_files=[b["videoFile"] for b in beats if b.get("videoFile")],
                        rel_audio_files=[b["audioFile"] or "" for b in beats],
                        rel_images=rel_imgs,
                        durations_sec=[b["durationInFrames"] / float(FPS_DEFAULT) for b in beats],
                        rel_bgm=rel_bgm or "",
                        accent_key=chosen_accent,
                        transition_frames=transition_frames,
                        fps=FPS_DEFAULT,
                        width=width,
                        height=height,
                        seed_str=args.seed,
                    )
                    props_file = out_dir / "fusion_props.json"
                    props_file.write_text(json.dumps(fusion_props, ensure_ascii=False, indent=2), encoding="utf-8")
                    remotion_mp4 = out_dir / f"remotion_fusion_{chosen_accent}.mp4"
                    _run(
                        [
                            npx,
                            "remotion",
                            "render",
                            "src/index.ts",
                            "FusionMasterReel",
                            str(remotion_mp4),
                            f"--props={props_file}",
                            "--codec=h264",
                            "--crf=19",
                            f"--concurrency={max(1, args.concurrency)}",
                            "--gl=angle",
                        ],
                        cwd=STUDIO_DIR,
                        env=env,
                        timeout=args.timeout,
                    )
                    result["fusion_recipe"] = fusion_props["recipe"]
                    result["outputs"]["video"] = {
                        "path": str(remotion_mp4),
                        "bytes": remotion_mp4.stat().st_size,
                        "sha256": _sha256_file(remotion_mp4),
                        "template": "fusion",
                        "style": "fusion",
                        "accent": chosen_accent,
                        "ducked": bool(args.ducking and rel_bgm.endswith("bgm_ducked.wav")),
                    }
                else:
                    props = {
                        "brandTag": args.brand_tag,
                        "title": title,
                        "style": chosen_style,
                        "accentKey": chosen_accent,
                        "transitionFrames": transition_frames,
                        "fps": FPS_DEFAULT,
                        "width": width,
                        "height": height,
                        "bgmFile": rel_bgm or None,
                        "bgmVolume": 1.0,
                        "beats": beats,
                    }
                    props_file = out_dir / "sentence_props.json"
                    props_file.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")

                    remotion_mp4 = out_dir / f"remotion_{chosen_style}.mp4"
                    _run(
                        [
                            npx,
                            "remotion",
                            "render",
                            "src/index.ts",
                            "SentenceReel",
                            str(remotion_mp4),
                            f"--props={props_file}",
                            "--codec=h264",
                            "--crf=19",
                            f"--concurrency={max(1, args.concurrency)}",
                        ],
                        cwd=STUDIO_DIR,
                        env=env,
                        timeout=args.timeout,
                    )
                    result["outputs"]["video"] = {
                        "path": str(remotion_mp4),
                        "bytes": remotion_mp4.stat().st_size,
                        "sha256": _sha256_file(remotion_mp4),
                        "template": "sentence",
                        "style": chosen_style,
                        "accent": chosen_accent,
                        "ducked": bool(args.ducking and rel_bgm.endswith("bgm_ducked.wav")),
                    }
            except Exception as e:
                result["errors"]["remotion"] = str(e)

        # 2) Render 3:4 Cover PNG (1242x1660)
        if args.cover_3x4:
            try:
                stage_dir.mkdir(parents=True, exist_ok=True)
                hero_rel = ""
                hero_src = final_mp4 if (final_mp4 and final_mp4.is_file()) else None
                if hero_src:
                    dur = _probe_duration(ffprobe, hero_src, env)
                    hero_dst = stage_dir / "hero_cover.jpg"
                    _extract_hero_frame(ffmpeg, hero_src, hero_dst, min(1.2, max(0.0, dur * 0.2)), env)
                    hero_rel = f"{rel_prefix}/hero_cover.jpg"
                h1, h2 = _split_headline(title or (lines[0] if lines else ""))
                sub = (lines[1][:26] if len(lines) > 1 else "真实上镜效果 · 细节一目了然")
                cover_props = {
                    "heroImage": hero_rel,
                    "eyebrow": args.brand_tag,
                    "badge": "实拍",
                    "headlineLine1": h1,
                    "headlineLine2": h2,
                    "subline": sub,
                    "accentKey": chosen_accent,
                }
                cover_props_file = out_dir / "cover_props.json"
                cover_props_file.write_text(json.dumps(cover_props, ensure_ascii=False, indent=2), encoding="utf-8")

                cover_png = out_dir / "cover_3x4.png"
                _run(
                    [
                        npx,
                        "remotion",
                        "still",
                        "src/index.ts",
                        "SentenceCover3x4",
                        str(cover_png),
                        f"--props={cover_props_file}",
                    ],
                    cwd=STUDIO_DIR,
                    env=env,
                    timeout=min(300, args.timeout),
                )
                result["outputs"]["cover"] = {
                    "path": str(cover_png),
                    "bytes": cover_png.stat().st_size,
                    "sha256": _sha256_file(cover_png),
                    "width": 1242,
                    "height": 1660,
                }
            except Exception as e:
                result["errors"]["cover_3x4"] = str(e)

        # 3) Run 6-dimension commercial video scorer
        if args.score:
            try:
                target_mp4 = remotion_mp4 if (remotion_mp4 and remotion_mp4.is_file()) else final_mp4
                if not target_mp4 or not target_mp4.is_file():
                    raise FileNotFoundError("No video file available to score")
                profile = "real_auto"
                score_json = out_dir / "score.json"
                _run(
                    [
                        sys.executable,
                        str(SCORE_SCRIPT),
                        "--video",
                        str(target_mp4),
                        "--profile",
                        profile,
                        "--json-out",
                        str(score_json),
                    ],
                    cwd=STUDIO_DIR,
                    env=env,
                    timeout=180,
                )
                rows = json.loads(score_json.read_text(encoding="utf-8"))
                summary = rows[0] if isinstance(rows, list) and rows else rows
                result["outputs"]["score"] = {
                    "path": str(score_json),
                    "total_score": summary.get("total_score"),
                    "grade": summary.get("grade"),
                    "dimensions": summary.get("dimensions"),
                    "strengths": summary.get("strengths"),
                    "weaknesses": summary.get("weaknesses"),
                    "target_video": str(target_mp4),
                }
            except Exception as e:
                result["errors"]["score"] = str(e)

        # 4) Export cross-platform Jianying Pro handoff pack (`jy14-headless-plan/v1` + SRT)
        if args.jianying_draft:
            try:
                sys.path.insert(0, str(REPO_ROOT / "scripts"))
                import jianying_export as _jy

                jy_beats: List[Dict[str, Any]] = []
                if timeline:
                    for i, tl in enumerate(timeline):
                        sources = tl.get("sources") or []
                        src0 = sources[0] if sources and isinstance(sources[0], dict) else {}
                        s_raw = src0.get("path") or tl.get("source") or tl.get("file") or ""
                        s_start = float(src0.get("start") if src0.get("start") is not None else 0.0)
                        st_s = float(tl.get("start") or 0.0)
                        en_s = float(tl.get("end") or (st_s + 3.0))
                        jy_beats.append({
                            "abs_video": str(s_raw) if s_raw else (str(final_mp4) if final_mp4 else ""),
                            "source_start_sec": s_start if s_raw else st_s,
                            "duration_sec": max(0.3, en_s - st_s),
                            "text": lines[i] if i < len(lines) else str(tl.get("text") or ""),
                        })
                dur_fb = _probe_duration(ffprobe, final_mp4, env) if (final_mp4 and final_mp4.is_file()) else 0.0
                jy_info = _jy.export_jianying_handoff(
                    out_dir=out_dir / "jianying_draft",
                    name=title or "video-studio",
                    width=width,
                    height=height,
                    fps=FPS_DEFAULT,
                    beats=jy_beats,
                    fallback_video=final_mp4,
                    duration_sec=dur_fb,
                )
                result["outputs"]["jianying"] = {"path": jy_info["plan_path"], **jy_info}
            except Exception as e:
                result["errors"]["jianying_draft"] = str(e)

    finally:
        if not args.keep_stage and stage_dir.exists():
            shutil.rmtree(stage_dir, ignore_errors=True)

    result["ok"] = len(result["errors"]) == 0
    receipt = out_dir / "bridge_result.json"
    receipt.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
