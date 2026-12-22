import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Reel5ROI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const leftBar = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 120 } });
  const rightBar = spring({ frame: frame - 34, fps, config: { damping: 14, stiffness: 125 } });
  const pillIn = spring({ frame: frame - 74, fps, config: { damping: 13, stiffness: 180 } });

  const fastCount = Math.round(10 * Math.min(1, rightBar));
  const slowCount = Math.round(3 * Math.min(1, leftBar));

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
      <div style={{ marginBottom: 52, opacity: Math.min(1, headerIn) }}>
        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 28,
            fontWeight: 700,
            color: COLORS.emerald,
            letterSpacing: 3,
            marginBottom: 12,
          }}
        >
          EFFICIENCY PROOF
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: COLORS.text, lineHeight: 1.2 }}>
          把时间还给选品与数据
        </div>
      </div>

      {/* Big side-by-side scorecard */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginBottom: 52 }}>
        {/* Traditional */}
        <div
          style={{
            padding: "40px 30px",
            borderRadius: 32,
            backgroundColor: "rgba(38, 18, 22, 0.72)",
            border: `1.5px solid ${COLORS.coral}55`,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 700, color: COLORS.coral, marginBottom: 18 }}>传统人工</div>
          <div style={{ fontSize: 108, fontWeight: 900, color: COLORS.text, lineHeight: 1 }}>
            {slowCount}
            <span style={{ fontSize: 38, color: COLORS.muted, marginLeft: 6 }}>条</span>
          </div>
          <div style={{ marginTop: 18, fontSize: 28, color: COLORS.muted }}>耗时：1 整天</div>
          <div
            style={{
              marginTop: 22,
              padding: "10px 18px",
              borderRadius: 999,
              backgroundColor: `${COLORS.coral}22`,
              color: COLORS.coral,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            ¥450+ 成本
          </div>
        </div>

        {/* Open-source AI */}
        <div
          style={{
            padding: "40px 30px",
            borderRadius: 32,
            background: "linear-gradient(155deg, rgba(16, 48, 38, 0.94), rgba(14, 24, 34, 0.96))",
            border: `2.5px solid ${COLORS.emerald}`,
            boxShadow: `0 0 44px ${COLORS.emeraldGlow}`,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.emerald, marginBottom: 18 }}>开源 AI 流水线</div>
          <div style={{ fontSize: 108, fontWeight: 900, color: COLORS.emerald, lineHeight: 1 }}>
            {fastCount}
            <span style={{ fontSize: 38, color: COLORS.text, marginLeft: 6 }}>条</span>
          </div>
          <div style={{ marginTop: 18, fontSize: 28, color: COLORS.text, fontWeight: 700 }}>耗时：约 5 分钟</div>
          <div
            style={{
              marginTop: 22,
              padding: "10px 18px",
              borderRadius: 999,
              backgroundColor: `${COLORS.emerald}2A`,
              color: COLORS.emerald,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            边际成本 ¥0
          </div>
        </div>
      </div>

      {/* Bottom 3 free stack chips */}
      <div
        style={{
          padding: "30px 34px",
          borderRadius: 26,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.borderBright}`,
          textAlign: "center",
          transform: `translateY(${(1 - pillIn) * 28}px)`,
          opacity: Math.min(1, pillIn),
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 800, color: COLORS.text, marginBottom: 12 }}>
          剪辑 · 字幕 · 配音 · 混音 <span style={{ color: COLORS.emerald }}>全部本地免费</span>
        </div>
        <div style={{ fontSize: 26, color: COLORS.muted }}>
          省下来的预算，只投给真正跑通的爆款
        </div>
      </div>
    </AbsoluteFill>
  );
};
