import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Lottie } from "@remotion/lottie";
import { makeSparkleLottie } from "../lottie/stickers";
import archConfigRaw from "../archetypes_config.json";
import archTimelineRaw from "../archetypes_timeline.json";

const FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Helvetica Neue", sans-serif';
const FONT_SERIF =
  '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';

interface KaraokeWord {
  word: string;
  startFrame: number;
  endFrame: number;
}
interface KaraokeLine {
  text: string;
  startFrame: number;
  endFrame: number;
  words: KaraokeWord[];
}
interface BeatTiming {
  id: string;
  audioFile: string;
  effectiveStartFrame: number;
  voiceDurSec: number;
  durationSec: number;
  durationInFrames: number;
  karaoke: KaraokeLine[];
}

const cfg = archConfigRaw as any;
const d3Cfg = cfg.archetypes.showcase_3d;
const d3Timeline = (archTimelineRaw as any).showcase_3d as {
  fps: number;
  width: number;
  height: number;
  transitionFrames: number;
  totalFrames: number;
  bgmFile: string;
  beats: BeatTiming[];
};

const SPARKLE_GOLD = makeSparkleLottie("#E5C799");

/**
 * Deterministic Three.js texture loader wrapped in Remotion delayRender/continueRender.
 * Follows official `remotion-dev/skills` 3d.md: zero `useFrame()`, 100% frame-driven.
 */
function useLoadedTextures(urls: string[]): THREE.Texture[] | null {
  const [textures, setTextures] = useState<THREE.Texture[] | null>(null);
  const [handle] = useState(() => delayRender("Loading 3D product textures"));

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let cancelled = false;
    Promise.all(
      urls.map(
        (u) =>
          new Promise<THREE.Texture>((resolve, reject) => {
            loader.load(
              u,
              (tex) => {
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.anisotropy = 8;
                resolve(tex);
              },
              undefined,
              (err) => reject(err)
            );
          })
      )
    )
      .then((loaded) => {
        if (!cancelled) {
          setTextures(loaded);
          continueRender(handle);
        }
      })
      .catch((err) => {
        cancelRender(err);
      });
    return () => {
      cancelled = true;
    };
  }, [handle]); // eslint-disable-line react-hooks/exhaustive-deps

  return textures;
}

/**
 * A luxury 3D metallic-bezel product display slab with real depth & bevel glow.
 */
const ProductSlab3D: React.FC<{
  texture: THREE.Texture;
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  width?: number;
  height?: number;
}> = ({ texture, position, rotation, scale = 1, width = 2.05, height = 2.85 }) => {
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Brushed champagne metallic outer chassis */}
      <mesh>
        <boxGeometry args={[width + 0.12, height + 0.12, 0.11]} />
        <meshStandardMaterial color="#C8A97E" metalness={0.78} roughness={0.26} />
      </mesh>
      {/* Dark inner backing */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[width + 0.04, height + 0.04, 0.12]} />
        <meshStandardMaterial color="#161412" metalness={0.35} roughness={0.6} />
      </mesh>
      {/* Front high-res product photo plane */}
      <mesh position={[0, 0, 0.062]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.35} metalness={0.04} />
      </mesh>
      {/* Back high-res product photo plane (clean when orbiting 360°) */}
      <mesh position={[0, 0, -0.062]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.35} metalness={0.04} />
      </mesh>
    </group>
  );
};

/**
 * Frame-driven 3D camera rig (no useFrame!).
 */
const CameraRig: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
}> = ({ pos, lookAt }) => {
  const { camera } = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  camera.updateProjectionMatrix();
  return null;
};

/**
 * Full 3D studio scene smoothly transitioning across all 4 narrative beats.
 */
