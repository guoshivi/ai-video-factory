#!/usr/bin/env python3
"""
Zero-extra-dependency FFmpeg + NumPy preprocessing toolkit for `ai-video-factory`.

Works out-of-the-box on any machine with FFmpeg + NumPy (no librosa / OpenCV /
PySceneDetect / auto-editor required).

Subcommands:
  trim-silence   --input raw.mp4 --output clean.mp4
  smart-shots    --input raw.mp4 --top 6 --out-json top_shots.json
  beat-detect    --audio bgm.mp3 --fps 30 --out beats.json
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np


def _env_with_tools(ffmpeg_dir: str = "") -> Dict[str, str]:
    env = dict(os.environ)
    env.setdefault("PYTHONIOENCODING", "utf-8")
    if ffmpeg_dir:
        env["PATH"] = str(Path(ffmpeg_dir).resolve()) + os.pathsep + env.get("PATH", "")
    return env


def _find_tool(name: str, ffmpeg_dir: str = "") -> str:
    if ffmpeg_dir:
        base = Path(ffmpeg_dir)
        for cand in (base / name, base / f"{name}.exe"):
            if cand.is_file():
                return str(cand)
    return shutil.which(name) or shutil.which(f"{name}.exe") or name


def _probe_duration(ffprobe: str, path: Path, env: Dict[str, str]) -> float:
    out = subprocess.check_output(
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
        text=True,
        stderr=subprocess.DEVNULL,
    ).strip()
    return max(0.0, float(out or 0.0))


def _has_audio(ffprobe: str, path: Path, env: Dict[str, str]) -> bool:
    out = subprocess.check_output(
        [
            ffprobe,
            "-v",
            "error",
            "-select_streams",
            "a",
            "-show_entries",
            "stream=index",
            "-of",
            "csv=p=0",
            str(path),
        ],
        env=env,
        text=True,
        stderr=subprocess.DEVNULL,
    ).strip()
    return bool(out)


def trim_silence(
    input_mp4: Path,
    output_mp4: Path,
    ffmpeg_dir: str = "",
    noise_db: float = -35.0,
    min_silence_sec: float = 0.45,
    pad_sec: float = 0.08,
) -> Dict[str, Any]:
    """Detect long silences with FFmpeg and cut them cleanly while keeping A/V synced."""
    env = _env_with_tools(ffmpeg_dir)
    ffmpeg = _find_tool("ffmpeg", ffmpeg_dir)
    ffprobe = _find_tool("ffprobe", ffmpeg_dir)
    orig_dur = _probe_duration(ffprobe, input_mp4, env)

    output_mp4.parent.mkdir(parents=True, exist_ok=True)
    if orig_dur < 1.0 or not _has_audio(ffprobe, input_mp4, env):
        shutil.copy2(input_mp4, output_mp4)
        return {"trimmed": False, "orig_sec": round(orig_dur, 2), "out_sec": round(orig_dur, 2), "saved_sec": 0.0, "reason": "no_audio_or_too_short"}

    res = subprocess.run(
        [
            ffmpeg,
            "-i",
            str(input_mp4),
            "-af",
            f"silencedetect=noise={noise_db}dB:d={min_silence_sec}",
            "-f",
            "null",
            "-",
        ],
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=180,
    )
    silences: List[List[float]] = []
    cur_start: Optional[float] = None
    for line in (res.stderr or "").splitlines():
        ms = re.search(r"silence_start:\s*([0-9.]+)", line)
        me = re.search(r"silence_end:\s*([0-9.]+)", line)
        if ms:
            cur_start = float(ms.group(1))
        elif me and cur_start is not None:
            silences.append([cur_start, float(me.group(1))])
            cur_start = None
    if cur_start is not None:
        silences.append([cur_start, orig_dur])

    # Build keep intervals
    keep: List[List[float]] = []
    cursor = 0.0
    for s0, s1 in silences:
        k_end = min(orig_dur, s0 + pad_sec)
        if k_end - cursor >= 0.25:
            keep.append([cursor, k_end])
        cursor = max(k_end, s1 - pad_sec)
    if orig_dur - cursor >= 0.25:
        keep.append([cursor, orig_dur])

    if not keep or len(keep) == 1 and keep[0][1] - keep[0][0] >= orig_dur - 0.15:
        shutil.copy2(input_mp4, output_mp4)
        return {"trimmed": False, "orig_sec": round(orig_dur, 2), "out_sec": round(orig_dur, 2), "saved_sec": 0.0, "segments": len(keep)}

    # Guard against excessively long filtergraphs
    keep = keep[:80]
    parts = []
    concat_in = []
    for i, (a, b) in enumerate(keep):
        parts.append(f"[0:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS[v{i}]")
        parts.append(f"[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS[a{i}]")
        concat_in.append(f"[v{i}][a{i}]")
    parts.append(f"{''.join(concat_in)}concat=n={len(keep)}:v=1:a=1[vout][aout]")
    fc = ";".join(parts)

    r2 = subprocess.run(
        [
            ffmpeg,
            "-y",
            "-i",
            str(input_mp4),
            "-filter_complex",
            fc,
            "-map",
            "[vout]",
            "-map",
            "[aout]",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "19",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            str(output_mp4),
        ],
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=300,
    )
    if r2.returncode != 0 or not output_mp4.is_file():
        shutil.copy2(input_mp4, output_mp4)
        return {"trimmed": False, "orig_sec": round(orig_dur, 2), "out_sec": round(orig_dur, 2), "saved_sec": 0.0, "reason": "ffmpeg_fallback"}

    out_dur = _probe_duration(ffprobe, output_mp4, env)
    return {
        "trimmed": True,
        "orig_sec": round(orig_dur, 2),
        "out_sec": round(out_dur, 2),
        "saved_sec": round(max(0.0, orig_dur - out_dur), 2),
        "segments": len(keep),
    }


def smart_shots(input_mp4: Path, top_n: int = 6, ffmpeg_dir: str = "") -> Dict[str, Any]:
    """Score evenly sampled candidate windows by sharpness, exposure & motion (zero deps)."""
    env = _env_with_tools(ffmpeg_dir)
    ffmpeg = _find_tool("ffmpeg", ffmpeg_dir)
    ffprobe = _find_tool("ffprobe", ffmpeg_dir)
    dur = _probe_duration(ffprobe, input_mp4, env)
    if dur <= 0.1:
        return {"video": str(input_mp4), "duration_sec": 0.0, "shots": []}

    w, h, fps_s = 128, 224, 2
    raw = subprocess.check_output(
        [
            ffmpeg,
            "-v",
            "error",
            "-i",
            str(input_mp4),
            "-vf",
            f"fps={fps_s},scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-",
        ],
        env=env,
        timeout=180,
    )
    frame_size = w * h * 3
    n = len(raw) // frame_size
    if n < 2:
        return {"video": str(input_mp4), "duration_sec": round(dur, 2), "shots": [{"start": 0.0, "end": round(dur, 2), "score": 50.0}]}

    frames = np.frombuffer(raw[: n * frame_size], dtype=np.uint8).reshape(n, h, w, 3).astype(np.float32)
    luma = 0.299 * frames[:, :, :, 0] + 0.587 * frames[:, :, :, 1] + 0.114 * frames[:, :, :, 2]

    win_frames = max(2, min(6, n))  # 1s - 3s segments at 2fps
    step = max(2, win_frames // 2)
    cands: List[Dict[str, Any]] = []
    for i in range(0, n - win_frames + 1, step):
        seg = luma[i : i + win_frames]
        sharp = float(np.mean(np.abs(np.diff(seg, axis=2))))
        mean_l = float(seg.mean())
        exposure = max(0.0, 1.0 - abs(mean_l - 128.0) / 115.0)
        motion = float(np.mean(np.abs(np.diff(seg, axis=0))))
        # Balanced score favoring sharp, well-exposed, gently dynamic footage
        score = round(min(100.0, sharp * 3.2 + exposure * 32.0 + min(22.0, motion * 1.4)), 1)
        start_s = round(i / float(fps_s), 2)
        end_s = round(min(dur, (i + win_frames) / float(fps_s)), 2)
        cands.append({"start": start_s, "end": end_s, "duration": round(end_s - start_s, 2), "score": score, "sharpness": round(sharp, 2), "motion": round(motion, 2)})

    cands.sort(key=lambda x: x["score"], reverse=True)
    picked: List[Dict[str, Any]] = []
    for c in cands:
        if len(picked) >= top_n:
            break
        if any(not (c["end"] <= p["start"] or c["start"] >= p["end"]) for p in picked):
            continue
        picked.append(c)
    picked.sort(key=lambda x: x["start"])
    return {"video": str(input_mp4), "duration_sec": round(dur, 2), "shots": picked}


def beat_detect(audio_path: Path, fps: int = 30, ffmpeg_dir: str = "") -> Dict[str, Any]:
    """Detect approximate BPM & beat frames from audio onset energy envelope (pure NumPy)."""
    env = _env_with_tools(ffmpeg_dir)
    ffmpeg = _find_tool("ffmpeg", ffmpeg_dir)
    sr = 16000
    raw = subprocess.check_output(
        [
            ffmpeg,
            "-v",
            "error",
            "-i",
            str(audio_path),
            "-f",
            "f32le",
            "-ac",
            "1",
            "-ar",
            str(sr),
            "-",
        ],
        env=env,
        timeout=120,
    )
    arr = np.frombuffer(raw, dtype=np.float32)
    if len(arr) < sr:
        return {"audio": str(audio_path), "bpm": 0.0, "beat_times": [], "beat_frames": []}

    hop = 512  # ~32ms
    n_hops = len(arr) // hop
    frames = arr[: n_hops * hop].reshape(n_hops, hop)
    energy = np.sqrt(np.mean(frames * frames, axis=1) + 1e-12)
    onset = np.maximum(0.0, np.diff(energy, prepend=energy[0]))
    onset -= onset.mean()
    # Autocorrelation over BPM 75..165
    min_lag = max(1, int(round((60.0 / 165.0) * sr / hop)))
    max_lag = max(min_lag + 1, int(round((60.0 / 75.0) * sr / hop)))
    ac = np.correlate(onset, onset, mode="full")[len(onset) - 1 :]
    lag = int(np.argmax(ac[min_lag:max_lag]) + min_lag)
    bpm = round(60.0 / (lag * hop / float(sr)), 1)

    # Local peak picking above adaptive threshold
    thresh = float(np.percentile(onset, 82))
    beat_times: List[float] = []
    min_gap = max(1, int(lag * 0.6))
    last = -min_gap
    for i in range(1, len(onset) - 1):
        if i - last >= min_gap and onset[i] > thresh and onset[i] >= onset[i - 1] and onset[i] >= onset[i + 1]:
            beat_times.append(round(i * hop / float(sr), 3))
            last = i
    beat_frames = [int(round(t * fps)) for t in beat_times]
    return {
        "audio": str(audio_path),
        "bpm": bpm,
        "duration_sec": round(len(arr) / float(sr), 2),
        "beat_count": len(beat_times),
        "beat_times": beat_times,
        "beat_frames": beat_frames,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Zero-dep video/audio preprocessing tools")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p1 = sub.add_parser("trim-silence")
    p1.add_argument("--input", required=True)
    p1.add_argument("--output", required=True)
    p1.add_argument("--ffmpeg-dir", default="")
    p1.add_argument("--noise-db", type=float, default=-35.0)
    p1.add_argument("--min-silence", type=float, default=0.45)

    p2 = sub.add_parser("smart-shots")
    p2.add_argument("--input", required=True)
    p2.add_argument("--top", type=int, default=6)
    p2.add_argument("--out-json", default="")
    p2.add_argument("--ffmpeg-dir", default="")

    p3 = sub.add_parser("beat-detect")
    p3.add_argument("--audio", required=True)
    p3.add_argument("--fps", type=int, default=30)
    p3.add_argument("--out", default="")
    p3.add_argument("--ffmpeg-dir", default="")

    args = ap.parse_args()
    if args.cmd == "trim-silence":
        out = trim_silence(Path(args.input), Path(args.output), args.ffmpeg_dir, args.noise_db, args.min_silence)
    elif args.cmd == "smart-shots":
        out = smart_shots(Path(args.input), args.top, args.ffmpeg_dir)
        if args.out_json:
            Path(args.out_json).write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    else:
        out = beat_detect(Path(args.audio), args.fps, args.ffmpeg_dir)
        if args.out:
            Path(args.out).write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
