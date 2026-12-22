import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const heroSpring = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 160 } });
  const subSpring = spring({ frame: frame - 16, fps, config: { damping: 16, stiffness: 180 } });
  const chipSpring = (i: number) =>
    spring({ frame: frame - 26 - i * 5, fps, config: { damping: 14, stiffness: 210 } });

  // Expanding shockwave ring on frame 4..45
  const ringProg = interpolate(frame, [4, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringScale = 0.35 + ringProg * 2.15;
  const ringOpacity = (1 - ringProg) * 0.55;

  const chips = ["剧本", "神经配音", "真动效", "字幕轴", "混音导出"];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 72px",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Shockwave halo */}
      <div
        style={{
          position: "absolute",
          top: 560,
          width: 440,
          height: 440,
          borderRadius: "50%",
          border: `3px solid ${COLORS.coral}`,
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
          boxShadow: `0 0 60px ${COLORS.coralGlow}`,
        }}
      />

      {/* Eyebrow pill */}
      <div
        style={{
          padding: "12px 28px",
          borderRadius: 999,
          border: `1.5px solid ${COLORS.coral}88`,
          backgroundColor: `${COLORS.coral}1F`,
          color: COLORS.coral,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 3,
          marginBottom: 42,
          transform: `translateY(${(1 - heroSpring) * -28}px)`,
          opacity: Math.min(1, heroSpring),
          fontFamily: MONO_FONT,
        }}
      >
        NO CHATCUT · OPEN SOURCE
      </div>

      {/* Giant hero price */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 18,
          transform: `scale(${0.62 + heroSpring * 0.38})`,
          opacity: Math.min(1, heroSpring),
        }}
      >
        <span
          style={{
            fontSize: 210,
            fontWeight: 900,
            letterSpacing: -6,
            lineHeight: 0.95,
            background: `linear-gradient(135deg, #FFFFFF 0%, #FFE6DD 48%, ${COLORS.coral} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: `drop-shadow(0 20px 55px ${COLORS.coralGlow})`,
          }}
        >
          $0
        </span>
        <span style={{ fontSize: 64, fontWeight: 700, color: COLORS.muted }}>/ 月</span>
      </div>

      {/* Main headline */}
      <div
        style={{
          marginTop: 42,
          fontSize: 68,
          fontWeight: 800,
          color: COLORS.text,
          textAlign: "center",
          lineHeight: 1.25,
          letterSpacing: -1,
          transform: `translateY(${(1 - subSpring) * 34}px)`,
          opacity: Math.min(1, subSpring),
        }}
      >
        开源一人视频工作室
      </div>

      <div
        style={{
          marginTop: 18,
          fontSize: 34,
          color: COLORS.muted,
          textAlign: "center",
          opacity: Math.min(1, subSpring),
        }}
      >
        从脚本到成片 · 全程本地自动跑通
      </div>

      {/* Capability ticker chips */}
      <div
        style={{
          marginTop: 64,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 16,
          maxWidth: 880,
        }}
      >
        {chips.map((label, i) => {
          const p = chipSpring(i);
          return (
            <div
              key={label}
              style={{
                padding: "14px 28px",
                borderRadius: 16,
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${COLORS.borderBright}`,
                color: COLORS.text,
                fontSize: 28,
                fontWeight: 600,
                transform: `translateY(${(1 - p) * 24}px) scale(${0.86 + p * 0.14})`,
                opacity: Math.min(1, p),
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
