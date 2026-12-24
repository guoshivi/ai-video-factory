/**
 * Native Remotion 4 Agent UI & Motion Blocks.
 * Visual patterns inspired by `flohoeller/affectui` (MIT License) — re-implemented
 * from scratch for React 18 + deterministic `useCurrentFrame()` offline video rendering
 * (zero `requestAnimationFrame`, zero CSS transitions, zero external dependencies).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, AlertCircle, Loader2, Terminal, ChevronRight } from "lucide-react";

export const AGENT_FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Inter", "Helvetica Neue", sans-serif';
export const AGENT_FONT_MONO =
  '"SF Mono", "JetBrains Mono", "Menlo", "Monaco", monospace';

export interface AgentPalette {
  bg: string;
  card: string;
  cardSubtle: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  error: string;
  gridLine: string;
  shadow: string;
}

export const AGENT_THEMES: Record<"clean_light" | "midnight_dev", AgentPalette> = {
  clean_light: {
    bg: "#F8F9FB",
    card: "#FFFFFF",
    cardSubtle: "#F2F4F7",
    border: "rgba(15, 23, 42, 0.09)",
    ink: "#0F172A",
    muted: "#64748B",
    accent: "#2563EB",
    accentSoft: "rgba(37, 99, 235, 0.10)",
    success: "#059669",
    successSoft: "rgba(5, 150, 105, 0.11)",
    error: "#DC2626",
    gridLine: "rgba(15, 23, 42, 0.055)",
    shadow: "0 1px 2px rgba(15,23,42,0.04), 0 10px 28px rgba(15,23,42,0.06)",
  },
  midnight_dev: {
    bg: "#090B10",
    card: "#11151E",
    cardSubtle: "#171C28",
    border: "rgba(255, 255, 255, 0.10)",
    ink: "#F8FAFC",
    muted: "#94A3B8",
    accent: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.14)",
    success: "#34D399",
    successSoft: "rgba(52, 211, 153, 0.14)",
    error: "#F87171",
    gridLine: "rgba(148, 163, 184, 0.09)",
    shadow: "0 2px 6px rgba(0,0,0,0.4), 0 16px 40px rgba(0,0,0,0.45)",
  },
};

/* -------------------------------------------------------------------------- */
/* 1. SpotlightGridBg — Architectural grid with radial vignette & soft glow   */
/* -------------------------------------------------------------------------- */
export const SpotlightGridBg: React.FC<{
  palette: AgentPalette;
  gridSize?: number;
}> = ({ palette, gridSize = 54 }) => {
  const frame = useCurrentFrame();
  const driftX = (frame * 0.25) % gridSize;
  const driftY = (frame * 0.18) % gridSize;
  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: -gridSize,
          backgroundImage: `linear-gradient(${palette.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${palette.gridLine} 1px, transparent 1px)`,
          backgroundSize: `${gridSize}px ${gridSize}px`,
          transform: `translate(${driftX}px, ${driftY}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 55% at 50% 24%, ${palette.accentSoft} 0%, transparent 68%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, transparent 48%, ${palette.bg} 100%)`,
          opacity: 0.72,
        }}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. OdometerTicker — Deterministic vertical rolling digit columns           */
