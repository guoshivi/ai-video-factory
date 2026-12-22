#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
bash "$ROOT/scripts/fetch_demo_assets.sh"

cd "$ROOT/remotion-studio"
echo "=== [1/3] Generating neural voiceover, sidechain-ducked BGM, SFX & karaoke timeline ==="
python3 scripts/build_cinema_audio.py

BROWSER_ARGS=()
if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  BROWSER_ARGS=(--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
fi

echo "=== [2/3] Rendering 3:4 high-CTR cover (1242x1660) ==="
npx remotion still src/index.ts Cover3x4 ../06_exports/cover_3x4.png "${BROWSER_ARGS[@]}"

echo "=== [3/3] Rendering 1080x1920 30fps Editorial Cinema Reel ==="
npx remotion render src/index.ts EditorialCinemaReel ../06_exports/editorial_cinema_9x16.mp4 \
  --codec=h264 --crf=18 --concurrency=4 "${BROWSER_ARGS[@]}"

echo ""
echo "DONE!"
echo "  Video: $ROOT/06_exports/editorial_cinema_9x16.mp4"
echo "  Cover: $ROOT/06_exports/cover_3x4.png"
echo "  SRT:   $ROOT/01_script/editorial_cinema.srt"
