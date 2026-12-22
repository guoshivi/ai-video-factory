import React from "react";
import { AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CheckCircle2, Film, Image, Music, Subtitles } from "lucide-react";
import { FilmOverlay, KaraokeCaption, KaraokeLine, PAPER } from "../CinemaKit";
import { FONT_FAMILY, MONO_FONT } from "../theme";

const SPECS = [
  { icon: Film, title: "实拍视频底片", desc: "Mixkit / 实拍素材 + 手持运镜", delay: 14 },
  { icon: Music, title: "真实录音棚配乐", desc: "无版权电子律动 + 人声自动闪避", delay: 40 },
  { icon: Subtitles, title: "逐词卡点字幕", desc: "毫秒级高亮节奏 + 同步 .srt", delay: 66 },
  { icon: Image, title: "自动导出 3:4 封面", desc: "小红书 / 抖音高点击封面一键出", delay: 94 },
];

export const Cinema5StackPaper: React.FC<{ karaoke: KaraokeLine[] }> = ({ karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 180 } });
  const priceIn = spring({ frame: frame - 118, fps, config: { damping: 11, stiffness: 200 } });

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER.bg, fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Crisp Swiss poster grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${PAPER.line} 1px, transparent 1px), linear-gradient(90deg, ${PAPER.line} 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          opacity: 0.4,
        }}
      />

      {[14, 40, 66, 94].map((d) => (
        <Sequence key={d} from={d} durationInFrames={10}>
          <Audio src={staticFile("audio_cinema/sfx_pop.wav")} volume={0.38} />
        </Sequence>
      ))}

      <div style={{ padding: "195px 68px 0", position: "relative", zIndex: 10 }}>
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
            marginBottom: 34,
            opacity: Math.min(1, headIn),
          }}
        >
          <span>SPEC SHEET · 全链路开源清单</span>
          <span style={{ color: PAPER.red }}>LOCAL FIRST</span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: 42,
            opacity: Math.min(1, headIn),
          }}
        >
          <div style={{ fontSize: 68, fontWeight: 900, color: PAPER.ink, lineHeight: 1.12 }}>
            整条片子
            <br />
            全本地跑通
          </div>
          <div
            style={{
              padding: "14px 30px",
              backgroundColor: PAPER.ink,
              color: "#FFE033",
              fontFamily: MONO_FONT,
              fontSize: 60,
              fontWeight: 900,
              transform: `scale(${0.85 + priceIn * 0.15})`,
            }}
          >
            ¥0/月
          </div>
        </div>

        {/* 2x2 Teenage-Engineering style spec tiles */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {SPECS.map((s) => {
            const Icon = s.icon;
            const p = spring({ frame: frame - s.delay, fps, config: { damping: 13, stiffness: 190 } });
            return (
              <div
                key={s.title}
                style={{
                  padding: "32px 28px",
                  backgroundColor: PAPER.card,
                  border: `2.5px solid ${PAPER.ink}`,
                  boxShadow: "8px 8px 0px #121419",
                  transform: `translateY(${(1 - p) * 32}px) scale(${0.92 + p * 0.08})`,
                  opacity: Math.min(1, p),
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 16,
                      backgroundColor: "#FFE033",
                      border: `2px solid ${PAPER.ink}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={30} color={PAPER.ink} strokeWidth={2.5} />
                  </div>
                  <CheckCircle2 size={30} color="#16A34A" strokeWidth={2.6} />
                </div>
                <div style={{ fontSize: 34, fontWeight: 900, color: PAPER.ink, marginBottom: 10 }}>
                  {s.title}
                </div>
                <div style={{ fontSize: 24, color: PAPER.muted, lineHeight: 1.4 }}>{s.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      <FilmOverlay mode="paper" sceneLabel="SCENE 05 / SPEC SHEET" />
      <KaraokeCaption lines={karaoke} mode="paper" />
    </AbsoluteFill>
  );
};
