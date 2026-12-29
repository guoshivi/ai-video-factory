import React from "react";
import { Composition, Still } from "remotion";
import { ShowcaseVideo } from "./ShowcaseVideo";
import { CombineReel } from "./CombineReel";
import { EditorialCinemaReel } from "./EditorialCinemaReel";
import { CoverStill } from "./CoverStill";
import { ProductAdReel } from "./ProductAdReel";
import { ProductCover } from "./ProductCover";
import { FastCutAd } from "./archetypes/FastCutAd";
import { NativeUGCReel } from "./archetypes/NativeUGCReel";
import { Showcase3DReel } from "./archetypes/Showcase3DReel";
import { FusionMasterReel } from "./archetypes/FusionMasterReel";
import { AgentFlowReel } from "./agent-ui/AgentFlowReel";
import {
  DEFAULT_SENTENCE_COVER_PROPS,
  DEFAULT_SENTENCE_REEL_PROPS,
  SentenceCover3x4,
  SentenceReel,
  SentenceReelProps,
} from "./SentenceReel";
import showcaseData from "./generated_timeline.json";
import reelData from "./reel_timeline.json";
import cinemaData from "./cinema_timeline.json";
import productData from "./product_timeline.json";
import archTimelineRaw from "./archetypes_timeline.json";
import fusionTimelineRaw from "./fusion_timeline.json";
import { TimelineData } from "./theme";
import { CinemaTimelineData } from "./CinemaKit";

const showcase = showcaseData as TimelineData;
const reel = reelData as TimelineData;
const cinema = cinemaData as CinemaTimelineData;
const product = productData as CinemaTimelineData;
const archTimeline = archTimelineRaw as any;
const fusionTimeline = fusionTimelineRaw as any;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SentenceReel"
        component={SentenceReel as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_SENTENCE_REEL_PROPS as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const p = props as unknown as SentenceReelProps;
          const beats = Array.isArray(p.beats) && p.beats.length ? p.beats : DEFAULT_SENTENCE_REEL_PROPS.beats;
          const tf = Math.max(0, Math.min(18, Number(p.transitionFrames ?? 8)));
          let total = 0;
          beats.forEach((b, i) => {
            const dur = Math.max(1, Number(b.durationInFrames || 90));
            const overlap = i < beats.length - 1 ? Math.min(tf, Math.max(0, Math.floor(dur / 3))) : 0;
            total += dur - overlap;
          });
          return {
            durationInFrames: Math.max(1, total),
            fps: Number(p.fps || 30),
            width: Number(p.width || 1080),
            height: Number(p.height || 1920),
          };
        }}
      />
      <Still
        id="SentenceCover3x4"
        component={SentenceCover3x4 as unknown as React.FC<Record<string, unknown>>}
        width={1242}
        height={1660}
        defaultProps={DEFAULT_SENTENCE_COVER_PROPS as unknown as Record<string, unknown>}
      />
      <Composition
        id="AgentFlowReel"
        component={AgentFlowReel}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FusionMasterReel"
        component={FusionMasterReel}
        durationInFrames={fusionTimeline.totalFrames}
        fps={fusionTimeline.fps}
        width={fusionTimeline.width}
        height={fusionTimeline.height}
        calculateMetadata={({ props }) => {
          const tl = (props as any)?.timeline ?? fusionTimeline;
          return {
            durationInFrames: Math.max(1, Number(tl.totalFrames || fusionTimeline.totalFrames)),
            fps: Number(tl.fps || fusionTimeline.fps),
            width: Number(tl.width || fusionTimeline.width),
            height: Number(tl.height || fusionTimeline.height),
          };
        }}
      />
      <Composition
        id="FastCutAd"
        component={FastCutAd}
        durationInFrames={archTimeline.fast_cut.totalFrames}
        fps={archTimeline.fast_cut.fps}
        width={archTimeline.fast_cut.width}
        height={archTimeline.fast_cut.height}
      />
      <Composition
        id="NativeUGCReel"
        component={NativeUGCReel}
        durationInFrames={archTimeline.native_ugc.totalFrames}
        fps={archTimeline.native_ugc.fps}
        width={archTimeline.native_ugc.width}
        height={archTimeline.native_ugc.height}
      />
      <Composition
        id="Showcase3DReel"
        component={Showcase3DReel}
        durationInFrames={archTimeline.showcase_3d.totalFrames}
        fps={archTimeline.showcase_3d.fps}
        width={archTimeline.showcase_3d.width}
        height={archTimeline.showcase_3d.height}
      />
      <Composition
        id="ProductAdReel"
        component={ProductAdReel}
        durationInFrames={product.totalFrames}
        fps={product.fps}
        width={product.width}
        height={product.height}
      />
      <Still
        id="ProductCover3x4"
        component={ProductCover}
        width={1242}
        height={1660}
      />
      <Composition
        id="EditorialCinemaReel"
        component={EditorialCinemaReel}
        durationInFrames={cinema.totalFrames}
        fps={cinema.fps}
        width={cinema.width}
        height={cinema.height}
      />
      <Still
        id="Cover3x4"
        component={CoverStill}
        width={1242}
        height={1660}
      />
      <Composition
        id="CombineReel"
        component={CombineReel}
        durationInFrames={reel.totalFrames}
        fps={reel.fps}
        width={reel.width}
        height={reel.height}
      />
      <Composition
        id="ShowcaseVideo"
        component={ShowcaseVideo}
        durationInFrames={showcase.totalFrames}
        fps={showcase.fps}
        width={showcase.width}
        height={showcase.height}
      />
    </>
  );
};
