import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { noise2D } from "@remotion/noise";
import { FUSION_ACCENTS, FusionAccent } from "./archetypes/fusionTypes";
import {
  EASING_PRESETS,
  KineticChars,
  LiquidGlassCard,
  RollingNumber,
  splitMetricSegments,
} from "./motion/premiumMotion";

export type SentenceStyle =
  | "editorial"
  | "vogue_split"
  | "gallery_white"
  | "noir_cinema"
  | "fast_cut"
  | "flash_impact"
  | "punch_banner"
  | "beat_zoom"
  | "kinetic"
  | "cyber_hud"
  | "blueprint_grid"
  | "prism_wipe"
  | "ugc_polaroid"
  | "diary_note"
  | "warm_cafe"
  | "soft_glass"
  | "luxury_gold"
  | "bento_spec"
  | "sticker_pop"
  | "price_tag";

export interface SentenceWord {
  word: string;
  startFrame: number;
  endFrame: number;
}

export interface SentenceBeat {
  id: string;
  videoFile: string;
  startSec?: number;
  playbackRate?: number;
  audioFile?: string;
  durationInFrames: number;
  text: string;
  highlights?: string[];
  karaoke?: SentenceWord[];
  tag?: string;
}

export interface SentenceReelProps {
  brandTag?: string;
  title?: string;
  style?: SentenceStyle;
  accentKey?: string;
  accent?: FusionAccent;
  transitionFrames?: number;
  fps?: number;
  width?: number;
  height?: number;
  bgmFile?: string;
  bgmVolume?: number;
  beats: SentenceBeat[];
}

export interface SentenceCoverProps {
  heroImage?: string;
  eyebrow?: string;
  badge?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  subline?: string;
  accentKey?: string;
  accent?: FusionAccent;
}

interface StyleSpec {
  driftAmp: number;
  scaleFrom: number;
  scaleTo: number;
  captionMode: "card_dark" | "card_paper" | "bare" | "banner" | "bento" | "ribbon" | "glass" | "noir";
  frameMode: "none" | "editorial_bar" | "polaroid" | "gallery" | "letterbox" | "hud" | "blueprint" | "luxury" | "notebook" | "cafe" | "sticker";
  transitions: "wipe_soft" | "fast_slide" | "flip_clock" | "fade_slow" | "prism";
  captionSize: number;
  badgeLabel?: string;
  alternatePaper?: boolean;
  progressStyle: "thin" | "bold" | "segmented" | "hidden";
}

