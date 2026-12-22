import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

const NODES = [
  { num: "01", title: "Agent + 8 道门 SOP", desc: "拆选题 · 写脚本 · 锁设定集 · 控节奏", color: COLORS.coral },
  { num: "02", title: "神经配音 + 字幕轴", desc: "自然中文配音 · 自动生成 .srt 时间轴", color: COLORS.sky },
  { num: "03", title: "Remotion 真动效", desc: "React 驱动弹簧动画 · 图表 · 科技感 UI", color: COLORS.violet },
  { num: "04", title: "FFmpeg 9 + Whisper", desc: "侧链闪避混音 · 去静音 · 1080p 导出", color: COLORS.emerald },
];

export const Scene3Pipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const lineProg = interpolate(frame, [16, 175], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        padding: "240px 72px 420px",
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
          color: COLORS.violet,
          letterSpacing: 3,
          fontFamily: MONO_FONT,
          marginBottom: 12,
          opacity: Math.min(1, headerIn),
        }}
      >
        ARCHITECTURE · 4 LAYERS
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: COLORS.text,
          marginBottom: 54,
          opacity: Math.min(1, headerIn),
          transform: `translateY(${(1 - headerIn) * 20}px)`,
        }}
      >
        四层开源流水线
      </div>

      <div style={{ position: "relative" }}>
        {/* Vertical connector rail */}
        <div
          style={{
            position: "absolute",
            left: 52,
            top: 68,
            bottom: 68,
            width: 6,
            borderRadius: 4,
            backgroundColor: "rgba(255,255,255,0.1)",
          }}
        >
          <div
            style={{
              width: "100%",
              height: `${lineProg * 100}%`,
              borderRadius: 4,
              background: `linear-gradient(180deg, ${COLORS.coral}, ${COLORS.sky}, ${COLORS.violet}, ${COLORS.emerald})`,
              boxShadow: `0 0 18px ${COLORS.skyGlow}`,
            }}
          />
        </div>

        {/* Nodes */}
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          {NODES.map((n, idx) => {
            const appearFrame = 18 + idx * 42;
            const p = spring({ frame: frame - appearFrame, fps, config: { damping: 14, stiffness: 175 } });
            const isHighlighted = frame >= appearFrame && frame < appearFrame + 55;
            return (
              <div
                key={n.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 32,
                  opacity: interpolate(p, [0, 1], [0.22, 1]),
                  transform: `translateX(${(1 - p) * 44}px) scale(${isHighlighted ? 1.025 : 1})`,
                }}
              >
                {/* Circle badge */}
                <div
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: 30,
                    flexShrink: 0,
                    backgroundColor: isHighlighted ? `${n.color}30` : "rgba(18,22,31,0.95)",
                    border: `2.5px solid ${isHighlighted ? n.color : `${n.color}66`}`,
                    boxShadow: isHighlighted ? `0 0 36px ${n.color}55` : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: MONO_FONT,
                    fontSize: 36,
                    fontWeight: 800,
                    color: n.color,
                  }}
                >
                  {n.num}
                </div>

                {/* Card */}
                <div
                  style={{
                    flex: 1,
                    padding: "30px 36px",
                    borderRadius: 28,
                    backgroundColor: isHighlighted ? "rgba(26, 32, 46, 0.96)" : COLORS.surface,
                    border: `1.5px solid ${isHighlighted ? `${n.color}99` : COLORS.border}`,
                    boxShadow: isHighlighted ? `0 18px 45px rgba(0,0,0,0.45)` : "none",
                  }}
                >
                  <div style={{ fontSize: 38, fontWeight: 800, color: COLORS.text, marginBottom: 8 }}>
                    {n.title}
                  </div>
                  <div style={{ fontSize: 28, color: COLORS.muted }}>{n.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
