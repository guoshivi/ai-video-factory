import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Scene2Compare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const oldIn = spring({ frame: frame - 10, fps, config: { damping: 15, stiffness: 160 } });
  const strikeProg = interpolate(frame, [42, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const newIn = spring({ frame: frame - 68, fps, config: { damping: 13, stiffness: 165 } });

  const oldItems = [
    "6 个软件来回切，数据不互通",
    "$25+ 月租 + 废片抽卡烧积分",
    "改一句文案，整条片子返工",
  ];
  const newItems = [
    "1 份配置管全局，Agent 直接操控",
    "$0 订阅费 · 后期与导出本地免费",
    "改完 JSON 几秒重渲染出成片",
  ];

  return (
    <AbsoluteFill
      style={{
        padding: "260px 72px 420px",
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
          transform: `translateY(${(1 - headerIn) * 18}px)`,
        }}
      >
        PARADIGM SHIFT
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: COLORS.text,
          marginBottom: 56,
          lineHeight: 1.2,
          opacity: Math.min(1, headerIn),
          transform: `translateY(${(1 - headerIn) * 24}px)`,
        }}
      >
        别再用旧办法死磕
      </div>

      {/* Top dimmed card: Old way */}
      <div
        style={{
          position: "relative",
          padding: "44px 48px",
          borderRadius: 34,
          backgroundColor: "rgba(38, 18, 22, 0.72)",
          border: `1.5px solid ${COLORS.coral}55`,
          opacity: Math.min(1, oldIn) * interpolate(strikeProg, [0, 1], [1, 0.56]),
          transform: `translateX(${(1 - oldIn) * -60}px) scale(${interpolate(strikeProg, [0, 1], [1, 0.96])})`,
          marginBottom: 38,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 26,
          }}
        >
          <span style={{ fontSize: 38, fontWeight: 800, color: COLORS.coral }}>
            ✕ 传统抽卡流
          </span>
          <span style={{ fontFamily: MONO_FONT, fontSize: 24, color: COLORS.coral }}>
            HIGH COST
          </span>
        </div>
        {oldItems.map((it) => (
          <div
            key={it}
            style={{
              fontSize: 32,
              color: "#D7C9C6",
              padding: "10px 0",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span style={{ color: COLORS.coral }}>—</span>
            <span>{it}</span>
          </div>
        ))}
        {/* Diagonal red strike bar */}
        <div
          style={{
            position: "absolute",
            left: 36,
            top: "52%",
            height: 6,
            borderRadius: 4,
            backgroundColor: COLORS.coral,
            width: `${strikeProg * 90}%`,
            boxShadow: `0 0 18px ${COLORS.coralGlow}`,
          }}
        />
      </div>

      {/* Bottom luminous card: New Open-Source way */}
      <div
        style={{
          padding: "48px 48px",
          borderRadius: 34,
          background: "linear-gradient(145deg, rgba(16, 42, 36, 0.92), rgba(14, 24, 34, 0.96))",
          border: `2px solid ${COLORS.emerald}AA`,
          boxShadow: `0 24px 70px rgba(0,0,0,0.5), 0 0 42px ${COLORS.emeraldGlow}`,
          opacity: Math.min(1, newIn),
          transform: `translateY(${(1 - newIn) * 60}px) scale(${0.92 + newIn * 0.08})`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 26,
          }}
        >
          <span style={{ fontSize: 40, fontWeight: 800, color: COLORS.emerald }}>
            ✓ 开源工程流
          </span>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              backgroundColor: `${COLORS.emerald}26`,
              color: COLORS.emerald,
              fontFamily: MONO_FONT,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            $0 / MONTH
          </span>
        </div>
        {newItems.map((it, idx) => {
          const itemP = spring({ frame: frame - 78 - idx * 7, fps, config: { damping: 14, stiffness: 200 } });
          return (
            <div
              key={it}
              style={{
                fontSize: 33,
                fontWeight: 600,
                color: COLORS.text,
                padding: "11px 0",
                display: "flex",
                alignItems: "center",
                gap: 14,
                opacity: Math.min(1, itemP),
                transform: `translateX(${(1 - itemP) * 24}px)`,
              }}
            >
              <span style={{ color: COLORS.emerald, fontWeight: 900 }}>●</span>
              <span>{it}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
