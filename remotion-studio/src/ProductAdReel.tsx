import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  getInputProps,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { Check, Flame, Ruler, ShoppingBag, Sparkles, Star } from "lucide-react";
import rawConfig from "./product_config.json";
import rawTimeline from "./product_timeline.json";
import { HandheldCam, KaraokeCaption, KaraokeLine } from "./CinemaKit";
import { FONT_FAMILY, MONO_FONT } from "./theme";

const cfg = rawConfig as any;
const timeline = rawTimeline as any;
const TF: number = timeline.transitionFrames;

interface StyleCtx {
  P: any;
  STYLE: any;
  isPaperDark: boolean;
  solidDark: string;
  solidTextOnDark: string;
}

function resolveStyleCtx(): StyleCtx {
  const input = (getInputProps() || {}) as any;
  const STYLE = {
    theme: "warm_editorial",
    hookLayout: "top_banner",
    proofLayout: "glass_bars",
    editorialLayout: "polaroid_left",
    colorLayout: "grid_2x2",
    captionStyle: "pill_dark",
    transitionPack: "editorial_wipe",
    coverLayout: "full_bleed_inset",
    letterbox: false,
    ...(cfg.styleProfile || {}),
    ...(input.styleProfile || {}),
  };
  const P = {
    ...(cfg.palette || {}),
    ...(input.palette || {}),
  };
  const isPaperDark = STYLE.theme === "midnight_cinema";
  return {
    P,
    STYLE,
    isPaperDark,
    solidDark: "#0F1117",
    solidTextOnDark: "#FFFFFF",
  };
}

const ProductOverlay: React.FC<{ ctx: StyleCtx; mode: "dark" | "paper"; label: string }> = ({
  ctx,
  mode,
  label,
}) => {
  const { P, STYLE, isPaperDark } = ctx;
  const isPaper = mode === "paper" && !isPaperDark;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
      {STYLE.letterbox && (
        <>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 118, backgroundColor: "#050608" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 118, backgroundColor: "#050608" }} />
        </>
      )}
      <AbsoluteFill
        style={{
          background: isPaper
            ? "radial-gradient(circle at 50% 50%, transparent 60%, rgba(130, 108, 82, 0.14) 100%)"
            : "radial-gradient(circle at 50% 45%, transparent 45%, rgba(8, 6, 6, 0.50) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: STYLE.letterbox ? 46 : 88,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: MONO_FONT,
          fontSize: 21,
          letterSpacing: 2,
          color: STYLE.letterbox
            ? "rgba(255,255,255,0.78)"
            : isPaper
            ? "rgba(20,20,24,0.68)"
            : "rgba(255,248,240,0.82)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: isPaper ? P.cta : P.accent,
            }}
          />
          <span>{cfg.brandTag}</span>
        </div>
        <span>{label}</span>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 1: 3 Hook Layout Variants ---------- */
