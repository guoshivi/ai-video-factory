import React from "react";
import { Composition, Still } from "remotion";
import { ShowcaseVideo } from "./ShowcaseVideo";
import { CombineReel } from "./CombineReel";
import { EditorialCinemaReel } from "./EditorialCinemaReel";
import { CoverStill } from "./CoverStill";
import { ProductAdReel } from "./ProductAdReel";
import { ProductCover } from "./ProductCover";
import showcaseData from "./generated_timeline.json";
import reelData from "./reel_timeline.json";
import cinemaData from "./cinema_timeline.json";
import productData from "./product_timeline.json";
import { TimelineData } from "./theme";
import { CinemaTimelineData } from "./CinemaKit";

const showcase = showcaseData as TimelineData;
const reel = reelData as TimelineData;
const cinema = cinemaData as CinemaTimelineData;
const product = productData as CinemaTimelineData;

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