const StudioScene3D: React.FC<{
  textures: THREE.Texture[];
  frame: number;
  fps: number;
  beatIndex: number;
  beatFrame: number;
  beatDur: number;
}> = ({ textures, frame, fps, beatIndex, beatFrame, beatDur }) => {
  // textures: [0]=mocha, [1]=cream, [2]=charcoal, [3]=lightgrey, [4]=fleece, [5]=waist
  const p = Math.min(1, Math.max(0, beatFrame / Math.max(1, beatDur)));
  const smoothP = Easing.inOut(Easing.cubic)(p);
  const enterSpring = spring({
    frame: beatFrame,
    fps,
    config: { damping: 16, stiffness: 90 },
  });

  // Subtle ambient orbital rings floating in 3D studio
  const ringRotX = Math.PI / 2.25 + Math.sin(frame * 0.015) * 0.08;
  const ringRotZ = frame * 0.012;

  // Dynamic camera position per beat — calibrated for 9:16 portrait FOV so 3D slabs breathe cleanly
  let camPos: [number, number, number] = [0, 0.15, 9.6];
  let camTarget: [number, number, number] = [0, 0.05, 0];

  if (beatIndex === 0) {
    // Hero dramatic push-in & arc showing hero slab + flanking depth slabs + golden rings
    const angle = interpolate(smoothP, [0, 1], [-0.46, 0.42]);
    const dist = interpolate(smoothP, [0, 1], [10.4, 8.6]);
    camPos = [Math.sin(angle) * dist, 0.32 - smoothP * 0.16, Math.cos(angle) * dist];
  } else if (beatIndex === 1) {
    // 4-color 3D carousel stage — pull back enough to see the rotating 3D depth arc
    camPos = [0, 0.35, 10.6];
    camTarget = [0, -0.05, 0];
  } else if (beatIndex === 2) {
    // Detail parallax glide across fleece & waist 3D slabs
    camPos = [interpolate(smoothP, [0, 1], [-1.9, 1.9]), 0.22, 9.4];
    camTarget = [0, 0.02, 0];
  } else {
    // Finale symmetrical luxury 4-slab fan wall pull-back
    camPos = [
      0,
      interpolate(smoothP, [0, 1], [-0.2, 0.3]),
      interpolate(smoothP, [0, 1], [9.6, 11.4]),
    ];
    camTarget = [0, 0.1, 0];
  }

  return (
    <>
      <color attach="background" args={["#0D0B0A"]} />
      <fog attach="fog" args={["#0D0B0A", 11, 24]} />
      <CameraRig pos={camPos} lookAt={camTarget} />

      {/* Warm luxury studio 3-point lighting */}
      <ambientLight intensity={0.92} color="#FFF8F0" />
      <directionalLight position={[5, 7, 7]} intensity={1.9} color="#FFEBD2" />
      <directionalLight position={[-6, 3, 5]} intensity={1.05} color="#C9D8FF" />
      <pointLight position={[0, -3.2, 4.5]} intensity={1.2} color="#D8A76E" />

      {/* Glowing golden architectural halo rings orbiting cleanly behind the 3D slabs */}
      <mesh position={[0, 0.05, -3.1]} rotation={[ringRotX, 0.18, ringRotZ]}>
        <torusGeometry args={[2.15, 0.028, 18, 96]} />
        <meshStandardMaterial color="#E5C088" metalness={0.92} roughness={0.16} emissive="#6B4A1E" />
      </mesh>
      <mesh position={[0, 0.18, -3.9]} rotation={[ringRotX - 0.35, -0.22, -ringRotZ * 0.7]}>
        <torusGeometry args={[2.85, 0.018, 18, 96]} />
        <meshStandardMaterial color="#9C7F58" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Subtle architectural floor pedestal */}
      <mesh position={[0, -2.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.2, 64]} />
        <meshStandardMaterial color="#1B1613" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* BEAT 0: Hero orbiting slab + flanking depth ghosts */}
      {beatIndex === 0 && (
        <group position={[0, -0.1, 0]}>
          <ProductSlab3D
            texture={textures[0]}
            position={[0, 0.08 + Math.sin(frame * 0.06) * 0.06, 0.5]}
            rotation={[
              interpolate(enterSpring, [0, 1], [0.28, 0.02]),
              interpolate(p, [0, 1], [-0.36, 0.38]),
              0,
            ]}
            scale={interpolate(enterSpring, [0, 1], [0.78, 0.96])}
            width={1.75}
            height={2.45}
          />
          <ProductSlab3D
            texture={textures[1]}
            position={[-1.55, -0.18, -1.35]}
            rotation={[0.05, 0.55, -0.05]}
            scale={0.72}
            width={1.6}
            height={2.2}
          />
          <ProductSlab3D
            texture={textures[2]}
            position={[1.55, -0.18, -1.35]}
            rotation={[0.05, -0.55, 0.05]}
            scale={0.72}
            width={1.6}
            height={2.2}
          />
        </group>
      )}

      {/* BEAT 1: True 3D 4-Color Rotating Carousel */}
      {beatIndex === 1 && (
        <group position={[0, -0.08, 0]}>
          {[0, 1, 2, 3].map((ci) => {
            const baseAngle = (ci * Math.PI) / 2;
            const spinAngle = interpolate(p, [0, 1], [0, Math.PI * 1.7]);
            const theta = baseAngle - spinAngle;
            const radiusX = 1.58;
            const radiusZ = 1.65;
            const x = Math.sin(theta) * radiusX;
            const z = Math.cos(theta) * radiusZ;
            const frontness = (Math.cos(theta) + 1) / 2;
            const s = 0.62 + frontness * 0.36;
            return (
              <ProductSlab3D
                key={ci}
                texture={textures[ci]}
                position={[x, (frontness - 0.5) * 0.22, z]}
                rotation={[0, theta * 0.35, 0]}
                scale={s}
                width={1.55}
                height={2.2}
              />
            );
          })}
        </group>
      )}

      {/* BEAT 2: Dual 3D Fabric Architecture Inspection (Fleece + Waistband) */}
      {beatIndex === 2 && (
        <group position={[0, -0.08, 0]}>
          <ProductSlab3D
            texture={textures[4]}
            position={[-0.78, 0.2, 0.45]}
            rotation={[0.04, 0.36 - p * 0.22, -0.03]}
            scale={interpolate(enterSpring, [0, 1], [0.76, 0.92])}
            width={1.58}
            height={2.15}
          />
          <ProductSlab3D
            texture={textures[5]}
            position={[0.82, -0.22, -0.45]}
            rotation={[-0.04, -0.36 + p * 0.22, 0.03]}
            scale={interpolate(enterSpring, [0, 1], [0.72, 0.9])}
            width={1.58}
            height={2.15}
          />
        </group>
      )}

      {/* BEAT 3: Finale Luxury 4-Color Fan Wall */}
      {beatIndex === 3 && (
        <group position={[0, -0.05, 0]}>
          {[0, 1, 2, 3].map((ci) => {
            const offset = ci - 1.5;
            const spread = interpolate(enterSpring, [0, 1], [0.35, 0.96]);
            const x = offset * spread;
            const z = -Math.abs(offset) * 0.58;
            const rotY = -offset * 0.32;
            return (
              <ProductSlab3D
                key={ci}
                texture={textures[ci]}
                position={[x, Math.sin(frame * 0.05 + ci) * 0.05, z]}
                rotation={[0.02, rotY, 0]}
                scale={0.78}
                width={1.42}
                height={2.05}
              />
            );
          })}
        </group>
      )}
    </>
  );
};