const STYLE_SPECS: Record<SentenceStyle, StyleSpec> = {
  // 电影杂志系 (4)
  editorial: {
    driftAmp: 6, scaleFrom: 1.04, scaleTo: 1.09,
    captionMode: "card_dark", frameMode: "editorial_bar", transitions: "wipe_soft",
    captionSize: 48, alternatePaper: true, progressStyle: "thin",
  },
  vogue_split: {
    driftAmp: 4, scaleFrom: 1.06, scaleTo: 1.02,
    captionMode: "card_paper", frameMode: "editorial_bar", transitions: "wipe_soft",
    captionSize: 46, badgeLabel: "LOOKBOOK", progressStyle: "thin",
  },
  gallery_white: {
    driftAmp: 3, scaleFrom: 1.02, scaleTo: 1.06,
    captionMode: "card_paper", frameMode: "gallery", transitions: "fade_slow",
    captionSize: 44, progressStyle: "hidden",
  },
  noir_cinema: {
    driftAmp: 5, scaleFrom: 1.03, scaleTo: 1.08,
    captionMode: "noir", frameMode: "letterbox", transitions: "fade_slow",
    captionSize: 44, badgeLabel: "CINEMA", progressStyle: "hidden",
  },
  // 投流快切系 (4)
  fast_cut: {
    driftAmp: 12, scaleFrom: 1.12, scaleTo: 1.02,
    captionMode: "bare", frameMode: "none", transitions: "fast_slide",
    captionSize: 56, badgeLabel: "实拍直出", progressStyle: "bold",
  },
  flash_impact: {
    driftAmp: 14, scaleFrom: 1.15, scaleTo: 1.03,
    captionMode: "banner", frameMode: "none", transitions: "fast_slide",
    captionSize: 54, badgeLabel: "高能预警", progressStyle: "bold",
  },
  punch_banner: {
    driftAmp: 8, scaleFrom: 1.08, scaleTo: 1.02,
    captionMode: "banner", frameMode: "editorial_bar", transitions: "fast_slide",
    captionSize: 52, badgeLabel: "必看重点", progressStyle: "segmented",
  },
  beat_zoom: {
    driftAmp: 10, scaleFrom: 1.04, scaleTo: 1.16,
    captionMode: "bare", frameMode: "none", transitions: "fast_slide",
    captionSize: 58, badgeLabel: "踩点实拍", progressStyle: "bold",
  },
  // 动效转场系 (4)
  kinetic: {
    driftAmp: 10, scaleFrom: 1.04, scaleTo: 1.12,
    captionMode: "card_dark", frameMode: "none", transitions: "flip_clock",
    captionSize: 50, badgeLabel: "动态视界", progressStyle: "segmented",
  },
  cyber_hud: {
    driftAmp: 6, scaleFrom: 1.05, scaleTo: 1.1,
    captionMode: "glass", frameMode: "hud", transitions: "prism",
    captionSize: 46, badgeLabel: "SYS // LIVE", progressStyle: "segmented",
  },
  blueprint_grid: {
    driftAmp: 4, scaleFrom: 1.03, scaleTo: 1.08,
    captionMode: "card_paper", frameMode: "blueprint", transitions: "flip_clock",
    captionSize: 45, badgeLabel: "SPEC SHEET", progressStyle: "thin",
  },
  prism_wipe: {
    driftAmp: 8, scaleFrom: 1.07, scaleTo: 1.02,
    captionMode: "glass", frameMode: "none", transitions: "prism",
    captionSize: 50, badgeLabel: "PRISM CUT", progressStyle: "bold",
  },
  // 种草生活系 (4)
  ugc_polaroid: {
    driftAmp: 5, scaleFrom: 1.02, scaleTo: 1.06,
    captionMode: "card_paper", frameMode: "polaroid", transitions: "fade_slow",
    captionSize: 44, badgeLabel: "真测笔记", progressStyle: "thin",
  },
  diary_note: {
    driftAmp: 4, scaleFrom: 1.03, scaleTo: 1.07,
    captionMode: "card_paper", frameMode: "notebook", transitions: "wipe_soft",
    captionSize: 44, badgeLabel: "好物手账", progressStyle: "hidden",
  },
  warm_cafe: {
    driftAmp: 4, scaleFrom: 1.02, scaleTo: 1.07,
    captionMode: "glass", frameMode: "cafe", transitions: "fade_slow",
    captionSize: 46, badgeLabel: "DAILY VLOG", progressStyle: "thin",
  },
  soft_glass: {
    driftAmp: 6, scaleFrom: 1.03, scaleTo: 1.09,
    captionMode: "glass", frameMode: "none", transitions: "fade_slow",
    captionSize: 48, progressStyle: "thin",
  },
  // 商业高定系 (4)
  luxury_gold: {
    driftAmp: 3, scaleFrom: 1.02, scaleTo: 1.06,
    captionMode: "noir", frameMode: "luxury", transitions: "fade_slow",
    captionSize: 46, badgeLabel: "ATELIER", progressStyle: "thin",
  },
  bento_spec: {
    driftAmp: 5, scaleFrom: 1.04, scaleTo: 1.08,
    captionMode: "bento", frameMode: "none", transitions: "wipe_soft",
    captionSize: 46, badgeLabel: "核心亮点", progressStyle: "segmented",
  },
  sticker_pop: {
    driftAmp: 9, scaleFrom: 1.07, scaleTo: 1.02,
    captionMode: "ribbon", frameMode: "sticker", transitions: "flip_clock",
    captionSize: 50, badgeLabel: "种草安利", progressStyle: "bold",
  },
  price_tag: {
    driftAmp: 10, scaleFrom: 1.1, scaleTo: 1.03,
    captionMode: "ribbon", frameMode: "editorial_bar", transitions: "fast_slide",
    captionSize: 52, badgeLabel: "爆款推荐", progressStyle: "bold",
  },
};

