#!/usr/bin/env python3
"""
v1.0 Audio Beat Detector — Powered by Librosa.
Extracts real BPM, beat timestamps, and strong onset frames (at 30fps) from any BGM
track so Remotion FastCutAd / FusionMasterReel cuts snap directly to the real music beat.

Usage:
  python3 scripts/beat_detect.py --audio public/media/bgm_a.mp3 [--fps 30] [--max-sec 60] [--out beats.json]
"""

import argparse
import json
import sys
from pathlib import Path

import librosa
import numpy as np


def analyze_beats(audio_path: Path, fps: int = 30, max_sec: float = 60.0) -> dict:
    y, sr = librosa.load(str(audio_path), sr=22050, mono=True, duration=max_sec)
    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    bpm = float(np.atleast_1d(tempo)[0])
    beat_times = librosa.frames_to_time(beat_frames, sr=sr)

    # Onset strength at each detected beat to rank strongest drop/accent cuts
    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    strengths = onset_env[np.clip(beat_frames, 0, len(onset_env) - 1)]
    max_s = float(np.max(strengths)) if len(strengths) else 1.0

    beats = []
    for t, st in zip(beat_times, strengths):
        norm = round(float(st / max(1e-6, max_s)), 3)
        beats.append({
            "sec": round(float(t), 3),
            "frame": int(round(float(t) * fps)),
            "strength": norm,
            "isAccent": norm >= 0.72,
        })

    return {
        "audioFile": str(audio_path.name),
        "fps": fps,
        "durationAnalyzedSec": round(float(len(y) / sr), 2),
        "bpm": round(bpm, 2),
        "totalBeats": len(beats),
        "accentCount": sum(1 for b in beats if b["isAccent"]),
        "beats": beats,
    }


def main():
    ap = argparse.ArgumentParser(description="Extract BPM and beat timestamps from BGM via librosa.")
    ap.add_argument("--audio", required=True, help="Path to MP3/WAV BGM file")
    ap.add_argument("--fps", type=int, default=30, help="Target Remotion video FPS")
    ap.add_argument("--max-sec", type=float, default=60.0, help="Max duration to analyze")
    ap.add_argument("--out", type=str, default="", help="Optional output JSON path")
    args = ap.parse_args()

    src = Path(args.audio).expanduser().resolve()
    if not src.exists():
        print(f"File not found: {src}", file=sys.stderr)
        return 1

    result = analyze_beats(src, fps=args.fps, max_sec=args.max_sec)
    print(
        f"BGM: {result['audioFile']} | BPM={result['bpm']} | "
        f"beats={result['totalBeats']} ({result['accentCount']} strong accents) "
        f"in {result['durationAnalyzedSec']}s"
    )
    print("First 10 beats (sec / frame):", [(b["sec"], b["frame"]) for b in result["beats"][:10]])
    if args.out:
        out_path = Path(args.out).expanduser().resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Saved -> {out_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
