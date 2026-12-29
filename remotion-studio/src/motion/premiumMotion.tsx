import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

/**
 * Pure deterministic Cubic Bézier easing solver (same math as `gre/bezier-easing`).
 * Zero dependencies, 100% frame-accurate inside Remotion headless rendering.
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
  const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - t;
      const dx = sampleDX(u);
      if (Math.abs(err) < 1e-6 || Math.abs(dx) < 1e-6) break;
      u -= err / dx;
    }
    if (u < 0 || u > 1 || Number.isNaN(u)) {
      let lo = 0;
      let hi = 1;
      u = t;
      for (let i = 0; i < 12; i++) {
        const x = sampleX(u);
        if (x < t) lo = u;
        else hi = u;
        u = (lo + hi) * 0.5;
      }
    }
    return sampleY(u);
  };
}

export const EASING_PRESETS = {
  /** Apple-style crisp start with velvety long deceleration */
  appleOut: cubicBezier(0.22, 1, 0.36, 1),
  /** High-energy e-commerce hook snap */
  expoOut: cubicBezier(0.16, 1, 0.3, 1),
  /** Magazine/editorial calm settle */
  editorialEase: cubicBezier(0.25, 0.8, 0.25, 1),
  /** Dramatic S-curve for transitions */
  dramaticInOut: cubicBezier(0.65, 0, 0.35, 1),
  /** Slight playful overshoot without real-time spring jitter */
  snappyPop: cubicBezier(0.34, 1.38, 0.64, 1),
};

/**
 * `NumberFlow`-inspired deterministic vertical digit roller.
 * Animates each digit slot independently on Remotion's frame clock.
 */
export const RollingNumber: React.FC<{
  text: string;
  startFrame?: number;
  durationFrames?: number;
  accentColor?: string;
  style?: React.CSSProperties;
}> = ({ text, startFrame = 2, durationFrames = 20, accentColor, style }) => {
  const frame = useCurrentFrame();
  const raw = Math.max(0, Math.min(1, (frame - startFrame) / Math.max(1, durationFrames)));

  let digitIdx = 0;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        fontVariantNumeric: "tabular-nums",
        color: accentColor,
        ...style,
      }}
    >
      {Array.from(text).map((ch, i) => {
        if (!/[0-9]/.test(ch)) {
          return (
            <span key={`sep-${i}`} style={{ display: "inline-block" }}>
              {ch}
            </span>
          );
        }
        const target = parseInt(ch, 10);
        const idx = digitIdx++;
        const localT = Math.max(0, Math.min(1, (raw - idx * 0.06) / 0.78));
        const eased = EASING_PRESETS.appleOut(localT);
        // Before rolling starts, display the true target digit instead of flashing "0"
        const offsetPct =
          frame < startFrame
            ? target * 10
            : (interpolate(eased, [0, 1], [0, 10 + target]) % 10) * 10;

        return (
          <span
            key={`d-${i}`}
            style={{
              display: "inline-block",
              height: "1.08em",
              overflow: "hidden",
              verticalAlign: "bottom",
              lineHeight: "1.08em",
            }}
          >
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                transform: `translateY(-${offsetPct}%)`,
              }}
            >
              {Array.from({ length: 10 }).map((_, n) => (
                <span key={n} style={{ height: "1.08em", lineHeight: "1.08em", textAlign: "center" }}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

/**
 * `React Bits`-inspired per-character staggered rise reveal (pure frame clock).
 */
export const KineticChars: React.FC<{
  text: string;
  startFrame?: number;
  stagger?: number;
  durationFrames?: number;
  style?: React.CSSProperties;
}> = ({ text, startFrame = 0, stagger = 1.2, durationFrames = 14, style }) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", ...style }}>
      {Array.from(text).map((ch, i) => {
        const local = Math.max(0, Math.min(1, (frame - startFrame - i * stagger) / Math.max(1, durationFrames)));
        const p = EASING_PRESETS.appleOut(local);
        const y = interpolate(p, [0, 1], [22, 0]);
        const blur = interpolate(p, [0, 1], [6, 0]);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: ch === " " ? "pre" : "normal",
              opacity: p,
              transform: `translateY(${y}px) scale(${0.92 + 0.08 * p})`,
              filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none",
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

/**
 * Lightweight, headless-Chrome-safe Apple Liquid Glass card.
 * Uses multi-layer specular gradients, inner rim highlights & backdrop blur
 * (avoids expensive SVG feDisplacementMap that slows down parallel rendering).
 */
export const LiquidGlassCard: React.FC<{
  accentColor?: string;
  radius?: number;
  padding?: string;
  blurPx?: number;
  dark?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  accentColor = "#FFFFFF",
  radius = 24,
  padding = "20px 30px",
  blurPx = 18,
  dark = true,
  style,
  children,
}) => {
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: radius,
        padding,
        background: dark
          ? "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 46%, rgba(15,18,28,0.42) 100%)"
          : "linear-gradient(135deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.62) 55%, rgba(255,255,255,0.78) 100%)",
        backdropFilter: `blur(${blurPx}px) saturate(165%)`,
        WebkitBackdropFilter: `blur(${blurPx}px) saturate(165%)`,
        border: dark ? "1.5px solid rgba(255,255,255,0.34)" : "1.5px solid rgba(255,255,255,0.92)",
        boxShadow: dark
          ? `0 22px 52px rgba(0,0,0,0.42), inset 0 1.5px 0 rgba(255,255,255,0.58), inset 0 -1px 0 rgba(255,255,255,0.12), 0 0 0 1px ${accentColor}38`
          : `0 18px 44px rgba(0,0,0,0.16), inset 0 2px 0 rgba(255,255,255,0.95)`,
        ...style,
      }}
    >
      {/* Top-left liquid specular sheen */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "44%",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.0) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Subtle chromatic lens rim */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          background: `radial-gradient(circle at 12% 0%, ${accentColor}26, transparent 48%)`,
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
};

/**
 * Splits a caption string into plain text and numeric metric chips (e.g. `500g`, `95%`, `¥99`, `130斤`).
 */
export function splitMetricSegments(text: string): { value: string; isMetric: boolean }[] {
  const re = /([¥￥]?\d+(?:\.\d+)?(?:\s?(?:%|g|kg|ml|cm|mm|元|斤|折|倍|天|秒|小时|万|\+))?)/g;
  const out: { value: string; isMetric: boolean }[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push({ value: text.slice(last, m.index), isMetric: false });
    out.push({ value: m[0], isMetric: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ value: text.slice(last), isMetric: false });
  return out;
}
