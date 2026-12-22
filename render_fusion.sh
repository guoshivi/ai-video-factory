#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
STUDIO_DIR="$ROOT_DIR/remotion-studio"
MODE="${1:-flagship}"

cd "$STUDIO_DIR"

echo "=== [1/3] Ensuring v0.8 Fusion audio & SRT are up to date ==="
python3 scripts/build_fusion_audio.py

if [[ "$MODE" == "--random" ]]; then
  echo "=== [2/3] Rolling & rendering 1 fresh constrained-random S-Grade Fusion video ==="
  python3 scripts/fusion_director.py --render-random
  exit 0
fi

if [[ "$MODE" == "--matrix" ]]; then
  echo "=== [2/3] Rendering multi-variant structural Fusion matrix + automated scorecard ==="
  python3 scripts/fusion_director.py --render-matrix
  exit 0
fi

OUT_DIR="$ROOT_DIR/06_exports/v07_fusion"
mkdir -p "$OUT_DIR"

echo "=== [2/3] Typechecking & rendering Flagship FusionMasterReel (1080x1920) ==="
npx tsc --noEmit
npx remotion render src/index.ts FusionMasterReel "$OUT_DIR/fusion_master_9x16.mp4" --codec=h264 --crf=18 --concurrency=4 --gl=angle
node scripts/make_gif_preview.mjs "$OUT_DIR/fusion_master_9x16.mp4" "$OUT_DIR/fusion_master_preview.gif" 12.0 3.8 270 10

echo "=== [3/3] Running automated 6-Dimension Commercial Video Scorecard ==="
python3 scripts/score_video.py --video "$OUT_DIR/fusion_master_9x16.mp4" --profile v07_fusion_master --json-out "$OUT_DIR/scorecard.json"
echo "DONE! Outputs in: $OUT_DIR"
