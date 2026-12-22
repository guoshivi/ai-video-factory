import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import timelineData from "./generated_timeline.json";
import { Backdrop, CaptionBar, SceneTransitionWrap, TopHud } from "./components";
import { COLORS, TimelineData } from "./theme";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Compare } from "./scenes/Scene2Compare";
import { Scene3Pipeline } from "./scenes/Scene3Pipeline";
import { Scene4CostChart } from "./scenes/Scene4CostChart";
import { Scene5CodeToVideo } from "./scenes/Scene5CodeToVideo";
import { Scene6Outro } from "./scenes/Scene6Outro";

const data = timelineData as TimelineData;

const ACCENTS = [
  COLORS.coral,
  COLORS.emerald,
  COLORS.violet,
  COLORS.amber,
  COLORS.sky,
  COLORS.emerald,
];

const SCENE_COMPONENTS = [
  Scene1Hook,
  Scene2Compare,
  Scene3Pipeline,
  Scene4CostChart,
  Scene5CodeToVideo,
  Scene6Outro,
];

export const ShowcaseVideo: React.FC = () => {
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

      {/* Background music bed (pre-ducked around voice) */}
      <Audio src={staticFile("audio/bgm.wav")} volume={0.85} />

      {/* Hook impact SFX at start */}
      <Sequence from={3} durationInFrames={30}>
        <Audio src={staticFile("audio/sfx_impact.wav")} volume={0.55} />
      </Sequence>

      {/* Scenes with voiceover, transition whoosh, and synced captions */}
      {data.scenes.map((sc, i) => {
        const Comp = SCENE_COMPONENTS[i] ?? Scene6Outro;
        const scAccent = ACCENTS[i] ?? COLORS.coral;
        return (
          <Sequence key={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames}>
            <Audio src={staticFile(sc.audioFile)} volume={1.0} />
            {i > 0 && <Audio src={staticFile("audio/sfx_whoosh.wav")} volume={0.42} />}
            <SceneTransitionWrap durationInFrames={sc.durationInFrames}>
              <Comp />
              <CaptionBar captions={sc.captions} accent={scAccent} />
            </SceneTransitionWrap>
          </Sequence>
        );
      })}

      {/* Persistent sleek top HUD + live voice waveform */}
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
