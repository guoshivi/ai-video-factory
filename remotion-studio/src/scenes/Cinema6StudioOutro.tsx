import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowRight, Code2, Layers, MessageCircle } from "lucide-react";
import { FilmOverlay, HandheldCam, KaraokeCaption, KaraokeLine } from "../CinemaKit";
import { FONT_FAMILY, MONO_FONT } from "../theme";

export const Cinema6StudioOutro: React.FC<{ karaoke: KaraokeLine[] }> = ({ karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame: frame - 8, fps, config: { damping: 13, stiffness: 160 } });
  const btnIn = spring({ frame: frame - 34, fps, config: { damping: 11, stiffness: 185 } });
  const pulse = 1 + Math.sin(frame * 0.14) * 0.032;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090B0E", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* REAL creator desk photograph with smooth slow dolly-in */}
      <HandheldCam intensity={8} baseScale={1.04} zoomPerFrame={0.0007}>
        <Img
          src={staticFile("media/desk_setup.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.42) contrast(1.12)",
          }}
        />
      </HandheldCam>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(8,10,14,0.65) 0%, rgba(8,10,14,0.35) 45%, rgba(8,10,14,0.92) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 64px 120px",
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "56px 46px",
            borderRadius: 38,
            backgroundColor: "rgba(12, 16, 24, 0.78)",
            backdropFilter: "blur(22px)",
            border: "2px solid rgba(255, 224, 51, 0.45)",
            boxShadow: "0 28px 80px rgba(0,0,0,0.6)",
            textAlign: "center",
            transform: `scale(${0.86 + cardIn * 0.14})`,
            opacity: Math.min(1, cardIn),
          }}
        >
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 24,
              fontWeight: 800,
              color: "#FFE033",
              letterSpacing: 3,
              marginBottom: 24,
            }}
          >
            OPEN SOURCE · ONE-PERSON STUDIO
          </div>

          <div
            style={{
              fontSize: 70,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.2,
              marginBottom: 40,
            }}
          >
            电商 × AI 视觉流水线
            <br />
            <span style={{ color: "#FFE033" }}>下期全拆源码</span>
          </div>

          {/* High-contrast comment CTA button */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 16,
              padding: "26px 50px",
              borderRadius: 999,
              backgroundColor: "#FFE033",
              color: "#111318",
              fontSize: 40,
              fontWeight: 900,
              boxShadow: "0 18px 50px rgba(255, 224, 51, 0.42)",
              transform: `scale(${(0.84 + btnIn * 0.16) * pulse})`,
              opacity: Math.min(1, btnIn),
            }}
          >
            <MessageCircle size={36} strokeWidth={2.8} />
            <span>评论区扣「双飞轮」</span>
            <ArrowRight size={34} strokeWidth={3} />
          </div>

          <div
            style={{
              marginTop: 42,
              display: "flex",
              justifyContent: "center",
              gap: 24,
              color: "#D0D8E6",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Code2 size={24} color="#FFE033" /> 开源工程模板
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Layers size={24} color="#38BDF8" /> 3 套商业视觉
            </span>
          </div>
        </div>
      </AbsoluteFill>

      <FilmOverlay mode="dark" sceneLabel="SCENE 06 / FOLLOW" />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};
