#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/remotion-studio"
echo "=== [1/2] Generating neural voiceover, BGM, SFX & timeline ==="
python3 scripts/build_audio.py

BROWSER_ARGS=()
if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  BROWSER_ARGS=(--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
fi

echo "=== [2/2] Rendering 1080x1920 30fps Remotion showcase ==="
npx remotion render src/index.ts ShowcaseVideo ../06_exports/showcase_9x16.mp4 \
  --codec=h264 --crf=18 --concurrency=4 "${BROWSER_ARGS[@]}"
echo "DONE -> $ROOT/06_exports/showcase_9x16.mp4"
