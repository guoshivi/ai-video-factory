import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import timelineData from "./reel_timeline.json";
import { Backdrop, CaptionBar, SceneTransitionWrap, TopHud } from "./components";
import { COLORS, TimelineData } from "./theme";
import { Reel1Hook } from "./scenes/Reel1Hook";
import { Reel2Pain } from "./scenes/Reel2Pain";
import { Reel3Flywheel } from "./scenes/Reel3Flywheel";
import { Reel4Variants } from "./scenes/Reel4Variants";
import { Reel5ROI } from "./scenes/Reel5ROI";
import { Reel6CTA } from "./scenes/Reel6CTA";

const data = timelineData as TimelineData;

const ACCENTS = [
  COLORS.coral,
  COLORS.coral,
  COLORS.sky,
  COLORS.emerald,
  COLORS.emerald,
  COLORS.amber,
];

const SCENE_COMPONENTS = [
  Reel1Hook,
  Reel2Pain,
  Reel3Flywheel,
  Reel4Variants,
  Reel5ROI,
  Reel6CTA,
];

export const CombineReel: React.FC = () => {
  const frame = useCurrentFrame();

  let activeIdx = data.scenes.findIndex(
    (s) => frame >= s.startFrame && frame < s.startFrame + s.durationInFrames
  );
  if (activeIdx < 0) activeIdx = data.scenes.length - 1;
  const activeScene = data.scenes[activeIdx];
  const localFrame = Math.max(0, frame - activeScene.startFrame);
  const progress = Math.min(1, localFrame / Math.max(1, activeScene.durationInFrames));
  const level = activeScene.levels[Math.min(localFrame, activeScene.levels.length - 1)] ?? 0;
  const accent = ACCENTS[activeIdx] ?? COLORS.coral;

  return (
    <AbsoluteFill>
      <Backdrop accent={accent} />

      <Audio src={staticFile("audio_reel/bgm.wav")} volume={0.85} />

      <Sequence from={2} durationInFrames={28}>
        <Audio src={staticFile("audio_reel/sfx_impact.wav")} volume={0.58} />
      </Sequence>

      {data.scenes.map((sc, i) => {
        const Comp = SCENE_COMPONENTS[i] ?? Reel6CTA;
        const scAccent = ACCENTS[i] ?? COLORS.coral;
        return (
          <Sequence key={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames}>
            <Audio src={staticFile(sc.audioFile)} volume={1.0} />
            {i > 0 && <Audio src={staticFile("audio_reel/sfx_whoosh.wav")} volume={0.44} />}
            <SceneTransitionWrap durationInFrames={sc.durationInFrames}>
              <Comp />
              <CaptionBar captions={sc.captions} accent={scAccent} />
            </SceneTransitionWrap>
          </Sequence>
        );
      })}

      <TopHud
        sceneIndex={activeIdx}
        totalScenes={data.scenes.length}
        sceneProgress={progress}
        accent={accent}
        level={level}
      />
    </AbsoluteFill>
  );
};
