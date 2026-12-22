import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cpu, RefreshCw, ShoppingBag, TrendingUp } from "lucide-react";
import { FilmOverlay, HandheldCam, KaraokeCaption, KaraokeLine } from "../CinemaKit";
import { COLORS, FONT_FAMILY, MONO_FONT } from "../theme";

export const Cinema4FlywheelVideo: React.FC<{ karaoke: KaraokeLine[] }> = ({ karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headIn = spring({ frame: frame - 3, fps, config: { damping: 15, stiffness: 180 } });
  const c1 = spring({ frame: frame - 24, fps, config: { damping: 14, stiffness: 170 } });
  const c2 = spring({ frame: frame - 80, fps, config: { damping: 14, stiffness: 170 } });
  const win = spring({ frame: frame - 148, fps, config: { damping: 12, stiffness: 185 } });
  const spin = frame * 1.8;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070B12", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* REAL 720p macro 3D circuitry footage */}
      <HandheldCam intensity={10} baseScale={1.1} zoomPerFrame={0.0005}>
        <OffthreadVideo
          src={staticFile("media/broll_3.mp4")}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.15) brightness(0.46)",
          }}
        />
      </HandheldCam>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(6,10,18,0.72) 0%, rgba(6,10,18,0.42) 50%, rgba(6,10,18,0.88) 100%)",
        }}
      />

      {/* Micro pop SFX as cards arrive */}
      <Sequence from={24} durationInFrames={10}>
        <Audio src={staticFile("audio_cinema/sfx_pop.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={80} durationInFrames={10}>
        <Audio src={staticFile("audio_cinema/sfx_pop.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={148} durationInFrames={14}>
        <Audio src={staticFile("audio_cinema/sfx_pop.wav")} volume={0.52} />
      </Sequence>

      <div
        style={{
          padding: "215px 68px 0",
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ opacity: Math.min(1, headIn), marginBottom: 40 }}>
          <div style={{ fontFamily: MONO_FONT, fontSize: 26, fontWeight: 800, color: "#FFE033", letterSpacing: 3 }}>
            DUAL FLYWHEEL · 一鱼两吃
          </div>
          <div style={{ marginTop: 12, fontSize: 66, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15 }}>
            电商 × 开源 AI 闭环
          </div>
        </div>

        {/* Glass Card 1 */}
        <div
          style={{
            padding: "36px 38px",
            borderRadius: 30,
            backgroundColor: "rgba(18, 22, 32, 0.78)",
            backdropFilter: "blur(18px)",
            border: "2px solid rgba(255, 224, 51, 0.72)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
            transform: `translateX(${(1 - c1) * -54}px)`,
            opacity: Math.min(1, c1),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 18,
                backgroundColor: "rgba(255,224,51,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShoppingBag size={32} color="#FFE033" strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontSize: 38, fontWeight: 900, color: "#FFE033" }}>① 电商实战定钩子</div>
              <div style={{ fontSize: 25, color: "#D6DCE8", marginTop: 4 }}>
                选品卖点 · 爆款拆解 · 千川真实 ROI
              </div>
            </div>
          </div>
        </div>

        {/* Rotating center badge */}
        <div style={{ height: 104, display: "flex", justifyContent: "center", alignItems: "center", opacity: Math.min(1, c2) }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              backgroundColor: "rgba(56, 189, 248, 0.2)",
              border: "2px solid #38BDF8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${spin}deg)`,
              boxShadow: "0 0 28px rgba(56,189,248,0.45)",
            }}
          >
            <RefreshCw size={32} color="#38BDF8" strokeWidth={2.5} />
          </div>
        </div>

        {/* Glass Card 2 */}
        <div
          style={{
            padding: "36px 38px",
            borderRadius: 30,
            backgroundColor: "rgba(14, 24, 38, 0.78)",
            backdropFilter: "blur(18px)",
            border: "2px solid rgba(56, 189, 248, 0.75)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
            transform: `translateX(${(1 - c2) * 54}px)`,
            opacity: Math.min(1, c2),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 18,
                backgroundColor: "rgba(56,189,248,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Cpu size={32} color="#38BDF8" strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontSize: 38, fontWeight: 900, color: "#38BDF8" }}>② 开源引擎批量出片</div>
              <div style={{ fontSize: 25, color: "#D6DCE8", marginTop: 4 }}>
                Agent 写脚本 · Remotion 渲染 · 多版本赛马
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Dual Payoff Pill */}
        <div
          style={{
            marginTop: 44,
            padding: "28px 34px",
            borderRadius: 26,
            background: "linear-gradient(90deg, rgba(16, 54, 42, 0.92), rgba(14, 38, 56, 0.92))",
            border: `2px solid ${COLORS.emerald}`,
            boxShadow: `0 0 40px ${COLORS.emeraldGlow}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            transform: `scale(${0.86 + win * 0.14})`,
            opacity: Math.min(1, win),
          }}
        >
          <TrendingUp size={36} color={COLORS.emerald} strokeWidth={2.8} />
          <span style={{ fontSize: 33, fontWeight: 900, color: "#FFFFFF" }}>
            卖货赚 ROI  +  分享工作流涨粉
          </span>
        </div>
      </div>

      <FilmOverlay mode="dark" sceneLabel="SCENE 04 / FLYWHEEL" />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};
