#!/usr/bin/env python3
"""
v1.0 Smart Shot Picker — Powered by PySceneDetect + OpenCV.
Scans one or more video clips, automatically splits clean shot boundaries
(avoiding transitions/dissolves), scores every shot for:
  - Sharpness (Laplacian variance — penalizes motion blur)
  - Exposure balance (penalizes blown-out or too-dark shots)
  - Motion liveliness (subtle action preferred over frozen frames)
and exports a ranked JSON manifest + optional contact sheet + crisp keyframe stills.

Usage:
  python3 scripts/smart_shot_picker.py --input <file_or_dir> [--top 8] [--out-dir <dir>]
"""

import argparse
import json
import sys
from pathlib import Path
from typing import List, Dict, Any

import cv2
import numpy as np
from scenedetect import open_video, SceneManager
from scenedetect.detectors import ContentDetector

VIDEO_EXTS = {".mp4", ".mov", ".m4v", ".webm", ".mkv"}


def score_shot(video_path: Path, start_sec: float, end_sec: float) -> Dict[str, Any]:
    dur = max(0.0, end_sec - start_sec)
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        return {"ok": False}

    # Sample 3 evenly spaced interior frames (avoiding first/last transition edge)
    pad = min(0.15, dur * 0.15)
    sample_ts = [
        start_sec + pad,
        start_sec + dur * 0.5,
        max(start_sec + pad, end_sec - pad),
    ]

    sharp_vals = []
    luma_vals = []
    grays = []
    best_frame = None
    best_sharp = -1.0
    best_ts = sample_ts[1]

    for ts in sample_ts:
        cap.set(cv2.CAP_PROP_POS_MSEC, ts * 1000.0)
        ret, frame = cap.read()
        if not ret or frame is None:
            continue
        # Downscale for consistent cross-resolution scoring
        h, w = frame.shape[:2]
        scale = 360.0 / max(1, min(w, h))
        small = cv2.resize(frame, (int(w * scale), int(h * scale)))
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        sharp = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        luma = float(gray.mean())
        sharp_vals.append(sharp)
        luma_vals.append(luma)
        grays.append(gray.astype(np.float32))
        if sharp > best_sharp:
            best_sharp = sharp
            best_frame = frame
            best_ts = ts

    cap.release()
    if not sharp_vals or best_frame is None:
        return {"ok": False}

    avg_sharp = float(np.mean(sharp_vals))
    avg_luma = float(np.mean(luma_vals))
    motion = float(np.mean([np.abs(grays[i + 1] - grays[i]).mean() for i in range(len(grays) - 1)])) if len(grays) > 1 else 0.0

    # Normalized composite score (0..100)
    sharp_score = min(45.0, (avg_sharp / 350.0) * 45.0)
    # Ideal mid-tone brightness around 105..155
    luma_dist = abs(avg_luma - 130.0)
    exposure_score = max(0.0, 25.0 - (luma_dist / 95.0) * 25.0)
    # Sweet-spot liveliness motion (8..45)
    motion_score = min(20.0, (motion / 24.0) * 20.0) if motion <= 55 else max(6.0, 20.0 - (motion - 55) * 0.25)
    # Prefer usable shot length >= 1.8s
    dur_score = min(10.0, (dur / 2.2) * 10.0)

    total = round(sharp_score + exposure_score + motion_score + dur_score, 1)
    return {
        "ok": True,
        "video": str(video_path.name),
        "path": str(video_path),
        "startSec": round(start_sec, 2),
        "endSec": round(end_sec, 2),
        "durationSec": round(dur, 2),
        "bestFrameSec": round(best_ts, 2),
        "score": total,
        "sharpness": round(avg_sharp, 1),
        "brightness": round(avg_luma, 1),
        "motion": round(motion, 1),
        "_frame": best_frame,
    }


