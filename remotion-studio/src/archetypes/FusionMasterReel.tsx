import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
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
import { evolvePath } from "@remotion/paths";
import { Lottie } from "@remotion/lottie";
import { Check, Layers, Ruler, ShieldCheck, Sparkles } from "lucide-react";
import {
  makeCheckBadgeLottie,
  makeShockwaveLottie,
  makeSparkleLottie,
} from "../lottie/stickers";
import fusionConfigRaw from "../fusion_config.json";
import fusionTimelineRaw from "../fusion_timeline.json";

const FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Helvetica Neue", sans-serif';
const FONT_SERIF =
  '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';
const FONT_NOTE =
  '"Kaiti SC", "STKaiti", "PingFang SC", "Hiragino Sans GB", serif';

interface KaraokeWord {
  word: string;
  startFrame: number;
  endFrame: number;
}
interface KaraokeLine {
  text: string;
  startFrame: number;
  endFrame: number;
  words: KaraokeWord[];
}
interface BeatTiming {
  id: string;
  audioFile: string;
  effectiveStartFrame: number;
  voiceDurSec: number;
  durationSec: number;
  durationInFrames: number;
  karaoke: KaraokeLine[];
}

const cfg = fusionConfigRaw as any;
const timeline = fusionTimelineRaw as {
  fps: number;
  width: number;
  height: number;
  transitionFrames: number;
  totalFrames: number;
  bgmFile: string;
  beats: BeatTiming[];
};

const SHOCKWAVE_YELLOW = makeShockwaveLottie("#FFE033");
const SPARKLE_CREAM = makeSparkleLottie("#FFF1A8");
const SPARKLE_GOLD = makeSparkleLottie("#D8A657");
const CHECK_GREEN = makeCheckBadgeLottie("#22C55E", "#FFFFFF");

/* -------------------------------------------------------------------------- */
/* Shared Caption Bar (adapts smoothly to dark video vs warm light paper!)     */
/* -------------------------------------------------------------------------- */
const FusionCaption: React.FC<{
  timing: BeatTiming;
  frame: number;
  mode: "dark_stroke" | "paper_ink" | "studio_gold";
}> = ({ timing, frame, mode }) => {
  const activeLine =
    timing.karaoke.find((l) => frame >= l.startFrame - 2 && frame <= l.endFrame + 8) ??
    timing.karaoke[timing.karaoke.length - 1];
  if (!activeLine) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom: 188,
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
                color: isActive ? "#FFFFFF" : "#1C1917",
                backgroundColor: isActive ? "#1C1917" : "rgba(255,255,255,0.75)",
                padding: "4px 14px",
                borderRadius: 10,
                boxShadow: isActive ? "0 6px 16px rgba(0,0,0,0.18)" : "none",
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
              color: isActive
                ? mode === "studio_gold"
                  ? "#E5C799"
                  : "#FFE033"
                : "#FFFFFF",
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

/* -------------------------------------------------------------------------- */
/* ACT 1: FastCut Zero-Card Kinetic Hook (stops scroll in 0.8s!)              */
/* -------------------------------------------------------------------------- */
const Act1FastCutHook: React.FC<{ beat: any; timing: BeatTiming }> = ({ beat, timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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
  const titlePop = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 270, mass: 0.5 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.75} />
      <Sequence from={midCut}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.48} />
      </Sequence>

      <OffthreadVideo
        src={staticFile(cfg.videoFile)}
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

      {/* Lottie shockwave behind kinetic slam headline */}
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
        <Lottie animationData={SHOCKWAVE_YELLOW} loop />
      </div>

      {/* Zero-card giant kinetic headline */}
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
            color: beat.accentColor,
            WebkitTextStroke: "6px #0A0A0D",
            paintOrder: "stroke fill",
            textShadow: "0 14px 36px rgba(0,0,0,0.85)",
          }}
        >
          {beat.bigWordMain}
        </div>
      </div>

      <FusionCaption timing={timing} frame={frame} mode="dark_stroke" />
      {flashOp > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: flashOp }} />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* ACT 2: NativeUGC Live Hand-Drawn SVG Chalk Proof (Fleece Slow-Mo!)         */
