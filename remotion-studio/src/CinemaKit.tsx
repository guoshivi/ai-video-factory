import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT_FAMILY, MONO_FONT } from "./theme";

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

export interface CinemaSceneMeta {
  id: string;
  audioFile: string;
  effectiveStartFrame: number;
  voiceDurSec: number;
  durationSec: number;
  durationInFrames: number;
  karaoke: KaraokeLine[];
  levels: number[];
}

export interface CinemaTimelineData {
  fps: number;
  width: number;
  height: number;
  transitionFrames: number;
  totalFrames: number;
  totalSec: number;
  scenes: CinemaSceneMeta[];
}

export const PAPER = {
  bg: "#F4EFE6",
  card: "#FFFDF9",
  ink: "#121419",
  muted: "#5A606E",
  red: "#E6392E",
  line: "rgba(18, 20, 25, 0.14)",
};

/** Subtle organic handheld camera drift powered by @remotion/noise */
export const HandheldCam: React.FC<{
  intensity?: number;
  baseScale?: number;
  zoomPerFrame?: number;
  children: React.ReactNode;
}> = ({ intensity = 10, baseScale = 1.05, zoomPerFrame = 0.0005, children }) => {
  const frame = useCurrentFrame();
  const dx = noise2D("cam-x", frame * 0.015, 0) * intensity;
  const dy = noise2D("cam-y", 0, frame * 0.015) * intensity;
  const rot = noise2D("cam-r", frame * 0.01, 1) * 0.35;
  const scale = baseScale + frame * zoomPerFrame;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Lightweight procedural cinema grain + vignette + editorial frame marks */
export const FilmOverlay: React.FC<{ mode: "dark" | "paper"; sceneLabel: string }> = ({
  mode,
  sceneLabel,
}) => {
  const frame = useCurrentFrame();
  const grainOffset = (frame * 37) % 120;
  const isPaper = mode === "paper";
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
      {/* Subtle film grain texture via repeating radial micro-dots */}
      <AbsoluteFill
        style={{
          backgroundImage: isPaper
            ? "radial-gradient(rgba(18,20,25,0.055) 1px, transparent 1px)"
            : "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          backgroundPosition: `${grainOffset}px ${grainOffset * 0.7}px`,
          opacity: isPaper ? 0.55 : 0.45,
        }}
      />
      {/* Soft cinema vignette */}
      <AbsoluteFill
        style={{
          background: isPaper
            ? "radial-gradient(circle at 50% 50%, transparent 58%, rgba(120, 102, 78, 0.18) 100%)"
            : "radial-gradient(circle at 50% 45%, transparent 45%, rgba(0, 0, 0, 0.62) 100%)",
        }}
      />
      {/* Top editorial metadata line */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: MONO_FONT,
          fontSize: 21,
          letterSpacing: 2.5,
          color: isPaper ? "rgba(18,20,25,0.58)" : "rgba(255,255,255,0.68)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: isPaper ? PAPER.red : "#FFE033",
              boxShadow: isPaper ? "none" : "0 0 12px #FFE033",
            }}
          />
          <span>STUDIO · ECOM × AI</span>
        </div>
        <span>{sceneLabel}</span>
      </div>
    </AbsoluteFill>
  );
};

