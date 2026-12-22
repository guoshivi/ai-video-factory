import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Reel3Flywheel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const topIn = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 165 } });
  const botIn = spring({ frame: frame - 66, fps, config: { damping: 14, stiffness: 165 } });
  const resultIn = spring({ frame: frame - 125, fps, config: { damping: 12, stiffness: 175 } });

  const spin = frame * 1.4;
  const pulse = 0.72 + Math.sin(frame * 0.16) * 0.28;

  return (
    <AbsoluteFill
      style={{
        padding: "230px 68px 420px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div style={{ width: "100%", marginBottom: 38, opacity: Math.min(1, headerIn) }}>
        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 28,
            fontWeight: 700,
            color: COLORS.violet,
            letterSpacing: 3,
            marginBottom: 10,
          }}
        >
          DUAL ENGINE · 1 + 2 怎么结合
        </div>
        <div style={{ fontSize: 60, fontWeight: 900, color: COLORS.text, lineHeight: 1.2 }}>
          电商 × 开源 AI 飞轮
        </div>
      </div>

      {/* Node 1: E-commerce engine */}
      <div
        style={{
          width: "100%",
          padding: "34px 38px",
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(44, 24, 18, 0.92), rgba(20, 22, 30, 0.94))",
          border: `2px solid ${COLORS.coral}AA`,
          boxShadow: `0 18px 48px rgba(0,0,0,0.45), 0 0 32px ${COLORS.coralGlow}`,
          transform: `translateX(${(1 - topIn) * -50}px) scale(${0.92 + topIn * 0.08})`,
          opacity: Math.min(1, topIn),
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <span style={{ fontSize: 38, fontWeight: 900, color: COLORS.coral }}>① 电商实战（输入需求）</span>
          <span style={{ fontFamily: MONO_FONT, fontSize: 22, color: COLORS.amber, fontWeight: 700 }}>CASH FLOW</span>
        </div>
        <div style={{ fontSize: 29, color: COLORS.text, lineHeight: 1.55 }}>
          真实选品卖点 · 爆款前 3 秒拆解 · 投流 ROI 数据
        </div>
      </div>

      {/* Rotating sync connector hub */}
      <div
        style={{
          position: "relative",
          height: 118,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 38,
          opacity: Math.min(1, botIn),
        }}
      >
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: COLORS.coral,
            opacity: pulse,
          }}
        >
          ↓ 喂给需求
        </div>
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: "50%",
            border: `3px dashed ${COLORS.sky}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${spin}deg)`,
            boxShadow: `0 0 30px ${COLORS.skyGlow}`,
          }}
        >
          <span style={{ fontSize: 30, color: COLORS.sky, fontWeight: 900, transform: `rotate(${-spin}deg)` }}>
            ⇄
          </span>
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: COLORS.emerald,
            opacity: pulse,
          }}
        >
          ↑ 反哺效率
        </div>
      </div>

      {/* Node 2: Open-source AI pipeline */}
      <div
        style={{
          width: "100%",
          padding: "34px 38px",
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(16, 36, 50, 0.92), rgba(16, 26, 34, 0.94))",
          border: `2px solid ${COLORS.sky}AA`,
          boxShadow: `0 18px 48px rgba(0,0,0,0.45), 0 0 32px ${COLORS.skyGlow}`,
          transform: `translateX(${(1 - botIn) * 50}px) scale(${0.92 + botIn * 0.08})`,
          opacity: Math.min(1, botIn),
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <span style={{ fontSize: 38, fontWeight: 900, color: COLORS.sky }}>② 开源 AI 工厂（放大杠杆）</span>
          <span style={{ fontFamily: MONO_FONT, fontSize: 22, color: COLORS.sky, fontWeight: 700 }}>IP GROWTH</span>
        </div>
        <div style={{ fontSize: 29, color: COLORS.text, lineHeight: 1.55 }}>
          Agent 写多钩子 · 神经配音 · Remotion 批量渲染
        </div>
      </div>

      {/* Dual output payoff */}
      <div
        style={{
          marginTop: 40,
          width: "100%",
          padding: "28px 34px",
          borderRadius: 26,
          background: "linear-gradient(90deg, rgba(16, 48, 38, 0.9), rgba(20, 40, 56, 0.9))",
          border: `2px solid ${COLORS.emerald}`,
          boxShadow: `0 0 38px ${COLORS.emeraldGlow}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          transform: `scale(${0.86 + resultIn * 0.14})`,
          opacity: interpolate(resultIn, [0, 1], [0, 1]),
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 900, color: COLORS.emerald }}>
          ✓ 一鱼两吃
        </div>
        <div style={{ fontSize: 30, fontWeight: 700, color: COLORS.text }}>
          自己卖货赚钱  +  分享工作流涨粉
        </div>
      </div>
    </AbsoluteFill>
  );
};
