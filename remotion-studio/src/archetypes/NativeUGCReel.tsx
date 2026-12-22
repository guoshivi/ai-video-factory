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
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { evolvePath } from "@remotion/paths";
import { Lottie } from "@remotion/lottie";
import { makeCheckBadgeLottie, makeSparkleLottie } from "../lottie/stickers";
import archConfigRaw from "../archetypes_config.json";
import archTimelineRaw from "../archetypes_timeline.json";

const FONT_BODY =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif';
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

const cfg = archConfigRaw as any;
const ugcCfg = cfg.archetypes.native_ugc;
const ugcTimeline = (archTimelineRaw as any).native_ugc as {
  fps: number;
  width: number;
  height: number;
  transitionFrames: number;
  totalFrames: number;
  bgmFile: string;
  beats: BeatTiming[];
};

const SPARKLE_CREAM = makeSparkleLottie("#FFF1A8");
const CHECK_GREEN = makeCheckBadgeLottie("#22C55E", "#FFFFFF");

/**
 * Hand-drawn organic oval SVG path around (cx, cy) with slight human imperfection.
 */
function buildHandCirclePath(cx: number, cy: number, rx: number, ry: number): string {
  return [
    `M ${cx - rx * 0.85} ${cy - ry * 0.45}`,
    `C ${cx - rx * 0.2} ${cy - ry * 1.08}, ${cx + rx * 0.95} ${cy - ry * 0.92}, ${cx + rx * 1.02} ${cy - ry * 0.05}`,
    `C ${cx + rx * 1.08} ${cy + ry * 0.88}, ${cx + rx * 0.15} ${cy + ry * 1.06}, ${cx - rx * 0.78} ${cy + ry * 0.72}`,
    `C ${cx - rx * 1.12} ${cy + ry * 0.42}, ${cx - rx * 1.05} ${cy - ry * 0.58}, ${cx - rx * 0.55} ${cy - ry * 0.72}`,
  ].join(" ");
}

/**
 * Curved hand-drawn pointer arrow from (x1, y1) to (x2, y2).
 */
function buildCurvedArrowPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2 + (y1 < y2 ? -65 : 55);
  const my = (y1 + y2) / 2 - 20;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

/**
 * Hand-drawn wavy underline SVG path.
 */
function buildWavyUnderline(x: number, y: number, w: number): string {
  const q1 = x + w * 0.25;
  const q2 = x + w * 0.5;
  const q3 = x + w * 0.75;
  const end = x + w;
  return `M ${x} ${y} Q ${q1} ${y - 11} ${q2} ${y + 3} T ${q3} ${y - 4} T ${end} ${y + 2}`;
}

