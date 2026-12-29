import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(STUDIO_DIR, "..");
const OUT_DIR = path.join(REPO_ROOT, "studio_assets", "style_previews");

// Representative aesthetic pairing so each style looks its absolute best in the preview wall
const PREVIEW_PAIRS = [
  ["editorial", "champagne_gold", "电影杂志风"],
  ["vogue_split", "warm_terracotta", "画册双栏"],
  ["gallery_white", "cream_latte", "极简美术馆"],
  ["noir_cinema", "obsidian_gold", "暗夜胶片"],
  ["fast_cut", "electric_yellow", "极速快切"],
  ["flash_impact", "promo_scarlet", "闪屏冲击"],
  ["punch_banner", "sunset_coral", "强钩子横幅"],
  ["beat_zoom", "cyber_neon", "鼓点推拉"],
  ["kinetic", "nordic_cobalt", "动感转场"],
  ["cyber_hud", "cyber_neon", "赛博 HUD"],
  ["blueprint_grid", "nordic_cobalt", "蓝图工程"],
  ["prism_wipe", "lavender_mist", "棱镜划屏"],
  ["ugc_polaroid", "sakura_blush", "小红书拍立得"],
  ["diary_note", "matcha_zen", "手账笔记"],
  ["warm_cafe", "mocha_velvet", "日系暖咖"],
  ["soft_glass", "arctic_ice", "毛玻璃轻透"],
  ["luxury_gold", "obsidian_gold", "黑金轻奢"],
  ["bento_spec", "forest_pine", "参数 Bento"],
  ["sticker_pop", "amber_honey", "波普贴纸"],
  ["price_tag", "promo_scarlet", "大促爆款"],
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log("Bundling Remotion studio once for all 20 style previews...");
  const serveUrl = await bundle({
    entryPoint: path.join(STUDIO_DIR, "src", "index.ts"),
    webpackOverride: (c) => c,
  });

  for (const [style, accentKey, label] of PREVIEW_PAIRS) {
    const outFile = path.join(OUT_DIR, `${style}.jpg`);
    const inputProps = {
      brandTag: label,
      title: "精选实拍",
      style,
      accentKey,
      transitionFrames: 8,
      fps: 30,
      width: 1080,
      height: 1920,
      beats: [
        {
          id: "P01",
          videoFile: "",
          durationInFrames: 90,
          text: `${label} · 质感一目了然`,
          highlights: [label],
          tag: "01 / 05",
        },
      ],
    };
    const comp = await selectComposition({
      serveUrl,
      id: "SentenceReel",
      inputProps,
    });
    await renderStill({
      composition: comp,
      serveUrl,
      output: outFile,
      frame: 22,
      inputProps,
      imageFormat: "jpeg",
      jpegQuality: 82,
      scale: 0.25, // 270x480 crisp UI thumbnail
    });
    console.log(`  ✔ ${style}.jpg`);
  }
  console.log(`Done! Rendered ${PREVIEW_PAIRS.length} previews to ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