export const Showcase3DReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const textureUrls = useMemo(
    () => [
      staticFile(cfg.colors[0].image),
      staticFile(cfg.colors[1].image),
      staticFile(cfg.colors[2].image),
      staticFile(cfg.colors[3].image),
      staticFile(cfg.fleeceImage),
      staticFile(cfg.waistImage),
    ],
    []
  );
  const textures = useLoadedTextures(textureUrls);

  // Determine current active beat from timeline effectiveStartFrame
  let beatIndex = 0;
  for (let i = 0; i < d3Timeline.beats.length; i++) {
    if (frame >= d3Timeline.beats[i].effectiveStartFrame) {
      beatIndex = i;
    }
  }
  const beat = d3Cfg.beats[beatIndex];
  const timing = d3Timeline.beats[beatIndex];
  const beatFrame = Math.max(0, frame - timing.effectiveStartFrame);
  const beatDur = timing.durationInFrames;

  const titleEnter = spring({
    frame: beatFrame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const activeLine =
    timing.karaoke.find(
      (l) => beatFrame >= l.startFrame - 2 && beatFrame <= l.endFrame + 8
    ) ?? timing.karaoke[timing.karaoke.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0B0A" }}>
      {/* Mastered BGM + Beat Voiceovers + 3D Shimmer SFX */}
      <Audio src={staticFile(d3Timeline.bgmFile)} volume={0.82} />
      {d3Timeline.beats.map((bt) => (
        <Sequence key={bt.id} from={bt.effectiveStartFrame} durationInFrames={bt.durationInFrames}>
          <Audio src={staticFile(bt.audioFile)} volume={1.0} />
          <Audio src={staticFile("audio_archetypes/sfx/sfx_shimmer.wav")} volume={0.62} />
        </Sequence>
      ))}

      {/* True 3D Three.js Stage (full 1080x1920) */}
      {textures && (
        <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 100 }}>
          <StudioScene3D
            textures={textures}
            frame={frame}
            fps={fps}
            beatIndex={beatIndex}
            beatFrame={beatFrame}
            beatDur={beatDur}
          />
        </ThreeCanvas>
      )}

      {/* Subtle architectural vignette */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(13,11,10,0.68) 0%, rgba(13,11,10,0) 24%, rgba(13,11,10,0) 68%, rgba(13,11,10,0.82) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Minimalist luxury studio header */}
      <div
        style={{
          position: "absolute",
          top: 118,
          left: 64,
          right: 64,
          textAlign: "center",
          opacity: titleEnter,
          transform: `translateY(${interpolate(titleEnter, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: 6,
            color: "#D8B37C",
            textTransform: "uppercase",
          }}
        >
          {beat.eyebrow}
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: FONT_SERIF,
            fontSize: 74,
            fontWeight: 700,
            color: "#FAF6F0",
            letterSpacing: 3,
            textShadow: "0 10px 28px rgba(0,0,0,0.6)",
          }}
        >
          {beat.title}
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: FONT_SANS,
            fontSize: 29,
            fontWeight: 500,
            color: "rgba(250,246,240,0.78)",
            letterSpacing: 1.5,
          }}
        >
          {beat.subtitle}
        </div>
      </div>

      {/* Subtle gold Lottie sparkle on finale */}
      {beatIndex === 3 && (
        <div
          style={{
            position: "absolute",
            right: 84,
            top: 230,
            width: 120,
            height: 120,
            pointerEvents: "none",
          }}
        >
          <Lottie animationData={SPARKLE_GOLD} loop />
        </div>
      )}

      {/* Minimal bottom studio captions */}
      {activeLine && (
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 215,
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          {activeLine.words.map((w, wi) => {
            const isActive =
              beatFrame >= w.startFrame && beatFrame <= w.endFrame + 4;
            return (
              <span
                key={wi}
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 42,
                  fontWeight: 700,
                  color: isActive ? "#E5C799" : "#FAF6F0",
                  textShadow: "0 4px 18px rgba(0,0,0,0.92)",
                  letterSpacing: 1,
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      )}

      {/* Hairline progress bar */}
      <div
        style={{
          position: "absolute",
          bottom: 124,
          left: 140,
          right: 140,
          height: 3,
          backgroundColor: "rgba(216,179,124,0.22)",
          borderRadius: 99,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (frame / d3Timeline.totalFrames) * 100)}%`,
            height: "100%",
            backgroundColor: "#D8B37C",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
