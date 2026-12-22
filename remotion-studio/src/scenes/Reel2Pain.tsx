import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

const LOSS_ROWS = [
  { icon: "💸", title: "外包剪一条素材", cost: "¥150 / 条", sub: "改一个开头还要加钱", delay: 10 },
  { icon: "⏳", title: "手工改 10 个版本", cost: "1 整天", sub: "换字卡、对字幕、调导出", delay: 30 },
  { icon: "📉", title: "前 3 秒没留住人", cost: "直接打水漂", sub: "还没测出赢家预算就烧完", delay: 52 },
];

export const Reel2Pain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const drainPct = interpolate(frame, [16, 128], [100, 14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        padding: "240px 68px 420px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          fontFamily: MONO_FONT,
          fontSize: 28,
          fontWeight: 700,
          color: COLORS.coral,
          letterSpacing: 3,
          marginBottom: 12,
          opacity: Math.min(1, headerIn),
        }}
      >
        REAL PAIN · 电商投流账本
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 900,
          color: COLORS.text,
          marginBottom: 42,
          opacity: Math.min(1, headerIn),
          transform: `translateY(${(1 - headerIn) * 20}px)`,
        }}
      >
        为什么你总觉得
        <span style={{ color: COLORS.coral }}>投流难赚？</span>
      </div>

      {/* Drain budget meter */}
      <div
        style={{
          padding: "24px 30px",
          borderRadius: 24,
          backgroundColor: "rgba(38, 16, 20, 0.72)",
          border: `1.5px solid ${COLORS.coral}55`,
          marginBottom: 38,
          opacity: Math.min(1, headerIn),
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 26,
            fontWeight: 700,
            color: COLORS.coral,
            marginBottom: 14,
            fontFamily: MONO_FONT,
          }}
        >
          <span>剩余测试预算</span>
          <span>{Math.round(drainPct)}%</span>
        </div>
        <div
          style={{
            height: 20,
            borderRadius: 10,
            backgroundColor: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${drainPct}%`,
              height: "100%",
              borderRadius: 10,
              background: `linear-gradient(90deg, ${COLORS.coral}, #EF4444)`,
              boxShadow: `0 0 22px ${COLORS.coralGlow}`,
            }}
          />
        </div>
      </div>

      {/* Pain rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {LOSS_ROWS.map((r) => {
          const p = spring({ frame: frame - r.delay, fps, config: { damping: 14, stiffness: 170 } });
          return (
            <div
              key={r.title}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "30px 32px",
                borderRadius: 26,
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${COLORS.coral}44`,
                opacity: interpolate(p, [0, 1], [0, 1]),
                transform: `translateX(${(1 - p) * -48}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <div style={{ fontSize: 48 }}>{r.icon}</div>
                <div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: COLORS.text }}>{r.title}</div>
                  <div style={{ fontSize: 25, color: COLORS.muted, marginTop: 6 }}>{r.sub}</div>
                </div>
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 900,
                  color: COLORS.coral,
                  whiteSpace: "nowrap",
                  padding: "10px 18px",
                  borderRadius: 14,
                  backgroundColor: `${COLORS.coral}1E`,
                }}
              >
                {r.cost}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
