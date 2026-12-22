import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Scene4CostChart: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const bars = [
    {
      label: "盲目直出视频抽卡",
      sub: "人物穿帮 · 节奏翻车 · 反复重抽",
      pct: 100,
      displayPct: "100%",
      color: COLORS.coral,
      delay: 14,
    },
    {
      label: "先锁母版 + 静帧样片",
      sub: "问题拦在便宜步骤 · 只跑一次视频",
      pct: 35,
      displayPct: "35%",
      color: COLORS.amber,
      delay: 36,
    },
    {
      label: "动效 · 字幕 · 混音 · 导出",
      sub: "全部由本机开源工具链完成",
      pct: 4,
      displayPct: "0%",
      color: COLORS.emerald,
      delay: 62,
    },
  ];

  const chips = ["0 积分动效", "0 积分字幕", "0 积分混音", "0 积分导出"];

  return (
    <AbsoluteFill
      style={{
        padding: "250px 72px 420px",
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
          color: COLORS.amber,
          letterSpacing: 3,
          fontFamily: MONO_FONT,
          marginBottom: 14,
          opacity: Math.min(1, headerIn),
        }}
      >
        COST EFFICIENCY
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: COLORS.text,
          marginBottom: 60,
          lineHeight: 1.2,
          opacity: Math.min(1, headerIn),
          transform: `translateY(${(1 - headerIn) * 20}px)`,
        }}
      >
        把钱省在刀刃上
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 46 }}>
        {bars.map((b) => {
          const p = spring({ frame: frame - b.delay, fps, config: { damping: 16, stiffness: 120 } });
          const widthPct = Math.max(0, Math.min(100, b.pct * p));
          const countVal = b.displayPct === "0%" ? 0 : Math.round(b.pct * Math.min(1, p));
          return (
            <div key={b.label} style={{ opacity: Math.min(1, p * 1.4) }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 38, fontWeight: 800, color: COLORS.text }}>{b.label}</div>
                  <div style={{ fontSize: 26, color: COLORS.muted, marginTop: 6 }}>{b.sub}</div>
                </div>
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 58,
                    fontWeight: 900,
                    color: b.color,
                  }}
                >
                  {b.displayPct === "0%" ? "$0" : `${countVal}%`}
                </div>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <div
                  style={{
                    width: `${widthPct}%`,
                    height: "100%",
                    borderRadius: 18,
                    background: `linear-gradient(90deg, ${b.color}AA, ${b.color})`,
                    boxShadow: `0 0 28px ${b.color}66`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Zero-cost badges */}
      <div
        style={{
          marginTop: 72,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
        }}
      >
        {chips.map((c, i) => {
          const p = spring({ frame: frame - 88 - i * 6, fps, config: { damping: 13, stiffness: 200 } });
          return (
            <div
              key={c}
              style={{
                padding: "22px 24px",
                borderRadius: 22,
                backgroundColor: "rgba(16, 42, 36, 0.72)",
                border: `1.5px solid ${COLORS.emerald}66`,
                color: COLORS.emerald,
                fontSize: 30,
                fontWeight: 700,
                textAlign: "center",
                transform: `scale(${0.86 + p * 0.14})`,
                opacity: interpolate(p, [0, 1], [0, 1]),
              }}
            >
              ✓ {c}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