/* -------------------------------------------------------------------------- */
const Act2HandDrawnProof: React.FC<{ beat: any; timing: BeatTiming }> = ({ beat, timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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
        src={staticFile(cfg.videoFile)}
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
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.68) 100%)",
        }}
      />

      {/* Minimal real-shoot tag */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 52,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: FONT_SANS,
          fontSize: 28,
          fontWeight: 700,
          color: "#FFFFFF",
          textShadow: "0 2px 12px rgba(0,0,0,0.8)",
        }}
      >
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: "50%",
            backgroundColor: "#FFF4B8",
            boxShadow: "0 0 10px rgba(255,244,184,0.85)",
          }}
        />
        02 / 实拍翻里验货 · 拒绝虚标
      </div>

      {/* Live hand-drawn chalk circle & curved arrow */}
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

      {/* Handwritten callout + Lottie sparkle */}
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
            textShadow: "0 4px 18px rgba(0,0,0,0.9)",
          }}
        >
          {beat.label}
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_SANS,
            fontSize: 30,
            fontWeight: 600,
            color: "#FFFFFF",
            textShadow: "0 3px 14px rgba(0,0,0,0.92)",
          }}
        >
          {beat.sub}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: beat.labelX - 58,
          top: beat.labelY - 46,
          width: 110,
          height: 110,
        }}
      >
        <Lottie animationData={SPARKLE_CREAM} loop />
      </div>

      <FusionCaption timing={timing} frame={frame} mode="dark_stroke" />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* ACT 3: Classic Warm Editorial Spec Sheet — ELEVATED with SVG + Data Bars!  */