const SceneVideoHook: React.FC<{ ctx: StyleCtx; sc: any; karaoke: KaraokeLine[] }> = ({ ctx, sc, karaoke }) => {
  const { P, STYLE, isPaperDark, solidDark } = ctx;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hIn = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 185 } });
  const subIn = spring({ frame: frame - 20, fps, config: { damping: 15, stiffness: 190 } });
  const layout = STYLE.hookLayout;

  if (layout === "split_screen") {
    const captionMode = isPaperDark ? "dark" : "paper";
    return (
      <AbsoluteFill style={{ backgroundColor: P.paperBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1100,
            overflow: "hidden",
            borderBottom: `6px solid ${isPaperDark ? P.accent : P.ink}`,
          }}
        >
          <HandheldCam intensity={6} baseScale={1.04} zoomPerFrame={0.0005}>
            <OffthreadVideo
              src={staticFile(sc.videoFile)}
              startFrom={Math.round((sc.videoStartSec || 0) * fps)}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 55%" }}
            />
          </HandheldCam>
          <div
            style={{
              position: "absolute",
              bottom: 24,
              left: 52,
              padding: "10px 24px",
              backgroundColor: solidDark,
              color: P.highlight,
              border: `2px solid ${P.highlight}`,
              fontFamily: MONO_FONT,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 2,
              transform: `translateY(${(1 - hIn) * 30}px)`,
            }}
          >
            {sc.eyebrow}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 1106,
            left: 0,
            right: 0,
            bottom: 0,
            padding: "42px 56px",
            backgroundColor: P.paperBg,
          }}
        >
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              color: P.ink,
              lineHeight: 1.12,
              letterSpacing: -2,
              transform: `translateY(${(1 - hIn) * 36}px)`,
              opacity: Math.min(1, hIn),
            }}
          >
            {sc.headlineLine1}
            <br />
            <span style={{ color: isPaperDark ? P.highlight : P.cta }}>{sc.headlineLine2}</span>
          </div>
          <div
            style={{
              marginTop: 22,
              display: "inline-block",
              padding: "12px 26px",
              backgroundColor: isPaperDark ? P.cta : solidDark,
              color: "#FFFFFF",
              fontSize: 28,
              fontWeight: 800,
              boxShadow: `6px 6px 0px ${isPaperDark ? P.accent : P.cta}`,
              opacity: Math.min(1, subIn),
            }}
          >
            {sc.subline}
          </div>
        </div>

        <ProductOverlay ctx={ctx} mode="dark" label={sc.label} />
        <KaraokeCaption lines={karaoke} mode={captionMode} variant={STYLE.captionStyle} accentColor={isPaperDark ? P.highlight : P.cta} />
      </AbsoluteFill>
    );
  }

  if (layout === "center_kinetic") {
    return (
      <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
        <HandheldCam intensity={9} baseScale={1.06} zoomPerFrame={0.0006}>
          <OffthreadVideo
            src={staticFile(sc.videoFile)}
            startFrom={Math.round((sc.videoStartSec || 0) * fps)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.58) contrast(1.08)" }}
          />
        </HandheldCam>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "0 56px 140px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              padding: "12px 28px",
              borderRadius: 999,
              backgroundColor: P.cta,
              color: "#FFFFFF",
              fontSize: 26,
              fontWeight: 900,
              marginBottom: 28,
              transform: `scale(${0.75 + hIn * 0.25})`,
              opacity: Math.min(1, hIn),
            }}
          >
            {sc.eyebrow}
          </div>
          <div
            style={{
              fontSize: 92,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.1,
              letterSpacing: -3,
              textShadow: "0 18px 50px rgba(0,0,0,0.75)",
              transform: `scale(${0.8 + hIn * 0.2})`,
              opacity: Math.min(1, hIn),
            }}
          >
            {sc.headlineLine1}
            <br />
            <span style={{ color: P.highlight }}>{sc.headlineLine2}</span>
          </div>
          <div
            style={{
              marginTop: 34,
              padding: "14px 32px",
              borderRadius: 16,
              backgroundColor: "rgba(10,12,16,0.76)",
              backdropFilter: "blur(12px)",
              border: `1.5px solid ${P.accent}`,
              fontSize: 32,
              fontWeight: 800,
              color: "#FFFFFF",
              opacity: Math.min(1, subIn),
            }}
          >
            {sc.subline}
          </div>
        </AbsoluteFill>
        <ProductOverlay ctx={ctx} mode="dark" label={sc.label} />
        <KaraokeCaption lines={karaoke} mode="dark" variant={STYLE.captionStyle} accentColor={P.highlight} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <HandheldCam intensity={7} baseScale={1.03} zoomPerFrame={0.0005}>
        <OffthreadVideo
          src={staticFile(sc.videoFile)}
          startFrom={Math.round((sc.videoStartSec || 0) * fps)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </HandheldCam>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(16,14,13,0.74) 0%, rgba(16,14,13,0.08) 38%, rgba(16,14,13,0.20) 68%, rgba(16,14,13,0.88) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 175,
          left: 60,
          right: 60,
          transform: `translateY(${(1 - hIn) * -28}px)`,
          opacity: Math.min(1, hIn),
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: P.surfaceGlass || "rgba(24,19,16,0.8)",
            border: `1.5px solid ${P.accent}`,
            color: P.highlight,
            fontSize: 24,
            fontWeight: 800,
          }}
        >
          <Sparkles size={22} /> {sc.eyebrow}
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: 82,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.12,
            letterSpacing: -2,
            textShadow: "0 12px 38px rgba(0,0,0,0.58)",
          }}
        >
          {sc.headlineLine1}
          <br />
          <span style={{ color: P.highlight }}>{sc.headlineLine2}</span>
        </div>
        <div
          style={{
            marginTop: 20,
            display: "inline-block",
            padding: "12px 24px",
            backgroundColor: "rgba(246, 241, 233, 0.92)",
            color: "#141517",
            fontSize: 30,
            fontWeight: 800,
            borderRadius: 12,
            opacity: Math.min(1, subIn),
          }}
        >
          {sc.subline}
        </div>
      </div>
      <ProductOverlay ctx={ctx} mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" variant={STYLE.captionStyle} accentColor={P.highlight} />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 2: 3 Proof Layout Variants ---------- */
