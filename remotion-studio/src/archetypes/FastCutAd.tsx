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
import { slide } from "@remotion/transitions/slide";
import { Lottie } from "@remotion/lottie";
import { makeShockwaveLottie, makeSparkleLottie } from "../lottie/stickers";
import archConfigRaw from "../archetypes_config.json";
import archTimelineRaw from "../archetypes_timeline.json";

const FONT_DISPLAY =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Helvetica Neue", sans-serif';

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
const fastCfg = cfg.archetypes.fast_cut;
const fastTimeline = (archTimelineRaw as any).fast_cut as {
  fps: number;
  width: number;
  height: number;
  transitionFrames: number;
  totalFrames: number;
  bgmFile: string;
  beats: BeatTiming[];
};

const SHOCKWAVE_YELLOW = makeShockwaveLottie("#FFE033");
const SHOCKWAVE_RED = makeShockwaveLottie("#FF3B30");
const SHOCKWAVE_CYAN = makeShockwaveLottie("#00F0FF");
const SPARKLE_WHITE = makeSparkleLottie("#FFFFFF");

function pickShockwave(color: string) {
  if (color === "#FF3B30") return SHOCKWAVE_RED;
  if (color === "#00F0FF") return SHOCKWAVE_CYAN;
  return SHOCKWAVE_YELLOW;
}

