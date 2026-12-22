import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

const CODE_LINES = [
  "{",
  '  "headline": "改完文案，即刻出片",',
  '  "accent": "#38BDF8",',
  '  "voice": "neural-zh-CN",',
  '  "export": ["mp4", "srt", "剪映"]',
  "}",
];

export const Scene5CodeToVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const termIn = spring({ frame: frame - 10, fps, config: { damping: 15, stiffness: 165 } });
  const outIn = spring({ frame: frame - 52, fps, config: { damping: 14, stiffness: 170 } });

  // Reveal lines sequentially
  const visibleChars = Math.floor(interpolate(frame, [16, 78], [0, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  let remaining = visibleChars;
  const fullRendered = CODE_LINES.map((line) => {
    if (remaining <= 0) return "";
    const slice = line.slice(0, remaining);
    remaining -= line.length;
    return slice;
  });

  const pulseArrow = 0.6 + Math.sin(frame * 0.2) * 0.4;
  const targets = ["MP4 1080p", "标准 SRT", "剪映草稿", "DaVinci"];

  return (
    <AbsoluteFill
      style={{
        padding: "240px 72px 420px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          fontSize: 30,
          fontWeight: 700,
          color: COLORS.sky,
          letterSpacing: 3,
          fontFamily: MONO_FONT,
          marginBottom: 14,
          opacity: Math.min(1, headerIn),
        }}
      >
        CODE → VIDEO · HANDOFF
      </div>
      <div
        style={{
          fontSize: 62,
          fontWeight: 800,
          color: COLORS.text,
          marginBottom: 44,
          opacity: Math.min(1, headerIn),
        }}
      >
        人机都能改，不锁死
      </div>

      {/* macOS code editor card */}
      <div
        style={{
          borderRadius: 30,
          backgroundColor: "#0E131D",
          border: `1.5px solid ${COLORS.borderBright}`,
          overflow: "hidden",
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
          opacity: Math.min(1, termIn),
          transform: `translateY(${(1 - termIn) * 32}px)`,
        }}
      >
        {/* Titlebar */}
        <div
          style={{
            padding: "18px 26px",
            backgroundColor: "rgba(255,255,255,0.04)",
            borderBottom: `1px solid ${COLORS.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#FF5F57" }} />
            <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#FEBC2E" }} />
            <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#28C840" }} />
          </div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 22, color: COLORS.muted }}>
            01_script/script.json
          </div>
          <div style={{ width: 48 }} />
        </div>

        {/* Code body */}
        <div
          style={{
            padding: "32px 36px",
            fontFamily: MONO_FONT,
            fontSize: 30,
            lineHeight: 1.65,
            minHeight: 330,
            color: "#D8E4F5",
          }}
        >
          {fullRendered.map((txt, idx) => (
            <div key={idx} style={{ whiteSpace: "pre" }}>
              <span style={{ color: COLORS.dim, marginRight: 20 }}>0{idx + 1}</span>
              <span style={{ color: idx === 1 ? COLORS.sky : idx === 4 ? COLORS.emerald : "#D8E4F5" }}>
                {txt}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Animated connector beam */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: 84,
          opacity: Math.min(1, outIn),
        }}
      >
        <div
          style={{
            padding: "10px 28px",
            borderRadius: 999,
            backgroundColor: `${COLORS.sky}22`,
            border: `1.5px solid ${COLORS.sky}88`,
            color: COLORS.sky,
            fontFamily: MONO_FONT,
            fontSize: 24,
            fontWeight: 700,
            opacity: pulseArrow,
          }}
        >
          ↓  RENDER IN SECONDS
        </div>
      </div>

      {/* Export destinations */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
          opacity: Math.min(1, outIn),
          transform: `translateY(${(1 - outIn) * 32}px)`,
        }}
      >
        {targets.map((t, i) => {
          const p = spring({ frame: frame - 64 - i * 6, fps, config: { damping: 14, stiffness: 200 } });
          return (
            <div
              key={t}
              style={{
                padding: "26px 28px",
                borderRadius: 24,
                backgroundColor: COLORS.surfaceStrong,
                border: `1.5px solid ${i === 0 ? `${COLORS.sky}AA` : COLORS.borderBright}`,
                color: i === 0 ? COLORS.sky : COLORS.text,
                fontSize: 32,
                fontWeight: 800,
                textAlign: "center",
                transform: `scale(${0.88 + p * 0.12})`,
                boxShadow: i === 0 ? `0 0 28px ${COLORS.skyGlow}` : "none",
              }}
            >
              {t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