const SceneVideoProof: React.FC<{ ctx: StyleCtx; sc: any; karaoke: KaraokeLine[] }> = ({ ctx, sc, karaoke }) => {
  const { P, STYLE, isPaperDark } = ctx;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 180 } });
  const layout = STYLE.proofLayout;

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <HandheldCam intensity={6} baseScale={1.04} zoomPerFrame={0.0005}>
        <OffthreadVideo
          src={staticFile(sc.videoFile)}
          startFrom={Math.round((sc.videoStartSec || 0) * fps)}
          playbackRate={sc.playbackRate || 1}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </HandheldCam>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(14,12,11,0.78) 0%, rgba(14,12,11,0.12) 38%, rgba(14,12,11,0.34) 68%, rgba(14,12,11,0.92) 100%)",
        }}
      />

      {[16, 42, 68].map((d) => (
        <Sequence key={d} from={d} durationInFrames={10}>
          <Audio src={staticFile("audio_product/sfx_pop.wav")} volume={0.36} />
        </Sequence>
      ))}

      <div style={{ position: "absolute", top: 172, left: 56, right: 56, opacity: Math.min(1, headIn) }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 24px",
            borderRadius: layout === "floating_tags" ? 8 : 999,
            backgroundColor: P.cta,
            color: "#FFFFFF",
            fontSize: 25,
            fontWeight: 900,
          }}
        >
          <Flame size={22} /> {sc.eyebrow}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 74,
            fontWeight: 900,
            color: "#FFFFFF",
            textShadow: "0 10px 30px rgba(0,0,0,0.55)",
          }}
        >
          {sc.headline}
        </div>
      </div>

      {layout === "floating_tags" && (
        <div style={{ position: "absolute", top: 470, left: 52, right: 64, display: "flex", flexDirection: "column", gap: 38 }}>
          {sc.specs.map((sp: any, idx: number) => {
            const p = spring({ frame: frame - 16 - idx * 26, fps, config: { damping: 12, stiffness: 195 } });
            const alignRight = idx % 2 === 1;
            const rot = alignRight ? 2.2 : -2.2;
            return (
              <div
                key={sp.title}
                style={{
                  alignSelf: alignRight ? "flex-end" : "flex-start",
                  padding: "20px 30px",
                  backgroundColor: idx === 0 ? "#FFE033" : "#FFFFFF",
                  color: "#111318",
                  border: "3px solid #111318",
                  boxShadow: "8px 8px 0px #111318",
                  borderRadius: 16,
                  maxWidth: 680,
                  transform: `rotate(${rot}deg) scale(${0.75 + p * 0.25})`,
                  opacity: Math.min(1, p),
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 900 }}>{sp.title}</div>
                <div style={{ fontSize: 25, fontWeight: 700, marginTop: 4, opacity: 0.85 }}>{sp.desc}</div>
              </div>
            );
          })}
        </div>
      )}

      {layout === "bottom_sheet" && (
        <div
          style={{
            position: "absolute",
            bottom: 430,
            left: 52,
            right: 52,
            padding: "30px 26px",
            borderRadius: 28,
            backgroundColor: P.paperCard,
            border: `3px solid ${isPaperDark ? P.accent : P.ink}`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 16,
          }}
        >
          {sc.specs.map((sp: any, idx: number) => {
            const p = spring({ frame: frame - 16 - idx * 20, fps, config: { damping: 13, stiffness: 185 } });
            return (
              <div
                key={sp.title}
                style={{
                  textAlign: "center",
                  padding: "10px 8px",
                  borderRight: idx < 2 ? (isPaperDark ? "1.5px solid rgba(255,255,255,0.14)" : "1.5px solid rgba(20,20,24,0.12)") : "none",
                  transform: `translateY(${(1 - p) * 24}px)`,
                  opacity: Math.min(1, p),
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 900, color: isPaperDark ? P.highlight : P.cta }}>{sp.title}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: isPaperDark ? "#E6EAF2" : P.ink, marginTop: 10, lineHeight: 1.35 }}>
                  {sp.desc}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {layout === "glass_bars" && (
        <div
          style={{
            position: "absolute",
            bottom: 430,
            left: 56,
            right: 84,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {sc.specs.map((sp: any, idx: number) => {
            const p = spring({ frame: frame - 18 - idx * 26, fps, config: { damping: 14, stiffness: 185 } });
            return (
              <div
                key={sp.title}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "22px 28px",
                  borderRadius: 22,
                  backgroundColor: P.surfaceGlass || "rgba(24, 19, 16, 0.80)",
                  backdropFilter: "blur(14px)",
                  border: `1.5px solid ${P.accent}99`,
                  transform: `translateX(${(1 - p) * -45}px)`,
                  opacity: Math.min(1, p),
                }}
              >
                <span style={{ fontSize: 32, fontWeight: 900, color: P.highlight }}>{sp.title}</span>
                <span style={{ fontSize: 27, fontWeight: 700, color: "#F7F3EE" }}>{sp.desc}</span>
              </div>
            );
          })}
        </div>
      )}

      <ProductOverlay ctx={ctx} mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" variant={STYLE.captionStyle} accentColor={P.highlight} />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 3: 3 Editorial Layout Variants ---------- */
const SceneEditorialPaper: React.FC<{ ctx: StyleCtx; sc: any; karaoke: KaraokeLine[] }> = ({ ctx, sc, karaoke }) => {
  const { P, STYLE, isPaperDark, solidDark } = ctx;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const photoIn = spring({ frame: frame - 5, fps, config: { damping: 14, stiffness: 165 } });
  const hiProg = interpolate(frame, [16, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const layout = STYLE.editorialLayout;
  const borderCol = isPaperDark ? P.accent : P.ink;
  const captionMode = isPaperDark ? "dark" : "paper";

  if (layout === "magazine_hero_top") {
    return (
      <AbsoluteFill style={{ backgroundColor: P.paperBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
        <div style={{ padding: "168px 56px 0", position: "relative", zIndex: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: 20, marginBottom: 38 }}>
            <div
              style={{
                borderRadius: 24,
                overflow: "hidden",
                border: `3px solid ${borderCol}`,
                boxShadow: `8px 8px 0px ${isPaperDark ? "#05070B" : P.ink}`,
                height: 540,
                transform: `scale(${0.92 + photoIn * 0.08})`,
                opacity: Math.min(1, photoIn),
              }}
            >
              <Img src={staticFile(sc.photoMain)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 40%" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div
                style={{
                  padding: "20px 22px",
                  borderRadius: 20,
                  backgroundColor: solidDark,
                  border: isPaperDark ? `2px solid ${P.accent}` : "none",
                  color: P.highlight,
                  fontFamily: MONO_FONT,
                  fontSize: 22,
                  fontWeight: 900,
                }}
              >
                {sc.issueText}
                <div style={{ fontSize: 34, color: "#FFFFFF", marginTop: 8 }}>{sc.issueTag}</div>
              </div>
              <div
                style={{
                  flex: 1,
                  borderRadius: 20,
                  overflow: "hidden",
                  border: `3px solid ${borderCol}`,
                  backgroundColor: P.paperCard,
                }}
              >
                <Img src={staticFile(sc.detailPhoto)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>
          </div>

          <div style={{ fontSize: 68, fontWeight: 900, color: P.ink, lineHeight: 1.14, marginBottom: 32 }}>
            {sc.headlineLine1} · <span style={{ color: isPaperDark ? P.highlight : P.cta }}>{sc.headlineLine2}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
            {sc.points.map((pt: any, idx: number) => {
              const p = spring({ frame: frame - 22 - idx * 16, fps, config: { damping: 14, stiffness: 185 } });
              return (
                <div
                  key={pt.tag}
                  style={{
                    padding: "24px 20px",
                    borderRadius: 20,
                    backgroundColor: P.paperCard,
                    border: `2.5px solid ${borderCol}`,
                    boxShadow: `6px 6px 0px ${isPaperDark ? "#05070B" : P.ink}`,
                    transform: `translateY(${(1 - p) * 32}px)`,
                    opacity: Math.min(1, p),
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 900, color: isPaperDark ? P.highlight : P.cta, marginBottom: 10 }}>
                    {pt.tag}
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, lineHeight: 1.35 }}>
                    {pt.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <ProductOverlay ctx={ctx} mode="paper" label={sc.label} />
        <KaraokeCaption lines={karaoke} mode={captionMode} variant={STYLE.captionStyle} accentColor={isPaperDark ? P.highlight : P.cta} />
      </AbsoluteFill>
    );
  }

  if (layout === "swiss_poster") {
    return (
      <AbsoluteFill style={{ backgroundColor: P.paperBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
        <div style={{ padding: "172px 56px 0", position: "relative", zIndex: 10 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 800, color: isPaperDark ? P.accent : P.cta, letterSpacing: 4 }}>
              {sc.issueText}
            </div>
            <div style={{ marginTop: 14, fontSize: 80, fontWeight: 900, color: P.ink, lineHeight: 1.08, letterSpacing: -2 }}>
              {sc.headlineLine1}
              <br />
              <span style={{ color: isPaperDark ? P.highlight : P.ink }}>{sc.headlineLine2}</span>
            </div>
          </div>

          <div
            style={{
              height: 460,
              borderRadius: 28,
              overflow: "hidden",
              border: `4px solid ${borderCol}`,
              boxShadow: `10px 10px 0px ${isPaperDark ? "#05070B" : P.ink}`,
              marginBottom: 30,
              transform: `scale(${0.92 + photoIn * 0.08})`,
              opacity: Math.min(1, photoIn),
            }}
          >
            <Img src={staticFile(sc.photoMain)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 52%" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {sc.points.map((pt: any, idx: number) => {
              const p = spring({ frame: frame - 20 - idx * 18, fps, config: { damping: 14, stiffness: 190 } });
              return (
                <div
                  key={pt.tag}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "20px 28px",
                    backgroundColor: P.paperCard,
                    border: `2.5px solid ${borderCol}`,
                    transform: `translateX(${(1 - p) * -40}px)`,
                    opacity: Math.min(1, p),
                  }}
                >
                  <span style={{ fontFamily: MONO_FONT, fontSize: 27, fontWeight: 900, color: isPaperDark ? P.highlight : P.cta }}>
                    0{idx + 1} · {pt.tag}
                  </span>
                  <span style={{ fontSize: 27, fontWeight: 800, color: P.ink }}>{pt.title}</span>
                </div>
              );
            })}
          </div>
        </div>
        <ProductOverlay ctx={ctx} mode="paper" label={sc.label} />
        <KaraokeCaption lines={karaoke} mode={captionMode} variant={STYLE.captionStyle} accentColor={isPaperDark ? P.highlight : P.cta} />
      </AbsoluteFill>
    );
  }

  // polaroid_left
  return (
    <AbsoluteFill style={{ backgroundColor: P.paperBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: isPaperDark
            ? "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)"
            : "linear-gradient(rgba(29,23,20,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(29,23,20,0.08) 1px, transparent 1px)",
          backgroundSize: "84px 84px",
        }}
      />
      <div style={{ padding: "180px 60px 0", position: "relative", zIndex: 10 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `3px solid ${borderCol}`,
            borderBottom: `1.5px solid ${borderCol}`,
            padding: "12px 0",
            fontFamily: MONO_FONT,
            fontSize: 22,
            fontWeight: 700,
            color: P.ink,
            marginBottom: 32,
          }}
        >
          <span>{sc.issueText}</span>
          <span style={{ color: P.cta }}>{sc.issueTag}</span>
        </div>

        <div style={{ fontSize: 74, fontWeight: 900, color: P.ink, lineHeight: 1.14, letterSpacing: -2 }}>
          {sc.headlineLine1}
          <br />
          <span style={{ position: "relative", display: "inline-block" }}>
            <span
              style={{
                position: "absolute",
                left: -6,
                right: -6,
                bottom: 6,
                height: 26,
                backgroundColor: isPaperDark ? `${P.cta}88` : P.highlight,
                width: `${hiProg * 104}%`,
                zIndex: -1,
              }}
            />
            {sc.headlineLine2}
          </span>
        </div>

        <div style={{ marginTop: 38, display: "flex", gap: 26, alignItems: "flex-start" }}>
          <div style={{ width: 375, flexShrink: 0 }}>
            <div
              style={{
                padding: "14px 14px 40px",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 20px 50px rgba(0,0,0,0.22)",
                transform: `rotate(-2.5deg) scale(${0.88 + photoIn * 0.12})`,
                opacity: Math.min(1, photoIn),
              }}
            >
              <Img src={staticFile(sc.photoMain)} style={{ width: "100%", height: 500, objectFit: "cover", objectPosition: "center 35%" }} />
              <div style={{ marginTop: 10, fontFamily: MONO_FONT, fontSize: 17, color: "#6B625C", textAlign: "center" }}>
                {sc.photoCaption}
              </div>
            </div>
            <div
              style={{
                marginTop: 22,
                border: `2px solid ${borderCol}`,
                backgroundColor: "#FFFFFF",
                padding: 10,
                boxShadow: `6px 6px 0px ${isPaperDark ? "#05070B" : P.ink}`,
                opacity: Math.min(1, photoIn),
              }}
            >
              <Img src={staticFile(sc.detailPhoto)} style={{ width: "100%", height: 155, objectFit: "cover" }} />
              <div style={{ marginTop: 8, fontSize: 20, fontWeight: 800, color: "#141517", textAlign: "center" }}>
                细节实拍特写
              </div>
            </div>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22, paddingTop: 18 }}>
            {sc.points.map((pt: any, idx: number) => {
              const p = spring({ frame: frame - 20 - idx * 24, fps, config: { damping: 14, stiffness: 185 } });
              return (
                <div
                  key={pt.tag}
                  style={{
                    padding: "26px 26px",
                    backgroundColor: P.paperCard,
                    border: `2.5px solid ${borderCol}`,
                    boxShadow: `7px 7px 0px ${isPaperDark ? "#05070B" : P.ink}`,
                    transform: `translateX(${(1 - p) * 45}px)`,
                    opacity: Math.min(1, p),
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      padding: "5px 14px",
                      backgroundColor: solidDark,
                      color: P.highlight,
                      fontSize: 22,
                      fontWeight: 800,
                      marginBottom: 12,
                    }}
                  >
                    {pt.tag}
                  </div>
                  <div style={{ fontSize: 31, fontWeight: 900, color: P.ink, lineHeight: 1.32 }}>{pt.title}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <ProductOverlay ctx={ctx} mode="paper" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode={captionMode} variant={STYLE.captionStyle} accentColor={isPaperDark ? P.highlight : P.cta} />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 4: 3 Color-Showcase Layout Variants ---------- */
const SceneColorGrid: React.FC<{ ctx: StyleCtx; sc: any; karaoke: KaraokeLine[] }> = ({ ctx, sc, karaoke }) => {
  const { P, STYLE } = ctx;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame: frame - 3, fps, config: { damping: 16, stiffness: 180 } });
  const guideIn = spring({ frame: frame - 78, fps, config: { damping: 13, stiffness: 175 } });
  const layout = STYLE.colorLayout;

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 80% 15%, ${P.accent}33 0%, transparent 55%), radial-gradient(circle at 15% 85%, ${P.cta}26 0%, transparent 55%)`,
        }}
      />

      {[14, 28, 42, 56].map((d) => (
        <Sequence key={d} from={d} durationInFrames={10}>
          <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.35} />
        </Sequence>
      ))}

      <div style={{ padding: "172px 52px 0", position: "relative", zIndex: 10 }}>
        <div style={{ marginBottom: 28, opacity: Math.min(1, headIn) }}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 800, color: P.accent, letterSpacing: 2.5 }}>
            {sc.eyebrow}
          </div>
          <div style={{ marginTop: 10, fontSize: 58, fontWeight: 900, color: "#FFFFFF" }}>{sc.headline}</div>
        </div>

        {layout === "vertical_strips" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14 }}>
            {sc.colors.map((c: any, idx: number) => {
              const p = spring({ frame: frame - 12 - idx * 14, fps, config: { damping: 13, stiffness: 180 } });
              return (
                <div
                  key={c.name}
                  style={{
                    height: 780,
                    borderRadius: 24,
                    overflow: "hidden",
                    position: "relative",
                    border: `2.5px solid ${P.accent}77`,
                    transform: `translateY(${(1 - p) * (idx % 2 === 0 ? 80 : -80)}px)`,
                    opacity: Math.min(1, p),
                  }}
                >
                  <Img
                    src={staticFile(c.image)}
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: c.objectPos || "center 70%" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: "48px 12px 20px",
                      background: "linear-gradient(180deg, transparent 0%, rgba(10,10,12,0.92) 70%)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        backgroundColor: c.swatch,
                        border: "2.5px solid #FFFFFF",
                      }}
                    />
                    <span style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>
                      {c.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {layout === "featured_plus_3" && (
          <div>
            <div
              style={{
                height: 490,
                borderRadius: 26,
                overflow: "hidden",
                position: "relative",
                border: `3px solid ${P.highlight}`,
                marginBottom: 18,
              }}
            >
              <Img
                src={staticFile(sc.colors[0].image)}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: sc.colors[0].objectPos || "center 65%" }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 20,
                  left: 24,
                  padding: "10px 24px",
                  borderRadius: 999,
                  backgroundColor: P.highlight,
                  color: "#111318",
                  fontSize: 28,
                  fontWeight: 900,
                }}
              >
                主推色 · {sc.colors[0].name}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              {sc.colors.slice(1).map((c: any, idx: number) => {
                const p = spring({ frame: frame - 26 - idx * 14, fps, config: { damping: 14, stiffness: 185 } });
                return (
                  <div
                    key={c.name}
                    style={{
                      borderRadius: 20,
                      overflow: "hidden",
                      border: `2px solid ${P.accent}66`,
                      backgroundColor: "#1D1B1A",
                      transform: `translateY(${(1 - p) * 32}px)`,
                      opacity: Math.min(1, p),
                    }}
                  >
                    <Img
                      src={staticFile(c.image)}
                      style={{ width: "100%", height: 240, objectFit: "cover", objectPosition: c.objectPos || "center 78%" }}
                    />
                    <div style={{ padding: "10px 12px", fontSize: 24, fontWeight: 800, color: "#FFFFFF", textAlign: "center" }}>
                      {c.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {layout === "grid_2x2" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {sc.colors.map((c: any, idx: number) => {
              const p = spring({ frame: frame - 14 - idx * 14, fps, config: { damping: 13, stiffness: 185 } });
              return (
                <div
                  key={c.name}
                  style={{
                    borderRadius: 24,
                    overflow: "hidden",
                    backgroundColor: "#211B18",
                    border: `2px solid ${P.accent}55`,
                    boxShadow: "0 18px 42px rgba(0,0,0,0.45)",
                    transform: `scale(${0.86 + p * 0.14})`,
                    opacity: Math.min(1, p),
                  }}
                >
                  <Img
                    src={staticFile(c.image)}
                    style={{ width: "100%", height: 360, objectFit: "cover", objectPosition: c.objectPos || "center 65%" }}
                  />
                  <div
                    style={{
                      padding: "14px 20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span style={{ fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>{c.name}</span>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        backgroundColor: c.swatch,
                        border: "2.5px solid #FFFFFF",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div
          style={{
            marginTop: 26,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            transform: `translateY(${(1 - guideIn) * 24}px)`,
            opacity: Math.min(1, guideIn),
          }}
        >
          {sc.sizeGuide.map((sg: any, idx: number) => (
            <div
              key={sg.range}
              style={{
                padding: "18px 22px",
                borderRadius: 18,
                backgroundColor: idx === 0 ? `${P.accent}24` : `${P.cta}26`,
                border: `1.5px solid ${idx === 0 ? P.accent : P.cta}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 25,
                  fontWeight: 900,
                  color: idx === 0 ? P.highlight : "#FF9B85",
                  marginBottom: 6,
                }}
              >
                <Ruler size={22} /> {sg.range}
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#FFFFFF" }}>{sg.pick}</div>
            </div>
          ))}
        </div>
      </div>

      <ProductOverlay ctx={ctx} mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" variant={STYLE.captionStyle} accentColor={P.highlight} />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 5: Full-Body Lookbook Video + 5.0 Social Proof ---------- */
const SceneSocialProof: React.FC<{ ctx: StyleCtx; sc: any; karaoke: KaraokeLine[] }> = ({ ctx, sc, karaoke }) => {
  const { P, STYLE } = ctx;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame: frame - 4, fps, config: { damping: 15, stiffness: 180 } });

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <HandheldCam intensity={6} baseScale={1.03} zoomPerFrame={0.0005}>
        <OffthreadVideo
          src={staticFile(sc.videoFile)}
          startFrom={Math.round((sc.videoStartSec || 0) * fps)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </HandheldCam>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(16,14,13,0.74) 0%, rgba(16,14,13,0.10) 38%, rgba(16,14,13,0.28) 66%, rgba(16,14,13,0.90) 100%)",
        }}
      />

      <div style={{ position: "absolute", top: 178, left: 60, right: 60, opacity: Math.min(1, headIn) }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 22px",
            borderRadius: 999,
            backgroundColor: P.surfaceGlass || "rgba(24,19,16,0.82)",
            border: `1.5px solid ${P.highlight}`,
            color: P.highlight,
            fontSize: 24,
            fontWeight: 800,
          }}
        >
          <Star size={22} fill={P.highlight} /> {sc.eyebrow}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            textShadow: "0 10px 30px rgba(0,0,0,0.55)",
          }}
        >
          {sc.headline}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 435,
          left: 56,
          right: 80,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 16,
        }}
      >
        {sc.badges.map((b: any, idx: number) => {
          const p = spring({ frame: frame - 16 - idx * 14, fps, config: { damping: 13, stiffness: 185 } });
          return (
            <div
              key={b.value}
              style={{
                padding: "24px 16px",
                borderRadius: 22,
                backgroundColor: P.surfaceGlass || "rgba(22, 17, 14, 0.82)",
                backdropFilter: "blur(14px)",
                border: `1.5px solid ${P.accent}99`,
                textAlign: "center",
                transform: `translateY(${(1 - p) * 28}px)`,
                opacity: Math.min(1, p),
              }}
            >
              <div style={{ fontSize: 42, fontWeight: 900, color: P.highlight }}>{b.value}</div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 700, color: "#EFEAE4" }}>{b.label}</div>
            </div>
          );
        })}
      </div>

      <ProductOverlay ctx={ctx} mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" variant={STYLE.captionStyle} accentColor={P.highlight} />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 6: Shopping CTA ---------- */
