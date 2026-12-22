import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Scene6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mainIn = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 150 } });
  const badgeIn = (i: number) =>
    spring({ frame: frame - 20 - i * 7, fps, config: { damping: 13, stiffness: 190 } });
  const glowScale = 0.92 + Math.sin(frame * 0.08) * 0.08;

  const badges = [
    { text: "零订阅", color: COLORS.emerald },
    { text: "真动效", color: COLORS.sky },
    { text: "随时接 AI 生成", color: COLORS.coral },
  ];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 72px 120px",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Pulsing glow halo */}
      <div
        style={{
          position: "absolute",
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.emerald}26 0%, ${COLORS.sky}14 40%, transparent 72%)`,
          transform: `scale(${glowScale})`,
        }}
      />

      <div
        style={{
          padding: "12px 28px",
          borderRadius: 999,
          backgroundColor: `${COLORS.emerald}1F`,
          border: `1.5px solid ${COLORS.emerald}88`,
          color: COLORS.emerald,
          fontFamily: MONO_FONT,
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: 3,
          marginBottom: 42,
          opacity: Math.min(1, mainIn),
        }}
      >
        ✓ DEMO PROVEN
      </div>

      <div
        style={{
          fontSize: 78,
          fontWeight: 900,
          color: COLORS.text,
          textAlign: "center",
          lineHeight: 1.24,
          letterSpacing: -1,
          transform: `scale(${0.82 + mainIn * 0.18})`,
          opacity: Math.min(1, mainIn),
        }}
      >
        你正在看的这条片
        <br />
        <span
          style={{
            background: `linear-gradient(90deg, ${COLORS.emerald}, ${COLORS.sky})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          就是它跑出来的
        </span>
      </div>

      {/* Three feature pills */}
      <div
        style={{
          marginTop: 58,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 18,
        }}
      >
        {badges.map((b, i) => {
          const p = badgeIn(i);
          return (
            <div
              key={b.text}
              style={{
                padding: "16px 32px",
                borderRadius: 999,
                backgroundColor: `${b.color}1E`,
                border: `2px solid ${b.color}99`,
                color: b.color,
                fontSize: 32,
                fontWeight: 800,
                transform: `translateY(${(1 - p) * 28}px) scale(${0.85 + p * 0.15})`,
                opacity: interpolate(p, [0, 1], [0, 1]),
              }}
            >
              {b.text}
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 68,
          fontFamily: MONO_FONT,
          fontSize: 24,
          color: COLORS.dim,
          letterSpacing: 3,
          opacity: Math.min(1, mainIn),
        }}
      >
        OSS VIDEO STUDIO  ·  READY TO SHIP
      </div>
    </AbsoluteFill>
  );
};
