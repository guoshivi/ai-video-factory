import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Reel6CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mainIn = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 155 } });
  const btnIn = spring({ frame: frame - 26, fps, config: { damping: 11, stiffness: 185 } });
  const chipIn = (i: number) =>
    spring({ frame: frame - 42 - i * 6, fps, config: { damping: 14, stiffness: 195 } });
  const pulse = 1 + Math.sin(frame * 0.14) * 0.035;

  const perks = ["选品钩子模板", "批量渲染脚本", "零订阅工具清单"];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 68px 110px",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.coral}24 0%, ${COLORS.emerald}18 42%, transparent 72%)`,
        }}
      />

      <div
        style={{
          fontFamily: MONO_FONT,
          fontSize: 26,
          fontWeight: 700,
          color: COLORS.amber,
          letterSpacing: 3,
          marginBottom: 34,
          opacity: Math.min(1, mainIn),
        }}
      >
        FOLLOW · 持续拆解实战
      </div>

      <div
        style={{
          fontSize: 74,
          fontWeight: 900,
          color: COLORS.text,
          textAlign: "center",
          lineHeight: 1.24,
          transform: `scale(${0.84 + mainIn * 0.16})`,
          opacity: Math.min(1, mainIn),
        }}
      >
        电商 × AI 零订阅
        <br />
        <span
          style={{
            background: `linear-gradient(90deg, ${COLORS.coral}, ${COLORS.amber}, ${COLORS.emerald})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          批量出片流水线
        </span>
      </div>

      {/* Big comment trigger CTA button */}
      <div
        style={{
          marginTop: 52,
          padding: "28px 56px",
          borderRadius: 999,
          background: `linear-gradient(90deg, ${COLORS.coral}, #FF8A4C)`,
          boxShadow: `0 20px 60px ${COLORS.coralGlow}`,
          color: "#FFFFFF",
          fontSize: 42,
          fontWeight: 900,
          transform: `scale(${(0.8 + btnIn * 0.2) * pulse})`,
          opacity: Math.min(1, btnIn),
        }}
      >
        评论区扣「流水线」
      </div>

      {/* Included free perks */}
      <div
        style={{
          marginTop: 50,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 16,
        }}
      >
        {perks.map((pk, i) => {
          const p = chipIn(i);
          return (
            <div
              key={pk}
              style={{
                padding: "14px 26px",
                borderRadius: 18,
                backgroundColor: COLORS.surfaceStrong,
                border: `1.5px solid ${COLORS.emerald}77`,
                color: COLORS.emerald,
                fontSize: 28,
                fontWeight: 700,
                opacity: interpolate(p, [0, 1], [0, 1]),
                transform: `translateY(${(1 - p) * 20}px)`,
              }}
            >
              ✓ {pk}
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 56,
          fontFamily: MONO_FONT,
          fontSize: 23,
          color: COLORS.dim,
          letterSpacing: 3,
          opacity: Math.min(1, mainIn),
        }}
      >
        AI × 电商一人工作室 · 下期拆实操
      </div>
    </AbsoluteFill>
  );
};
