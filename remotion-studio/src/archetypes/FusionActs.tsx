import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evolvePath } from "@remotion/paths";
import { Lottie } from "@remotion/lottie";
import {
  Check,
  Layers,
  MessageCircleHeart,
  ScanLine,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  makeCheckBadgeLottie,
  makeShockwaveLottie,
  makeSparkleLottie,
} from "../lottie/stickers";
import type { FusionDirectorRecipe } from "./fusionTypes";

export const FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Helvetica Neue", sans-serif';
export const FONT_SERIF =
  '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';
export const FONT_NOTE =
  '"Kaiti SC", "STKaiti", "PingFang SC", "Hiragino Sans GB", serif';

export interface KaraokeWord {
  word: string;
  startFrame: number;
  endFrame: number;
}
export interface KaraokeLine {
  text: string;
  startFrame: number;
  endFrame: number;
  words: KaraokeWord[];
}
export interface BeatTiming {
  id: string;
  audioFile: string;
  effectiveStartFrame: number;
  voiceDurSec: number;
  durationSec: number;
  durationInFrames: number;
  karaoke: KaraokeLine[];
}

const SHOCKWAVE_MAP: Record<string, any> = {
  "#FFE033": makeShockwaveLottie("#FFE033"),
  "#38BDF8": makeShockwaveLottie("#38BDF8"),
  "#FF5A36": makeShockwaveLottie("#FF5A36"),
  "#34D399": makeShockwaveLottie("#34D399"),
};
const SPARKLE_CREAM = makeSparkleLottie("#FFF1A8");
const SPARKLE_GOLD = makeSparkleLottie("#D8A657");
const CHECK_GREEN = makeCheckBadgeLottie("#22C55E", "#FFFFFF");

