#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./render_product.sh                     # render current product_config.json
#   ./render_product.sh --randomize         # roll a brand-new random theme/layouts/captions/transitions/BGM first
#   ./render_product.sh --theme brutalist_pop

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/remotion-studio"

OUT_SUFFIX=""
if [[ "${1:-}" == "--randomize" ]]; then
  echo "=== [0/3] Rolling fresh random visual style & layouts ==="
  python3 scripts/randomize_style.py --avoid-current
  OUT_SUFFIX="_random"
elif [[ "${1:-}" == "--theme" && -n "${2:-}" ]]; then
  echo "=== [0/3] Rolling layouts with theme=$2 ==="
  python3 scripts/randomize_style.py --theme "$2" --avoid-current
  OUT_SUFFIX="_$2"
fi

echo "=== [1/3] Generating product voiceover, ducked BGM & timeline ==="
python3 scripts/build_product_audio.py

BROWSER_ARGS=()
if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  BROWSER_ARGS=(--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
fi

COVER_OUT="../06_exports/product_cover${OUT_SUFFIX}_3x4.png"
VIDEO_OUT="../06_exports/product_ad${OUT_SUFFIX}_9x16.mp4"

echo "=== [2/3] Rendering 3:4 Product Cover (1242x1660) -> $COVER_OUT ==="
npx remotion still src/index.ts ProductCover3x4 "$COVER_OUT" "${BROWSER_ARGS[@]}"

echo "=== [3/3] Rendering 1080x1920 30fps Product Ad Reel -> $VIDEO_OUT ==="
npx remotion render src/index.ts ProductAdReel "$VIDEO_OUT" \
  --codec=h264 --crf=18 --concurrency=4 "${BROWSER_ARGS[@]}"

echo ""
echo "DONE!"
echo "  Video: $ROOT/06_exports/product_ad${OUT_SUFFIX}_9x16.mp4"
echo "  Cover: $ROOT/06_exports/product_cover${OUT_SUFFIX}_3x4.png"
echo "  SRT:   $ROOT/01_script/product_ad.srt"
