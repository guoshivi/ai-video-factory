#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
STUDIO_DIR="$ROOT_DIR/remotion-studio"
OUT_DIR="$ROOT_DIR/06_exports/v07_fusion"
mkdir -p "$OUT_DIR"

echo "=== [1/4] Building v0.7 FusionMasterReel audio & SRT ==="
cd "$STUDIO_DIR"
python3 scripts/build_fusion_audio.py

echo "=== [2/4] Typechecking & rendering FusionMasterReel (1080x1920) ==="
npx tsc --noEmit
npx remotion render src/index.ts FusionMasterReel "$OUT_DIR/fusion_master_9x16.mp4" --codec=h264 --crf=18 --concurrency=4 --gl=angle

echo "=== [3/4] Exporting animated GIF preview (gifenc) ==="
node scripts/make_gif_preview.mjs "$OUT_DIR/fusion_master_9x16.mp4" "$OUT_DIR/fusion_master_preview.gif" 12.0 3.8 270 10

echo "=== [4/4] Running automated 6-Dimension Commercial Video Scorecard ==="
python3 scripts/score_video.py --video "$OUT_DIR/fusion_master_9x16.mp4" --profile v07_fusion_master --json-out "$OUT_DIR/scorecard.json"
echo "DONE! Outputs in: $OUT_DIR"