const FastCutBeat: React.FC<{
  beat: any;
  timing: BeatTiming;
  index: number;
}> = ({ beat, timing, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = timing.durationInFrames;

  // Mid-beat rapid jump cut (switches angle & punch-zooms halfway through!)
  const midCutFrame = Math.floor(dur * 0.48);
  const inSecondHalf = frame >= midCutFrame;
  const localHitFrame = inSecondHalf ? frame - midCutFrame : frame;

  // Punchy bass-hit scale pop on BOTH entry and mid-cut
  const hitPop = spring({
    frame: localHitFrame,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.55 },
  });
  const bgScale = inSecondHalf
    ? interpolate(hitPop, [0, 1], [1.24, 1.12])
    : interpolate(hitPop, [0, 1], [1.16, 1.04]);

  // White impact flash (first 4 frames of each cut)
  const flashOpacity = interpolate(localHitFrame, [0, 4], [0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Kinetic title slam
  const titlePop = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 280, mass: 0.5 },
  });
  const titleScale = interpolate(titlePop, [0, 1], [1.65, 1]);
  const titleRotate = index % 2 === 0 ? -3.2 : 2.8;

  // Second-half kinetic pop-in accent for colors on Beat 4 (FC04)
  const isColorBeat = beat.id === "FC04";
  const isCtaBeat = beat.id === "FC05";

  // Active karaoke line
  const activeLine =
    timing.karaoke.find((l) => frame >= l.startFrame - 2 && frame <= l.endFrame + 8) ??
    timing.karaoke[timing.karaoke.length - 1];

  const startSec1 = beat.videoStartSec;
  const startSec2 = Math.min(25, beat.videoStartSec + 2.6);

  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      {/* Beat cut kick SFX */}
      <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.72} />
      <Sequence from={midCutFrame}>
        <Audio src={staticFile("audio_archetypes/sfx/sfx_kick.wav")} volume={0.45} />
      </Sequence>

      {/* Full-bleed rapid-cut real video (ZERO cards, ZERO borders) */}
      {!inSecondHalf ? (
        <OffthreadVideo
          src={staticFile(cfg.videoFile)}
          startFrom={Math.round(startSec1 * fps)}
          playbackRate={beat.playbackRate ?? 1.1}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 35%",
            transform: `scale(${bgScale})`,
            filter: "contrast(1.08) saturate(1.12)",
          }}
        />
      ) : isColorBeat ? (
        /* Rapid 4-color strobe flash cut on second half of FC04 */
        (() => {
          const colorIdx = Math.floor((frame - midCutFrame) / 14) % cfg.colors.length;
          const col = cfg.colors[colorIdx];
          return (
            <AbsoluteFill>
              <Img
                src={staticFile(col.image)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: col.objectPos || "center 65%",
                  transform: `scale(${1.08 + ((frame - midCutFrame) % 14) * 0.008})`,
                  filter: "contrast(1.08) saturate(1.1)",
                }}
              />
              {/* Floating raw color tag — no heavy card */}
              <div
                style={{
                  position: "absolute",
                  top: 230,
                  right: 54,
                  fontFamily: FONT_DISPLAY,
                  fontSize: 48,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 2,
                  textShadow: "0 4px 18px rgba(0,0,0,0.85)",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    backgroundColor: col.swatch,
                    border: "4px solid #FFFFFF",
                    boxShadow: "0 4px 14px rgba(0,0,0,0.6)",
                  }}
                />
                {col.name}
              </div>
            </AbsoluteFill>
          );
        })()
      ) : (
        <OffthreadVideo
          src={staticFile(cfg.videoFile)}
          startFrom={Math.round(startSec2 * fps)}
          playbackRate={1.15}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: index % 2 === 0 ? "center 55%" : "center 28%",
            transform: `scale(${bgScale})`,
            filter: "contrast(1.10) saturate(1.15)",
          }}
        />
      )}

      {/* Subtle top & bottom gradient scrim ONLY for legibility — NO boxes */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.06) 28%, rgba(0,0,0,0.06) 62%, rgba(0,0,0,0.78) 100%)",
        }}
      />

      {/* Lottie shockwave behind kinetic headline */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isCtaBeat ? "44%" : "23%",
          width: 420,
          height: 420,
          transform: "translate(-50%, -50%)",
          opacity: 0.85,
          pointerEvents: "none",
        }}
      >
        <Lottie animationData={pickShockwave(beat.accentColor)} loop />
      </div>

      {/* Giant kinetic slam typography directly over moving video (ZERO card containers!) */}
      <div
        style={{
          position: "absolute",
          left: 44,
          right: 44,
          top: isCtaBeat ? 720 : 210,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          transform: `scale(${titleScale}) rotate(${titleRotate}deg)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 54,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: 4,
            WebkitTextStroke: "3px #0A0A0D",
            paintOrder: "stroke fill",
            textShadow: "0 8px 24px rgba(0,0,0,0.75)",
          }}
        >
          {beat.bigWordTop}
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_DISPLAY,
            fontSize: isCtaBeat ? 116 : 104,
            fontWeight: 900,
            lineHeight: 1.05,
            color: beat.accentColor,
            letterSpacing: -1,
            WebkitTextStroke: "6px #0A0A0D",
            paintOrder: "stroke fill",
            textShadow: "0 14px 36px rgba(0,0,0,0.82)",
          }}
        >
          {beat.bigWordMain}
        </div>
      </div>

      {/* Sparkle Lottie accent on CTA */}
      {isCtaBeat && (
        <div
          style={{
            position: "absolute",
            left: 88,
            bottom: 340,
            width: 150,
            height: 150,
            pointerEvents: "none",
          }}
        >
          <Lottie animationData={SPARKLE_WHITE} loop />
        </div>
      )}

      {/* High-contrast bold punch captions (no background pill!) */}
      {activeLine && (
        <div
          style={{
            position: "absolute",
            left: 52,
            right: 52,
            bottom: 195,
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          {activeLine.words.map((w, wi) => {
            const isActive = frame >= w.startFrame && frame <= w.endFrame + 4;
            const wordScale = isActive
              ? interpolate(frame, [w.startFrame, w.startFrame + 5], [1.14, 1.03], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                })
              : 1;
            return (
              <span
                key={wi}
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 54,
                  fontWeight: 900,
                  color: isActive ? beat.accentColor : "#FFFFFF",
                  WebkitTextStroke: "4px #08080A",
                  paintOrder: "stroke fill",
                  textShadow: "0 8px 20px rgba(0,0,0,0.85)",
                  transform: `scale(${wordScale})`,
                  display: "inline-block",
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      )}

      {/* Minimal kinetic progress bar at very top */}
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 40,
          right: 40,
          display: "flex",
          gap: 10,
        }}
      >
        {fastCfg.beats.map((_: any, bi: number) => {
          const fillPct = bi < index ? 100 : bi > index ? 0 : Math.min(100, (frame / dur) * 100);
          return (
            <div
              key={bi}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 99,
                backgroundColor: "rgba(255,255,255,0.28)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${fillPct}%`,
                  height: "100%",
                  backgroundColor: beat.accentColor,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Impact cut white flash */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const FastCutAd: React.FC = () => {
  const tf = fastTimeline.transitionFrames;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608" }}>
      <Audio src={staticFile(fastTimeline.bgmFile)} volume={0.85} />
      {fastTimeline.beats.map((bt) => (
        <Sequence key={bt.id} from={bt.effectiveStartFrame} durationInFrames={bt.durationInFrames}>
          <Audio src={staticFile(bt.audioFile)} volume={1.0} />
        </Sequence>
      ))}
      <TransitionSeries>
        {fastCfg.beats.map((beat: any, idx: number) => {
          const timing = fastTimeline.beats[idx];
          const dirs = ["from-right", "from-bottom", "from-left", "from-top"] as const;
          return (
            <React.Fragment key={beat.id}>
              <TransitionSeries.Sequence durationInFrames={timing.durationInFrames}>
                <FastCutBeat beat={beat} timing={timing} index={idx} />
              </TransitionSeries.Sequence>
              {idx < fastCfg.beats.length - 1 && (
                <TransitionSeries.Transition
                  presentation={slide({ direction: dirs[idx % dirs.length] }) as any}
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