export const DEFAULT_SENTENCE_REEL_PROPS: SentenceReelProps = {
  brandTag: "AUTOVVVIDEO × AI VIDEO FACTORY",
  title: "精选实拍 · 智能成片",
  style: "editorial",
  accentKey: "champagne_gold",
  transitionFrames: 8,
  fps: 30,
  width: 1080,
  height: 1920,
  bgmVolume: 0.72,
  beats: [
    {
      id: "S01",
      videoFile: "",
      durationInFrames: 90,
      text: "传入 autovvvideo 任务快照或 API 即可自动生成成片",
      highlights: ["autovvvideo", "自动生成"],
      tag: "01 / HOOK",
    },
  ],
};

export const DEFAULT_SENTENCE_COVER_PROPS: SentenceCoverProps = {
  eyebrow: "实拍精选 · 深度测评",
  badge: "必看",
  headlineLine1: "一眼心动的质感",
  headlineLine2: "看完直接抄作业",
  subline: "真实上镜效果 · 细节一目了然",
  accentKey: "champagne_gold",
};

function resolveAccent(accentKey?: string, accent?: FusionAccent): FusionAccent {
  if (accent) return accent;
  if (accentKey && FUSION_ACCENTS[accentKey]) return FUSION_ACCENTS[accentKey];
  return FUSION_ACCENTS.champagne_gold;
}

function resolveTransition(spec: StyleSpec, idx: number, width: number, height: number): any {
  if (spec.transitions === "fast_slide") {
    const arr = [
      slide({ direction: "from-right" }),
      wipe({ direction: "from-bottom" }),
      slide({ direction: "from-left" }),
    ];
    return arr[idx % arr.length];
  }
  if (spec.transitions === "flip_clock") {
    const arr = [
      flip({ direction: "from-right" }),
      clockWipe({ width, height }),
      slide({ direction: "from-bottom" }),
    ];
    return arr[idx % arr.length];
  }
  if (spec.transitions === "prism") {
    const arr = [
      clockWipe({ width, height }),
      wipe({ direction: "from-top-right" }),
      flip({ direction: "from-left" }),
    ];
    return arr[idx % arr.length];
  }
  if (spec.transitions === "fade_slow") {
    return idx % 2 === 0 ? fade() : wipe({ direction: "from-bottom" });
  }
  const arr = [
    wipe({ direction: "from-right" }),
    fade(),
    slide({ direction: "from-bottom" }),
    wipe({ direction: "from-left" }),
  ];
  return arr[idx % arr.length];
}

function splitCaptionTokens(text: string, highlights: string[] = []): { token: string; hot: boolean }[] {
  const clean = (text || "").trim();
  if (!clean) return [];
  const valid = highlights.filter((h) => h && clean.includes(h)).sort((a, b) => b.length - a.length);
  if (!valid.length) return [{ token: clean, hot: false }];

  const result: { token: string; hot: boolean }[] = [];
  let cursor = 0;
  while (cursor < clean.length) {
    let matched: string | null = null;
    for (const h of valid) {
      if (clean.startsWith(h, cursor)) {
        matched = h;
        break;
      }
    }
    if (matched) {
      result.push({ token: matched, hot: true });
      cursor += matched.length;
    } else {
      const next = result[result.length - 1];
      if (next && !next.hot) next.token += clean[cursor];
      else result.push({ token: clean[cursor], hot: false });
      cursor += 1;
    }
  }
  return result;
}

const FONT_STACK = "'Microsoft YaHei', 'PingFang SC', 'Noto Sans CJK SC', sans-serif";

