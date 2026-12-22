import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Sparkles } from "lucide-react";
import rawConfig from "./product_config.json";
import { FONT_FAMILY, MONO_FONT } from "./theme";

const cfg = rawConfig as any;
const cov = cfg.cover;
const P = cfg.palette;

/** Generic JSON-driven 3:4 High-CTR Fashion/Product Cover (1242x1660) */
export const ProductCover: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.darkBg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Full-bleed real try-on hero photo */}
      <Img
        src={staticFile(cov.heroImage)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 32%" }}
      />

      {/* Editorial top & bottom contrast gradient */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(22,16,13,0.72) 0%, transparent 28%, transparent 54%, rgba(22,16,13,0.94) 100%)",
        }}
      />

      {/* Top magazine badges */}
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
            backgroundColor: P.paperBg,
            color: P.ink,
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

      {/* Inset close-up photo card proving thick fleece inside! */}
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
            backgroundColor: P.paperBg,
            color: P.ink,
            fontSize: 26,
            fontWeight: 900,
            textAlign: "center",
          }}
        >
          {cov.insetTag}
        </div>
      </div>

      {/* Bottom punchy magazine title */}
      <div style={{ position: "absolute", bottom: 80, left: 60, right: 60 }}>
        <div
          style={{
            display: "inline-block",
            padding: "10px 26px",
            backgroundColor: P.highlight,
            color: P.ink,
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
        <div
          style={{
            marginTop: 24,
            fontSize: 33,
            fontWeight: 700,
            color: "#EFE8DF",
          }}
        >
          {cov.subline}
        </div>
      </div>
    </AbsoluteFill>
  );
};
