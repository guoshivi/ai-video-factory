import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

const VARIANTS = [
  {
    tag: "版本 A · 痛点恐惧",
    hook: "买错这款\n多花 300 块！",
    metric: "CTR 3.8%",
    color: COLORS.coral,
    winner: false,
    delay: 48,
  },
  {
    tag: "版本 B · 价格锚点",
    hook: "同厂品质\n只要三分之一价",
    metric: "CTR 4.9%",
    color: COLORS.amber,
    winner: false,
    delay: 64,
  },
  {
    tag: "版本 C · 数据反差",
    hook: "实测 7 天\n复购率翻了 2 倍",
    metric: "CTR 6.4% ★",
    color: COLORS.emerald,
    winner: true,
    delay: 80,
  },
];

export const Reel4Variants: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const srcIn = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 180 } });
  const beamProg = interpolate(frame, [28, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const winnerGlow = frame > 125 ? 1 : 0;

  return (
    <AbsoluteFill
      style={{
        padding: "230px 58px 420px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div style={{ marginBottom: 34, paddingLeft: 10, opacity: Math.min(1, headerIn) }}>
        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 27,
            fontWeight: 700,
            color: COLORS.sky,
            letterSpacing: 3,
            marginBottom: 10,
          }}
        >
          LIVE WORKFLOW · 多钩子赛马
        </div>
        <div style={{ fontSize: 60, fontWeight: 900, color: COLORS.text }}>
          1 份卖点 → 3 条测试片
        </div>
      </div>

      {/* Single source product JSON pill */}
      <div
        style={{
          margin: "0 auto",
          width: "92%",
          padding: "26px 34px",
          borderRadius: 24,
          backgroundColor: "#0E1420",
          border: `1.5px solid ${COLORS.sky}99`,
          boxShadow: `0 12px 35px rgba(0,0,0,0.45)`,
          fontFamily: MONO_FONT,
          fontSize: 26,
          color: COLORS.sky,
          textAlign: "center",
          opacity: Math.min(1, srcIn),
          transform: `translateY(${(1 - srcIn) * -18}px)`,
        }}
      >
        product.json :  {"{ "}卖点: 核心材质 · 价格差 · 真实实测{" }"}
      </div>

      {/* Fan-out lines */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-around",
          height: 68,
          alignItems: "center",
          opacity: beamProg,
        }}
      >
        {[COLORS.coral, COLORS.amber, COLORS.emerald].map((c, idx) => (
          <div
            key={idx}
            style={{
              width: 5,
              height: `${beamProg * 58}px`,
              borderRadius: 3,
              backgroundColor: c,
              boxShadow: `0 0 14px ${c}`,
            }}
          />
        ))}
      </div>

      {/* 3 mini vertical phone preview cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
        {VARIANTS.map((v) => {
          const p = spring({ frame: frame - v.delay, fps, config: { damping: 13, stiffness: 175 } });
          const isWin = v.winner && winnerGlow > 0;
          return (
            <div
              key={v.tag}
              style={{
                height: 465,
                borderRadius: 30,
                padding: "24px 18px",
                background: isWin
                  ? "linear-gradient(170deg, rgba(16, 48, 38, 0.96), rgba(11, 18, 28, 0.98))"
                  : "linear-gradient(170deg, rgba(22, 27, 38, 0.94), rgba(11, 14, 21, 0.98))",
                border: `${isWin ? 3 : 2}px solid ${isWin ? COLORS.emerald : `${v.color}88`}`,
                boxShadow: isWin ? `0 0 42px ${COLORS.emeraldGlow}` : "0 16px 40px rgba(0,0,0,0.4)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `translateY(${(1 - p) * 44}px) scale(${isWin ? 1.045 : 0.9 + p * 0.1})`,
                opacity: interpolate(p, [0, 1], [0, 1]),
              }}
            >
              {/* Top pill */}
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: v.color,
                  padding: "7px 12px",
                  borderRadius: 999,
                  backgroundColor: `${v.color}22`,
                  textAlign: "center",
                }}
              >
                {v.tag}
              </div>

              {/* Hook text inside phone screen */}
              <div
                style={{
                  fontSize: 31,
                  fontWeight: 900,
                  color: COLORS.text,
                  textAlign: "center",
                  lineHeight: 1.38,
                  whiteSpace: "pre-line",
                }}
              >
                {v.hook}
              </div>

              {/* Simulated bottom metric */}
              <div
                style={{
                  padding: "12px 10px",
                  borderRadius: 14,
                  backgroundColor: isWin ? `${COLORS.emerald}30` : "rgba(255,255,255,0.06)",
                  border: `1px solid ${isWin ? COLORS.emerald : COLORS.border}`,
                  fontFamily: MONO_FONT,
                  fontSize: 22,
                  fontWeight: 800,
                  color: isWin ? COLORS.emerald : COLORS.muted,
                  textAlign: "center",
                }}
              >
                {v.metric}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 34,
          textAlign: "center",
          fontSize: 29,
          fontWeight: 700,
          color: COLORS.emerald,
          opacity: winnerGlow,
        }}
      >
        跑出数据赢家 → 立刻放大投流预算 ↑
      </div>
    </AbsoluteFill>
  );
};
