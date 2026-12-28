#!/usr/bin/env python3
"""
v1.0 Silence / Dead-Air Trimmer — Powered by `auto-editor`.
Safely trims silent pauses from real human talking-head footage without modifying
the source file, ready to pass straight into Whisper + Remotion overlays.

Usage:
  python3 scripts/trim_silence.py --input raw_talk.mp4 --output clean_talk.mp4 [--margin 0.12sec]
"""

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def resolve_auto_editor() -> list:
    exe = shutil.which("auto-editor")
    if exe:
        return [exe]
    user_bin = Path.home() / "Library/Python/3.9/bin/auto-editor"
    if user_bin.exists():
        return [str(user_bin)]
    return [sys.executable, "-m", "auto_editor"]


def main():
    ap = argparse.ArgumentParser(description="Trim silence from talking-head clips using auto-editor.")
    ap.add_argument("--input", required=True, help="Source video path")
    ap.add_argument("--output", required=True, help="Output trimmed MP4 path")
    ap.add_argument("--margin", default="0.12sec", help="Keep short breathing margin around speech")
    ap.add_argument("--threshold", default="0.04", help="Audio volume threshold (default 0.04)")
    args = ap.parse_args()

    src = Path(args.input).expanduser().resolve()
    dst = Path(args.output).expanduser().resolve()
    if not src.exists():
        print(f"Input not found: {src}", file=sys.stderr)
        return 1
    dst.parent.mkdir(parents=True, exist_ok=True)

    cmd = resolve_auto_editor() + [
        str(src),
        "--margin", args.margin,
        "--edit", f"audio:threshold={args.threshold}",
        "-o", str(dst),
    ]
    print("Running:", " ".join(cmd))
    res = subprocess.run(cmd)
    return res.returncode


if __name__ == "__main__":
    sys.exit(main())
