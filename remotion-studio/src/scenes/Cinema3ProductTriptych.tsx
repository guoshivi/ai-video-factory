import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Flame, Crown, Zap } from "lucide-react";
import { FilmOverlay, HandheldCam, KaraokeCaption, KaraokeLine, ShutterFlash } from "../CinemaKit";
import { FONT_FAMILY, MONO_FONT } from "../theme";

export const Cinema3ProductTriptych: React.FC<{ karaoke: KaraokeLine[] }> = ({ karaoke }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 3 punchy visual switches inside 349 frames (~11.6s):
  // 0..124: Style 1 — POP YELLOW (爆款黄抓眼球)
  // 124..224: Style 2 — STEALTH BLACK LUXURY (旗舰黑拉溢价)
  // 224..end: Style 3 — NEON RED MOOD + 3-WAY STRIP (霓虹氛围打情绪)
  const beat2 = 124;
  const beat3 = 224;

  const s1In = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 190 } });
  const s2In = spring({ frame: frame - beat2, fps, config: { damping: 12, stiffness: 190 } });
  const s3In = spring({ frame: frame - beat3, fps, config: { damping: 12, stiffness: 190 } });

  const isStyle1 = frame < beat2;
  const isStyle2 = frame >= beat2 && frame < beat3;
  const isStyle3 = frame >= beat3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090B0E", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Camera shutter SFX on every aesthetic switch! */}
      <Sequence from={beat2 - 1} durationInFrames={16}>
        <Audio src={staticFile("audio_cinema/sfx_shutter.wav")} volume={0.68} />
      </Sequence>
      <Sequence from={beat3 - 1} durationInFrames={16}>
        <Audio src={staticFile("audio_cinema/sfx_shutter.wav")} volume={0.68} />
      </Sequence>

      {/* === STYLE 1: HIGH-SATURATION POP YELLOW AD === */}
      {isStyle1 && (
        <AbsoluteFill style={{ backgroundColor: "#FFD400" }}>
          <HandheldCam intensity={10} baseScale={1.08} zoomPerFrame={0.0012}>
            <Img
              src={staticFile("media/prod_pop.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "62% center" }}
            />
          </HandheldCam>
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(255,212,0,0.45) 0%, transparent 35%, rgba(16,18,22,0.82) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 190,
              left: 64,
              right: 64,
              transform: `translateY(${(1 - s1In) * -32}px)`,
              opacity: Math.min(1, s1In),
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "12px 26px",
                backgroundColor: "#111318",
                color: "#FFE033",
                fontFamily: MONO_FONT,
                fontSize: 26,
                fontWeight: 900,
                letterSpacing: 2,
              }}
            >
              <Flame size={26} /> STYLE 01 · 爆款黄抓眼球
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 88,
                fontWeight: 900,
                color: "#111318",
                lineHeight: 1.06,
                letterSpacing: -2,
              }}
            >
              同一只耳机
              <br />3 种广告质感
            </div>
          </div>
          {/* Floating price tag sticker */}
          <div
            style={{
              position: "absolute",
              right: 68,
              top: 1020,
              padding: "20px 34px",
              borderRadius: 24,
              backgroundColor: "#111318",
              color: "#FFE033",
              border: "3px solid #FFFFFF",
              boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
              transform: `rotate(-4deg) scale(${0.8 + s1In * 0.2})`,
            }}
          >
            <div style={{ fontSize: 22, color: "#FFFFFF", fontFamily: MONO_FONT }}>HOOK A · 高点击色</div>
            <div style={{ fontSize: 54, fontWeight: 900 }}>¥199 抢爆款</div>
          </div>
        </AbsoluteFill>
      )}

      {/* === STYLE 2: LUXURY STEALTH BLACK GALLERY === */}
      {isStyle2 && (
        <AbsoluteFill style={{ backgroundColor: "#08090B" }}>
          <HandheldCam intensity={8} baseScale={1.04} zoomPerFrame={0.0014}>
            <Img
              src={staticFile("media/prod_studio.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 42%" }}
            />
          </HandheldCam>
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(8,9,11,0.75) 0%, transparent 45%, rgba(8,9,11,0.90) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 200,
              left: 68,
              right: 68,
              textAlign: "center",
              transform: `translateY(${(1 - s2In) * 30}px)`,
              opacity: Math.min(1, s2In),
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 26px",
                borderRadius: 999,
                border: "1.5px solid rgba(255,255,255,0.42)",
                color: "#E8E2D6",
                fontFamily: MONO_FONT,
                fontSize: 24,
                letterSpacing: 3,
              }}
            >
              <Crown size={22} /> STYLE 02 · 旗舰黑拉溢价
            </div>
            <div
              style={{
                marginTop: 28,
                fontSize: 80,
                fontWeight: 300,
                color: "#F8F6F0",
                letterSpacing: 8,
              }}
            >
              静谧 · 旗舰质感
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 430,
              left: 96,
              right: 96,
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(255,255,255,0.28)",
              paddingTop: 22,
              fontFamily: MONO_FONT,
              fontSize: 24,
              color: "#C8C2B8",
              opacity: Math.min(1, s2In),
            }}
          >
            <span>-45dB ANC</span>
            <span>60H BATTERY</span>
            <span>TITANIUM</span>
          </div>
        </AbsoluteFill>
      )}

      {/* === STYLE 3: NEON MOOD + 3-STYLE TRIPTYCH PROOF === */}
      {isStyle3 && (
        <AbsoluteFill style={{ backgroundColor: "#140608" }}>
          <HandheldCam intensity={10} baseScale={1.08} zoomPerFrame={0.0012}>
            <Img
              src={staticFile("media/minimal_desk.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.12) brightness(0.74)" }}
            />
          </HandheldCam>
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(16,4,6,0.78) 0%, rgba(16,4,6,0.28) 45%, rgba(10,4,6,0.92) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 195,
              left: 64,
              right: 64,
              transform: `translateY(${(1 - s3In) * 28}px)`,
              opacity: Math.min(1, s3In),
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "12px 26px",
                borderRadius: 999,
                backgroundColor: "rgba(255, 75, 43, 0.25)",
                border: "1.5px solid #FF5C38",
                color: "#FF8466",
                fontFamily: MONO_FONT,
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: 2,
              }}
            >
              <Zap size={22} /> STYLE 03 · 霓虹氛围打情绪
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 74,
                fontWeight: 900,
                color: "#FFFFFF",
                lineHeight: 1.15,
              }}
            >
              一份配置 · 三套风格
              <br />
              <span style={{ color: "#FFE033" }}>同步赛马测转化</span>
            </div>
          </div>

          {/* Floating 3-thumbnail proof strip */}
          <div
            style={{
              position: "absolute",
              bottom: 430,
              left: 64,
              right: 64,
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 18,
              transform: `translateY(${(1 - s3In) * 40}px)`,
              opacity: Math.min(1, s3In),
            }}
          >
            {[
              { img: "media/prod_pop.jpg", tag: "爆款黄", border: "#FFE033" },
              { img: "media/prod_studio.jpg", tag: "旗舰黑", border: "#FFFFFF" },
              { img: "media/minimal_desk.jpg", tag: "霓虹红", border: "#FF5C38" },
            ].map((item) => (
              <div
                key={item.tag}
                style={{
                  borderRadius: 20,
                  overflow: "hidden",
                  border: `2.5px solid ${item.border}`,
                  backgroundColor: "#0B0D12",
                  boxShadow: "0 16px 36px rgba(0,0,0,0.5)",
                }}
              >
                <Img src={staticFile(item.img)} style={{ width: "100%", height: 220, objectFit: "cover" }} />
                <div
                  style={{
                    padding: "10px 0",
                    textAlign: "center",
                    fontSize: 24,
                    fontWeight: 800,
                    color: item.border,
                  }}
                >
                  {item.tag}
                </div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      <ShutterFlash atFrame={beat2} />
      <ShutterFlash atFrame={beat3} />
      <FilmOverlay mode={isStyle1 ? "paper" : "dark"} sceneLabel="SCENE 03 / 3 STYLES" />
      <KaraokeCaption lines={karaoke} mode="dark" />
    </AbsoluteFill>
  );
};
