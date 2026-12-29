import React from "react";
import { AbsoluteFill, Audio, Sequence, getInputProps, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import fusionConfigRaw from "../fusion_config.json";
import fusionTimelineRaw from "../fusion_timeline.json";
import {
  BeatTiming,
  CtaActRenderer,
  HookActRenderer,
  ProofActRenderer,
  SpecActRenderer,
} from "./FusionActs";
import { Color3DActRenderer } from "./Fusion3DAct";
import {
  DEFAULT_FUSION_RECIPE,
  FUSION_ACCENTS,
  FusionDirectorRecipe,
} from "./fusionTypes";

const cfg = fusionConfigRaw as any;
const timeline = fusionTimelineRaw as {
  fps: number;
  width: number;
  height: number;
  transitionFrames: number;
  totalFrames: number;
  bgmFile: string;
  beats: BeatTiming[];
};

function pickTransition(pack: FusionDirectorRecipe["transitionPack"], idx: number): any {
  if (pack === "dynamic_flip") {
    const arr = [
      flip({ direction: "from-right" }),
      slide({ direction: "from-bottom" }),
      flip({ direction: "from-left" }),
      fade(),
    ];
    return arr[idx % arr.length];
  }
  if (pack === "clock_cinema") {
    const arr = [
      clockWipe({ width: 1080, height: 1920 }),
      wipe({ direction: "from-bottom" }),
      clockWipe({ width: 1080, height: 1920 }),
      fade(),
    ];
    return arr[idx % arr.length];
  }
  const arr = [
    slide({ direction: "from-right" }),
    wipe({ direction: "from-bottom" }),
    wipe({ direction: "from-right" }),
    fade(),
  ];
  return arr[idx % arr.length];
}

export const FusionMasterReel: React.FC = () => {
  const inputProps = (getInputProps() as {
    recipe?: Partial<FusionDirectorRecipe>;
    config?: any;
    timeline?: typeof timeline;
  }) || {};
  const activeCfg = inputProps.config ?? cfg;
  const activeTimeline = inputProps.timeline ?? timeline;
  const accentFromKey = inputProps.recipe?.accentKey
    ? FUSION_ACCENTS[inputProps.recipe.accentKey]
    : undefined;
  const mergedAccent =
    inputProps.recipe?.accent ?? accentFromKey ?? DEFAULT_FUSION_RECIPE.accent;

  const recipe: FusionDirectorRecipe = {
    ...DEFAULT_FUSION_RECIPE,
    ...(inputProps.recipe ?? {}),
    accent: mergedAccent,
  };

  const tf = activeTimeline.transitionFrames;
  // Support 2 narrative orders while keeping each beat's exact matching audio 100% in sync!
  const orderIndices = recipe.arc === "spec_first" ? [0, 2, 1, 3, 4] : [0, 1, 2, 3, 4];

  // Recompute exact effectiveStartFrame per slot so voiceover syncs perfectly even in `spec_first` arc!
  let cursor = 0;
  const scheduled = orderIndices.map((origIdx, slotIdx) => {
    const beat = activeCfg.beats[origIdx];
    const timing = activeTimeline.beats[origIdx];
    const startFrame = cursor;
    cursor += timing.durationInFrames - (slotIdx < orderIndices.length - 1 ? tf : 0);
    return { origIdx, slotIdx, beat, timing, startFrame };
  });

  const renderAct = (origIdx: number, beat: any, timing: BeatTiming) => {
    if (origIdx === 0) return <HookActRenderer cfg={activeCfg} beat={beat} timing={timing} recipe={recipe} />;
    if (origIdx === 1) return <ProofActRenderer cfg={activeCfg} beat={beat} timing={timing} recipe={recipe} />;
    if (origIdx === 2) return <SpecActRenderer cfg={activeCfg} beat={beat} timing={timing} recipe={recipe} />;
    if (origIdx === 3) return <Color3DActRenderer cfg={activeCfg} beat={beat} timing={timing} recipe={recipe} />;
    return <CtaActRenderer cfg={activeCfg} beat={beat} timing={timing} recipe={recipe} />;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: recipe.accent.studioBg }}>
      {activeTimeline.bgmFile ? <Audio src={staticFile(activeTimeline.bgmFile)} volume={0.82} /> : null}
      {scheduled.map((s) => (
        <Sequence key={`${s.beat.id}-${s.slotIdx}`} from={s.startFrame} durationInFrames={s.timing.durationInFrames}>
          {s.timing.audioFile ? <Audio src={staticFile(s.timing.audioFile)} volume={1.0} /> : null}
        </Sequence>
      ))}

      <TransitionSeries>
        {scheduled.map((s, i) => (
          <React.Fragment key={`${s.beat.id}-${s.slotIdx}`}>
            <TransitionSeries.Sequence durationInFrames={s.timing.durationInFrames}>
              {renderAct(s.origIdx, s.beat, s.timing)}
            </TransitionSeries.Sequence>
            {i < scheduled.length - 1 && (
              <TransitionSeries.Transition
                presentation={pickTransition(recipe.transitionPack, i)}
                timing={linearTiming({ durationInFrames: tf })}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
