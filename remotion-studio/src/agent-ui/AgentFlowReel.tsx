/**
 * Reusable 12s vertical Agent / AI-Workflow Explainer Reel built with `AgentUiKit`.
 * Ideal for AI + E-commerce automation tutorials, tool breakdowns, and pipeline showcases.
 * 100% deterministic (`useCurrentFrame()`), zero external assets required.
 */
import React from "react";
import { AbsoluteFill, getInputProps, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import {
  AGENT_FONT_MONO,
  AGENT_FONT_SANS,
  AGENT_THEMES,
  AgentToolCallCard,
  OdometerTicker,
  SpotlightGridBg,
  ToolCallItem,
  TraceWaterfall,
  WaterfallSpan,
} from "./AgentUiKit";

export interface AgentFlowProps {
  theme?: "clean_light" | "midnight_dev";
  eyebrow?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  subline?: string;
  metricValue?: number;
  metricDecimals?: number;
  metricSuffix?: string;
  metricLabel?: string;
  tools?: ToolCallItem[];
  spans?: WaterfallSpan[];
  footerNote?: string;
}

const DEFAULT_TOOLS: ToolCallItem[] = [
  {
    name: "scan_assets",
    summary: "抽取实拍视频帧与多角度产品图",
    durationSec: 1.8,
    startFrame: 22,
    runFrames: 34,
    resultSnippet: "{ clips: 6, stills: 10, res: '1080x1920' }",
  },
  {
    name: "build_voice_bgm",
    summary: "神经配音 + 侧链闪避配乐 + 字幕轴",
    durationSec: 12.4,
    startFrame: 62,
    runFrames: 40,
    resultSnippet: "voice: zh-CN-XiaoyiNeural · loudness: -15.6 LUFS",
  },
  {
    name: "compose_fusion",
    summary: "20 套积木模块随机导演编排 5 幕结构",
    durationSec: 0.4,
    startFrame: 108,
    runFrames: 32,
    resultSnippet: "variants: 2,048+ · arc: classic | spec_first",
  },
  {
    name: "render_and_score",
    summary: "Remotion 逐帧渲染 + 6 维度客观打分",
    durationSec: 138.0,
    startFrame: 146,
    runFrames: 44,
    resultSnippet: "export: H.264 30fps · gif preview ready",
  },
];

const DEFAULT_SPANS: WaterfallSpan[] = [
  { label: "scan_assets", startPct: 0, widthPct: 16, durationLabel: "1.8s", color: "#38BDF8" },
  { label: "build_voice", startPct: 12, widthPct: 26, durationLabel: "12.4s", color: "#818CF8" },
  { label: "compose", startPct: 35, widthPct: 14, durationLabel: "0.4s", color: "#F59E0B" },
  { label: "render_mp4", startPct: 45, widthPct: 42, durationLabel: "138s", color: "#10B981" },
  { label: "score_qa", startPct: 84, widthPct: 16, durationLabel: "3.2s", color: "#EC4899" },
];

export const AgentFlowReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const input = (getInputProps() || {}) as AgentFlowProps;

  const themeKey = input.theme ?? "midnight_dev";
  const palette = AGENT_THEMES[themeKey];
  const eyebrow = input.eyebrow ?? "AI VIDEO FACTORY · AGENT PIPELINE";
  const headlineLine1 = input.headlineLine1 ?? "AI Agent 自动化";
  const headlineLine2 = input.headlineLine2 ?? "一条龙出片流水线";
  const subline = input.subline ?? "从素材解析到成片渲染与打分，全程本地 $0 订阅";
  const metricValue = input.metricValue ?? 98.5;
  const metricDecimals = input.metricDecimals ?? 1;
  const metricSuffix = input.metricSuffix ?? " 分";
  const metricLabel = input.metricLabel ?? "6 维度客观质检总分 · S 级";
  const tools = input.tools ?? DEFAULT_TOOLS;
  const spans = input.spans ?? DEFAULT_SPANS;
  const footerNote = input.footerNote ?? "Remotion 4 · Native useCurrentFrame() · Zero rAF drift";

  const headIn = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const scoreCardIn = spring({
    frame: Math.max(0, frame - 245),
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  // Clean phase switch: Tool calls (0..220) -> Waterfall + Odometer Finale (215..360)
  const toolGroupOpacity = interpolate(frame, [195, 222], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const waterfallVisible = frame >= 205;

  return (
    <AbsoluteFill>
      <SpotlightGridBg palette={palette} />

      {/* Top header */}
      <div
        style={{
          position: "absolute",
          top: 112,
          left: 60,
          right: 60,
          opacity: headIn,
          transform: `translateY(${interpolate(headIn, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 20px",
            borderRadius: 99,
            backgroundColor: palette.accentSoft,
            border: `1.5px solid ${palette.accent}`,
            fontFamily: AGENT_FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 2,
            color: palette.accent,
          }}
        >
          <Sparkles size={20} color={palette.accent} />
          {eyebrow}
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: AGENT_FONT_SANS,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.14,
            color: palette.ink,
          }}
        >
          {headlineLine1}
          <br />
          <span style={{ color: palette.accent }}>{headlineLine2}</span>
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: AGENT_FONT_SANS,
            fontSize: 30,
            fontWeight: 500,
            color: palette.muted,
          }}
        >
          {subline}
        </div>
      </div>

      {/* Phase 1: Staggered Agent Tool Call Cards (inspired by affectui ToolCallCard) */}
      {toolGroupOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 520,
            left: 60,
            right: 60,
            display: "flex",
            flexDirection: "column",
            gap: 24,
            opacity: toolGroupOpacity,
          }}
        >
          {tools.map((t, i) => (
            <AgentToolCallCard
              key={t.name}
              item={t}
              palette={palette}
              expanded={i === tools.length - 1 || i === 0}
            />
          ))}
        </div>
      )}

      {/* Phase 2: Trace Waterfall + Mechanical Odometer Metric Reveal */}
      {waterfallVisible && (
        <div
          style={{
            position: "absolute",
            top: 520,
            left: 60,
            right: 60,
            display: "flex",
            flexDirection: "column",
            gap: 34,
          }}
        >
          <TraceWaterfall
            spans={spans}
            palette={palette}
            startFrame={208}
            title="AGENT TRACE WATERFALL"
            totalLabel="5 STEPS · LOCAL"
          />

          {/* Hero Odometer Metric Card */}
          <div
            style={{
              backgroundColor: palette.card,
              border: `2px solid ${palette.accent}`,
              borderRadius: 28,
              padding: "46px 40px",
              boxShadow: palette.shadow,
              textAlign: "center",
              opacity: scoreCardIn,
              transform: `scale(${interpolate(scoreCardIn, [0, 1], [0.92, 1])})`,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                fontFamily: AGENT_FONT_SANS,
                fontSize: 28,
                fontWeight: 700,
                color: palette.success,
              }}
            >
              <CheckCircle2 size={28} color={palette.success} />
              {metricLabel}
            </div>
            <div style={{ marginTop: 18 }}>
              <OdometerTicker
                value={metricValue}
                decimals={metricDecimals}
                suffix={metricSuffix}
                startFrame={252}
                durationFrames={34}
                fontSize={124}
                color={palette.ink}
              />
            </div>
            <div
              style={{
                marginTop: 16,
                fontFamily: AGENT_FONT_MONO,
                fontSize: 23,
                color: palette.muted,
                letterSpacing: 1,
              }}
            >
              Hook 20 · 反差 20 · 参数 20 · 动效 15 · 音字 15
            </div>
          </div>
        </div>
      )}

      {/* Subtle footer badge */}
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 60,
          right: 60,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1px solid ${palette.border}`,
          paddingTop: 22,
          fontFamily: AGENT_FONT_MONO,
          fontSize: 21,
          color: palette.muted,
        }}
      >
        <span>{footerNote}</span>
        <span style={{ color: palette.accent }}>v0.9</span>
      </div>
    </AbsoluteFill>
  );
};
