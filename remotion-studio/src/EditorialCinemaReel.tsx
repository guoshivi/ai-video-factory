import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import cinemaData from "./cinema_timeline.json";
import { CinemaTimelineData } from "./CinemaKit";
import { Cinema1Hook } from "./scenes/Cinema1Hook";
import { Cinema2PaperPain } from "./scenes/Cinema2PaperPain";
import { Cinema3ProductTriptych } from "./scenes/Cinema3ProductTriptych";
import { Cinema4FlywheelVideo } from "./scenes/Cinema4FlywheelVideo";
import { Cinema5StackPaper } from "./scenes/Cinema5StackPaper";
import { Cinema6StudioOutro } from "./scenes/Cinema6StudioOutro";

const data = cinemaData as CinemaTimelineData;
const TF = data.transitionFrames;

export const EditorialCinemaReel: React.FC = () => {
  const [c1, c2, c3, c4, c5, c6] = data.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D" }}>
      {/* REAL Mixkit studio electronic track (pre-mastered + sidechain-ducked to voice) */}
      <Audio src={staticFile("audio_cinema/bgm_real.wav")} volume={0.95} />

      {/* Voiceover + transition whoosh aligned to exact overlapped timeline */}
      {data.scenes.map((sc, i) => (
        <Sequence key={sc.id} from={sc.effectiveStartFrame} durationInFrames={sc.durationInFrames}>
          <Audio src={staticFile(sc.audioFile)} volume={1.0} />
          {i > 0 && <Audio src={staticFile("audio_cinema/sfx_whoosh.wav")} volume={0.46} />}
        </Sequence>
      ))}

      {/* True composited scene transitions via @remotion/transitions */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={c1.durationInFrames}>
          <Cinema1Hook karaoke={c1.karaoke} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: TF })}
        />

        <TransitionSeries.Sequence durationInFrames={c2.durationInFrames}>
          <Cinema2PaperPain karaoke={c2.karaoke} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TF })}
        />

        <TransitionSeries.Sequence durationInFrames={c3.durationInFrames}>
          <Cinema3ProductTriptych karaoke={c3.karaoke} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TF })}
        />

        <TransitionSeries.Sequence durationInFrames={c4.durationInFrames}>
          <Cinema4FlywheelVideo karaoke={c4.karaoke} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-top" })}
          timing={linearTiming({ durationInFrames: TF })}
        />

        <TransitionSeries.Sequence durationInFrames={c5.durationInFrames}>
          <Cinema5StackPaper karaoke={c5.karaoke} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TF })}
        />

        <TransitionSeries.Sequence durationInFrames={c6.durationInFrames}>
          <Cinema6StudioOutro karaoke={c6.karaoke} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