const HandDrawnAnnotation: React.FC<{ ann: any; frame: number; fps: number }> = ({
  ann,
  frame,
  fps,
}) => {
  const drawProg = interpolate(frame, [8, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const arrowProg = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textSpring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  if (ann.kind === "circle_arrow") {
    const circleD = buildHandCirclePath(ann.cx, ann.cy, ann.rx, ann.ry);
    const circleEvo = evolvePath(drawProg, circleD);

    const arrowStartX = ann.labelX + 180;
    const arrowStartY = ann.labelY + 125;
    const arrowD = buildCurvedArrowPath(arrowStartX, arrowStartY, ann.arrowToX, ann.arrowToY);
    const arrowEvo = evolvePath(arrowProg, arrowD);

    // Arrowhead angle
    const headOpacity = interpolate(arrowProg, [0.82, 1], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* Soft dark halo under chalk stroke for crisp legibility on any fabric */}
          <path
            d={circleD}
            fill="none"
            stroke="rgba(0,0,0,0.42)"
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
            stroke="rgba(0,0,0,0.42)"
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
          {/* Arrowhead chevron */}
          <path
            d={`M ${ann.arrowToX - 24} ${ann.arrowToY - 18} L ${ann.arrowToX} ${ann.arrowToY} L ${ann.arrowToX + 18} ${ann.arrowToY - 24}`}
            fill="none"
            stroke="#FFF4B8"
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={headOpacity}
          />
        </svg>

        {/* Handwritten chalk note directly over video — ZERO box container! */}
        <div
          style={{
            position: "absolute",
            left: ann.labelX,
            top: ann.labelY,
            transform: `translateY(${interpolate(textSpring, [0, 1], [24, 0])}px) rotate(-2.5deg)`,
            opacity: textSpring,
          }}
        >
          <div
            style={{
              fontFamily: FONT_NOTE,
              fontSize: 56,
              fontWeight: 700,
              color: "#FFF6C4",
              textShadow: "0 4px 18px rgba(0,0,0,0.88), 0 1px 4px rgba(0,0,0,0.9)",
              letterSpacing: 1,
            }}
          >
            {ann.label}
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: FONT_BODY,
              fontSize: 30,
              fontWeight: 600,
              color: "#FFFFFF",
              textShadow: "0 3px 14px rgba(0,0,0,0.92)",
            }}
          >
            {ann.sub}
          </div>
        </div>

        {/* Lottie sparkle twinkling near hand-drawn label */}
        <div
          style={{
            position: "absolute",
            left: ann.labelX - 58,
            top: ann.labelY - 46,
            width: 110,
            height: 110,
          }}
        >
          <Lottie animationData={SPARKLE_CREAM} loop />
        </div>
      </AbsoluteFill>
    );
  }

  if (ann.kind === "underline_note") {
    const lineD = buildWavyUnderline(ann.x, ann.y + 82, 610);
    const lineEvo = evolvePath(drawProg, lineD);
    const pointerD = buildCurvedArrowPath(ann.x + 260, ann.y + 150, ann.pointX, ann.pointY);
    const pointerEvo = evolvePath(arrowProg, pointerD);

    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path
            d={lineD}
            fill="none"
            stroke="#FFF4B8"
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={lineEvo.strokeDasharray}
            strokeDashoffset={lineEvo.strokeDashoffset}
          />
          <path
            d={pointerD}
            fill="none"
            stroke="#FFF4B8"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={pointerEvo.strokeDasharray}
            strokeDashoffset={pointerEvo.strokeDashoffset}
          />
          <circle
            cx={ann.pointX}
            cy={ann.pointY}
            r={interpolate(arrowProg, [0.8, 1], [0, 14], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
            fill="#FFF4B8"
            stroke="#000000"
            strokeWidth={3}
          />
        </svg>

        <div
          style={{
            position: "absolute",
            left: ann.x,
            top: ann.y,
            opacity: textSpring,
            transform: `translateY(${interpolate(textSpring, [0, 1], [18, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_NOTE,
              fontSize: 54,
              fontWeight: 700,
              color: "#FFFFFF",
              textShadow: "0 4px 18px rgba(0,0,0,0.9)",
            }}
          >
            {ann.label}
          </div>
          <div
            style={{
              marginTop: 28,
              fontFamily: FONT_BODY,
              fontSize: 30,
              fontWeight: 600,
              color: "#FFF6C4",
              textShadow: "0 3px 14px rgba(0,0,0,0.92)",
            }}
          >
            {ann.sub}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (ann.kind === "swatches_strip") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {/* Floating polaroid-like mini thumbnails lightly scattered along right edge */}
        <div
          style={{
            position: "absolute",
            top: 260,
            right: 42,
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          {cfg.colors.map((c: any, ci: number) => {
            const p = spring({
              frame: Math.max(0, frame - 8 - ci * 7),
              fps,
              config: { damping: 14, stiffness: 170 },
            });
            const tilt = ci % 2 === 0 ? -3.5 : 3.2;
            return (
              <div
                key={c.name}
                style={{
                  transform: `translateX(${interpolate(p, [0, 1], [160, 0])}px) rotate(${tilt}deg)`,
                  opacity: p,
                  backgroundColor: "#FFFFFF",
                  padding: "8px 8px 18px 8px",
                  borderRadius: 10,
                  boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
                  width: 178,
                }}
              >
                <div style={{ width: 162, height: 178, overflow: "hidden", borderRadius: 6 }}>
                  <Img
                    src={staticFile(c.image)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: c.objectPos || "center 65%",
                    }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    fontFamily: FONT_BODY,
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#1B1917",
                  }}
                >
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      backgroundColor: c.swatch,
                      border: "1px solid rgba(0,0,0,0.2)",
                    }}
                  />
                  {c.name}
                </div>
              </div>
            );
          })}
        </div>

        {/* Minimal handwritten title top-left */}
        <div
          style={{
            position: "absolute",
            left: 52,
            top: 250,
            maxWidth: 700,
            opacity: textSpring,
          }}
        >
          <div
            style={{
              fontFamily: FONT_NOTE,
              fontSize: 52,
              fontWeight: 700,
              color: "#FFF6C4",
              textShadow: "0 4px 18px rgba(0,0,0,0.9)",
            }}
          >
            {ann.label}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_BODY,
              fontSize: 30,
              fontWeight: 600,
              color: "#FFFFFF",
              textShadow: "0 3px 14px rgba(0,0,0,0.92)",
            }}
          >
            {ann.sub}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // verified_cta
  const arrowDownD = "M 300 1320 Q 210 1470 175 1620";
  const arrowDownEvo = evolvePath(arrowProg, arrowDownD);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path
          d={arrowDownD}
          fill="none"
          stroke="#FFF4B8"
          strokeWidth={7.5}
          strokeLinecap="round"
          strokeDasharray={arrowDownEvo.strokeDasharray}
          strokeDashoffset={arrowDownEvo.strokeDashoffset}
        />
        <path
          d="M 150 1595 L 175 1626 L 208 1602"
          fill="none"
          stroke="#FFF4B8"
          strokeWidth={7.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(arrowProg, [0.85, 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      </svg>

      {/* Lottie verified green check + handwritten review callout */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 320,
          display: "flex",
          alignItems: "center",
          gap: 18,
          opacity: textSpring,
        }}
      >
        <div style={{ width: 96, height: 96, flexShrink: 0 }}>
          <Lottie animationData={CHECK_GREEN} loop={false} />
        </div>
        <div>
          <div
            style={{
              fontFamily: FONT_NOTE,
              fontSize: 52,
              fontWeight: 700,
              color: "#FFFFFF",
              textShadow: "0 4px 18px rgba(0,0,0,0.92)",
            }}
          >
            {ann.label}
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: FONT_BODY,
              fontSize: 32,
              fontWeight: 600,
              color: "#FFF6C4",
              textShadow: "0 3px 14px rgba(0,0,0,0.92)",
            }}
          >
            {ann.sub}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const NativeUGCBeat: React.FC<{ beat: any; timing: BeatTiming }> = ({ beat, timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = timing.durationInFrames;

  // Natural gentle handheld camera micro-drift (feels like real iPhone try-on)
  const driftScale = interpolate(frame, [0, dur], [1.02, 1.07], {
    extrapolateRight: "clamp",
  });

  const activeLine =
    timing.karaoke.find((l) => frame >= l.startFrame - 2 && frame <= l.endFrame + 8) ??
    timing.karaoke[timing.karaoke.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: "#141210", overflow: "hidden" }}>
      {/* Soft marker draw sound when SVG starts drawing */}
      <Sequence from={8}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_marker.wav")} volume={0.65} />
      </Sequence>

      {/* Full-bleed authentic real try-on video — untouched, warm natural grade */}
      <OffthreadVideo
        src={staticFile(cfg.videoFile)}
        startFrom={Math.round(beat.videoStartSec * fps)}
        playbackRate={beat.playbackRate ?? 0.96}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 38%",
          transform: `scale(${driftScale})`,
          filter: "contrast(1.03) saturate(1.05) brightness(1.02)",
        }}
      />

      {/* Barely-there natural bottom readability vignette */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.62) 100%)",
        }}
      />

      {/* Subtle Xiaohongshu-native top minimal tag (no heavy header bar) */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 52,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: FONT_BODY,
          fontSize: 28,
          fontWeight: 600,
          color: "rgba(255,255,255,0.92)",
          textShadow: "0 2px 10px rgba(0,0,0,0.7)",
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "#FFF4B8",
            boxShadow: "0 0 10px rgba(255,244,184,0.8)",
          }}
        />
        真实上身试穿 · 冬季加绒糯米裤
      </div>

      {/* Live hand-drawn SVG path + Lottie annotations */}
      <HandDrawnAnnotation ann={beat.annotation} frame={frame} fps={fps} />

      {/* Natural creator-style bottom captions (zero heavy rectangle card) */}
      {activeLine && (
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            bottom: 220,
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          {activeLine.words.map((w, wi) => {
            const isActive = frame >= w.startFrame && frame <= w.endFrame + 4;
            return (
              <span
                key={wi}
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 44,
                  fontWeight: 700,
                  color: isActive ? "#FFF4B8" : "#FFFFFF",
                  textShadow:
                    "0 3px 14px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)",
                  letterSpacing: 1,
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const NativeUGCReel: React.FC = () => {
  const tf = ugcTimeline.transitionFrames;
  return (
    <AbsoluteFill style={{ backgroundColor: "#141210" }}>
      <Audio src={staticFile(ugcTimeline.bgmFile)} volume={0.82} />
      {ugcTimeline.beats.map((bt) => (
        <Sequence key={bt.id} from={bt.effectiveStartFrame} durationInFrames={bt.durationInFrames}>
          <Audio src={staticFile(bt.audioFile)} volume={1.0} />
        </Sequence>
      ))}
      <TransitionSeries>
        {ugcCfg.beats.map((beat: any, idx: number) => {
          const timing = ugcTimeline.beats[idx];
          return (
            <React.Fragment key={beat.id}>
              <TransitionSeries.Sequence durationInFrames={timing.durationInFrames}>
                <NativeUGCBeat beat={beat} timing={timing} />
              </TransitionSeries.Sequence>
              {idx < ugcCfg.beats.length - 1 && (
                <TransitionSeries.Transition
                  presentation={fade() as any}
                  timing={linearTiming({ durationInFrames: tf })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