const BeatScene: React.FC<{
  beat: SentenceBeat;
  index: number;
  total: number;
  styleKey: SentenceStyle;
  accent: FusionAccent;
  brandTag: string;
  title: string;
}> = ({ beat, index, total, styleKey, accent, brandTag, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spec = STYLE_SPECS[styleKey] || STYLE_SPECS.editorial;
  const dur = Math.max(1, beat.durationInFrames);

  const dx = noise2D(`dx-${beat.id}`, frame / 42, index * 1.7) * spec.driftAmp;
  const dy = noise2D(`dy-${beat.id}`, frame / 48, index * 2.3) * spec.driftAmp;
  const scale = interpolate(frame, [0, dur], [spec.scaleFrom, spec.scaleTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle opening flash on flash_impact style
  const flashOpacity =
    styleKey === "flash_impact"
      ? interpolate(frame, [0, 6], [0.55, 0], { extrapolateRight: "clamp" })
      : 0;

  const enterT = Math.max(0, Math.min(1, frame / 18));
  const enter = spec.transitions === "fast_slide" ? EASING_PRESETS.snappyPop(enterT) : EASING_PRESETS.appleOut(enterT);
  const capY = interpolate(enter, [0, 1], [36, 0]);
  const capOpacity = interpolate(frame, [0, 7], [0, 1], { extrapolateRight: "clamp" });
  const useLiquidGlass = spec.captionMode === "glass" || styleKey === "luxury_gold" || styleKey === "prism_wipe";
  const enableRollingMetrics = styleKey === "bento_spec" || styleKey === "price_tag" || styleKey === "flash_impact" || styleKey === "blueprint_grid";

  const hasKaraoke = Array.isArray(beat.karaoke) && beat.karaoke.length > 0;
  const tokens = splitCaptionTokens(beat.text, beat.highlights);
  const usePaper = spec.captionMode === "card_paper" || (spec.alternatePaper && index % 2 === 1);
  const progressPct = ((index + Math.min(1, frame / dur)) / Math.max(1, total)) * 100;

  const isFramed =
    spec.frameMode === "polaroid" ||
    spec.frameMode === "gallery" ||
    spec.frameMode === "notebook" ||
    spec.frameMode === "cafe" ||
    spec.frameMode === "blueprint";

  const videoEl = beat.videoFile ? (
    <AbsoluteFill
      style={{
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      <OffthreadVideo
        src={staticFile(beat.videoFile)}
        startFrom={Math.max(0, Math.round((beat.startSec ?? 0) * fps))}
        playbackRate={beat.playbackRate ?? 1}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 30% 25%, ${accent.paperAccent}55, ${accent.studioBg} 72%)`,
      }}
    />
  );

  // Caption container visual style
  const captionBoxStyle: React.CSSProperties = (() => {
    if (spec.captionMode === "bare") {
      return { background: "transparent", border: "none", padding: "12px 20px" };
    }
    if (spec.captionMode === "banner") {
      return {
        background: accent.primary,
        color: accent.paperInk,
        padding: "16px 28px",
        borderRadius: 14,
        boxShadow: "0 14px 36px rgba(0,0,0,0.42)",
        transform: "skewX(-4deg)",
      };
    }
    if (spec.captionMode === "ribbon") {
      return {
        background: accent.paperAccent,
        color: "#FFFFFF",
        padding: "16px 30px",
        borderRadius: 18,
        border: `3px solid ${accent.primary}`,
        boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
      };
    }
    if (spec.captionMode === "bento") {
      return {
        background: "rgba(12,12,16,0.84)",
        borderLeft: `8px solid ${accent.primary}`,
        borderTop: "1px solid rgba(255,255,255,0.16)",
        borderRight: "1px solid rgba(255,255,255,0.16)",
        borderBottom: "1px solid rgba(255,255,255,0.16)",
        borderRadius: 16,
        padding: "20px 28px",
        backdropFilter: "blur(12px)",
        boxShadow: "0 18px 46px rgba(0,0,0,0.38)",
        textAlign: "left",
        width: "100%",
      };
    }
    if (spec.captionMode === "glass") {
      return {
        background: "rgba(255,255,255,0.14)",
        border: `1.5px solid ${accent.primary}88`,
        borderRadius: 24,
        padding: "20px 30px",
        backdropFilter: "blur(16px)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.32)",
      };
    }
    if (spec.captionMode === "noir") {
      return {
        background: "rgba(0,0,0,0.68)",
        borderTop: `1px solid ${accent.primary}99`,
        borderBottom: `1px solid ${accent.primary}99`,
        padding: "18px 34px",
        letterSpacing: "0.06em",
      };
    }
    if (usePaper) {
      return {
        background: "rgba(250,247,242,0.95)",
        border: `2px solid ${accent.paperAccent}`,
        borderRadius: 18,
        padding: "20px 28px",
        boxShadow: "0 18px 42px rgba(0,0,0,0.22)",
      };
    }
    return {
      background: "rgba(12,12,16,0.74)",
      border: "1px solid rgba(255,255,255,0.18)",
      borderRadius: 20,
      padding: "20px 30px",
      backdropFilter: "blur(10px)",
      boxShadow: "0 18px 46px rgba(0,0,0,0.36)",
    };
  })();

  const isLightCaption = spec.captionMode === "banner" || (usePaper && spec.captionMode !== "ribbon" && spec.captionMode !== "glass" && spec.captionMode !== "bento" && spec.captionMode !== "noir" && spec.captionMode !== "bare");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isFramed ? accent.paperBg : accent.studioBg,
        overflow: "hidden",
        fontFamily: FONT_STACK,
      }}
    >
      {/* Framed background grid textures for blueprint / notebook / gallery / polaroid */}
      {(spec.frameMode === "blueprint" || spec.frameMode === "notebook") && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${accent.paperAccent}1A 1px, transparent 1px), linear-gradient(90deg, ${accent.paperAccent}1A 1px, transparent 1px)`,
            backgroundSize: spec.frameMode === "blueprint" ? "44px 44px" : "60px 60px",
          }}
        />
      )}

      {/* Video canvas: full-bleed OR editorial framed card */}
      {isFramed ? (
        <div
          style={{
            position: "absolute",
            top: spec.frameMode === "gallery" ? 130 : 150,
            left: spec.frameMode === "gallery" ? 56 : 44,
            right: spec.frameMode === "gallery" ? 56 : 44,
            bottom: spec.frameMode === "polaroid" ? 490 : 460,
            borderRadius: spec.frameMode === "gallery" ? 6 : 22,
            overflow: "hidden",
            border:
              spec.frameMode === "blueprint"
                ? `3px solid ${accent.paperAccent}`
                : spec.frameMode === "polaroid"
                  ? "14px solid #FFFFFF"
                  : `2px solid ${accent.paperInk}26`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
            backgroundColor: accent.studioBg,
          }}
        >
          {videoEl}
        </div>
      ) : (
        videoEl
      )}

      {/* Cinematic readability vignette for full-bleed styles */}
      {!isFramed && (
        <AbsoluteFill
          style={{
            background:
              styleKey === "noir_cinema" || styleKey === "luxury_gold"
                ? "linear-gradient(180deg, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.12) 28%, rgba(0,0,0,0.18) 62%, rgba(0,0,0,0.88) 100%)"
                : "linear-gradient(180deg, rgba(8,8,10,0.52) 0%, rgba(8,8,10,0.06) 26%, rgba(8,8,10,0.14) 58%, rgba(8,8,10,0.84) 100%)",
          }}
        />
      )}

      {/* Opening flash for flash_impact */}
      {flashOpacity > 0 && (
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: flashOpacity }} />
      )}

      {/* Special decorative overlays */}
      {spec.frameMode === "editorial_bar" && (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12, background: accent.primary }} />
      )}
      {spec.frameMode === "letterbox" && (
        <>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120, background: "#000" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 180, background: "#000" }} />
        </>
      )}
      {spec.frameMode === "luxury" && (
        <div
          style={{
            position: "absolute",
            inset: 30,
            border: `2px solid ${accent.primary}88`,
            borderRadius: 6,
            pointerEvents: "none",
          }}
        />
      )}
      {spec.frameMode === "hud" && (
        <>
          <div style={{ position: "absolute", top: 150, left: 42, width: 48, height: 48, borderTop: `4px solid ${accent.primary}`, borderLeft: `4px solid ${accent.primary}` }} />
          <div style={{ position: "absolute", top: 150, right: 42, width: 48, height: 48, borderTop: `4px solid ${accent.primary}`, borderRight: `4px solid ${accent.primary}` }} />
          <div style={{ position: "absolute", bottom: 420, left: 42, width: 48, height: 48, borderBottom: `4px solid ${accent.primary}`, borderLeft: `4px solid ${accent.primary}` }} />
          <div style={{ position: "absolute", bottom: 420, right: 42, width: 48, height: 48, borderBottom: `4px solid ${accent.primary}`, borderRight: `4px solid ${accent.primary}` }} />
        </>
      )}

      {/* Top masthead */}
      <div
        style={{
          position: "absolute",
          top: spec.frameMode === "letterbox" ? 42 : 54,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {spec.progressStyle !== "hidden" && (
          spec.progressStyle === "segmented" ? (
            <div style={{ display: "flex", gap: 6 }}>
              {Array.from({ length: Math.min(total, 12) }).map((_, si) => (
                <div
                  key={si}
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 99,
                    background: si <= index ? accent.primary : isFramed ? `${accent.paperInk}22` : "rgba(255,255,255,0.24)",
                  }}
                />
              ))}
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                height: spec.progressStyle === "bold" ? 8 : 4,
                borderRadius: 99,
                background: isFramed ? `${accent.paperInk}20` : "rgba(255,255,255,0.22)",
                overflow: "hidden",
              }}
            >
              <div style={{ width: `${progressPct}%`, height: "100%", background: isFramed ? accent.paperAccent : accent.primary }} />
            </div>
          )
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 999,
              background: isFramed ? accent.paperInk : "rgba(12,12,16,0.58)",
              border: `1px solid ${accent.primary}66`,
              color: accent.primary,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            <span>{beat.tag || `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`}</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#FFFFFF", fontWeight: 600 }}>{brandTag}</span>
          </div>
          {index === 0 && title ? (
            <div
              style={{
                padding: "8px 16px",
                borderRadius: spec.frameMode === "sticker" ? 8 : 999,
                transform: spec.frameMode === "sticker" ? "rotate(3deg)" : "none",
                background: isFramed ? accent.paperAccent : accent.primary,
                color: isFramed ? "#FFFFFF" : accent.paperInk,
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              {title.slice(0, 12)}
            </div>
          ) : null}
        </div>
      </div>

      {/* Style signature badge on first beat (KineticChars reveal) */}
      {index === 0 && spec.badgeLabel && (
        <div
          style={{
            position: "absolute",
            top: isFramed ? 186 : 154,
            left: isFramed ? 72 : 48,
            transform: `scale(${interpolate(enter, [0, 1], [0.84, 1])}) ${spec.frameMode === "sticker" ? "rotate(-4deg)" : ""}`,
            padding: "9px 22px",
            borderRadius: spec.frameMode === "luxury" ? 4 : 12,
            background: accent.primary,
            color: accent.paperInk,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: "0.05em",
            boxShadow: "0 12px 30px rgba(0,0,0,0.34)",
          }}
        >
          <KineticChars text={spec.badgeLabel} startFrame={2} stagger={1.1} durationFrames={12} />
        </div>
      )}

      {/* Bottom caption stage (Douyin / XHS safe zone) */}
      <div
        style={{
          position: "absolute",
          left: 52,
          right: 52,
          bottom: isFramed ? 225 : spec.frameMode === "letterbox" ? 215 : 265,
          display: "flex",
          flexDirection: "column",
          alignItems: spec.captionMode === "bento" ? "stretch" : "center",
          transform: `translateY(${capY}px)`,
          opacity: capOpacity,
        }}
      >
        {(() => {
          const captionContent = hasKaraoke
            ? beat.karaoke!.map((w, wi) => {
                const active = frame >= w.startFrame && frame <= w.endFrame;
                const passed = frame > w.endFrame;
                const activeColor = spec.captionMode === "banner" ? accent.paperAccent : spec.captionMode === "ribbon" ? accent.primary : isLightCaption ? accent.paperAccent : accent.primary;
                const baseColor = isLightCaption ? accent.paperInk : "#FFFFFF";
                const dimColor = isLightCaption ? "rgba(28,25,23,0.45)" : "rgba(255,255,255,0.62)";
                return (
                  <span
                    key={wi}
                    style={{
                      display: "inline-block",
                      marginRight: 4,
                      color: active ? activeColor : passed ? baseColor : dimColor,
                      transform: active ? "scale(1.08)" : "scale(1)",
                      textShadow:
                        spec.captionMode === "bare"
                          ? "0 4px 18px rgba(0,0,0,0.95), 0 0 3px #000"
                          : isLightCaption
                            ? "none"
                            : "0 2px 12px rgba(0,0,0,0.58)",
                    }}
                  >
                    {enableRollingMetrics
                      ? splitMetricSegments(w.word).map((seg, si) =>
                          seg.isMetric ? (
                            <RollingNumber key={si} text={seg.value} startFrame={Math.max(1, w.startFrame - 2)} durationFrames={18} accentColor={accent.primary} />
                          ) : (
                            <React.Fragment key={si}>{seg.value}</React.Fragment>
                          )
                        )
                      : w.word}
                  </span>
                );
              })
            : tokens.map((t, ti) => (
                <span
                  key={ti}
                  style={{
                    color: t.hot
                      ? spec.captionMode === "banner"
                        ? accent.paperAccent
                        : isLightCaption
                          ? accent.paperAccent
                          : accent.primary
                      : isLightCaption
                        ? accent.paperInk
                        : "#FFFFFF",
                    textShadow:
                      spec.captionMode === "bare"
                        ? "0 4px 18px rgba(0,0,0,0.95), 0 0 3px #000"
                        : isLightCaption
                          ? "none"
                          : "0 2px 12px rgba(0,0,0,0.55)",
                  }}
                >
                  {enableRollingMetrics
                    ? splitMetricSegments(t.token).map((seg, si) =>
                        seg.isMetric ? (
                          <RollingNumber key={si} text={seg.value} startFrame={2} durationFrames={20} accentColor={accent.primary} />
                        ) : (
                          <React.Fragment key={si}>{seg.value}</React.Fragment>
                        )
                      )
                    : t.token}
                </span>
              ));

          if (useLiquidGlass) {
            return (
              <LiquidGlassCard
                accentColor={accent.primary}
                radius={styleKey === "luxury_gold" ? 12 : 24}
                padding="20px 32px"
                dark={true}
                style={{
                  maxWidth: "100%",
                  textAlign: "center",
                  lineHeight: 1.38,
                  fontSize: spec.captionSize,
                  fontWeight: 800,
                }}
              >
                {captionContent}
              </LiquidGlassCard>
            );
          }
          return (
            <div
              style={{
                maxWidth: "100%",
                textAlign: "center",
                lineHeight: 1.38,
                fontSize: spec.captionSize,
                fontWeight: 800,
                ...captionBoxStyle,
              }}
            >
              {captionContent}
            </div>
          );
        })()}
      </div>
    </AbsoluteFill>
  );
};

