/**
 * Offline-first Bodymovin / Lottie 5.7 vector animation assets for `@remotion/lottie`.
 * Zero external CDN dependencies, 100% deterministic frame sync with Remotion.
 */
import type { LottieAnimationData } from "@remotion/lottie";

function hexToRgba01(hex: string): [number, number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b, 1];
}

/**
 * 4-point twinkling star + starburst rays (loopable 45f @ 30fps).
 */
export function makeSparkleLottie(colorHex = "#FFE033"): LottieAnimationData {
  const c = hexToRgba01(colorHex);
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 45,
    w: 200,
    h: 200,
    nm: "SparkleBurst",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: "StarMain",
        sr: 1,
        ks: {
          o: {
            a: 1,
            k: [
              { t: 0, s: [0], e: [100], o: { x: [0.2], y: [1] }, i: { x: [0.8], y: [1] } },
              { t: 10, s: [100], e: [100], o: { x: [0.5], y: [0.5] }, i: { x: [0.5], y: [0.5] } },
              { t: 36, s: [100], e: [0], o: { x: [0.4], y: [0] }, i: { x: [1], y: [1] } },
              { t: 45, s: [0] },
            ],
          },
          r: {
            a: 1,
            k: [
              { t: 0, s: [-25], e: [20], o: { x: [0.16], y: [1] }, i: { x: [0.3], y: [1] } },
              { t: 45, s: [20] },
            ],
          },
          p: { a: 0, k: [100, 100, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [10, 10, 100], e: [118, 118, 100], o: { x: [0.16], y: [1] }, i: { x: [0.3], y: [1] } },
              { t: 16, s: [118, 118, 100], e: [92, 92, 100], o: { x: [0.4], y: [0] }, i: { x: [0.6], y: [1] } },
              { t: 34, s: [92, 92, 100], e: [105, 105, 100], o: { x: [0.4], y: [0] }, i: { x: [0.6], y: [1] } },
              { t: 45, s: [105, 105, 100] },
            ],
          },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            nm: "StarGroup",
            it: [
              {
                ty: "sr",
                sy: 1,
                d: 1,
                pt: { a: 0, k: 4 },
                p: { a: 0, k: [0, 0] },
                r: { a: 0, k: 0 },
                ir: { a: 0, k: 16 },
                is: { a: 0, k: 0 },
                or: { a: 0, k: 66 },
                os: { a: 0, k: 0 },
                nm: "StarPath",
              },
              {
                ty: "fl",
                c: { a: 0, k: c },
                o: { a: 0, k: 100 },
                r: 1,
                nm: "Fill",
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
          },
        ],
        ip: 0,
        op: 45,
        st: 0,
        bm: 0,
      },
      {
        ddd: 0,
        ind: 2,
        ty: 4,
        nm: "MiniStar",
        sr: 1,
        ks: {
          o: {
            a: 1,
            k: [
              { t: 6, s: [0], e: [95], o: { x: [0.2], y: [1] }, i: { x: [0.8], y: [1] } },
              { t: 18, s: [95], e: [0], o: { x: [0.4], y: [0] }, i: { x: [1], y: [1] } },
              { t: 42, s: [0] },
            ],
          },
          r: { a: 0, k: 15 },
          p: { a: 0, k: [152, 52, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 6, s: [0, 0, 100], e: [100, 100, 100], o: { x: [0.2], y: [1] }, i: { x: [0.4], y: [1] } },
              { t: 22, s: [100, 100, 100] },
            ],
          },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            nm: "MiniStarGroup",
            it: [
              {
                ty: "sr",
                sy: 1,
                d: 1,
                pt: { a: 0, k: 4 },
                p: { a: 0, k: [0, 0] },
                r: { a: 0, k: 0 },
                ir: { a: 0, k: 6 },
                is: { a: 0, k: 0 },
                or: { a: 0, k: 26 },
                os: { a: 0, k: 0 },
                nm: "MiniStarPath",
              },
              {
                ty: "fl",
                c: { a: 0, k: c },
                o: { a: 0, k: 100 },
                r: 1,
                nm: "Fill",
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
          },
        ],
        ip: 0,
        op: 45,
        st: 0,
        bm: 0,
      },
    ],
  } as unknown as LottieAnimationData;
}

/**
 * Expanding shockwave radar rings (great for FastCut beat hits & CTA badges).
 */
