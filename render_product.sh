#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/remotion-studio"

echo "=== [1/3] Generating product voiceover, ducked BGM & timeline from src/product_config.json ==="
python3 scripts/build_product_audio.py

BROWSER_ARGS=()
if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  BROWSER_ARGS=(--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
fi

echo "=== [2/3] Rendering 3:4 Product Cover (1242x1660) ==="
npx remotion still src/index.ts ProductCover3x4 ../06_exports/product_cover_3x4.png "${BROWSER_ARGS[@]}"

echo "=== [3/3] Rendering 1080x1920 30fps Product Ad Reel ==="
npx remotion render src/index.ts ProductAdReel ../06_exports/product_ad_9x16.mp4 \
  --codec=h264 --crf=18 --concurrency=4 "${BROWSER_ARGS[@]}"

echo ""
echo "DONE!"
echo "  Video: $ROOT/06_exports/product_ad_9x16.mp4"
echo "  Cover: $ROOT/06_exports/product_cover_3x4.png"
echo "  SRT:   $ROOT/01_script/product_ad.srt"
