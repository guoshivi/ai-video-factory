import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Sparkles, X } from "lucide-react";
import { FilmOverlay, HandheldCam, KaraokeCaption, KaraokeLine } from "../CinemaKit";
import { FONT_FAMILY, MONO_FONT } from "../theme";

export const Cinema1Hook: React.FC<{ karaoke: KaraokeLine[] }> = ({ karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1 (0..58): Smash "暗黑PPT" banner
  const oldIn = spring({ frame: frame - 3, fps, config: { damping: 12, stiffness: 200 } });
  const slash = interpolate(frame, [26, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const oldOut = interpolate(frame, [62, 74], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Phase 2 (68..end): Bold editorial cinema hook slamming over real video
  const heroIn = spring({ frame: frame - 70, fps, config: { damping: 11, stiffness: 175 } });
  const subIn = spring({ frame: frame - 92, fps, config: { damping: 15, stiffness: 190 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* REAL 720p B-roll video: close-up eyes reflecting streaming blue code */}
      <HandheldCam intensity={14} baseScale={1.12} zoomPerFrame={0.0007}>
        <OffthreadVideo
          src={staticFile("media/broll_2.mp4")}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.18) saturate(1.22) brightness(0.66)",
          }}
        />
      </HandheldCam>

      {/* Editorial color wash */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(6,10,18,0.72) 0%, rgba(8,14,24,0.28) 45%, rgba(6,9,15,0.88) 100%)",
        }}
      />

      {/* Audio hit on hero slam */}
      <Sequence from={68} durationInFrames={25}>
        <Audio src={staticFile("audio_cinema/sfx_impact.wav")} volume={0.62} />
      </Sequence>

      {/* Phase 1: Kill the "Dark PPT" cliche */}
      {oldOut > 0.02 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "0 72px 100px",
            opacity: oldOut,
          }}
        >
          <div
            style={{
              position: "relative",
              padding: "46px 64px",
              borderRadius: 34,
              backgroundColor: "rgba(12, 16, 24, 0.84)",
              border: "2px solid rgba(255,255,255,0.22)",
              backdropFilter: "blur(16px)",
              transform: `scale(${0.75 + oldIn * 0.25}) rotate(${slash * -3}deg)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18, justifyContent: "center" }}>
              <X size={64} color="#FF4D4F" strokeWidth={3.5} />
              <span style={{ fontSize: 82, fontWeight: 900, color: "#FFFFFF", letterSpacing: -1 }}>
                别再做暗黑 PPT
              </span>
            </div>
            {/* Giant vermilion slash bar */}
            <div
              style={{
                position: "absolute",
                left: 24,
                top: "50%",
                height: 12,
                width: `${slash * 94}%`,
                backgroundColor: "#FF4D4F",
                borderRadius: 8,
                boxShadow: "0 0 28px rgba(255, 77, 79, 0.8)",
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* Phase 2: Real cinema-magazine kinetic reveal */}
      {frame >= 66 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "flex-start",
            padding: "0 72px 140px",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 26px",
              borderRadius: 999,
              backgroundColor: "#FFE033",
              color: "#101216",
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 2,
              fontFamily: MONO_FONT,
              marginBottom: 34,
              transform: `translateY(${(1 - heroIn) * -30}px)`,
              opacity: Math.min(1, heroIn),
            }}
          >
            <Sparkles size={26} strokeWidth={2.8} />
            ANTI-PPT CINEMA ENGINE
          </div>

          <div
            style={{
              fontSize: 106,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.08,
              letterSpacing: -3,
              textShadow: "0 16px 50px rgba(0,0,0,0.65)",
              transform: `translateY(${(1 - heroIn) * 44}px) scale(${0.9 + heroIn * 0.1})`,
              opacity: Math.min(1, heroIn),
            }}
          >
            真正能打的
            <br />
            <span style={{ color: "#FFE033" }}>电商 AI 视频</span>
          </div>

          <div
            style={{
              marginTop: 32,
              padding: "18px 30px",
              borderLeft: "6px solid #FFE033",
              backgroundColor: "rgba(8, 12, 20, 0.65)",
              backdropFilter: "blur(10px)",
              fontSize: 34,
              fontWeight: 700,
              color: "#EEF2F7",
              opacity: Math.min(1, subIn),
              transform: `translateX(${(1 - subIn) * -28}px)`,
            }}
          >
            实拍底片 · 杂志视觉 · 真配乐 · 0 订阅
          </div>
        </AbsoluteFill>
      )}

      <FilmOverlay mode="dark" sceneLabel="SCENE 01 / HOOK" />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};
