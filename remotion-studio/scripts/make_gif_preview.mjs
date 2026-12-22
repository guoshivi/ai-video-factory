#!/usr/bin/env node
/**
 * Fast animated GIF preview generator powered by `gifenc` + ffmpeg.
 * Usage: node scripts/make_gif_preview.mjs <input.mp4> <output.gif> [startSec=0.5] [durationSec=3.6] [width=320] [fps=12]
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import pkg from "gifenc";

const { GIFEncoder, quantize, applyPalette } = pkg;

const [, , inputMp4, outputGif, startArg = "0.5", durArg = "3.6", widthArg = "270", fpsArg = "10"] =
  process.argv;

if (!inputMp4 || !outputGif) {
  console.error("Usage: node make_gif_preview.mjs <input.mp4> <output.gif> [startSec] [durSec] [width] [fps]");
  process.exit(1);
}

const width = parseInt(widthArg, 10);
const fps = parseInt(fpsArg, 10);
const height = Math.round((width * 16) / 9);
const evenH = height % 2 === 0 ? height : height + 1;

const res = spawnSync(
  "ffmpeg",
  [
    "-v", "error",
    "-ss", startArg,
    "-t", durArg,
    "-i", inputMp4,
    "-vf", `fps=${fps},scale=${width}:${evenH}:flags=lanczos`,
    "-f", "rawvideo",
    "-pix_fmt", "rgba",
    "-",
  ],
  { maxBuffer: 256 * 1024 * 1024 }
);

if (res.status !== 0) {
  console.error("ffmpeg failed:", res.stderr?.toString());
  process.exit(1);
}

const raw = res.stdout;
const frameBytes = width * evenH * 4;
const numFrames = Math.floor(raw.length / frameBytes);

const gif = GIFEncoder();
const delay = Math.round(1000 / fps);

for (let i = 0; i < numFrames; i++) {
  // Copy into a tightly-sized Uint8Array so `quantize()` never reads the full underlying buffer
  const slice = new Uint8Array(raw.subarray(i * frameBytes, (i + 1) * frameBytes));
  const palette = quantize(slice, 128);
  const index = applyPalette(slice, palette);
  gif.writeFrame(index, width, evenH, { palette, delay });
}

gif.finish();
fs.writeFileSync(outputGif, Buffer.from(gif.bytes()));
const kb = Math.round(fs.statSync(outputGif).size / 1024);
console.log(`GIF exported (${numFrames}f, ${width}x${evenH}, ${kb} KB) -> ${outputGif}`);
