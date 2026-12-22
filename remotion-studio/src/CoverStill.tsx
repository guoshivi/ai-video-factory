import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Sparkles } from "lucide-react";
import { FONT_FAMILY, MONO_FONT } from "./theme";

/** High-CTR 3:4 Cover (1242x1660) for Xiaohongshu / Douyin / Bilibili */
export const CoverStill: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#111318", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Diagonal split: Left pop-yellow vs Right luxury stealth black */}
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 56% 0, 44% 100%, 0 100%)" }}>
        <Img
          src={staticFile("media/prod_pop.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "62% center" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" }}>
        <Img
          src={staticFile("media/prod_studio.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 40%" }}
        />
      </AbsoluteFill>

      {/* Diagonal crisp white separator line */}
      <div
        style={{
          position: "absolute",
          top: -80,
          left: "50%",
          width: 10,
          height: 1900,
          backgroundColor: "#FFFFFF",
          transform: "rotate(5.2deg)",
          boxShadow: "0 0 30px rgba(0,0,0,0.45)",
        }}
      />

      {/* Top & bottom editorial gradient bars for ultra-clear cover readability */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,16,0.78) 0%, transparent 32%, transparent 52%, rgba(10,12,16,0.94) 100%)",
        }}
      />

      {/* Top magazine banner */}
      <div
        style={{
          position: "absolute",
          top: 68,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "14px 28px",
            backgroundColor: "#FFE033",
            color: "#111318",
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: 1,
          }}
        >
          <Sparkles size={28} strokeWidth={2.8} /> 电商 × 开源 AI 实测
        </div>
        <div
          style={{
            padding: "12px 24px",
            backgroundColor: "#E6392E",
            color: "#FFFFFF",
            fontFamily: MONO_FONT,
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          ¥0 订阅
        </div>
      </div>

      {/* Bottom punchy high-CTR cover typography */}
      <div
        style={{
          position: "absolute",
          bottom: 84,
          left: 64,
          right: 64,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "10px 24px",
            backgroundColor: "#FFFFFF",
            color: "#111318",
            fontSize: 34,
            fontWeight: 900,
            marginBottom: 24,
          }}
        >
          别再做暗黑 PPT 了！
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
          1 份卖点
          <br />
          <span style={{ color: "#FFE033" }}>3 种电影广告风</span>
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 34,
            fontWeight: 700,
            color: "#D8E0EC",
            letterSpacing: 1,
          }}
        >
          实拍视频底片 · 真录音棚配乐 · 逐词卡点字幕
        </div>
      </div>
    </AbsoluteFill>
  );
};
