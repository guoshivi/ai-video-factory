import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { Check, Flame, Ruler, ShoppingBag, Sparkles, Star } from "lucide-react";
import rawConfig from "./product_config.json";
import rawTimeline from "./product_timeline.json";
import { HandheldCam, KaraokeCaption, KaraokeLine } from "./CinemaKit";
import { FONT_FAMILY, MONO_FONT } from "./theme";

const cfg = rawConfig as any;
const timeline = rawTimeline as any;
const P = cfg.palette;
const TF: number = timeline.transitionFrames;

const ProductOverlay: React.FC<{ mode: "dark" | "paper"; label: string }> = ({ mode, label }) => {
  const isPaper = mode === "paper";
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
      <AbsoluteFill
        style={{
          background: isPaper
            ? "radial-gradient(circle at 50% 50%, transparent 60%, rgba(130, 108, 82, 0.16) 100%)"
            : "radial-gradient(circle at 50% 45%, transparent 45%, rgba(12, 8, 6, 0.56) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 60,
          right: 60,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: MONO_FONT,
          fontSize: 21,
          letterSpacing: 2,
          color: isPaper ? "rgba(29,23,20,0.62)" : "rgba(255,248,240,0.78)",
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

/* ---------- SCENE 1: Real Try-On Video Hook ---------- */
const SceneVideoHook: React.FC<{ sc: any; karaoke: KaraokeLine[] }> = ({ sc, karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hIn = spring({ frame: frame - 5, fps, config: { damping: 13, stiffness: 175 } });
  const subIn = spring({ frame: frame - 24, fps, config: { damping: 16, stiffness: 185 } });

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
            "linear-gradient(180deg, rgba(22,16,13,0.72) 0%, rgba(22,16,13,0.08) 36%, rgba(22,16,13,0.18) 65%, rgba(22,16,13,0.88) 100%)",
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
            backgroundColor: "rgba(29, 23, 20, 0.78)",
            border: `1.5px solid ${P.accent}`,
            color: P.highlight,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 1.5,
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
            color: P.ink,
            fontSize: 30,
            fontWeight: 800,
            borderRadius: 12,
            opacity: Math.min(1, subIn),
            transform: `translateX(${(1 - subIn) * -24}px)`,
          }}
        >
          {sc.subline}
        </div>
      </div>

      <ProductOverlay mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 2: Real Fleece-Flip Close-Up + Floating Specs ---------- */
const SceneVideoProof: React.FC<{ sc: any; karaoke: KaraokeLine[] }> = ({ sc, karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 180 } });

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
            "linear-gradient(180deg, rgba(22,16,13,0.78) 0%, rgba(22,16,13,0.12) 38%, rgba(22,16,13,0.35) 68%, rgba(22,16,13,0.92) 100%)",
        }}
      />

      {/* Micro pops for specs */}
      {[18, 44, 70].map((d) => (
        <Sequence key={d} from={d} durationInFrames={10}>
          <Audio src={staticFile("audio_product/sfx_pop.wav")} volume={0.36} />
        </Sequence>
      ))}

      <div
        style={{
          position: "absolute",
          top: 175,
          left: 60,
          right: 60,
          opacity: Math.min(1, headIn),
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: P.cta,
            color: "#FFFFFF",
            fontSize: 25,
            fontWeight: 800,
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

      {/* Bottom floating frosted glass spec pills above caption */}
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
                backgroundColor: "rgba(24, 19, 16, 0.80)",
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

      <ProductOverlay mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 3: Warm Fashion Magazine Tearsheet ---------- */
const SceneEditorialPaper: React.FC<{ sc: any; karaoke: KaraokeLine[] }> = ({ sc, karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoIn = spring({ frame: frame - 5, fps, config: { damping: 14, stiffness: 165 } });
  const hiProg = interpolate(frame, [18, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: P.paperBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(29,23,20,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(29,23,20,0.08) 1px, transparent 1px)",
          backgroundSize: "84px 84px",
        }}
      />

      <div style={{ padding: "180px 60px 0", position: "relative", zIndex: 10 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `3px solid ${P.ink}`,
            borderBottom: `1.5px solid ${P.ink}`,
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
                backgroundColor: P.highlight,
                width: `${hiProg * 104}%`,
                zIndex: -1,
              }}
            />
            {sc.headlineLine2}
          </span>
        </div>

        {/* Lookbook photo + detail inset + 3 editorial cards */}
        <div style={{ marginTop: 38, display: "flex", gap: 26, alignItems: "flex-start" }}>
          <div style={{ width: 375, flexShrink: 0 }}>
            <div
              style={{
                padding: "14px 14px 40px",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 20px 50px rgba(29,23,20,0.18)",
                transform: `rotate(-2.5deg) scale(${0.88 + photoIn * 0.12})`,
                opacity: Math.min(1, photoIn),
              }}
            >
              <Img
                src={staticFile(sc.photoMain)}
                style={{ width: "100%", height: 500, objectFit: "cover", objectPosition: "center 35%" }}
              />
              <div
                style={{
                  marginTop: 10,
                  fontFamily: MONO_FONT,
                  fontSize: 17,
                  color: "#6B625C",
                  textAlign: "center",
                }}
              >
                {sc.photoCaption}
              </div>
            </div>
            {/* Waistband detail card tucked below */}
            <div
              style={{
                marginTop: 22,
                border: `2px solid ${P.ink}`,
                backgroundColor: "#FFFFFF",
                padding: 10,
                boxShadow: "6px 6px 0px #1D1714",
                opacity: Math.min(1, photoIn),
              }}
            >
              <Img src={staticFile(sc.detailPhoto)} style={{ width: "100%", height: 155, objectFit: "cover" }} />
              <div style={{ marginTop: 8, fontSize: 20, fontWeight: 800, color: P.ink, textAlign: "center" }}>
                宽边高弹松紧腰实拍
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
                    border: `2.5px solid ${P.ink}`,
                    boxShadow: "7px 7px 0px #1D1714",
                    transform: `translateX(${(1 - p) * 45}px)`,
                    opacity: Math.min(1, p),
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      padding: "5px 14px",
                      backgroundColor: P.ink,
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

      <ProductOverlay mode="paper" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="paper" />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 4: 4-Color Lookbook Grid + Height Size Guide ---------- */
const SceneColorGrid: React.FC<{ sc: any; karaoke: KaraokeLine[] }> = ({ sc, karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headIn = spring({ frame: frame - 3, fps, config: { damping: 16, stiffness: 180 } });
  const guideIn = spring({ frame: frame - 82, fps, config: { damping: 13, stiffness: 175 } });

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 80% 15%, rgba(232, 168, 107, 0.22) 0%, transparent 55%), radial-gradient(circle at 15% 85%, rgba(217, 83, 56, 0.16) 0%, transparent 55%)",
        }}
      />

      {[14, 28, 42, 56].map((d) => (
        <Sequence key={d} from={d} durationInFrames={10}>
          <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.35} />
        </Sequence>
      ))}

      <div style={{ padding: "178px 56px 0", position: "relative", zIndex: 10 }}>
        <div style={{ marginBottom: 30, opacity: Math.min(1, headIn) }}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 800, color: P.accent, letterSpacing: 2.5 }}>
            {sc.eyebrow}
          </div>
          <div style={{ marginTop: 10, fontSize: 60, fontWeight: 900, color: "#FFFFFF" }}>{sc.headline}</div>
        </div>

        {/* 2x2 real try-on lookbook grid */}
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

        {/* Height-based length picker bar */}
        <div
          style={{
            marginTop: 28,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            transform: `translateY(${(1 - guideIn) * 26}px)`,
            opacity: Math.min(1, guideIn),
          }}
        >
          {sc.sizeGuide.map((sg: any, idx: number) => (
            <div
              key={sg.range}
              style={{
                padding: "20px 22px",
                borderRadius: 20,
                backgroundColor: idx === 0 ? "rgba(232,168,107,0.18)" : "rgba(217,83,56,0.18)",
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

      <ProductOverlay mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 5: Full-Body Lookbook Video + 5.0 Social Proof ---------- */
const SceneSocialProof: React.FC<{ sc: any; karaoke: KaraokeLine[] }> = ({ sc, karaoke }) => {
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
            "linear-gradient(180deg, rgba(22,16,13,0.74) 0%, rgba(22,16,13,0.10) 38%, rgba(22,16,13,0.28) 66%, rgba(22,16,13,0.90) 100%)",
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
            backgroundColor: "rgba(29,23,20,0.82)",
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

      {/* 3 clean glass proof stats */}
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
                backgroundColor: "rgba(22, 17, 14, 0.82)",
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

      <ProductOverlay mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};

/* ---------- SCENE 6: Warm Luxury Shopping CTA ---------- */
const SceneOutroCTA: React.FC<{ sc: any; karaoke: KaraokeLine[] }> = ({ sc, karaoke }) => {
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
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.48) contrast(1.06)" }}
        />
      </HandheldCam>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(22,16,13,0.55) 0%, rgba(22,16,13,0.32) 45%, rgba(22,16,13,0.92) 100%)",
        }}
      />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px 120px", zIndex: 10 }}>
        <div
          style={{
            width: "100%",
            padding: "52px 44px",
            borderRadius: 36,
            backgroundColor: "rgba(24, 18, 15, 0.82)",
            backdropFilter: "blur(20px)",
            border: `2px solid ${P.accent}AA`,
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
              borderRadius: 999,
              background: `linear-gradient(90deg, ${P.cta}, #E87846)`,
              boxShadow: "0 18px 50px rgba(217, 83, 56, 0.45)",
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

          <div
            style={{
              marginTop: 40,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 14,
            }}
          >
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

      <ProductOverlay mode="dark" label={sc.label} />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};

export const ProductAdReel: React.FC = () => {
  const scenesMeta = timeline.scenes as any[];

  const renderScene = (sc: any, meta: any) => {
    switch (sc.type) {
      case "video_hook":
        return <SceneVideoHook sc={sc} karaoke={meta.karaoke} />;
      case "video_proof":
        return <SceneVideoProof sc={sc} karaoke={meta.karaoke} />;
      case "editorial_paper":
        return <SceneEditorialPaper sc={sc} karaoke={meta.karaoke} />;
      case "color_grid":
        return <SceneColorGrid sc={sc} karaoke={meta.karaoke} />;
      case "video_proof_light":
        return <SceneSocialProof sc={sc} karaoke={meta.karaoke} />;
      default:
        return <SceneOutroCTA sc={sc} karaoke={meta.karaoke} />;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg }}>
      <Audio src={staticFile("audio_product/bgm_product.wav")} volume={0.9} />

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
          const presentation: any =
            idx % 2 === 0
              ? wipe({ direction: "from-left" })
              : slide({ direction: "from-bottom" });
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
