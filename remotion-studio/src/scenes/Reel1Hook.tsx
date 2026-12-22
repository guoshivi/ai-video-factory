import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Reel1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slap = spring({ frame: frame - 3, fps, config: { damping: 11, stiffness: 190 } });
  const textIn = spring({ frame: frame - 14, fps, config: { damping: 15, stiffness: 170 } });
  const tagIn = spring({ frame: frame - 26, fps, config: { damping: 14, stiffness: 200 } });

  const ring = interpolate(frame, [3, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const countNum = Math.round(interpolate(frame, [10, 46], [1, 10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 68px 80px",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Expanding shock ring */}
      <div
        style={{
          position: "absolute",
          top: 520,
          width: 460,
          height: 460,
          borderRadius: "50%",
          border: `3.5px solid ${COLORS.coral}`,
          transform: `scale(${0.35 + ring * 2.1})`,
          opacity: (1 - ring) * 0.52,
          boxShadow: `0 0 60px ${COLORS.coralGlow}`,
        }}
      />

      {/* Category eyebrow */}
      <div
        style={{
          padding: "12px 30px",
          borderRadius: 999,
          backgroundColor: `${COLORS.coral}22`,
          border: `1.5px solid ${COLORS.coral}99`,
          color: COLORS.coral,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 3,
          fontFamily: MONO_FONT,
          marginBottom: 38,
          opacity: Math.min(1, slap),
          transform: `translateY(${(1 - slap) * -22}px)`,
        }}
      >
        电商 × AI · 实战复盘
      </div>

      {/* Giant 1 -> 10 split kinetic headline */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 28,
          transform: `scale(${0.66 + slap * 0.34})`,
          opacity: Math.min(1, slap),
        }}
      >
        <div
          style={{
            padding: "18px 34px",
            borderRadius: 32,
            backgroundColor: "rgba(255,255,255,0.06)",
            border: `2px solid ${COLORS.borderBright}`,
            fontSize: 132,
            fontWeight: 900,
            color: COLORS.text,
            lineHeight: 1,
          }}
        >
          1
        </div>
        <div style={{ fontSize: 78, color: COLORS.coral, fontWeight: 900 }}>→</div>
        <div
          style={{
            padding: "18px 40px",
            borderRadius: 32,
            background: `linear-gradient(135deg, ${COLORS.coral}, #FF9259)`,
            fontSize: 132,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1,
            boxShadow: `0 20px 65px ${COLORS.coralGlow}`,
            minWidth: 210,
            textAlign: "center",
          }}
        >
          {countNum}
        </div>
      </div>

      <div
        style={{
          marginTop: 52,
          fontSize: 70,
          fontWeight: 900,
          color: COLORS.text,
          textAlign: "center",
          lineHeight: 1.24,
          letterSpacing: -1,
          transform: `translateY(${(1 - textIn) * 30}px)`,
          opacity: Math.min(1, textIn),
        }}
      >
        最烧钱的不是投流
        <br />
        <span style={{ color: COLORS.coral }}>是废素材</span>
      </div>

      <div
        style={{
          marginTop: 42,
          padding: "16px 32px",
          borderRadius: 20,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.borderBright}`,
          fontSize: 30,
          color: COLORS.muted,
          opacity: Math.min(1, tagIn),
          transform: `translateY(${(1 - tagIn) * 20}px)`,
        }}
      >
        1 份商品卖点  ·  自动裂变 10 条投流测试片
      </div>
    </AbsoluteFill>
  );
};
