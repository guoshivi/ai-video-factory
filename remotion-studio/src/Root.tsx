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