export const SentenceReel: React.FC<SentenceReelProps> = (rawProps) => {
  const props = { ...DEFAULT_SENTENCE_REEL_PROPS, ...rawProps };
  const beats = props.beats?.length ? props.beats : DEFAULT_SENTENCE_REEL_PROPS.beats;
  const styleKey: SentenceStyle = (props.style && STYLE_SPECS[props.style] ? props.style : "editorial") as SentenceStyle;
  const spec = STYLE_SPECS[styleKey];
  const accent = resolveAccent(props.accentKey, props.accent);
  const tf = Math.max(0, Math.min(18, props.transitionFrames ?? 8));
  const width = props.width ?? 1080;
  const height = props.height ?? 1920;

  let cursor = 0;
  const scheduled = beats.map((beat, idx) => {
    const startFrame = cursor;
    const overlap = idx < beats.length - 1 ? Math.min(tf, Math.max(0, Math.floor(beat.durationInFrames / 3))) : 0;
    cursor += beat.durationInFrames - overlap;
    return { beat, idx, startFrame, overlap };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: accent.studioBg }}>
      {props.bgmFile ? <Audio src={staticFile(props.bgmFile)} volume={props.bgmVolume ?? 0.72} /> : null}
      {scheduled.map((s) =>
        s.beat.audioFile ? (
          <Sequence key={`aud-${s.beat.id}-${s.idx}`} from={s.startFrame} durationInFrames={s.beat.durationInFrames}>
            <Audio src={staticFile(s.beat.audioFile)} volume={1.0} />
          </Sequence>
        ) : null
      )}
      <TransitionSeries>
        {scheduled.map((s, idx) => (
          <React.Fragment key={`seq-${s.beat.id}-${idx}`}>
            <TransitionSeries.Sequence durationInFrames={s.beat.durationInFrames}>
              <BeatScene
                beat={s.beat}
                index={idx}
                total={beats.length}
                styleKey={styleKey}
                accent={accent}
                brandTag={props.brandTag || "AI VIDEO FACTORY"}
                title={props.title || ""}
              />
            </TransitionSeries.Sequence>
            {idx < scheduled.length - 1 && s.overlap > 0 && (
              <TransitionSeries.Transition
                presentation={resolveTransition(spec, idx, width, height)}
                timing={linearTiming({ durationInFrames: s.overlap })}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  );
};

export const SentenceCover3x4: React.FC<SentenceCoverProps> = (rawProps) => {
  const props = { ...DEFAULT_SENTENCE_COVER_PROPS, ...rawProps };
  const accent = resolveAccent(props.accentKey, props.accent);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: accent.paperBg,
        fontFamily: FONT_STACK,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${accent.paperInk}0E 1px, transparent 1px), linear-gradient(90deg, ${accent.paperInk}0E 1px, transparent 1px)`,
          backgroundSize: "52px 52px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 56,
          right: 56,
          bottom: 430,
          borderRadius: 28,
          overflow: "hidden",
          backgroundColor: accent.studioBg,
          boxShadow: "0 26px 64px rgba(0,0,0,0.28)",
          border: `4px solid ${accent.paperInk}`,
        }}
      >
        {props.heroImage ? (
          <Img src={staticFile(props.heroImage)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <AbsoluteFill style={{ background: `linear-gradient(135deg, ${accent.studioBg}, ${accent.paperAccent})` }} />
        )}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.35) 100%)" }} />
        {props.eyebrow ? (
          <div style={{ position: "absolute", top: 34, left: 34 }}>
            <LiquidGlassCard accentColor={accent.primary} radius={999} padding="12px 26px" dark={true}>
              <span style={{ color: accent.primary, fontSize: 30, fontWeight: 800, letterSpacing: "0.06em" }}>
                {props.eyebrow}
              </span>
            </LiquidGlassCard>
          </div>
        ) : null}
        {props.badge ? (
          <div style={{ position: "absolute", top: 34, right: 34, padding: "14px 28px", borderRadius: 16, background: accent.primary, color: accent.paperInk, fontSize: 34, fontWeight: 900, boxShadow: "0 12px 26px rgba(0,0,0,0.3)" }}>
            {props.badge}
          </div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 58, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.06, color: accent.paperInk, letterSpacing: "-0.02em" }}>
          {props.headlineLine1}
        </div>
        <div style={{ display: "inline-flex", alignSelf: "flex-start", padding: "8px 22px", borderRadius: 14, background: accent.paperAccent, color: "#FFFFFF", fontSize: 78, fontWeight: 900, lineHeight: 1.12 }}>
          {props.headlineLine2}
        </div>
        {props.subline ? (
          <div style={{ fontSize: 32, fontWeight: 700, color: `${accent.paperInk}CC`, marginTop: 4 }}>
            {props.subline}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