def detect_shots(video_path: Path, threshold: float = 27.0, min_dur: float = 1.0) -> List[Dict[str, Any]]:
    video = open_video(str(video_path))
    dur_sec = video.duration.get_seconds() if video.duration else 0.0
    sm = SceneManager()
    sm.add_detector(ContentDetector(threshold=threshold, min_scene_len=int(max(12, min_dur * video.frame_rate))))
    sm.detect_scenes(video, show_progress=False)
    scene_list = sm.get_scene_list()

    if not scene_list and dur_sec >= min_dur:
        # Single continuous take
        bounds = [(0.0, dur_sec)]
    else:
        bounds = [(s[0].get_seconds(), s[1].get_seconds()) for s in scene_list if (s[1].get_seconds() - s[0].get_seconds()) >= min_dur]

    shots = []
    for s0, s1 in bounds:
        res = score_shot(video_path, s0, s1)
        if res.get("ok"):
            shots.append(res)
    return shots


def save_contact_sheet(top_shots: List[Dict[str, Any]], out_jpg: Path):
    if not top_shots:
        return
    tiles = []
    tw, th = 270, 480
    for idx, sh in enumerate(top_shots, 1):
        img = sh["_frame"]
        tile = cv2.resize(img, (tw, th))
        label = f"#{idx} {sh['score']}pt | {sh['startSec']}-{sh['endSec']}s"
        sub = sh["video"][:22]
        cv2.rectangle(tile, (0, 0), (tw, 56), (12, 12, 16), -1)
        cv2.putText(tile, label, (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.48, (255, 224, 51), 1, cv2.LINE_AA)
        cv2.putText(tile, sub, (8, 44), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (230, 230, 230), 1, cv2.LINE_AA)
        tiles.append(tile)

    cols = min(4, len(tiles))
    rows = (len(tiles) + cols - 1) // cols
    grid = np.zeros((rows * th, cols * tw, 3), dtype=np.uint8)
    for i, t in enumerate(tiles):
        r, c = divmod(i, cols)
        grid[r * th : (r + 1) * th, c * tw : (c + 1) * tw] = t
    cv2.imwrite(str(out_jpg), grid, [int(cv2.IMWRITE_JPEG_QUALITY), 88])


def main():
    ap = argparse.ArgumentParser(description="Auto-split video shots and rank best candidates via PySceneDetect.")
    ap.add_argument("--input", required=True, help="Video file or directory containing videos")
    ap.add_argument("--top", type=int, default=8, help="Number of top shots to keep")
    ap.add_argument("--threshold", type=float, default=27.0, help="ContentDetector threshold")
    ap.add_argument("--min-dur", type=float, default=1.0, help="Minimum shot duration in seconds")
    ap.add_argument("--out-dir", type=str, default="", help="Optional output folder for JSON + contact sheet")
    args = ap.parse_args()

    src = Path(args.input).expanduser().resolve()
    files = [src] if src.is_file() else sorted([p for p in src.iterdir() if p.suffix.lower() in VIDEO_EXTS])
    if not files:
        print(f"No video files found in {src}", file=sys.stderr)
        return 1

    all_shots: List[Dict[str, Any]] = []
    for f in files:
        print(f"Scanning shots: {f.name} ...")
        found = detect_shots(f, threshold=args.threshold, min_dur=args.min_dur)
        print(f"  -> {len(found)} usable shots")
        all_shots.extend(found)

    all_shots.sort(key=lambda x: x["score"], reverse=True)
    top = all_shots[: args.top]

    clean_manifest = [{k: v for k, v in sh.items() if k != "_frame" and k != "ok"} for sh in top]
    print("\n=== TOP RANKED SHOTS ===")
    for i, sh in enumerate(clean_manifest, 1):
        print(
            f"  #{i:2d}  score={sh['score']:5.1f}  {sh['video']}  "
            f"[{sh['startSec']:5.2f}s -> {sh['endSec']:5.2f}s]  "
            f"sharp={sh['sharpness']:6.1f}  luma={sh['brightness']:5.1f}  motion={sh['motion']:4.1f}"
        )

    if args.out_dir:
        out_dir = Path(args.out_dir).expanduser().resolve()
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "top_shots.json").write_text(json.dumps(clean_manifest, ensure_ascii=False, indent=2), encoding="utf-8")
        save_contact_sheet(top, out_dir / "top_shots_grid.jpg")
        print(f"\nSaved -> {out_dir / 'top_shots.json'} & {out_dir / 'top_shots_grid.jpg'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
