import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Clock, Scissors, TrendingDown } from "lucide-react";
import { FilmOverlay, KaraokeCaption, KaraokeLine, PAPER } from "../CinemaKit";
import { FONT_FAMILY, MONO_FONT } from "../theme";

export const Cinema2PaperPain: React.FC<{ karaoke: KaraokeLine[] }> = ({ karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoIn = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 165 } });
  const rowIn = (d: number) => spring({ frame: frame - d, fps, config: { damping: 15, stiffness: 185 } });
  const stampIn = spring({ frame: frame - 135, fps, config: { damping: 9, stiffness: 220 } });
  const hi1 = interpolate(frame, [28, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const items = [
    { icon: Scissors, label: "拍图 · 剪片 · 改开头", tag: "耗一整天", delay: 22 },
    { icon: Clock, label: "测不出前 3 秒钩子", tag: "反复返工", delay: 64 },
    { icon: TrendingDown, label: "转化还没见影", tag: "预算先烧完", delay: 102 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER.bg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Editorial Swiss hairline grid background */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${PAPER.line} 1px, transparent 1px), linear-gradient(90deg, ${PAPER.line} 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          opacity: 0.45,
        }}
      />

      {/* Stamp impact SFX */}
      <Sequence from={135} durationInFrames={18}>
        <Audio src={staticFile("audio_cinema/sfx_impact.wav")} volume={0.48} />
      </Sequence>

      <div style={{ padding: "195px 68px 0", position: "relative", zIndex: 10 }}>
        {/* Issue header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `3px solid ${PAPER.ink}`,
            borderBottom: `1.5px solid ${PAPER.ink}`,
            padding: "14px 0",
            fontFamily: MONO_FONT,
            fontSize: 22,
            fontWeight: 700,
            color: PAPER.ink,
            marginBottom: 38,
          }}
        >
          <span>ISSUE NO. 01 · 电商内容真相</span>
          <span style={{ color: PAPER.red }}>OLD WORKFLOW</span>
        </div>

        {/* Bold editorial headline + highlighted strip */}
        <div style={{ fontSize: 78, fontWeight: 900, color: PAPER.ink, lineHeight: 1.15, letterSpacing: -2 }}>
          传统测爆品
          <br />
          <span style={{ position: "relative", display: "inline-block" }}>
            <span
              style={{
                position: "absolute",
                left: -8,
                right: -8,
                bottom: 6,
                height: 28,
                backgroundColor: "#FFE033",
                width: `${hi1 * 105}%`,
                zIndex: -1,
              }}
            />
            全耗在废素材上
          </span>
        </div>

        {/* Polaroid tilted real workspace photo */}
        <div
          style={{
            marginTop: 42,
            display: "flex",
            gap: 28,
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: 340,
              height: 410,
              padding: "16px 16px 46px",
              backgroundColor: "#FFFFFF",
              boxShadow: "0 24px 55px rgba(18,20,25,0.22)",
              transform: `rotate(${-3.5 + (1 - photoIn) * -10}deg) scale(${0.86 + photoIn * 0.14})`,
              opacity: Math.min(1, photoIn),
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile("media/desk_setup.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.06)" }}
            />
            <div
              style={{
                marginTop: 10,
                fontFamily: MONO_FONT,
                fontSize: 18,
                color: PAPER.muted,
                textAlign: "center",
              }}
            >
              FIG.01 · MANUAL EDITING
            </div>
          </div>

          {/* 3 crisp Swiss editorial cards */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
            {items.map((it) => {
              const Icon = it.icon;
              const p = rowIn(it.delay);
              return (
                <div
                  key={it.label}
                  style={{
                    padding: "24px 26px",
                    backgroundColor: PAPER.card,
                    border: `2px solid ${PAPER.ink}`,
                    boxShadow: "6px 6px 0px #121419",
                    transform: `translateX(${(1 - p) * 50}px)`,
                    opacity: Math.min(1, p),
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                    <Icon size={28} color={PAPER.red} strokeWidth={2.6} />
                    <span
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 22,
                        fontWeight: 800,
                        color: PAPER.red,
                      }}
                    >
                      {it.tag}
                    </span>
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: PAPER.ink }}>{it.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dramatic red editorial rubber stamp */}
        {frame >= 132 && (
          <div
            style={{
              position: "absolute",
              right: 76,
              top: 300,
              padding: "14px 30px",
              border: `6px solid ${PAPER.red}`,
              borderRadius: 14,
              color: PAPER.red,
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: 4,
              backgroundColor: "rgba(244, 239, 230, 0.85)",
              transform: `rotate(11deg) scale(${2.2 - stampIn * 1.2})`,
              opacity: Math.min(1, stampIn),
            }}
          >
            预算烧光！
          </div>
        )}
      </div>

      <FilmOverlay mode="paper" sceneLabel="SCENE 02 / PAIN" />
      <KaraokeCaption lines={karaoke} mode="paper" />
    </AbsoluteFill>
  );
};
