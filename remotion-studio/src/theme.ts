export const COLORS = {
  bg: "#07090D",
  surface: "rgba(18, 22, 31, 0.86)",
  surfaceStrong: "rgba(22, 27, 38, 0.94)",
  border: "rgba(255, 255, 255, 0.11)",
  borderBright: "rgba(255, 255, 255, 0.22)",
  text: "#F6F3EC",
  muted: "#9BA6B8",
  dim: "#687387",
  coral: "#FF6B4A",
  coralGlow: "rgba(255, 107, 74, 0.35)",
  sky: "#38BDF8",
  skyGlow: "rgba(56, 189, 248, 0.32)",
  emerald: "#34D399",
  emeraldGlow: "rgba(52, 211, 153, 0.32)",
  amber: "#FBBF24",
  violet: "#A78BFA",
};

export const FONT_FAMILY =
  '"PingFang SC", "Hiragino Sans GB", "SF Pro Display", "Helvetica Neue", Arial, sans-serif';

export const MONO_FONT =
  '"SF Mono", "Menlo", "Monaco", Consolas, monospace';

export interface CaptionCue {
  text: string;
  startFrame: number;
  durationInFrames: number;
}

export interface SceneMeta {
  id: string;
  audioFile: string;
  engine: string;
  startSec: number;
  voiceDurSec: number;
  durationSec: number;
  startFrame: number;
  durationInFrames: number;
  captions: CaptionCue[];
  levels: number[];
}

export interface TimelineData {
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalSec: number;
  scenes: SceneMeta[];
}
