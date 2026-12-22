#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MEDIA_DIR="$ROOT/remotion-studio/public/media"
mkdir -p "$MEDIA_DIR"

fetch_if_missing() {
  local out="$1"
  local url="$2"
  if [ -s "$out" ]; then
    echo "[skip] $(basename "$out") already exists"
  else
    echo "[download] $(basename "$out") ..."
    curl -fsSL -A "Mozilla/5.0" -o "$out" "$url"
  fi
}

# Royalty-free B-roll & electronic music from Mixkit
fetch_if_missing "$MEDIA_DIR/broll_2.mp4" "https://assets.mixkit.co/videos/46635/46635-720.mp4"
fetch_if_missing "$MEDIA_DIR/broll_3.mp4" "https://assets.mixkit.co/videos/47051/47051-720.mp4"
fetch_if_missing "$MEDIA_DIR/bgm_a.mp3"   "https://assets.mixkit.co/music/102/102.mp3"

# Free high-res product & studio photography from Unsplash
fetch_if_missing "$MEDIA_DIR/prod_pop.jpg"     "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=85&auto=format"
fetch_if_missing "$MEDIA_DIR/prod_studio.jpg"  "https://images.unsplash.com/photo-1520170350707-b2da59970118?w=1200&q=85&auto=format"
fetch_if_missing "$MEDIA_DIR/desk_setup.jpg"   "https://images.unsplash.com/photo-1654977966157-f7d3c1f222c8?w=1200&q=85&auto=format"
fetch_if_missing "$MEDIA_DIR/minimal_desk.jpg" "https://images.unsplash.com/photo-1722884263430-051ce632e2c1?w=1200&q=85&auto=format"

echo "Done! Demo assets ready in $MEDIA_DIR"