const SceneOutroCTA: React.FC<{ ctx: StyleCtx; sc: any; karaoke: KaraokeLine[] }> = ({ ctx, sc, karaoke }) => {
  const { P, STYLE } = ctx;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 6, fps, config: { damping: 13, stiffness: 165 } });
  const btnIn = spring({ frame: frame - 24, fps, config: { damping: 11, stiffness: 190 } });
  const pulse = 1 + Math.sin(frame * 0.15) * 0.032;

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <HandheldCam intensity={6} baseScale={1.04} zoomPerFrame={0.0006}>
        <Img
          src={staticFile(sc.bgImage)}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.46) contrast(1.06)" }}
        />
      </HandheldCam>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(16,14,13,0.55) 0%, rgba(16,14,13,0.32) 45%, rgba(16,14,13,0.92) 100%)",
        }}
      />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px 120px", zIndex: 10 }}>
        <div
          style={{
            width: "100%",
            padding: "52px 44px",
            borderRadius: STYLE.theme === "brutalist_pop" ? 20 : 36,
            backgroundColor: P.surfaceGlass || "rgba(24, 18, 15, 0.82)",
            backdropFilter: "blur(20px)",
            border: `${STYLE.theme === "brutalist_pop" ? 3 : 2}px solid ${P.accent}`,
            boxShadow: "0 28px 80px rgba(0,0,0,0.58)",
            textAlign: "center",
            transform: `scale(${0.86 + cardIn * 0.14})`,
            opacity: Math.min(1, cardIn),
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 23, fontWeight: 800, color: P.accent, letterSpacing: 3, marginBottom: 22 }}>
            {sc.eyebrow}
          </div>
          <div style={{ fontSize: 68, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.2, marginBottom: 36 }}>
            {sc.headlineLine1}
            <br />
            <span style={{ color: P.highlight }}>{sc.headlineLine2}</span>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "26px 52px",
              borderRadius: STYLE.theme === "brutalist_pop" ? 16 : 999,
              backgroundColor: P.cta === "#141517" ? "#C49A6C" : P.cta,
              boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
              color: "#FFFFFF",
              fontSize: 40,
              fontWeight: 900,
              transform: `scale(${(0.84 + btnIn * 0.16) * pulse})`,
              opacity: Math.min(1, btnIn),
            }}
          >
            <ShoppingBag size={36} strokeWidth={2.6} />
            <span>{sc.ctaText}</span>
          </div>

          <div style={{ marginTop: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
            {sc.perks.map((pk: string) => (
              <div
                key={pk}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 20px",
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  color: "#F6F1E9",
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                <Check size={20} color={P.highlight} strokeWidth={3} /> {pk}
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>

      <ProductOverlay ctx={ctx} mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" variant={STYLE.captionStyle} accentColor={P.highlight} />
    </AbsoluteFill>
  );
};

function pickTransition(pack: string, idx: number): any {
  if (pack === "flip_pop") {
    return idx % 2 === 0 ? flip({ direction: "from-left" }) : clockWipe({ width: 1080, height: 1920 });
  }
  if (pack === "kinetic_slide") {
    const dirs = ["from-right", "from-bottom", "from-left", "from-top"] as const;
    return slide({ direction: dirs[idx % dirs.length] });
  }
  if (pack === "mixed_dynamic") {
    const list: any[] = [
      slide({ direction: "from-bottom" }),
      flip({ direction: "from-right" }),
      wipe({ direction: "from-left" }),
      clockWipe({ width: 1080, height: 1920 }),
      slide({ direction: "from-top" }),
    ];
    return list[idx % list.length];
  }
  return idx % 2 === 0 ? wipe({ direction: "from-left" }) : slide({ direction: "from-bottom" });
}

export const ProductAdReel: React.FC = () => {
  const ctx = resolveStyleCtx();
  const input = (getInputProps() || {}) as any;
  const bgmAudio = input.bgmAudio || "audio_product/bgm_product.wav";
  const scenesMeta = timeline.scenes as any[];

  const renderScene = (sc: any, meta: any) => {
    switch (sc.type) {
      case "video_hook":
        return <SceneVideoHook ctx={ctx} sc={sc} karaoke={meta.karaoke} />;
      case "video_proof":
        return <SceneVideoProof ctx={ctx} sc={sc} karaoke={meta.karaoke} />;
      case "editorial_paper":
        return <SceneEditorialPaper ctx={ctx} sc={sc} karaoke={meta.karaoke} />;
      case "color_grid":
        return <SceneColorGrid ctx={ctx} sc={sc} karaoke={meta.karaoke} />;
      case "video_proof_light":
        return <SceneSocialProof ctx={ctx} sc={sc} karaoke={meta.karaoke} />;
      default:
        return <SceneOutroCTA ctx={ctx} sc={sc} karaoke={meta.karaoke} />;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: ctx.P.darkBg }}>
      <Audio src={staticFile(bgmAudio)} volume={0.9} />

      {scenesMeta.map((m, i) => (
        <Sequence key={m.id} from={m.effectiveStartFrame} durationInFrames={m.durationInFrames}>
          <Audio src={staticFile(m.audioFile)} volume={1.0} />
          {i > 0 && <Audio src={staticFile("audio_product/sfx_whoosh.wav")} volume={0.40} />}
        </Sequence>
      ))}

      <TransitionSeries>
        {cfg.scenes.map((sc: any, idx: number) => {
          const meta = scenesMeta[idx];
          const isLast = idx === cfg.scenes.length - 1;
          const presentation = pickTransition(ctx.STYLE.transitionPack, idx);
          return (
            <React.Fragment key={sc.id}>
              <TransitionSeries.Sequence durationInFrames={meta.durationInFrames}>
                {renderScene(sc, meta)}
              </TransitionSeries.Sequence>
              {!isLast && (
                <TransitionSeries.Transition
                  presentation={presentation}
                  timing={linearTiming({ durationInFrames: TF })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