/** Word-by-word karaoke pop caption with 4 selectable visual styles */
export const KaraokeCaption: React.FC<{
  lines: KaraokeLine[];
  mode: "dark" | "paper";
  variant?: "pill_dark" | "bold_stroke" | "highlight_tape" | "minimal_cinema";
  accentColor?: string;
}> = ({ lines, mode, variant = "pill_dark", accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeLine = lines.find((l) => frame >= l.startFrame && frame <= l.endFrame + 4);
  if (!activeLine) return null;

  const lineIn = spring({
    frame: frame - activeLine.startFrame,
    fps,
    config: { damping: 16, stiffness: 240 },
  });

  const isPaper = mode === "paper";
  const hiColor = accentColor || (isPaper ? "#FF5C38" : "#FFE033");

  const containerStyle: React.CSSProperties =
    variant === "bold_stroke"
      ? {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px 14px",
          padding: "8px 16px",
          transform: `translateY(${(1 - lineIn) * 16}px) scale(${0.92 + lineIn * 0.08})`,
          opacity: Math.min(1, lineIn),
          maxWidth: 940,
        }
      : variant === "highlight_tape"
      ? {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "6px 12px",
          padding: "16px 30px",
          borderRadius: 10,
          backgroundColor: "#FFE033",
          border: "3px solid #111318",
          boxShadow: "7px 7px 0px #111318",
          transform: `rotate(-1.2deg) translateY(${(1 - lineIn) * 18}px)`,
          opacity: Math.min(1, lineIn),
          maxWidth: 920,
        }
      : variant === "minimal_cinema"
      ? {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "6px 14px",
          padding: "12px 26px",
          borderTop: `1.5px solid ${isPaper ? "rgba(18,20,25,0.22)" : "rgba(255,255,255,0.25)"}`,
          borderBottom: `1.5px solid ${isPaper ? "rgba(18,20,25,0.22)" : "rgba(255,255,255,0.25)"}`,
          backgroundColor: isPaper ? "rgba(249,249,247,0.86)" : "rgba(6,8,12,0.55)",
          transform: `translateY(${(1 - lineIn) * 12}px)`,
          opacity: Math.min(1, lineIn),
          maxWidth: 900,
        }
      : {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px 16px",
          padding: "20px 34px",
          borderRadius: 24,
          backgroundColor: isPaper ? "rgba(18, 20, 25, 0.92)" : "rgba(8, 10, 14, 0.80)",
          backdropFilter: "blur(14px)",
          border: isPaper
            ? "1.5px solid rgba(255,255,255,0.12)"
            : `1.5px solid ${hiColor}55`,
          boxShadow: "0 18px 48px rgba(0,0,0,0.42)",
          transform: `translateY(${(1 - lineIn) * 18}px) scale(${0.94 + lineIn * 0.06})`,
          opacity: Math.min(1, lineIn),
          maxWidth: 920,
        };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 240,
        left: 52,
        right: 80,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div style={containerStyle}>
        {activeLine.words.map((w, idx) => {
          const isActive = frame >= w.startFrame && frame <= w.endFrame + 2;
          const isPast = frame > w.endFrame + 2;
          const pop = isActive
            ? spring({ frame: frame - w.startFrame, fps, config: { damping: 11, stiffness: 280 } })
            : 0;
          const scale = isActive ? 1 + pop * 0.13 : 1;

          let color = isActive ? hiColor : isPast ? "#FFFFFF" : "rgba(255,255,255,0.72)";
          let extra: React.CSSProperties = {
            fontSize: 42,
            fontWeight: 900,
            textShadow: isActive ? `0 4px 20px ${hiColor}55` : "none",
          };

          if (variant === "bold_stroke") {
            color = isActive ? "#FFE033" : "#FFFFFF";
            extra = {
              fontSize: 52,
              fontWeight: 900,
              WebkitTextStroke: "3px #0E1014",
              paintOrder: "stroke fill",
              textShadow: "0 8px 22px rgba(0,0,0,0.78)",
            };
          } else if (variant === "highlight_tape") {
            color = isActive ? "#E6392E" : "#111318";
            extra = { fontSize: 42, fontWeight: 900 };
          } else if (variant === "minimal_cinema") {
            color = isActive
              ? isPaper
                ? "#D95338"
                : hiColor
              : isPaper
              ? "#141517"
              : "#F2F4F8";
            extra = { fontSize: 36, fontWeight: isActive ? 800 : 500, letterSpacing: 1.5 };
          }

          return (
            <span
              key={idx}
              style={{
                display: "inline-block",
                color,
                transform: `scale(${scale})`,
                letterSpacing: 0.5,
                ...extra,
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Brief white camera shutter flash overlay for punchy scene cuts */
export const ShutterFlash: React.FC<{ atFrame: number }> = ({ atFrame }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [atFrame - 1, atFrame + 1, atFrame + 9],
    [0, 0.85, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  if (opacity <= 0.01) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        opacity,
        pointerEvents: "none",
        zIndex: 70,
      }}
    />
  );
};