/* -------------------------------------------------------------------------- */
/* Shared Caption Bar                                                         */
/* -------------------------------------------------------------------------- */
export const FusionCaption: React.FC<{
  timing: BeatTiming;
  frame: number;
  mode: "dark_stroke" | "paper_ink" | "studio_gold";
  accentColor: string;
  paperInk?: string;
}> = ({ timing, frame, mode, accentColor, paperInk = "#1C1917" }) => {
  const activeLine =
    timing.karaoke.find((l) => frame >= l.startFrame - 2 && frame <= l.endFrame + 8) ??
    timing.karaoke[timing.karaoke.length - 1];
  if (!activeLine) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 52,
        right: 52,
        bottom: 184,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 12,
        zIndex: 40,
      }}
    >
      {activeLine.words.map((w, wi) => {
        const isActive = frame >= w.startFrame && frame <= w.endFrame + 4;
        if (mode === "paper_ink") {
          return (
            <span
              key={wi}
              style={{
                fontFamily: FONT_SANS,
                fontSize: 44,
                fontWeight: 900,
                color: isActive ? "#FFFFFF" : paperInk,
                backgroundColor: isActive ? paperInk : "rgba(255,255,255,0.82)",
                padding: "4px 14px",
                borderRadius: 10,
                boxShadow: isActive ? "0 6px 16px rgba(0,0,0,0.16)" : "none",
              }}
            >
              {w.word}
            </span>
          );
        }
        return (
          <span
            key={wi}
            style={{
              fontFamily: FONT_SANS,
              fontSize: mode === "dark_stroke" ? 50 : 44,
              fontWeight: 900,
              color: isActive ? accentColor : "#FFFFFF",
              WebkitTextStroke: mode === "dark_stroke" ? "4px #08080A" : "0px transparent",
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,0.92)",
              letterSpacing: 1,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

/* ========================================================================== */
/* ACT 1 HOOK MODULES (3 genuinely different architectures!)                    */
/* ========================================================================== */
export const HookActRenderer: React.FC<{
  cfg: any;
  beat: any;
  timing: BeatTiming;
  recipe: FusionDirectorRecipe;
}> = ({ cfg, beat, timing, recipe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = recipe.accent;
  const shockwave = SHOCKWAVE_MAP[accent.primary] ?? SHOCKWAVE_MAP["#FFE033"];
  const hookVideo1 = beat.videoFile || cfg.videoFile;
  const hookVideo2 = beat.videoFile2 || beat.videoFile || cfg.videoFile;
  const hookSubline = beat.subline || "高颜值秋冬爆款实拍";
  const hookPainBadge = beat.painBadge || "解决秋冬核心痛点";
  const hookEyebrow = beat.eyebrow || "2026 WINTER · 实拍测评";
  const hookTopTag = beat.topTag || "WINTER LOOKBOOK · 实拍测评";

  /* --- Variant 1D: Classic Warm Lookbook Editorial Banner (from product_ad_9x16) --- */
  if (recipe.hookModule === "editorial_banner") {
    const enter = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 14, stiffness: 180 } });
    const subIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 185 } });
    return (
      <AbsoluteFill style={{ backgroundColor: accent.studioBg, overflow: "hidden" }}>
        <Audio src={staticFile("audio_product/sfx_whoosh.wav")} volume={0.65} />
        <OffthreadVideo
          src={staticFile(hookVideo1)}
          startFrom={Math.round(beat.videoStartSec * fps)}
          playbackRate={1.04}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 35%",
            transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.02, 1.09])})`,
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(16,12,10,0.68) 0%, rgba(16,12,10,0.12) 34%, rgba(16,12,10,0.08) 64%, rgba(16,12,10,0.78) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 86,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 2.5,
            color: "rgba(255,248,240,0.82)",
          }}
        >
          <span>● {hookTopTag}</span>
          <span>01 / HOOK</span>
        </div>
        <div
          style={{
            position: "absolute",
            top: 196,
            left: 56,
            right: 56,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: "rgba(18,14,12,0.76)",
              border: `1.5px solid ${accent.primary}`,
              color: accent.primary,
              padding: "10px 22px",
              borderRadius: 99,
              fontFamily: FONT_SANS,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 1.5,
            }}
          >
            ✦ {hookEyebrow}
          </div>
          <div
            style={{
              marginTop: 22,
              fontFamily: FONT_SANS,
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.14,
              color: "#FFFFFF",
              textShadow: "0 8px 28px rgba(0,0,0,0.65)",
            }}
          >
            {beat.bigWordTop}
            <br />
            <span style={{ color: accent.primary }}>{beat.bigWordMain}</span>
          </div>
          <div
            style={{
              marginTop: 22,
              display: "inline-block",
              backgroundColor: "rgba(255,255,255,0.92)",
              color: accent.paperInk,
              padding: "12px 24px",
              borderRadius: 10,
              fontFamily: FONT_SANS,
              fontSize: 30,
              fontWeight: 800,
              opacity: subIn,
              transform: `translateX(${interpolate(subIn, [0, 1], [-24, 0])}px)`,
              boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
            }}
          >
            {hookSubline}
          </div>
        </div>
        <FusionCaption timing={timing} frame={frame} mode="studio_gold" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 1B: Split-Screen Pain vs Solution Compare --- */
  if (recipe.hookModule === "split_compare") {
    const enter = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
    const zigProg = interpolate(frame, [4, 24], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const zigD = "M 0 960 L 220 935 L 360 985 L 560 930 L 740 985 L 920 938 L 1080 962";
    const zigEvo = evolvePath(zigProg, zigD);

    return (
      <AbsoluteFill style={{ backgroundColor: "#090B10", overflow: "hidden" }}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.75} />

        {/* TOP HALF: Live try-on full drape */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 960, overflow: "hidden" }}>
          <OffthreadVideo
            src={staticFile(hookVideo1)}
            startFrom={Math.round(beat.videoStartSec * fps)}
            playbackRate={1.12}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 32%",
              transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.06, 1.15])})`,
            }}
          />
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0.45) 100%)",
            }}
          />
          {/* Top pain-point badge */}
          <div
            style={{
              position: "absolute",
              top: 148,
              left: 52,
              right: 52,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: enter,
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(18,18,22,0.85)",
                border: "2px solid rgba(255,90,54,0.7)",
                borderRadius: 16,
                padding: "14px 24px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontFamily: FONT_SANS,
                fontSize: 32,
                fontWeight: 900,
                color: "#FFFFFF",
              }}
            >
              <X size={28} color="#FF5A36" strokeWidth={3.5} />
              {hookPainBadge}
            </div>
            <div
              style={{
                backgroundColor: accent.primary,
                color: "#090B10",
                borderRadius: 14,
                padding: "12px 20px",
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 900,
              }}
            >
              实拍对比
            </div>
          </div>
        </div>

        {/* BOTTOM HALF: Close-up fleece & walking angle */}
        <div style={{ position: "absolute", top: 960, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
          <OffthreadVideo
            src={staticFile(hookVideo2)}
            startFrom={Math.round(beat.videoStartSec2 * fps)}
            playbackRate={1.08}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 55%",
              transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.12, 1.04])})`,
            }}
          />
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.08) 45%, rgba(0,0,0,0.78) 100%)",
            }}
          />
        </div>

        {/* Animated SVG lightning zigzag seam dividing top & bottom */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path
            d={zigD}
            fill="none"
            stroke="#090B10"
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={zigEvo.strokeDasharray}
            strokeDashoffset={zigEvo.strokeDashoffset}
          />
          <path
            d={zigD}
            fill="none"
            stroke={accent.primary}
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={zigEvo.strokeDasharray}
            strokeDashoffset={zigEvo.strokeDashoffset}
          />
        </svg>

        {/* Center punch headline pill straddling seam */}
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            top: 865,
            backgroundColor: "#0D1017",
            border: `4px solid ${accent.primary}`,
            borderRadius: 24,
            padding: "26px 32px",
            textAlign: "center",
            boxShadow: "0 20px 48px rgba(0,0,0,0.65)",
            transform: `scale(${interpolate(enter, [0, 1], [1.35, 1])})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 32,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: 2,
            }}
          >
            {beat.bigWordTop}
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: FONT_SANS,
              fontSize: 74,
              fontWeight: 900,
              color: accent.primary,
              lineHeight: 1.08,
            }}
          >
            {beat.bigWordMain}
          </div>
        </div>

        <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 1C: Magazine Polaroid Flash Burst -> Live Try-On --- */
  if (recipe.hookModule === "magazine_flash") {
    const burstFrames = 36; // first 1.2s rapid 3-color Polaroid editorial flash!
    const inBurst = frame < burstFrames;
    const burstIdx = Math.min(2, Math.floor(frame / 12));
    const enter = spring({
      frame: Math.max(0, frame - burstFrames),
      fps,
      config: { damping: 14, stiffness: 200 },
    });

    if (inBurst) {
      const col = cfg.colors[burstIdx];
      const localF = frame % 12;
      return (
        <AbsoluteFill style={{ backgroundColor: accent.paperBg, overflow: "hidden" }}>
          <Sequence from={0}>
            <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.7} />
          </Sequence>
          <Sequence from={12}>
            <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.7} />
          </Sequence>
          <Sequence from={24}>
            <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.7} />
          </Sequence>

          <div
            style={{
              position: "absolute",
              inset: 76,
              top: 230,
              bottom: 340,
              backgroundColor: "#FFFFFF",
              padding: "24px 24px 86px 24px",
              borderRadius: 18,
              border: `3px solid ${accent.paperInk}`,
              boxShadow: "14px 14px 0px rgba(0,0,0,0.14)",
              transform: `rotate(${(burstIdx - 1) * 3.5}deg) scale(${1.04 - localF * 0.004})`,
            }}
          >
            <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 10 }}>
              <Img
                src={staticFile(col.image)}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 65%" }}
              />
            </div>
            <div
              style={{
                marginTop: 18,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontFamily: FONT_SERIF,
                fontSize: 40,
                fontWeight: 900,
                color: accent.paperInk,
              }}
            >
              <span>WINTER ISSUE · 0{burstIdx + 1}</span>
              <span style={{ color: accent.paperAccent }}>{col.name}</span>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 108,
              left: 64,
              right: 64,
              textAlign: "center",
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 900,
              color: accent.paperInk,
              letterSpacing: 4,
            }}
          >
            WINTER LOOKBOOK
          </div>
          <FusionCaption
            timing={timing}
            frame={frame}
            mode="paper_ink"
            accentColor={accent.primary}
            paperInk={accent.paperInk}
          />
        </AbsoluteFill>
      );
    }

    return (
      <AbsoluteFill style={{ backgroundColor: "#08080A", overflow: "hidden" }}>
        <Sequence from={burstFrames}>
          <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.7} />
        </Sequence>
        <OffthreadVideo
          src={staticFile(cfg.videoFile)}
          startFrom={Math.round(beat.videoStartSec * fps)}
          playbackRate={1.1}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 35%",
            transform: `scale(${interpolate(enter, [0, 1], [1.14, 1.03])})`,
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.06) 30%, rgba(0,0,0,0.06) 65%, rgba(0,0,0,0.8) 100%)",
          }}
        />
        {/* High-fashion masthead overlay */}
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 56,
            right: 56,
            borderTop: "2px solid rgba(255,255,255,0.65)",
            borderBottom: "2px solid rgba(255,255,255,0.65)",
            padding: "22px 0",
            textAlign: "center",
            opacity: enter,
          }}
        >
          <div
            style={{
              display: "inline-block",
              backgroundColor: "rgba(10,10,12,0.68)",
              padding: "6px 22px",
              borderRadius: 99,
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: 5,
              color: accent.primary,
              textShadow: "0 2px 12px rgba(0,0,0,0.85)",
            }}
          >
            {beat.bigWordTop}
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: FONT_SERIF,
              fontSize: 82,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 2,
              textShadow: "0 8px 24px rgba(0,0,0,0.6)",
            }}
          >
            {beat.bigWordMain}
          </div>
        </div>
        <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 1A (Default): Kinetic Slam Zero-Card Hook --- */
  const midCut = Math.floor(timing.durationInFrames * 0.5);
  const secondHalf = frame >= midCut;
  const localHit = secondHalf ? frame - midCut : frame;
  const hitPop = spring({
    frame: localHit,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.55 },
  });
  const bgScale = secondHalf
    ? interpolate(hitPop, [0, 1], [1.22, 1.1])
    : interpolate(hitPop, [0, 1], [1.16, 1.04]);
  const flashOp = interpolate(localHit, [0, 4], [0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titlePop = spring({ frame, fps, config: { damping: 11, stiffness: 270, mass: 0.5 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.75} />
      <Sequence from={midCut}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.48} />
      </Sequence>
      <OffthreadVideo
        src={staticFile(secondHalf ? hookVideo2 : hookVideo1)}
        startFrom={Math.round((secondHalf ? beat.videoStartSec2 : beat.videoStartSec) * fps)}
        playbackRate={beat.playbackRate}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: secondHalf ? "center 45%" : "center 35%",
          transform: `scale(${bgScale})`,
          filter: "contrast(1.08) saturate(1.12)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.06) 28%, rgba(0,0,0,0.06) 62%, rgba(0,0,0,0.78) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "22%",
          width: 400,
          height: 400,
          transform: "translate(-50%, -50%)",
          opacity: 0.86,
        }}
      >
        <Lottie animationData={shockwave} loop />
      </div>
      <div
        style={{
          position: "absolute",
          left: 44,
          right: 44,
          top: 205,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          transform: `scale(${interpolate(titlePop, [0, 1], [1.6, 1])}) rotate(-2.8deg)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 52,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: 3,
            WebkitTextStroke: "3px #0A0A0D",
            paintOrder: "stroke fill",
            textShadow: "0 8px 22px rgba(0,0,0,0.78)",
          }}
        >
          {beat.bigWordTop}
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_SANS,
            fontSize: 102,
            fontWeight: 900,
            lineHeight: 1.06,
            color: accent.primary,
            WebkitTextStroke: "6px #0A0A0D",
            paintOrder: "stroke fill",
            textShadow: "0 14px 36px rgba(0,0,0,0.85)",
          }}
        >
          {beat.bigWordMain}
        </div>
      </div>
      <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
      {flashOp > 0.01 && <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: flashOp }} />}
    </AbsoluteFill>
  );
};

/* ========================================================================== */
/* ACT 2 PROOF MODULES (Chalk Circle | Glass Magnifier Loupe | Laser Scanner) */
/* ========================================================================== */
export const ProofActRenderer: React.FC<{
  cfg: any;
  beat: any;
  timing: BeatTiming;
  recipe: FusionDirectorRecipe;
}> = ({ cfg, beat, timing, recipe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = recipe.accent;
  const proofVideo = beat.videoFile || cfg.videoFile;
  const macroLabel = beat.macroLabel || "MACRO 2.0× · 实拍细节";
  const proofBadge = beat.proofBadge || "实拍翻里 · 拒绝虚标";
  const rows = beat.proofRows || [
    { k: "500g 分量", v: "扎实加绒 · 寒冬不透风" },
    { k: "黄金配比", v: "88.5% 聚酯 + 8.1% 粘胶" },
    { k: "3.4% 氨纶", v: "软糯微弹 · 久坐不易鼓包" },
  ];
  const ticks = beat.scanTicks || [
    { k: "克重实测", v: "500g 重工加厚" },
    { k: "内里工艺", v: "密织暖绒 · 零掉毛" },
    { k: "抗寒锁温", v: "寒冬零透风" },
  ];

  /* --- Variant 2D: Classic Slow-Mo Video + 3 Sleek Frosted Glass Spec Rows (from product_ad_9x16) --- */
  if (recipe.proofModule === "glass_spec_rows") {
    const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
    return (
      <AbsoluteFill style={{ backgroundColor: accent.studioBg, overflow: "hidden" }}>
        <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.6} />
        <OffthreadVideo
          src={staticFile(proofVideo)}
          startFrom={Math.round(beat.videoStartSec * fps)}
          playbackRate={beat.playbackRate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 38%",
            transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.02, 1.07])})`,
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(16,12,10,0.68) 0%, rgba(16,12,10,0.08) 32%, rgba(16,12,10,0.12) 56%, rgba(16,12,10,0.86) 100%)",
          }}
        />
        <div style={{ position: "absolute", top: 150, left: 56, right: 56, opacity: enter }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: accent.paperAccent,
              color: "#FFFFFF",
              padding: "10px 24px",
              borderRadius: 99,
              fontFamily: FONT_SANS,
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: 1,
            }}
          >
            {proofBadge}
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: FONT_SANS,
              fontSize: 74,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: "0 8px 26px rgba(0,0,0,0.7)",
            }}
          >
            {beat.label}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            bottom: 300,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {rows.map((r: any, ri: number) => {
            const rp = spring({
              frame: Math.max(0, frame - 8 - ri * 8),
              fps,
              config: { damping: 15, stiffness: 160 },
            });
            return (
              <div
                key={r.k}
                style={{
                  backgroundColor: "rgba(18,15,13,0.84)",
                  border: `1.5px solid rgba(255,244,225,0.22)`,
                  borderLeft: `6px solid ${accent.primary}`,
                  borderRadius: 16,
                  padding: "20px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  opacity: rp,
                  transform: `translateY(${interpolate(rp, [0, 1], [24, 0])}px)`,
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 900, color: accent.primary }}>
                  {r.k}
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 29, fontWeight: 700, color: "#FAF6F0" }}>
                  {r.v}
                </span>
              </div>
            );
          })}
        </div>
        <FusionCaption timing={timing} frame={frame} mode="studio_gold" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 2B: Circular Optical Magnifying Loupe + Technical Caliper --- */
  if (recipe.proofModule === "loupe_magnifier") {
    const enter = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
    const caliperProg = interpolate(frame, [10, 32], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const caliperD = "M 530 1090 L 660 820 L 960 820";
    const caliperEvo = evolvePath(caliperProg, caliperD);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0E1014", overflow: "hidden" }}>
        <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.6} />
        <OffthreadVideo
          src={staticFile(proofVideo)}
          startFrom={Math.round(beat.videoStartSec * fps)}
          playbackRate={beat.playbackRate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 38%",
            transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.02, 1.08])})`,
            filter: "brightness(0.86) contrast(1.06)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.08) 32%, rgba(0,0,0,0.75) 100%)",
          }}
        />

        {/* Animated technical caliper line */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path
            d={caliperD}
            fill="none"
            stroke={accent.primary}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={caliperEvo.strokeDasharray}
            strokeDashoffset={caliperEvo.strokeDashoffset}
          />
          <circle cx={530} cy={1090} r={12} fill={accent.primary} />
        </svg>

        {/* Optical magnifying glass loupe showing 1.7x macro fleece */}
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 320,
            width: 440,
            height: 440,
            borderRadius: "50%",
            border: `8px solid ${accent.primary}`,
            boxShadow: `0 0 0 12px rgba(10,12,18,0.65), 0 24px 60px rgba(0,0,0,0.72)`,
            overflow: "hidden",
            transform: `scale(${interpolate(enter, [0, 1], [0.45, 1])})`,
          }}
        >
          <Img
            src={staticFile(cfg.fleeceImage)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 55%",
              transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.45, 1.72])})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 34,
              left: 56,
              right: 56,
              textAlign: "center",
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 900,
              color: "#FFFFFF",
              backgroundColor: "rgba(10,12,18,0.72)",
              padding: "6px 14px",
              borderRadius: 99,
              textShadow: "0 2px 8px rgba(0,0,0,0.95)",
              letterSpacing: 1,
            }}
          >
            {macroLabel}
          </div>
        </div>

        {/* Floating spec telemetry right beside loupe */}
        <div
          style={{
            position: "absolute",
            left: 590,
            right: 52,
            top: 470,
            backgroundColor: "rgba(12,16,24,0.86)",
            borderLeft: `6px solid ${accent.primary}`,
            borderRadius: 16,
            padding: "24px 26px",
            opacity: enter,
            transform: `translateX(${interpolate(enter, [0, 1], [48, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 800,
              color: accent.primary,
              letterSpacing: 3,
            }}
          >
            FLEECE INSPECTION
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: FONT_SANS,
              fontSize: 42,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.15,
            }}
          >
            {beat.label}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_SANS,
              fontSize: 26,
              fontWeight: 600,
              color: "rgba(255,255,255,0.82)",
            }}
          >
            {beat.sub}
          </div>
        </div>

        <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 2C: Laser Fabric Scanner Sweep + Telemetry HUD --- */
  if (recipe.proofModule === "radar_scan") {
    const scanY = interpolate(
      frame % 90,
      [0, 45, 90],
      [420, 1340, 420],
      { easing: Easing.inOut(Easing.sin) }
    );
    const enter = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });

    return (
      <AbsoluteFill style={{ backgroundColor: "#0B0D10", overflow: "hidden" }}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_shimmer.wav")} volume={0.62} />
        <OffthreadVideo
          src={staticFile(proofVideo)}
          startFrom={Math.round(beat.videoStartSec * fps)}
          playbackRate={beat.playbackRate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 38%",
            transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.03, 1.09])})`,
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(0,0,0,0.56) 0%, rgba(0,0,0,0.12) 30%, rgba(0,0,0,0.78) 100%)",
          }}
        />

        {/* Animated horizontal scanner beam */}
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            top: scanY,
            height: 4,
            backgroundColor: accent.primary,
            boxShadow: `0 0 26px 6px ${accent.primary}`,
          }}
        />

        {/* Top HUD scanner header */}
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 56,
            right: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontFamily: FONT_SANS,
              fontSize: 30,
              fontWeight: 900,
              color: accent.primary,
              letterSpacing: 3,
            }}
          >
            <ScanLine size={32} color={accent.primary} />
            FABRIC SCANNER · 实拍验绒
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 24,
              fontWeight: 700,
              color: "#FFFFFF",
              backgroundColor: "rgba(0,0,0,0.65)",
              border: `1.5px solid ${accent.primary}`,
              padding: "6px 16px",
              borderRadius: 8,
            }}
          >
            PASS 100%
          </div>
        </div>

        {/* Telemetry tags floating cleanly down left side */}
        <div
          style={{
            position: "absolute",
            top: 230,
            left: 56,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {ticks.map((tk: any, ti: number) => {
            const p = spring({
              frame: Math.max(0, frame - 8 - ti * 10),
              fps,
              config: { damping: 14, stiffness: 160 },
            });
            return (
              <div
                key={tk.k}
                style={{
                  backgroundColor: "rgba(10,12,16,0.8)",
                  borderLeft: `5px solid ${accent.primary}`,
                  borderRadius: 12,
                  padding: "14px 22px",
                  opacity: p * enter,
                  transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: accent.primary }}>
                  {tk.k}
                </div>
                <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>
                  {tk.v}
                </div>
              </div>
            );
          })}
        </div>

        <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 2A (Default): NativeUGC Live Hand-Drawn Chalk Circle --- */
  const drawProg = interpolate(frame, [6, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const arrowProg = interpolate(frame, [18, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textPop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const { cx, cy, rx, ry } = beat.circle;
  const circleD = [
    `M ${cx - rx * 0.85} ${cy - ry * 0.45}`,
    `C ${cx - rx * 0.2} ${cy - ry * 1.08}, ${cx + rx * 0.95} ${cy - ry * 0.92}, ${cx + rx * 1.02} ${cy - ry * 0.05}`,
    `C ${cx + rx * 1.08} ${cy + ry * 0.88}, ${cx + rx * 0.15} ${cy + ry * 1.06}, ${cx - rx * 0.78} ${cy + ry * 0.72}`,
    `C ${cx - rx * 1.12} ${cy + ry * 0.42}, ${cx - rx * 1.05} ${cy - ry * 0.58}, ${cx - rx * 0.55} ${cy - ry * 0.72}`,
  ].join(" ");
  const circleEvo = evolvePath(drawProg, circleD);

  const ax1 = beat.labelX + 180;
  const ay1 = beat.labelY + 122;
  const arrowD = `M ${ax1} ${ay1} Q ${(ax1 + beat.arrowToX) / 2 - 55} ${(ay1 + beat.arrowToY) / 2 - 15} ${beat.arrowToX} ${beat.arrowToY}`;
  const arrowEvo = evolvePath(arrowProg, arrowD);

  return (
    <AbsoluteFill style={{ backgroundColor: "#141210", overflow: "hidden" }}>
      <Sequence from={6}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_marker.wav")} volume={0.72} />
      </Sequence>
      <OffthreadVideo
        src={staticFile(proofVideo)}
        startFrom={Math.round(beat.videoStartSec * fps)}
        playbackRate={beat.playbackRate}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 38%",
          transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.02, 1.08])})`,
          filter: "contrast(1.04) saturate(1.06)",
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.68) 100%)",
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path
          d={circleD}
          fill="none"
          stroke="rgba(0,0,0,0.45)"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={circleEvo.strokeDasharray}
          strokeDashoffset={circleEvo.strokeDashoffset}
        />
        <path
          d={circleD}
          fill="none"
          stroke="#FFF4B8"
          strokeWidth={7.5}
          strokeLinecap="round"
          strokeDasharray={circleEvo.strokeDasharray}
          strokeDashoffset={circleEvo.strokeDashoffset}
        />
        <path
          d={arrowD}
          fill="none"
          stroke="rgba(0,0,0,0.45)"
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={arrowEvo.strokeDasharray}
          strokeDashoffset={arrowEvo.strokeDashoffset}
        />
        <path
          d={arrowD}
          fill="none"
          stroke="#FFF4B8"
          strokeWidth={6.5}
          strokeLinecap="round"
          strokeDasharray={arrowEvo.strokeDasharray}
          strokeDashoffset={arrowEvo.strokeDashoffset}
        />
        <path
          d={`M ${beat.arrowToX - 24} ${beat.arrowToY - 18} L ${beat.arrowToX} ${beat.arrowToY} L ${beat.arrowToX + 18} ${beat.arrowToY - 24}`}
          fill="none"
          stroke="#FFF4B8"
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(arrowProg, [0.82, 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: beat.labelX,
          top: beat.labelY,
          opacity: textPop,
          transform: `translateY(${interpolate(textPop, [0, 1], [22, 0])}px) rotate(-2deg)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_NOTE,
            fontSize: 56,
            fontWeight: 700,
            color: "#FFF6C4",
            WebkitTextStroke: "3.5px rgba(10,8,6,0.88)",
            paintOrder: "stroke fill",
            textShadow: "0 4px 18px rgba(0,0,0,0.92)",
          }}
        >
          {beat.label}
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_SANS,
            fontSize: 30,
            fontWeight: 800,
            color: "#FFFFFF",
            WebkitTextStroke: "2.5px rgba(10,8,6,0.85)",
            paintOrder: "stroke fill",
            textShadow: "0 3px 14px rgba(0,0,0,0.95)",
          }}
        >
          {beat.sub}
        </div>
      </div>
      <div style={{ position: "absolute", left: beat.labelX - 58, top: beat.labelY - 46, width: 110, height: 110 }}>
        <Lottie animationData={SPARKLE_CREAM} loop />
      </div>
      <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
    </AbsoluteFill>
  );
};

/* ========================================================================== */
/* ACT 3 SPEC LAB MODULES (Warm Lab Bars | Blueprint Donut Gauges | Vogue Bento) */
/* ========================================================================== */
export const SpecActRenderer: React.FC<{
  cfg: any;
  beat: any;
  timing: BeatTiming;
  recipe: FusionDirectorRecipe;
}> = ({ cfg, beat, timing, recipe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = recipe.accent;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const insetCaption = beat.insetCaption || "实拍细节特写";
  const barsTitle = beat.barsTitle || "核心实测参数";
  const heroStat = beat.heroStat || "500g";
  const heroTitle = beat.heroTitle || "重工密织暖绒";
  const heroSub = beat.heroSub || "高密面料 · 软糯微弹耐穿";
  const figALabel = beat.figALabel || "FIG.A · 实拍细节特写";
  const figBLabel = beat.figBLabel || "FIG.B · 版型与弹力实拍";
  const polaroidCaption = beat.polaroidCaption || "FIG.01 · STUDIO FIT";
  const polaroidRightTag = beat.polaroidRightTag || "LAB REPORT";
  const polaroidSummaryTitle = beat.polaroidSummaryTitle || "核心工艺亮点";
  const polaroidSummaryText = beat.polaroidSummaryText || "双面细密加绒 · 弹力耐穿";
  const cards = beat.polaroidCards || [
    { tag: "高腰版型", desc: "松紧宽腰 · 舒适不勒肚" },
    { tag: "直筒阔腿", desc: "遮胯遮肉 · 视觉显腿直" },
    { tag: "树脂固色", desc: "垂顺耐穿 · 懒人好打理" },
  ];
  const gauges = beat.gauges || [
    { pct: 88.5, num: "88.5%", title: "聚酯纤维", sub: "抗皱垂顺", ringColor: accent.paperAccent },
    { pct: 8.1, num: "8.1%", title: "粘胶纤维", sub: "软糯亲肤", ringColor: "#0284C7" },
    { pct: 3.4, num: "3.4%", title: "弹力氨纶", sub: "久坐不鼓包", ringColor: "#0F766E" },
  ];

  /* --- Variant 3D: Classic Polaroid Paper Editorial Fit Guide (from product_ad_9x16) --- */
  if (recipe.specModule === "polaroid_paper") {
    return (
      <AbsoluteFill style={{ backgroundColor: accent.paperBg, overflow: "hidden" }}>
        <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.62} />
        <div
          style={{
            position: "absolute",
            top: 96,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "space-between",
            borderBottom: `2px solid ${accent.paperInk}`,
            paddingBottom: 14,
            fontFamily: FONT_SANS,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 2,
          }}
        >
          <span style={{ color: accent.paperInk }}>{beat.issueTag}</span>
          <span style={{ color: accent.paperAccent }}>{polaroidRightTag}</span>
        </div>
        <div
          style={{
            position: "absolute",
            top: 186,
            left: 56,
            right: 56,
            fontFamily: FONT_SANS,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.15,
            color: accent.paperInk,
            opacity: enter,
          }}
        >
          {beat.headlineLine1}
          <br />
          <span style={{ color: accent.paperAccent }}>{beat.headlineLine2}</span>
        </div>
        <div
          style={{
            position: "absolute",
            top: 425,
            left: 56,
            right: 56,
            display: "flex",
            gap: 28,
            alignItems: "flex-start",
          }}
        >
          <div style={{ width: 425, display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                backgroundColor: "#FFFFFF",
                padding: "16px 16px 26px 16px",
                border: `2.5px solid ${accent.paperInk}`,
                borderRadius: 14,
                boxShadow: "8px 8px 0px rgba(26,24,22,0.12)",
              }}
            >
              <div style={{ width: "100%", height: 550, overflow: "hidden", borderRadius: 8 }}>
                <Img
                  src={staticFile(beat.photoMain)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 65%",
                    transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.0, 1.07])})`,
                  }}
                />
              </div>
              <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: "#6E6860", letterSpacing: 1.5 }}>
                {polaroidCaption}
              </div>
            </div>
            <div
              style={{
                backgroundColor: "#FFFFFF",
                padding: "12px 12px 18px 12px",
                border: `2.5px solid ${accent.paperInk}`,
                borderRadius: 14,
                boxShadow: "6px 6px 0px rgba(26,24,22,0.1)",
              }}
            >
              <div style={{ width: "100%", height: 175, overflow: "hidden", borderRadius: 8 }}>
                <Img src={staticFile(beat.photoInset)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 22, fontWeight: 800, color: accent.paperInk }}>
                {insetCaption}
              </div>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24, marginTop: 14 }}>
            {cards.map((c: any, ci: number) => {
              const p = spring({
                frame: Math.max(0, frame - 8 - ci * 9),
                fps,
                config: { damping: 15, stiffness: 150 },
              });
              return (
                <div
                  key={c.tag}
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: `2.5px solid ${accent.paperInk}`,
                    borderRadius: 16,
                    padding: "26px 26px",
                    boxShadow: "6px 6px 0px rgba(26,24,22,0.1)",
                    opacity: p,
                    transform: `translateX(${interpolate(p, [0, 1], [34, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      backgroundColor: accent.paperInk,
                      color: "#FFFFFF",
                      padding: "6px 16px",
                      borderRadius: 6,
                      fontFamily: FONT_SANS,
                      fontSize: 24,
                      fontWeight: 800,
                    }}
                  >
                    {c.tag}
                  </div>
                  <div
                    style={{
                      marginTop: 14,
                      fontFamily: FONT_SANS,
                      fontSize: 33,
                      fontWeight: 900,
                      color: accent.paperInk,
                      lineHeight: 1.3,
                    }}
                  >
                    {c.desc}
                  </div>
                </div>
              );
            })}
            <div
              style={{
                backgroundColor: accent.paperInk,
                color: accent.paperBg,
                borderRadius: 16,
                padding: "22px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: accent.primary }}>
                  {polaroidSummaryTitle}
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, fontWeight: 800 }}>
                  {polaroidSummaryText}
                </div>
              </div>
              <div style={{ width: 52, height: 52 }}>
                <Lottie animationData={SPARKLE_GOLD} loop />
              </div>
            </div>
          </div>
        </div>
        <FusionCaption
          timing={timing}
          frame={frame}
          mode="paper_ink"
          accentColor={accent.primary}
          paperInk={accent.paperInk}
        />
      </AbsoluteFill>
    );
  }

  /* --- Variant 3B: Architectural Blueprint + Animated SVG Donut Gauges --- */
  if (recipe.specModule === "blueprint_tech") {
    const r = 74;
    const circ = 2 * Math.PI * r;

    return (
      <AbsoluteFill
        style={{
          backgroundColor: accent.paperBg,
          backgroundImage:
            "linear-gradient(rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.06) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          overflow: "hidden",
        }}
      >
        <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.62} />

        {/* Header */}
        <div
          style={{
            position: "absolute",
            top: 96,
            left: 60,
            right: 60,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `2.5px solid ${accent.paperInk}`,
            paddingBottom: 16,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 900, letterSpacing: 3, color: accent.paperAccent }}>
            SPEC BLUEPRINT · 实验室参数
          </div>
          <div
            style={{
              backgroundColor: accent.paperInk,
              color: "#FFFFFF",
              padding: "8px 20px",
              borderRadius: 8,
              fontFamily: FONT_SANS,
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            {beat.badge}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 212,
            left: 60,
            right: 60,
            fontFamily: FONT_SANS,
            fontSize: 58,
            fontWeight: 900,
            color: accent.paperInk,
            lineHeight: 1.15,
            opacity: enter,
          }}
        >
          {beat.headlineLine1} · <span style={{ color: accent.paperAccent }}>{beat.headlineLine2}</span>
        </div>

        {/* Top dual macro photo cards side-by-side */}
        <div
          style={{
            position: "absolute",
            top: 390,
            left: 60,
            right: 60,
            height: 410,
            display: "flex",
            gap: 26,
          }}
        >
          {[
            { src: cfg.fleeceImage, tag: figALabel },
            { src: beat.photoInset, tag: figBLabel },
          ].map((ph, idx) => (
            <div
              key={ph.tag}
              style={{
                flex: 1,
                backgroundColor: "#FFFFFF",
                border: `2.5px solid ${accent.paperInk}`,
                borderRadius: 20,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                boxShadow: "8px 8px 0px rgba(15,23,42,0.12)",
                opacity: enter,
                transform: `translateY(${interpolate(enter, [0, 1], [30 + idx * 14, 0])}px)`,
              }}
            >
              <div style={{ flex: 1, overflow: "hidden", borderRadius: 12 }}>
                <Img
                  src={staticFile(ph.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.0, 1.08])})`,
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  fontWeight: 800,
                  color: accent.paperInk,
                  textAlign: "center",
                }}
              >
                {ph.tag}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom 3-Column Animated SVG Radial Donut Gauges */}
        <div
          style={{
            position: "absolute",
            top: 855,
            left: 60,
            right: 60,
            display: "flex",
            gap: 22,
          }}
        >
          {gauges.map((g: any, gi: number) => {
            const p = spring({
              frame: Math.max(0, frame - 8 - gi * 8),
              fps,
              config: { damping: 16, stiffness: 110 },
            });
            // Visual arc scaled nicely so 8.1% and 3.4% remain clearly visible rings
            const visualRatio = g.pct > 50 ? g.pct / 100 : Math.min(0.45, (g.pct / 15) * 0.45);
            const dashOffset = circ * (1 - visualRatio * p);
            return (
              <div
                key={g.title}
                style={{
                  flex: 1,
                  backgroundColor: "#FFFFFF",
                  border: `2.5px solid ${accent.paperInk}`,
                  borderRadius: 22,
                  padding: "26px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  boxShadow: "6px 6px 0px rgba(15,23,42,0.1)",
                  opacity: p,
                }}
              >
                <div style={{ position: "relative", width: 176, height: 176 }}>
                  <svg width={176} height={176} style={{ transform: "rotate(-90deg)" }}>
                    <circle cx={88} cy={88} r={r} fill="none" stroke="rgba(15,23,42,0.1)" strokeWidth={14} />
                    <circle
                      cx={88}
                      cy={88}
                      r={r}
                      fill="none"
                      stroke={g.ringColor}
                      strokeWidth={14}
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONT_SANS,
                      fontSize: 38,
                      fontWeight: 900,
                      color: accent.paperInk,
                    }}
                  >
                    {g.num}
                  </div>
                </div>
                <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: accent.paperInk }}>
                  {g.title}
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: "#475569" }}>
                  {g.sub}
                </div>
              </div>
            );
          })}
        </div>

        {/* Fit pills strip */}
        <div style={{ position: "absolute", top: 1275, left: 60, right: 60, display: "flex", gap: 16 }}>
          {beat.fitPills.map((pill: string) => (
            <div
              key={pill}
              style={{
                flex: 1,
                backgroundColor: accent.paperInk,
                color: "#FFFFFF",
                borderRadius: 14,
                padding: "20px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                fontFamily: FONT_SANS,
                fontSize: 26,
                fontWeight: 800,
              }}
            >
              <Check size={22} color={accent.primary} strokeWidth={3} />
              {pill}
            </div>
          ))}
        </div>

        <FusionCaption
          timing={timing}
          frame={frame}
          mode="paper_ink"
          accentColor={accent.primary}
          paperInk={accent.paperInk}
        />
      </AbsoluteFill>
    );
  }

  /* --- Variant 3C: High-Fashion Editorial Bento Grid (Giant "500g" Hero Tile) --- */
  if (recipe.specModule === "editorial_bento") {
    return (
      <AbsoluteFill style={{ backgroundColor: accent.paperBg, overflow: "hidden" }}>
        <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.62} />

        {/* Masthead */}
        <div
          style={{
            position: "absolute",
            top: 94,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            borderBottom: `3px solid ${accent.paperInk}`,
            paddingBottom: 14,
          }}
        >
          <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 900, color: accent.paperInk }}>
            EDITION · 面料档案
          </span>
          <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 800, color: accent.paperAccent }}>
            NO.03 / FIT LAB
          </span>
        </div>

        {/* Asymmetric 2-Row Editorial Bento */}
        <div
          style={{
            position: "absolute",
            top: 196,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          {/* Row 1: Giant 500g Hero Numeral Tile + Tall Full-Length Photo */}
          <div style={{ display: "flex", gap: 24, height: 590 }}>
            <div
              style={{
                flex: 1.05,
                backgroundColor: accent.paperInk,
                color: "#FAF6F0",
                borderRadius: 28,
                padding: "36px 32px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 800, color: accent.primary, letterSpacing: 2 }}>
                  HEAVY FLEECE
                </span>
                <div style={{ width: 62, height: 62 }}>
                  <Lottie animationData={CHECK_GREEN} loop={false} />
                </div>
              </div>
              <div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 118, fontWeight: 900, lineHeight: 0.98, color: accent.primary }}>
                  {heroStat}
                </div>
                <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 38, fontWeight: 900 }}>
                  {heroTitle}
                </div>
                <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 25, color: "rgba(255,255,255,0.75)", lineHeight: 1.45 }}>
                  {heroSub}
                </div>
              </div>
            </div>

            <div
              style={{
                flex: 0.95,
                borderRadius: 28,
                overflow: "hidden",
                border: `3px solid ${accent.paperInk}`,
              }}
            >
              <Img
                src={staticFile(beat.photoMain)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 65%",
                  transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.0, 1.09])})`,
                }}
              />
            </div>
          </div>

          {/* Row 2: Waist Macro + 3 Structured Fit Highlights */}
          <div style={{ display: "flex", gap: 24, height: 470 }}>
            <div
              style={{
                flex: 0.85,
                borderRadius: 28,
                overflow: "hidden",
                border: `3px solid ${accent.paperInk}`,
                position: "relative",
              }}
            >
              <Img src={staticFile(beat.photoInset)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div
                style={{
                  position: "absolute",
                  bottom: 18,
                  left: 18,
                  right: 18,
                  backgroundColor: "rgba(24,20,20,0.86)",
                  color: "#FFFFFF",
                  padding: "12px 16px",
                  borderRadius: 12,
                  textAlign: "center",
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  fontWeight: 800,
                }}
              >
                {insetCaption}
              </div>
            </div>

            <div style={{ flex: 1.15, display: "flex", flexDirection: "column", gap: 18 }}>
              {beat.fabricBars.map((bar: any, bi: number) => {
                const p = spring({
                  frame: Math.max(0, frame - 10 - bi * 7),
                  fps,
                  config: { damping: 15, stiffness: 130 },
                });
                return (
                  <div
                    key={bar.label}
                    style={{
                      flex: 1,
                      backgroundColor: "#FFFFFF",
                      border: `2.5px solid ${accent.paperInk}`,
                      borderRadius: 20,
                      padding: "18px 24px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      opacity: p,
                      transform: `translateX(${interpolate(p, [0, 1], [32, 0])}px)`,
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 900, color: accent.paperInk }}>
                      {bar.label}
                    </div>
                    <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: accent.paperAccent }}>
                      {bar.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <FusionCaption
          timing={timing}
          frame={frame}
          mode="paper_ink"
          accentColor={accent.primary}
          paperInk={accent.paperInk}
        />
      </AbsoluteFill>
    );
  }

  /* --- Variant 3A (Default): Warm Editorial Lab Bars + Highlighter Underline --- */
  const underlineProg = interpolate(frame, [14, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const underlineD = "M 64 418 Q 280 406 490 416 T 890 412";
  const underlineEvo = evolvePath(underlineProg, underlineD);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: accent.paperBg,
        backgroundImage:
          "linear-gradient(rgba(38,35,32,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(38,35,32,0.055) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.65} />
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `2px solid ${accent.paperInk}`,
          paddingBottom: 18,
          opacity: enter,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: FONT_SANS,
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 3,
            color: accent.paperInk,
          }}
        >
          <Layers size={26} color={accent.paperAccent} strokeWidth={2.4} />
          {beat.issueTag}
        </div>
        <div
          style={{
            backgroundColor: accent.paperInk,
            color: accent.paperBg,
            padding: "8px 20px",
            borderRadius: 99,
            fontFamily: FONT_SANS,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 1.5,
          }}
        >
          {beat.badge}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 196,
          left: 64,
          right: 64,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 1.14,
            color: accent.paperInk,
            letterSpacing: -1,
          }}
        >
          {beat.headlineLine1}
          <br />
          <span style={{ color: accent.paperAccent }}>{beat.headlineLine2}</span>
        </div>
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path
          d={underlineD}
          fill="none"
          stroke="#E0A545"
          strokeWidth={11}
          strokeLinecap="round"
          opacity={0.75}
          strokeDasharray={underlineEvo.strokeDasharray}
          strokeDashoffset={underlineEvo.strokeDashoffset}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          top: 465,
          left: 64,
          right: 64,
          display: "flex",
          gap: 32,
          alignItems: "stretch",
        }}
      >
        <div style={{ width: 410, position: "relative", flexShrink: 0 }}>
          <div
            style={{
              width: 410,
              height: 670,
              borderRadius: 24,
              overflow: "hidden",
              border: `3px solid ${accent.paperInk}`,
              boxShadow: "10px 10px 0px rgba(38,35,32,0.14)",
            }}
          >
            <Img
              src={staticFile(beat.photoMain)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 64%",
                transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.0, 1.07])})`,
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              right: -22,
              bottom: -28,
              width: 205,
              backgroundColor: "#FFFFFF",
              padding: "10px 10px 22px 10px",
              borderRadius: 14,
              border: `2.5px solid ${accent.paperInk}`,
              boxShadow: "0 14px 28px rgba(0,0,0,0.18)",
              transform: "rotate(3.5deg)",
            }}
          >
            <div style={{ width: 180, height: 155, overflow: "hidden", borderRadius: 8 }}>
              <Img src={staticFile(beat.photoInset)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ marginTop: 8, textAlign: "center", fontFamily: FONT_SANS, fontSize: 20, fontWeight: 800, color: accent.paperInk }}>
              {insetCaption}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: accent.paperInk, letterSpacing: 1 }}>
              {barsTitle}
            </div>
            <div style={{ width: 58, height: 58 }}>
              <Lottie animationData={SPARKLE_GOLD} loop />
            </div>
          </div>
          {beat.fabricBars.map((bar: any, bi: number) => {
            const p = spring({
              frame: Math.max(0, frame - 8 - bi * 8),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            return (
              <div
                key={bar.label}
                style={{
                  backgroundColor: "#FFFFFF",
                  border: `2.5px solid ${accent.paperInk}`,
                  borderRadius: 18,
                  padding: "20px 22px",
                  boxShadow: "6px 6px 0px rgba(38,35,32,0.1)",
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [34, 0])}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: accent.paperInk }}>
                  {bar.label}
                </div>
                <div style={{ marginTop: 10, height: 12, backgroundColor: "#EDE6DA", borderRadius: 99, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${interpolate(p, [0, 1], [0, bar.pct])}%`,
                      height: "100%",
                      backgroundColor: bar.color,
                      borderRadius: 99,
                    }}
                  />
                </div>
                <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: "#575049" }}>
                  {bar.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: "absolute", top: 1235, left: 64, right: 64, display: "flex", gap: 18 }}>
        {beat.fitPills.map((pill: string, pi: number) => {
          const pp = spring({
            frame: Math.max(0, frame - 26 - pi * 6),
            fps,
            config: { damping: 15, stiffness: 150 },
          });
          return (
            <div
              key={pill}
              style={{
                flex: 1,
                backgroundColor: accent.paperInk,
                color: "#FAF6F0",
                borderRadius: 16,
                padding: "22px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontFamily: FONT_SANS,
                fontSize: 27,
                fontWeight: 800,
                opacity: pp,
                transform: `translateY(${interpolate(pp, [0, 1], [24, 0])}px)`,
              }}
            >
              <Check size={24} color={accent.primary} strokeWidth={3} />
              {pill}
            </div>
          );
        })}
      </div>

      <FusionCaption
        timing={timing}
        frame={frame}
        mode="paper_ink"
        accentColor={accent.primary}
        paperInk={accent.paperInk}
      />
    </AbsoluteFill>
  );
};

/* ========================================================================== */
/* ACT 5 TRUST & CTA MODULES (Glass Arrow | Floating Buyer Reviews | Split Banner) */
/* ========================================================================== */
export const CtaActRenderer: React.FC<{
  cfg: any;
  beat: any;
  timing: BeatTiming;
  recipe: FusionDirectorRecipe;
}> = ({ cfg, beat, timing, recipe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = recipe.accent;
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const ctaVideo = beat.videoFile || cfg.videoFile;
  const outroEyebrow = beat.outroEyebrow || "WINTER ESSENTIAL · 高性价比换洗";
  const outroLine1 = beat.outroLine1 || "秋冬保暖不臃肿";
  const outroLine2 = beat.outroLine2 || "多色全码闭眼冲";
  const posterEyebrow = beat.posterEyebrow || "SOURCE FACTORY · 源头厂直发";
  const posterHeadline = beat.posterHeadline || "全码齐备 · 闭眼冲";
  const reviewsHeaderLeft = beat.reviewsHeaderLeft || "宠主反馈要点";
  const reviewsHeaderHighlight = beat.reviewsHeaderHighlight || "穿脱不抗拒";
  const reviews = beat.reviews || [
    { user: "穿着接受度", quote: "版型贴合不紧绷，日常穿脱无束缚感", x: 56, y: 210, rot: -1.5 },
    { user: "面料实用反馈", quote: "双面加绒软糯厚实，速干易洗不易起球", x: 140, y: 410, rot: 1.4 },
    { user: "颜值与性价比", quote: "性价比拉满，拍照超级出片，方便轮换", x: 68, y: 615, rot: -1.2 },
  ];

  /* --- Variant 5D: Classic Frosted Luxury Outro Card + Terracotta CTA (from product_ad_9x16) --- */
  if (recipe.ctaModule === "glass_outro_card") {
    return (
      <AbsoluteFill style={{ backgroundColor: accent.studioBg, overflow: "hidden" }}>
        <Audio src={staticFile("audio_product/sfx_whoosh.wav")} volume={0.62} />
        <OffthreadVideo
          src={staticFile(ctaVideo)}
          startFrom={Math.round(beat.videoStartSec * fps)}
          playbackRate={beat.playbackRate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 35%",
            transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.04, 1.12])})`,
            filter: "brightness(0.55) contrast(1.06)",
          }}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 45%, rgba(18,14,12,0.28) 0%, rgba(12,10,9,0.78) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: 520,
            backgroundColor: "rgba(22,18,16,0.88)",
            border: `2px solid rgba(232,195,158,0.45)`,
            borderRadius: 34,
            padding: "54px 44px",
            textAlign: "center",
            boxShadow: "0 28px 64px rgba(0,0,0,0.62)",
            opacity: enter,
            transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
            <div style={{ width: 64, height: 64 }}>
              <Lottie animationData={CHECK_GREEN} loop={false} />
            </div>
            <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 800, letterSpacing: 4, color: accent.primary }}>
              {outroEyebrow}
            </span>
          </div>
          <div
            style={{
              marginTop: 26,
              fontFamily: FONT_SERIF,
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 1.2,
              color: "#FAF6F0",
            }}
          >
            {outroLine1}
            <br />
            <span style={{ color: accent.primary }}>{outroLine2}</span>
          </div>
          <div
            style={{
              marginTop: 40,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              backgroundColor: accent.paperAccent,
              color: "#FFFFFF",
              padding: "26px 56px",
              borderRadius: 99,
              fontFamily: FONT_SANS,
              fontSize: 40,
              fontWeight: 900,
              boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
              transform: `scale(${1 + Math.sin(frame * 0.22) * 0.025})`,
            }}
          >
            <Sparkles size={32} color="#FFFFFF" />
            {beat.ctaText}
          </div>
          <div
            style={{
              marginTop: 40,
              paddingTop: 26,
              borderTop: "1px solid rgba(255,255,255,0.16)",
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            {beat.perks.map((pk: string) => (
              <div
                key={pk}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  fontWeight: 700,
                  color: "rgba(255,248,240,0.88)",
                }}
              >
                <Check size={20} color={accent.primary} strokeWidth={3} />
                {pk}
              </div>
            ))}
          </div>
        </div>
        <FusionCaption timing={timing} frame={frame} mode="studio_gold" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 5B: Staggered Authentic Buyer Review Speech Bubbles + CTA --- */
  if (recipe.ctaModule === "floating_review_cards") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0D0B0A", overflow: "hidden" }}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.55} />
        <OffthreadVideo
          src={staticFile(ctaVideo)}
          startFrom={Math.round(beat.videoStartSec * fps)}
          playbackRate={beat.playbackRate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 35%",
            transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.02, 1.09])})`,
          }}
        />
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(10,12,18,0.68) 0%, rgba(10,12,18,0.22) 48%, rgba(10,12,18,0.88) 100%)",
          }}
        />

        {/* Top live review header */}
        <div
          style={{
            position: "absolute",
            top: 108,
            left: 56,
            right: 56,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div style={{ width: 68, height: 68 }}>
            <Lottie animationData={CHECK_GREEN} loop={false} />
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 38, fontWeight: 900, color: "#FFFFFF" }}>
            {reviewsHeaderLeft} · <span style={{ color: accent.primary }}>{reviewsHeaderHighlight}</span>
          </div>
        </div>

        {/* 3 Staggered Floating Buyer Review Bubbles */}
        {reviews.map((rv: any, ri: number) => {
          const rp = spring({
            frame: Math.max(0, frame - 6 - ri * 12),
            fps,
            config: { damping: 13, stiffness: 160 },
          });
          return (
            <div
              key={rv.user}
              style={{
                position: "absolute",
                left: rv.x,
                top: rv.y,
                width: 860,
                backgroundColor: "rgba(255,255,255,0.94)",
                border: `3px solid ${accent.paperInk}`,
                borderRadius: 24,
                padding: "22px 28px",
                boxShadow: "0 16px 36px rgba(0,0,0,0.45)",
                opacity: rp,
                transform: `translateY(${interpolate(rp, [0, 1], [36, 0])}px) rotate(${rv.rot}deg)`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  fontWeight: 800,
                  color: accent.paperAccent,
                }}
              >
                <MessageCircleHeart size={24} color={accent.paperAccent} />
                {rv.badge ? `${rv.user} · ${rv.badge}` : rv.user}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONT_SANS,
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#111827",
                }}
              >
                “{rv.quote}”
              </div>
            </div>
          );
        })}

        {/* Pulsing CTA Button */}
        <div
          style={{
            position: "absolute",
            left: 96,
            right: 96,
            top: 1185,
            backgroundColor: accent.primary,
            border: "4px solid #0B0D10",
            borderRadius: 99,
            padding: "28px 34px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            boxShadow: "0 18px 42px rgba(0,0,0,0.55)",
            transform: `scale(${1 + Math.sin(frame * 0.22) * 0.028})`,
          }}
        >
          <Sparkles size={34} color="#0B0D10" strokeWidth={2.8} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 44, fontWeight: 900, color: "#0B0D10" }}>
            {beat.ctaText}
          </span>
        </div>

        <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  /* --- Variant 5C: Split Live Video Top + High-Contrast Conversion Poster Bottom --- */
  if (recipe.ctaModule === "countdown_poster_cta") {
    return (
      <AbsoluteFill style={{ backgroundColor: accent.paperBg, overflow: "hidden" }}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.55} />

        {/* Top 54% live walking try-on video */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1010, overflow: "hidden" }}>
          <OffthreadVideo
            src={staticFile(ctaVideo)}
            startFrom={Math.round(beat.videoStartSec * fps)}
            playbackRate={beat.playbackRate}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 32%",
              transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.03, 1.1])})`,
            }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.5) 100%)" }} />
          <div
            style={{
              position: "absolute",
              top: 112,
              left: 56,
              backgroundColor: "rgba(18,16,14,0.84)",
              border: `2px solid ${accent.primary}`,
              borderRadius: 99,
              padding: "12px 26px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 900,
              color: "#FFFFFF",
            }}
          >
            <ShieldCheck size={26} color={accent.primary} />
            {beat.trustTitle}
          </div>
        </div>

        {/* Bottom 46% Crisp High-Contrast Conversion Card */}
        <div
          style={{
            position: "absolute",
            top: 970,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: accent.paperBg,
            borderTop: `6px solid ${accent.paperInk}`,
            borderTopLeftRadius: 36,
            borderTopRightRadius: 36,
            padding: "44px 60px",
            transform: `translateY(${interpolate(enter, [0, 1], [60, 0])}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 800, color: accent.paperAccent, letterSpacing: 2 }}>
                {posterEyebrow}
              </div>
              <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 900, color: accent.paperInk }}>
                {posterHeadline}
              </div>
            </div>
            <div style={{ width: 88, height: 88 }}>
              <Lottie animationData={CHECK_GREEN} loop={false} />
            </div>
          </div>

          {/* 4 Mini Swatches + Perks */}
          <div style={{ marginTop: 28, display: "flex", gap: 14 }}>
            {cfg.colors.map((c: any) => (
              <div
                key={c.name}
                style={{
                  flex: 1,
                  backgroundColor: "#FFFFFF",
                  border: `2px solid ${accent.paperInk}`,
                  borderRadius: 14,
                  padding: "12px 10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  fontFamily: FONT_SANS,
                  fontSize: 23,
                  fontWeight: 800,
                  color: accent.paperInk,
                }}
              >
                <span style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: c.swatch, border: "1.5px solid #000" }} />
                {c.name}
              </div>
            ))}
          </div>

          {/* Solid high-contrast CTA button */}
          <div
            style={{
              marginTop: 34,
              backgroundColor: accent.paperInk,
              color: accent.primary,
              borderRadius: 22,
              padding: "28px 36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              fontFamily: FONT_SANS,
              fontSize: 44,
              fontWeight: 900,
              transform: `scale(${1 + Math.sin(frame * 0.22) * 0.02})`,
            }}
          >
            <Sparkles size={34} color={accent.primary} />
            {beat.ctaText}
          </div>
        </div>

        <FusionCaption
          timing={timing}
          frame={frame}
          mode="paper_ink"
          accentColor={accent.primary}
          paperInk={accent.paperInk}
        />
      </AbsoluteFill>
    );
  }

  /* --- Variant 5A (Default): Live Video Glass Trust + Hand-Drawn Cart Arrow --- */
  const arrowProg = interpolate(frame, [18, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const arrowD = "M 340 1325 Q 230 1480 185 1635";
  const arrowEvo = evolvePath(arrowProg, arrowD);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0B0A", overflow: "hidden" }}>
      <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.55} />
      <OffthreadVideo
        src={staticFile(ctaVideo)}
        startFrom={Math.round(beat.videoStartSec * fps)}
        playbackRate={beat.playbackRate}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 35%",
          transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.02, 1.09])})`,
          filter: "contrast(1.06) saturate(1.08)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,9,8,0.72) 0%, rgba(10,9,8,0.16) 35%, rgba(10,9,8,0.22) 62%, rgba(10,9,8,0.85) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 175,
          left: 56,
          right: 56,
          backgroundColor: "rgba(18,16,14,0.82)",
          border: `2px solid ${accent.primary}`,
          borderRadius: 28,
          padding: "28px 32px",
          display: "flex",
          alignItems: "center",
          gap: 24,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
          boxShadow: "0 18px 42px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ width: 96, height: 96, flexShrink: 0 }}>
          <Lottie animationData={CHECK_GREEN} loop={false} />
        </div>
        <div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 44, fontWeight: 900, color: "#FFFFFF" }}>
            {beat.trustTitle}
          </div>
          <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: accent.primary }}>
            <ShieldCheck size={24} color={accent.primary} />
            {beat.trustSub}
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", top: 382, left: 56, right: 56, display: "flex", gap: 14, opacity: enter }}>
        {beat.perks.map((pk: string) => (
          <div
            key={pk}
            style={{
              flex: 1,
              backgroundColor: "rgba(18,16,14,0.74)",
              border: "1.5px solid rgba(255,255,255,0.3)",
              borderRadius: 14,
              padding: "14px 10px",
              textAlign: "center",
              fontFamily: FONT_SANS,
              fontSize: 25,
              fontWeight: 800,
              color: "#FFFFFF",
            }}
          >
            {pk}
          </div>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 1165,
          backgroundColor: accent.primary,
          border: "4px solid #141210",
          borderRadius: 99,
          padding: "28px 36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
          transform: `scale(${1 + Math.sin(frame * 0.22) * 0.025})`,
        }}
      >
        <Sparkles size={34} color="#141210" strokeWidth={2.8} />
        <span style={{ fontFamily: FONT_SANS, fontSize: 44, fontWeight: 900, color: "#141210" }}>
          {beat.ctaText}
        </span>
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path
          d={arrowD}
          fill="none"
          stroke={accent.primary}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={arrowEvo.strokeDasharray}
          strokeDashoffset={arrowEvo.strokeDashoffset}
        />
        <path
          d="M 158 1605 L 185 1642 L 220 1615"
          fill="none"
          stroke={accent.primary}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(arrowProg, [0.84, 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      </svg>

      <FusionCaption timing={timing} frame={frame} mode="dark_stroke" accentColor={accent.primary} />
    </AbsoluteFill>
  );
};
