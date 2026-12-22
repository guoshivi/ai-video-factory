import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionCue, COLORS, FONT_FAMILY, MONO_FONT } from "./theme";

export const Backdrop: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.018) * 70;
  const driftY = Math.cos(frame * 0.014) * 55;
  const pulse = 0.85 + Math.sin(frame * 0.04) * 0.12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: "hidden",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Top-right breathing accent orb */}
      <div
        style={{
          position: "absolute",
          top: -180 + driftY,
          right: -180 + driftX,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}38 0%, ${accent}10 42%, transparent 72%)`,
          transform: `scale(${pulse})`,
        }}
      />
      {/* Bottom-left cool depth orb */}
      <div
        style={{
          position: "absolute",
          bottom: -260 - driftY * 0.6,
          left: -240 - driftX * 0.5,
          width: 820,
          height: 820,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, rgba(167, 139, 250, 0.05) 45%, transparent 72%)`,
        }}
      />
      {/* Subtle engineering dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.085) 1.5px, transparent 1.5px)",
          backgroundSize: "54px 54px",
          opacity: 0.55,
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 92%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 92%)",
        }}
      />
      {/* Subtle vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 45%, rgba(0,0,0,0.58) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const TopHud: React.FC<{
  sceneIndex: number;
  totalScenes: number;
  sceneProgress: number;
  accent: string;
  level: number;
}> = ({ sceneIndex, totalScenes, sceneProgress, accent, level }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 96,
        left: 72,
        right: 72,
        zIndex: 30,
      }}
    >
      {/* Segmented progress bar */}
      <div style={{ display: "flex", gap: 10 }}>
        {Array.from({ length: totalScenes }).map((_, i) => {
          const fill = i < sceneIndex ? 1 : i === sceneIndex ? sceneProgress : 0;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 4,
                backgroundColor: "rgba(255,255,255,0.14)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(0, Math.min(1, fill)) * 100}%`,
                  height: "100%",
                  borderRadius: 4,
                  backgroundColor: i <= sceneIndex ? accent : "transparent",
                  boxShadow: i === sceneIndex ? `0 0 12px ${accent}` : "none",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Brand row + live voice waveform */}
      <div
        style={{
          marginTop: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            color: COLORS.muted,
            fontFamily: MONO_FONT,
            fontSize: 22,
            letterSpacing: 2,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: accent,
              boxShadow: `0 0 12px ${accent}`,
            }}
          />
          OSS VIDEO STUDIO
        </div>

        {/* Live waveform bars driven by RMS voice amplitude */}
        <div style={{ display: "flex", alignItems: "center", gap: 5, height: 28 }}>
          {[0.55, 0.9, 1.0, 0.72, 0.45].map((m, idx) => {
            const h = Math.max(6, Math.min(26, 6 + level * 26 * m));
            return (
              <div
                key={idx}
                style={{
                  width: 5,
                  height: h,
                  borderRadius: 3,
                  backgroundColor: accent,
                  opacity: 0.75 + level * 0.25,
                }}
              />
            );
          })}
          <span
            style={{
              marginLeft: 10,
              fontFamily: MONO_FONT,
              fontSize: 20,
              color: COLORS.dim,
            }}
          >
            0{sceneIndex + 1}/0{totalScenes}
          </span>
        </div>
      </div>
    </div>
  );
};

export const CaptionBar: React.FC<{
  captions: CaptionCue[];
  accent: string;
}> = ({ captions, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = captions.find(
    (c) => frame >= c.startFrame && frame < c.startFrame + c.durationInFrames
  );
  if (!active) return null;

  const local = frame - active.startFrame;
  const pop = spring({ frame: local, fps, config: { damping: 16, stiffness: 220 } });
  const fadeOut = interpolate(
    local,
    [Math.max(0, active.durationInFrames - 7), active.durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 240,
        left: 64,
        right: 88,
        display: "flex",
        justifyContent: "center",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "20px 36px",
          borderRadius: 24,
          backgroundColor: "rgba(8, 10, 15, 0.86)",
          border: `1.5px solid ${accent}66`,
          boxShadow: `0 18px 50px rgba(0,0,0,0.45), 0 0 24px ${accent}22`,
          color: "#FFFFFF",
          fontSize: 38,
          fontWeight: 700,
          lineHeight: 1.35,
          textAlign: "center",
          letterSpacing: 0.5,
          maxWidth: 920,
          transform: `translateY(${(1 - pop) * 18}px) scale(${0.94 + pop * 0.06})`,
          opacity: Math.min(1, pop) * fadeOut,
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

export const SceneTransitionWrap: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 9), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const scale = interpolate(frame, [0, 10], [0.985, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut, transform: `scale(${scale})` }}>
      {children}
    </AbsoluteFill>
  );
};
