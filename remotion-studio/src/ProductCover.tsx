import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile } from "remotion";
import { Sparkles } from "lucide-react";
import rawConfig from "./product_config.json";
import { FONT_FAMILY, MONO_FONT } from "./theme";

const cfg = rawConfig as any;
const cov = cfg.cover;

/** 3 distinct 3:4 High-CTR Cover layouts supporting live inputProps overrides */
export const ProductCover: React.FC = () => {
  const input = (getInputProps() || {}) as any;
  const STYLE = {
    theme: "warm_editorial",
    coverLayout: "full_bleed_inset",
    ...(cfg.styleProfile || {}),
    ...(input.styleProfile || {}),
  };
  const P = {
    ...(cfg.palette || {}),
    ...(input.palette || {}),
  };
  const isPaperDark = STYLE.theme === "midnight_cinema";
  const borderCol = isPaperDark ? P.accent : P.ink;
  const layout = STYLE.coverLayout;

  if (layout === "collage_triptych") {
    const colorScene = cfg.scenes.find((s: any) => s.type === "color_grid");
    const img2 = colorScene?.colors?.[1]?.image || cov.insetImage;
    const img3 = cov.insetImage;

    return (
      <AbsoluteFill style={{ backgroundColor: P.paperBg, fontFamily: FONT_FAMILY, overflow: "hidden", padding: 36 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: 22, height: "100%" }}>
          <div style={{ borderRadius: 26, overflow: "hidden", border: `4px solid ${borderCol}`, position: "relative" }}>
            <Img src={staticFile(cov.heroImage)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 35%" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ flex: 1, borderRadius: 26, overflow: "hidden", border: `4px solid ${borderCol}` }}>
              <Img src={staticFile(img2)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 78%" }} />
            </div>
            <div style={{ flex: 1, borderRadius: 26, overflow: "hidden", border: `4px solid ${borderCol}`, position: "relative" }}>
              <Img src={staticFile(img3)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 45%" }} />
              <div
                style={{
                  position: "absolute",
                  bottom: 16,
                  left: 16,
                  right: 16,
                  padding: "10px 0",
                  backgroundColor: "#111318",
                  color: P.highlight,
                  fontSize: 26,
                  fontWeight: 900,
                  textAlign: "center",
                }}
              >
                {cov.insetTag}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 52,
            right: 52,
            bottom: 84,
            padding: "36px 42px",
            backgroundColor: "#111318",
            border: `4px solid ${P.highlight}`,
            boxShadow: `14px 14px 0px ${P.cta}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ padding: "8px 20px", backgroundColor: P.highlight, color: "#111318", fontSize: 28, fontWeight: 900 }}>
              {cov.topLabel}
            </span>
            <span style={{ padding: "8px 20px", backgroundColor: P.cta, color: "#FFFFFF", fontFamily: MONO_FONT, fontSize: 26, fontWeight: 900 }}>
              {cov.badge}
            </span>
          </div>
          <div style={{ fontSize: 82, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.12, letterSpacing: -2 }}>
            {cov.headlineLine1}
            <br />
            <span style={{ color: P.highlight }}>{cov.headlineLine2}</span>
          </div>
          <div style={{ marginTop: 18, fontSize: 30, fontWeight: 700, color: "#E2DDD6" }}>{cov.subline}</div>
        </div>
      </AbsoluteFill>
    );
  }

  if (layout === "brutalist_poster") {
    return (
      <AbsoluteFill style={{ backgroundColor: P.paperBg, fontFamily: FONT_FAMILY, overflow: "hidden", padding: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 28, fontWeight: 900, color: P.ink, letterSpacing: 2 }}>
            ★ {cov.eyebrow}
          </div>
          <div style={{ padding: "10px 24px", backgroundColor: P.cta, color: "#FFFFFF", fontSize: 28, fontWeight: 900 }}>
            {cov.badge}
          </div>
        </div>

        <div style={{ fontSize: 102, fontWeight: 900, color: P.ink, lineHeight: 1.04, letterSpacing: -3, marginBottom: 30 }}>
          {cov.headlineLine1}
          <br />
          <span
            style={{
              backgroundColor: isPaperDark ? P.cta : "#0F1117",
              color: isPaperDark ? "#FFFFFF" : P.highlight,
              padding: "2px 18px",
              display: "inline-block",
              marginTop: 8,
            }}
          >
            {cov.headlineLine2}
          </span>
        </div>

        <div
          style={{
            position: "relative",
            flex: 1,
            height: 980,
            border: `6px solid ${borderCol}`,
            boxShadow: `16px 16px 0px ${isPaperDark ? "#05070B" : P.ink}`,
            overflow: "hidden",
          }}
        >
          <Img src={staticFile(cov.heroImage)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 45%" }} />
          <div
            style={{
              position: "absolute",
              right: 28,
              bottom: 28,
              width: 310,
              height: 310,
              borderRadius: "50%",
              overflow: "hidden",
              border: `6px solid ${P.highlight}`,
              boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
            }}
          >
            <Img src={staticFile(cov.insetImage)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 28,
              bottom: 34,
              padding: "14px 26px",
              backgroundColor: P.cta,
              color: "#FFFFFF",
              fontSize: 32,
              fontWeight: 900,
              transform: "rotate(-2deg)",
            }}
          >
            {cov.topLabel}
          </div>
        </div>

        <div style={{ marginTop: 32, fontSize: 30, fontWeight: 900, color: P.ink, textAlign: "center" }}>
          {cov.subline}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <Img
        src={staticFile(cov.heroImage)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 32%" }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(22,16,13,0.72) 0%, transparent 28%, transparent 54%, rgba(22,16,13,0.94) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 64,
          left: 60,
          right: 60,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 28px",
            backgroundColor: isPaperDark ? "#111318" : P.paperBg,
            color: isPaperDark ? "#FFFFFF" : P.ink,
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          <Sparkles size={26} color={P.cta} strokeWidth={2.8} /> {cov.eyebrow}
        </div>
        <div
          style={{
            padding: "14px 26px",
            backgroundColor: P.cta,
            color: "#FFFFFF",
            fontFamily: MONO_FONT,
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          {cov.badge}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 60,
          top: 660,
          width: 340,
          borderRadius: 28,
          overflow: "hidden",
          border: "5px solid #FFFFFF",
          boxShadow: "0 24px 60px rgba(0,0,0,0.58)",
          backgroundColor: "#1D1714",
          transform: "rotate(3deg)",
        }}
      >
        <Img
          src={staticFile(cov.insetImage)}
          style={{ width: "100%", height: 340, objectFit: "cover", objectPosition: "center 45%" }}
        />
        <div
          style={{
            padding: "12px 0",
            backgroundColor: isPaperDark ? "#111318" : P.paperBg,
            color: isPaperDark ? "#FFFFFF" : P.ink,
            fontSize: 26,
            fontWeight: 900,
            textAlign: "center",
          }}
        >
          {cov.insetTag}
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 80, left: 60, right: 60 }}>
        <div
          style={{
            display: "inline-block",
            padding: "10px 26px",
            backgroundColor: P.highlight,
            color: "#111318",
            fontSize: 36,
            fontWeight: 900,
            marginBottom: 22,
          }}
        >
          {cov.topLabel}
        </div>
        <div
          style={{
            fontSize: 102,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.08,
            letterSpacing: -3,
            textShadow: "0 14px 40px rgba(0,0,0,0.65)",
          }}
        >
          {cov.headlineLine1}
          <br />
          <span style={{ color: P.highlight }}>{cov.headlineLine2}</span>
        </div>
        <div style={{ marginTop: 24, fontSize: 33, fontWeight: 700, color: "#EFE8DF" }}>{cov.subline}</div>
      </div>
    </AbsoluteFill>
  );
};