/* -------------------------------------------------------------------------- */
const Act3EditorialSpecs: React.FC<{ beat: any; timing: BeatTiming }> = ({ beat, timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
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
        backgroundColor: "#F4EFE6",
        backgroundImage:
          "linear-gradient(rgba(38,35,32,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(38,35,32,0.055) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.65} />

      {/* Magazine masthead */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "2px solid #262320",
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
            color: "#262320",
          }}
        >
          <Layers size={26} color="#A36B42" strokeWidth={2.4} />
          {beat.issueTag}
        </div>
        <div
          style={{
            backgroundColor: "#262320",
            color: "#F4EFE6",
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

      {/* Editorial serif title + live hand-drawn golden highlighter underline */}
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
            color: "#1C1917",
            letterSpacing: -1,
          }}
        >
          {beat.headlineLine1}
          <br />
          <span style={{ color: "#9C5B32" }}>{beat.headlineLine2}</span>
        </div>
      </div>

      {/* Live hand-drawn SVG highlighter underline */}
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

      {/* Main 2-column magazine spread: Left real photo + inset, Right animated fabric composition lab */}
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
        {/* Left photo frame + Polaroid macro inset */}
        <div style={{ width: 410, position: "relative", flexShrink: 0 }}>
          <div
            style={{
              width: 410,
              height: 670,
              borderRadius: 24,
              overflow: "hidden",
              border: "3px solid #262320",
              boxShadow: "10px 10px 0px rgba(38,35,32,0.14)",
              backgroundColor: "#EAE2D5",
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
          {/* Floating waistband macro inset */}
          <div
            style={{
              position: "absolute",
              right: -22,
              bottom: -28,
              width: 205,
              backgroundColor: "#FFFFFF",
              padding: "10px 10px 22px 10px",
              borderRadius: 14,
              border: "2.5px solid #262320",
              boxShadow: "0 14px 28px rgba(0,0,0,0.18)",
              transform: "rotate(3.5deg)",
            }}
          >
            <div style={{ width: 180, height: 155, overflow: "hidden", borderRadius: 8 }}>
              <Img
                src={staticFile(beat.photoInset)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                marginTop: 8,
                textAlign: "center",
                fontFamily: FONT_SANS,
                fontSize: 20,
                fontWeight: 800,
                color: "#262320",
              }}
            >
              实拍高腰松紧腰头
            </div>
          </div>
        </div>

        {/* Right: Structured Fabric Composition Cards + Animated Meters */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 900,
                color: "#262320",
                letterSpacing: 1,
              }}
            >
              面料黄金配比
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
            const barWidth = interpolate(p, [0, 1], [0, bar.pct]);
            return (
              <div
                key={bar.label}
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "2.5px solid #262320",
                  borderRadius: 18,
                  padding: "20px 22px",
                  boxShadow: "6px 6px 0px rgba(38,35,32,0.1)",
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [34, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 30,
                    fontWeight: 900,
                    color: "#1C1917",
                  }}
                >
                  {bar.label}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    height: 12,
                    backgroundColor: "#EDE6DA",
                    borderRadius: 99,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${barWidth}%`,
                      height: "100%",
                      backgroundColor: bar.color,
                      borderRadius: 99,
                    }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 600,
                    color: "#575049",
                  }}
                >
                  {bar.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 3 Fit-Advantage Pills */}
      <div
        style={{
          position: "absolute",
          top: 1235,
          left: 64,
          right: 64,
          display: "flex",
          gap: 18,
        }}
      >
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
                backgroundColor: "#262320",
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
              <Check size={24} color="#FFE033" strokeWidth={3} />
              {pill}
            </div>
          );
        })}
      </div>

      <FusionCaption timing={timing} frame={frame} mode="paper_ink" />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* ACT 4: True 3D 4-Color Rotating Gallery + Classic Structured Size Guide!   */
/* -------------------------------------------------------------------------- */
function useFourColorTextures(urls: string[]): THREE.Texture[] | null {
  const [textures, setTextures] = useState<THREE.Texture[] | null>(null);
  const [handle] = useState(() => delayRender("Loading 3D color carousel textures"));

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let cancelled = false;
    Promise.all(
      urls.map(
        (u) =>
          new Promise<THREE.Texture>((resolve, reject) => {
            loader.load(
              u,
              (tex) => {
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.anisotropy = 8;
                resolve(tex);
              },
              undefined,
              (err) => reject(err)
            );
          })
      )
    )
      .then((res) => {
        if (!cancelled) {
          setTextures(res);
          continueRender(handle);
        }
      })
      .catch((err) => cancelRender(err));
    return () => {
      cancelled = true;
    };
  }, [handle]); // eslint-disable-line react-hooks/exhaustive-deps

  return textures;
}

const CarouselCamera: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0, 0.4, 10.8);
  camera.lookAt(0, -0.35, 0);
  camera.updateProjectionMatrix();
  return null;
};

const Act4Gallery3DAndSize: React.FC<{ beat: any; timing: BeatTiming }> = ({ beat, timing }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const urls = useMemo(
    () => cfg.colors.map((c: any) => staticFile(c.image)),
    []
  );
  const textures = useFourColorTextures(urls);

  const p = Math.min(1, Math.max(0, frame / Math.max(1, timing.durationInFrames)));
  const spinAngle = interpolate(p, [0, 1], [0, Math.PI * 1.75]);
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });

  // Active front color index for synced swatch highlight
  const activeColorIdx =
    Math.round((spinAngle / (Math.PI / 2)) % 4 + 4) % 4;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0C0A", overflow: "hidden" }}>
      <Audio src={staticFile("audio_archetypes/sfx/sfx_shimmer.wav")} volume={0.68} />

      {/* Upper 3D WebGL stage */}
      {textures && (
        <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 100 }}>
          <color attach="background" args={["#0E0C0A"]} />
          <fog attach="fog" args={["#0E0C0A", 12, 24]} />
          <CarouselCamera />
          <ambientLight intensity={0.95} color="#FFF8F0" />
          <directionalLight position={[5, 7, 7]} intensity={1.9} color="#FFEBD2" />
          <directionalLight position={[-6, 3, 5]} intensity={1.0} color="#C9D8FF" />
          <pointLight position={[0, -2.5, 4.5]} intensity={1.1} color="#D8A76E" />

          {/* Golden halo rings cleanly behind carousel */}
          <mesh
            position={[0, 0.55, -3.2]}
            rotation={[Math.PI / 2.25, 0.16, frame * 0.015]}
          >
            <torusGeometry args={[2.15, 0.026, 18, 96]} />
            <meshStandardMaterial color="#E5C088" metalness={0.92} roughness={0.16} emissive="#5E4018" />
          </mesh>

          {/* 4-Color 3D Rotating Carousel elevated slightly so bottom holds structured Size Guide! */}
          <group position={[0, 0.62, 0]}>
            {textures.map((tex, ci) => {
              const theta = (ci * Math.PI) / 2 - spinAngle;
              const x = Math.sin(theta) * 1.56;
              const z = Math.cos(theta) * 1.62;
              const frontness = (Math.cos(theta) + 1) / 2;
              const s = 0.6 + frontness * 0.36;
              return (
                <group
                  key={ci}
                  position={[x, (frontness - 0.5) * 0.18, z]}
                  rotation={[0, theta * 0.34, 0]}
                  scale={[s, s, s]}
                >
                  <mesh>
                    <boxGeometry args={[1.64, 2.26, 0.1]} />
                    <meshStandardMaterial color="#D2B07E" metalness={0.82} roughness={0.22} />
                  </mesh>
                  <mesh position={[0, 0, 0.056]}>
                    <planeGeometry args={[1.52, 2.14]} />
                    <meshStandardMaterial map={tex} roughness={0.34} metalness={0.04} />
                  </mesh>
                  <mesh position={[0, 0, -0.056]} rotation={[0, Math.PI, 0]}>
                    <planeGeometry args={[1.52, 2.14]} />
                    <meshStandardMaterial map={tex} roughness={0.34} metalness={0.04} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </ThreeCanvas>
      )}

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 102,
          left: 56,
          right: 56,
          textAlign: "center",
          opacity: enter,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 5,
            color: "#E0B97C",
          }}
        >
          {beat.eyebrow}
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: FONT_SERIF,
            fontSize: 66,
            fontWeight: 700,
            color: "#FAF6F0",
            letterSpacing: 2,
          }}
        >
          {beat.title}
        </div>
      </div>

      {/* Synced 4-color swatch pills */}
      <div
        style={{
          position: "absolute",
          top: 1175,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "center",
          gap: 16,
        }}
      >
        {cfg.colors.map((c: any, ci: number) => {
          const isFront = ci === activeColorIdx;
          return (
            <div
              key={c.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "12px 20px",
                borderRadius: 99,
                backgroundColor: isFront ? "#E5C088" : "rgba(255,255,255,0.09)",
                border: isFront ? "2px solid #FFF4DB" : "1.5px solid rgba(255,255,255,0.22)",
                color: isFront ? "#161310" : "#FAF6F0",
                fontFamily: FONT_SANS,
                fontSize: 25,
                fontWeight: 800,
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: c.swatch,
                  border: "2px solid #FFFFFF",
                }}
              />
              {c.name}
            </div>
          );
        })}
      </div>

      {/* Classic beloved 2-Column Size Guide Card right below 3D gallery! */}
      <div
        style={{
          position: "absolute",
          top: 1275,
          left: 64,
          right: 64,
          display: "flex",
          gap: 22,
          opacity: enter,
        }}
      >
        {beat.sizeGuide.map((sg: any, si: number) => (
          <div
            key={sg.range}
            style={{
              flex: 1,
              backgroundColor: "rgba(28,24,20,0.88)",
              border: "2px solid rgba(224,185,124,0.55)",
              borderRadius: 20,
              padding: "24px 26px",
              boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 900,
                color: "#E5C088",
              }}
            >
              <Ruler size={24} color="#E5C088" />
              {sg.range}
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 800,
                color: "#FFFFFF",
              }}
            >
              {sg.pick}
            </div>
          </div>
        ))}
      </div>

      <FusionCaption timing={timing} frame={frame} mode="studio_gold" />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* ACT 5: Live Video Trust + Lottie Check + Hand-Drawn Cart Arrow Finale!     */
/* -------------------------------------------------------------------------- */
const Act5HybridTrustCTA: React.FC<{ beat: any; timing: BeatTiming }> = ({ beat, timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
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
        src={staticFile(cfg.videoFile)}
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

      {/* Verified Trust Glass Header + Animated Lottie Check Badge */}
      <div
        style={{
          position: "absolute",
          top: 175,
          left: 56,
          right: 56,
          backgroundColor: "rgba(18,16,14,0.82)",
          border: "2px solid rgba(255,240,180,0.45)",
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: FONT_SANS,
              fontSize: 44,
              fontWeight: 900,
              color: "#FFFFFF",
            }}
          >
            {beat.trustTitle}
          </div>
          <div
            style={{
              marginTop: 8,
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 700,
              color: "#FFE033",
            }}
          >
            <ShieldCheck size={24} color="#FFE033" />
            {beat.trustSub}
          </div>
        </div>
      </div>

      {/* 3 clean glass perk tags */}
      <div
        style={{
          position: "absolute",
          top: 382,
          left: 56,
          right: 56,
          display: "flex",
          gap: 14,
          opacity: enter,
        }}
      >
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

      {/* High-converting CTA pill + Lottie sparkle + Hand-drawn arrow pointing down-left */}
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 1165,
          backgroundColor: "#FFE033",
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
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 44,
            fontWeight: 900,
            color: "#141210",
            letterSpacing: 1,
          }}
        >
          {beat.ctaText}
        </span>
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path
          d={arrowD}
          fill="none"
          stroke="#FFE033"
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={arrowEvo.strokeDasharray}
          strokeDashoffset={arrowEvo.strokeDashoffset}
        />
        <path
          d="M 158 1605 L 185 1642 L 220 1615"
          fill="none"
          stroke="#FFE033"
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(arrowProg, [0.84, 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      </svg>

      <FusionCaption timing={timing} frame={frame} mode="dark_stroke" />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Master Composition: 5-Act Flagship Fusion Pipeline                         */
/* -------------------------------------------------------------------------- */
export const FusionMasterReel: React.FC = () => {
  const tf = timeline.transitionFrames;
  const beats = cfg.beats;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0B0A" }}>
      <Audio src={staticFile(timeline.bgmFile)} volume={0.82} />
      {timeline.beats.map((bt) => (
        <Sequence key={bt.id} from={bt.effectiveStartFrame} durationInFrames={bt.durationInFrames}>
          <Audio src={staticFile(bt.audioFile)} volume={1.0} />
        </Sequence>
      ))}

      <TransitionSeries>
        {/* Act 1: FastCut Zero-Card Hook */}
        <TransitionSeries.Sequence durationInFrames={timeline.beats[0].durationInFrames}>
          <Act1FastCutHook beat={beats[0]} timing={timeline.beats[0]} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" }) as any}
          timing={linearTiming({ durationInFrames: tf })}
        />

        {/* Act 2: NativeUGC Hand-Drawn Chalk Fleece Proof */}
        <TransitionSeries.Sequence durationInFrames={timeline.beats[1].durationInFrames}>
          <Act2HandDrawnProof beat={beats[1]} timing={timeline.beats[1]} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-bottom" }) as any}
          timing={linearTiming({ durationInFrames: tf })}
        />

        {/* Act 3: Warm Editorial Paper Lab Report & Fabric Composition */}
        <TransitionSeries.Sequence durationInFrames={timeline.beats[2].durationInFrames}>
          <Act3EditorialSpecs beat={beats[2]} timing={timeline.beats[2]} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-right" }) as any}
          timing={linearTiming({ durationInFrames: tf })}
        />

        {/* Act 4: True 3D 4-Color Carousel + Classic Structured Size Guide */}
        <TransitionSeries.Sequence durationInFrames={timeline.beats[3].durationInFrames}>
          <Act4Gallery3DAndSize beat={beats[3]} timing={timeline.beats[3]} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade() as any}
          timing={linearTiming({ durationInFrames: tf })}
        />

        {/* Act 5: Hybrid Live Try-On + Lottie Trust + Cart Arrow Finale */}
        <TransitionSeries.Sequence durationInFrames={timeline.beats[4].durationInFrames}>
          <Act5HybridTrustCTA beat={beats[4]} timing={timeline.beats[4]} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