/* -------------------------------------------------------------------------- */
export const OdometerTicker: React.FC<{
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  startFrame?: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
}> = ({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  startFrame = 0,
  durationFrames = 32,
  fontSize = 86,
  color = "#0F172A",
  fontWeight = 900,
}) => {
  const frame = useCurrentFrame();
  const formatted = value.toFixed(decimals);
  const chars = Array.from(formatted);
  const lineHeight = Math.round(fontSize * 1.12);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        fontFamily: AGENT_FONT_SANS,
        fontSize,
        fontWeight,
        color,
        fontVariantNumeric: "tabular-nums",
        lineHeight: `${lineHeight}px`,
      }}
    >
      {prefix && <span style={{ marginRight: 2 }}>{prefix}</span>}
      {chars.map((ch, idx) => {
        if (ch < "0" || ch > "9") {
          return (
            <span key={`s-${idx}`} style={{ lineHeight: `${lineHeight}px` }}>
              {ch}
            </span>
          );
        }
        const target = parseInt(ch, 10);
        // Subtle right-to-left stagger so higher place values settle smoothly
        const stagger = (chars.length - 1 - idx) * 2;
        const progress = interpolate(
          frame,
          [startFrame + stagger, startFrame + stagger + durationFrames],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.poly(4)),
          }
        );
        // Spin past one subtle extra loop on fast digits for tactile mechanical feel
        const totalSteps = target + (idx % 2 === 1 ? 10 : 0);
        const currentStep = totalSteps * progress;
        const slotPos = currentStep % 10;
        const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

        return (
          <span
            key={`d-${idx}`}
            style={{
              display: "inline-block",
              height: lineHeight,
              overflow: "hidden",
              position: "relative",
              width: "0.62em",
              textAlign: "center",
            }}
          >
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                transform: `translateY(${-slotPos * lineHeight}px)`,
              }}
            >
              {digits.map((d, di) => (
                <span
                  key={di}
                  style={{
                    height: lineHeight,
                    lineHeight: `${lineHeight}px`,
                    display: "block",
                  }}
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      {suffix && <span style={{ marginLeft: 4, fontSize: fontSize * 0.56 }}>{suffix}</span>}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. ShimmerBar — Deterministic light sheen bar (no CSS keyframes)           */
/* -------------------------------------------------------------------------- */
export const ShimmerBar: React.FC<{
  palette: AgentPalette;
  width?: string | number;
  height?: number;
  periodFrames?: number;
}> = ({ palette, width = "100%", height = 10, periodFrames = 36 }) => {
  const frame = useCurrentFrame();
  const pos = interpolate(frame % periodFrames, [0, periodFrames], [-40, 140]);
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 99,
        backgroundColor: palette.cardSubtle,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: "38%",
          left: `${pos}%`,
          background: `linear-gradient(90deg, transparent 0%, ${palette.accent} 50%, transparent 100%)`,
          opacity: 0.72,
          borderRadius: 99,
        }}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. AgentToolCallCard — Running -> Success card with timer & preview tray   */
/* -------------------------------------------------------------------------- */
export interface ToolCallItem {
  name: string;
  summary: string;
  durationSec: number;
  startFrame: number;
  runFrames: number;
  resultSnippet?: string;
  statusOnEnd?: "success" | "error";
}

export const AgentToolCallCard: React.FC<{
  item: ToolCallItem;
  palette: AgentPalette;
  expanded?: boolean;
}> = ({ item, palette, expanded = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - item.startFrame),
    fps,
    config: { damping: 16, stiffness: 170 },
  });
  if (frame < item.startFrame) return null;

  const endFrame = item.startFrame + item.runFrames;
  const isDone = frame >= endFrame;
  const status = !isDone ? "running" : item.statusOnEnd ?? "success";
  const elapsedSec = isDone
    ? item.durationSec
    : interpolate(frame, [item.startFrame, endFrame], [0, item.durationSec], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const spinDeg = (frame * 12) % 360;
  const expandP = expanded
    ? spring({
        frame: Math.max(0, frame - endFrame + 4),
        fps,
        config: { damping: 18, stiffness: 150 },
      })
    : 0;

  return (
    <div
      style={{
        backgroundColor: palette.card,
        border: `1.5px solid ${status === "running" ? palette.accent : palette.border}`,
        borderRadius: 20,
        padding: "22px 26px",
        boxShadow: palette.shadow,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {/* Left tool icon tile */}
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 13,
            backgroundColor: palette.cardSubtle,
            border: `1px solid ${palette.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Terminal size={24} color={status === "running" ? palette.accent : palette.ink} />
        </div>

        {/* Center name + human summary */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                fontFamily: AGENT_FONT_MONO,
                fontSize: 27,
                fontWeight: 700,
                color: palette.ink,
              }}
            >
              {item.name}
            </span>
            <ChevronRight
              size={20}
              color={palette.muted}
              style={{ transform: `rotate(${expandP * 90}deg)` }}
            />
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: AGENT_FONT_SANS,
              fontSize: 24,
              fontWeight: 500,
              color: palette.muted,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {item.summary}
          </div>
        </div>

        {/* Right live status pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 16px",
            borderRadius: 99,
            backgroundColor:
              status === "success"
                ? palette.successSoft
                : status === "error"
                ? "rgba(220,38,38,0.12)"
                : palette.accentSoft,
            color:
              status === "success"
                ? palette.success
                : status === "error"
                ? palette.error
                : palette.accent,
            fontFamily: AGENT_FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {status === "running" ? (
            <Loader2 size={20} style={{ transform: `rotate(${spinDeg}deg)` }} />
          ) : status === "error" ? (
            <AlertCircle size={20} />
          ) : (
            <Check size={20} strokeWidth={3} />
          )}
          <span>{elapsedSec.toFixed(1)}s</span>
        </div>
      </div>

      {/* Shimmer progress while running */}
      {status === "running" && (
        <div style={{ marginTop: 14 }}>
          <ShimmerBar palette={palette} height={6} />
        </div>
      )}

      {/* Optional collapsible result snippet tray */}
      {expanded && item.resultSnippet && expandP > 0.05 && (
        <div
          style={{
            marginTop: 14,
            padding: "14px 18px",
            borderRadius: 12,
            backgroundColor: palette.cardSubtle,
            border: `1px solid ${palette.border}`,
            fontFamily: AGENT_FONT_MONO,
            fontSize: 21,
            color: palette.ink,
            opacity: expandP,
            lineHeight: 1.45,
          }}
        >
          {item.resultSnippet}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. TraceWaterfall — Horizontal multi-step execution timeline bars          */
/* -------------------------------------------------------------------------- */
export interface WaterfallSpan {
  label: string;
  startPct: number;   // 0..100
  widthPct: number;   // 0..100
  durationLabel: string;
  color: string;
}

export const TraceWaterfall: React.FC<{
  spans: WaterfallSpan[];
  palette: AgentPalette;
  startFrame?: number;
  title?: string;
  totalLabel?: string;
}> = ({ spans, palette, startFrame = 0, title = "EXECUTION TRACE", totalLabel = "" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  return (
    <div
      style={{
        backgroundColor: palette.card,
        border: `1.5px solid ${palette.border}`,
        borderRadius: 24,
        padding: "28px 30px",
        boxShadow: palette.shadow,
        opacity: cardIn,
        transform: `translateY(${interpolate(cardIn, [0, 1], [26, 0])}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
          paddingBottom: 14,
          borderBottom: `1px solid ${palette.border}`,
        }}
      >
        <span
          style={{
            fontFamily: AGENT_FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 2.5,
            color: palette.muted,
          }}
        >
          {title}
        </span>
        {totalLabel && (
          <span
            style={{
              fontFamily: AGENT_FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: palette.accent,
            }}
          >
            {totalLabel}
          </span>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {spans.map((sp, i) => {
          const p = spring({
            frame: Math.max(0, frame - startFrame - 6 - i * 8),
            fps,
            config: { damping: 18, stiffness: 130 },
          });
          return (
            <div key={sp.label} style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  width: 210,
                  fontFamily: AGENT_FONT_MONO,
                  fontSize: 22,
                  fontWeight: 700,
                  color: palette.ink,
                  flexShrink: 0,
                }}
              >
                {sp.label}
              </div>
              <div
                style={{
                  flex: 1,
                  height: 30,
                  borderRadius: 8,
                  backgroundColor: palette.cardSubtle,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 4,
                    bottom: 4,
                    left: `${sp.startPct}%`,
                    width: `${sp.widthPct * p}%`,
                    borderRadius: 6,
                    backgroundColor: sp.color,
                  }}
                />
              </div>
              <div
                style={{
                  width: 82,
                  textAlign: "right",
                  fontFamily: AGENT_FONT_MONO,
                  fontSize: 22,
                  fontWeight: 700,
                  color: palette.muted,
                  flexShrink: 0,
                }}
              >
                {sp.durationLabel}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