export function makeShockwaveLottie(colorHex = "#FF3B30"): LottieAnimationData {
  const c = hexToRgba01(colorHex);
  const makeRingLayer = (ind: number, delay: number) => ({
    ddd: 0,
    ind,
    ty: 4,
    nm: `Ring${ind}`,
    sr: 1,
    ks: {
      o: {
        a: 1,
        k: [
          { t: delay, s: [95], e: [0], o: { x: [0.2], y: [0.8] }, i: { x: [0.8], y: [1] } },
          { t: delay + 26, s: [0] },
        ],
      },
      r: { a: 0, k: 0 },
      p: { a: 0, k: [120, 120, 0] },
      a: { a: 0, k: [0, 0, 0] },
      s: {
        a: 1,
        k: [
          { t: delay, s: [24, 24, 100], e: [135, 135, 100], o: { x: [0.12], y: [0.9] }, i: { x: [0.3], y: [1] } },
          { t: delay + 26, s: [135, 135, 100] },
        ],
      },
    },
    ao: 0,
    shapes: [
      {
        ty: "gr",
        nm: "RingGroup",
        it: [
          { ty: "el", d: 1, p: { a: 0, k: [0, 0] }, s: { a: 0, k: [150, 150] }, nm: "Ellipse" },
          {
            ty: "st",
            c: { a: 0, k: c },
            o: { a: 0, k: 100 },
            w: { a: 0, k: 10 },
            lc: 2,
            lj: 2,
            nm: "Stroke",
          },
          {
            ty: "tr",
            p: { a: 0, k: [0, 0] },
            a: { a: 0, k: [0, 0] },
            s: { a: 0, k: [100, 100] },
            r: { a: 0, k: 0 },
            o: { a: 0, k: 100 },
          },
        ],
      },
    ],
    ip: 0,
    op: 40,
    st: 0,
    bm: 0,
  });

  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 40,
    w: 240,
    h: 240,
    nm: "ShockwavePulse",
    ddd: 0,
    assets: [],
    layers: [makeRingLayer(1, 0), makeRingLayer(2, 10)],
  } as unknown as LottieAnimationData;
}

/**
 * Animated drawn ring + check mark badge (for UGC verified/trust accents).
 */
export function makeCheckBadgeLottie(
  ringHex = "#22C55E",
  checkHex = "#FFFFFF"
): LottieAnimationData {
  const ringC = hexToRgba01(ringHex);
  const checkC = hexToRgba01(checkHex);

  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 60,
    w: 200,
    h: 200,
    nm: "CheckBadge",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: "CheckStroke",
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [100, 100, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            nm: "CheckGroup",
            it: [
              {
                ty: "sh",
                d: 1,
                ks: {
                  a: 0,
                  k: {
                    i: [
                      [0, 0],
                      [0, 0],
                      [0, 0],
                    ],
                    o: [
                      [0, 0],
                      [0, 0],
                      [0, 0],
                    ],
                    v: [
                      [-32, 2],
                      [-8, 26],
                      [36, -24],
                    ],
                    c: false,
                  },
                },
                nm: "CheckPath",
              },
              {
                ty: "tm",
                s: { a: 0, k: 0 },
                e: {
                  a: 1,
                  k: [
                    { t: 10, s: [0], e: [100], o: { x: [0.16], y: [1] }, i: { x: [0.3], y: [1] } },
                    { t: 24, s: [100] },
                  ],
                },
                o: { a: 0, k: 0 },
                m: 1,
                nm: "Trim",
              },
              {
                ty: "st",
                c: { a: 0, k: checkC },
                o: { a: 0, k: 100 },
                w: { a: 0, k: 14 },
                lc: 2,
                lj: 2,
                nm: "Stroke",
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
        bm: 0,
      },
      {
        ddd: 0,
        ind: 2,
        ty: 4,
        nm: "BgCircle",
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [100, 100, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [0, 0, 100], e: [112, 112, 100], o: { x: [0.16], y: [1] }, i: { x: [0.3], y: [1] } },
              { t: 12, s: [112, 112, 100], e: [100, 100, 100], o: { x: [0.4], y: [0] }, i: { x: [0.6], y: [1] } },
              { t: 18, s: [100, 100, 100] },
            ],
          },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            nm: "CircleGroup",
            it: [
              { ty: "el", d: 1, p: { a: 0, k: [0, 0] }, s: { a: 0, k: [152, 152] }, nm: "Circle" },
              { ty: "fl", c: { a: 0, k: ringC }, o: { a: 0, k: 100 }, r: 1, nm: "Fill" },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
        bm: 0,
      },
    ],
  } as unknown as LottieAnimationData;
}
