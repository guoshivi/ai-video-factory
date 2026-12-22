#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
STUDIO_DIR="$ROOT_DIR/remotion-studio"
OUT_DIR="$ROOT_DIR/06_exports/v06_archetypes"
mkdir -p "$OUT_DIR"

echo "=== [1/3] Building archetype-tailored audio & timelines ==="
cd "$STUDIO_DIR"
python3 scripts/build_archetype_audio.py

echo "=== [2/3] Typechecking & bundling once ==="
npx tsc --noEmit
BUNDLE_DIR="/tmp/ai_video_factory_v06_bundle"
rm -rf "$BUNDLE_DIR"
npx remotion bundle src/index.ts --out-dir="$BUNDLE_DIR"

echo "=== [3/3] Rendering 3 distinct archetypes + gifenc previews ==="
npx remotion render "$BUNDLE_DIR" FastCutAd "$OUT_DIR/01_fast_cut_22s.mp4" --codec=h264 --crf=18 --concurrency=4
npx remotion render "$BUNDLE_DIR" NativeUGCReel "$OUT_DIR/02_native_ugc_40s.mp4" --codec=h264 --crf=18 --concurrency=4
npx remotion render "$BUNDLE_DIR" Showcase3DReel "$OUT_DIR/03_showcase_3d_31s.mp4" --codec=h264 --crf=18 --concurrency=4 --gl=angle

node scripts/make_gif_preview.mjs "$OUT_DIR/01_fast_cut_22s.mp4" "$OUT_DIR/01_fast_cut_preview.gif" 0.3 3.4 270 10
node scripts/make_gif_preview.mjs "$OUT_DIR/02_native_ugc_40s.mp4" "$OUT_DIR/02_native_ugc_preview.gif" 0.5 3.4 270 10
node scripts/make_gif_preview.mjs "$OUT_DIR/03_showcase_3d_31s.mp4" "$OUT_DIR/03_showcase_3d_preview.gif" 8.5 3.6 270 10

rm -rf "$BUNDLE_DIR"
echo "DONE! Outputs in: $OUT_DIR"
ls -lh "$OUT_DIR"
