import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Ruler } from "lucide-react";
import { BeatTiming, FONT_SANS, FONT_SERIF, FusionCaption } from "./FusionActs";
import type { FusionDirectorRecipe } from "./fusionTypes";

function useFourColorTextures(urls: string[]): THREE.Texture[] | null {
  const [textures, setTextures] = useState<THREE.Texture[] | null>(null);
  const [handle] = useState(() => delayRender("Loading 3D color textures"));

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
      .then((res) => {
        if (!cancelled) {
          setTextures(res);
          continueRender(handle);
        }
      })
      .catch((err) => cancelRender(err));
    return () => {
      cancelled = true;
    };
  }, [handle]); // eslint-disable-line react-hooks/exhaustive-deps

  return textures;
}

const RigCamera: React.FC<{ pos: [number, number, number]; lookAt: [number, number, number] }> = ({
  pos,
  lookAt,
}) => {
  const { camera } = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  camera.updateProjectionMatrix();
  return null;
};

/**
 * Act 4: 3 genuinely distinct 3D Color Galleries + Structured Size Guide!
 *   - `carousel_3d`: Rotating 3D 4-color carousel + 2-column size guide cards
 *   - `fan_wall_3d`: Sweeping dolly camera across curved 3D flagship wall + visual height ruler bar
 *   - `runway_strips_3d`: Staggered rising 3D monolith pillars with dramatic angle + bottom size strip
 */
export const Color3DActRenderer: React.FC<{
  cfg: any;
  beat: any;
  timing: BeatTiming;
  recipe: FusionDirectorRecipe;
}> = ({ cfg, beat, timing, recipe }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const accent = recipe.accent;

  /* --- Layout D: Classic High-Res 2x2 4-Color Lookbook Grid + Size Guide (from product_ad_9x16) --- */
  if (recipe.color3dModule === "lookbook_2x2") {
    const enter = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
    const objectPositions = beat.objectPositions || ["center 55%", "center 55%", "center 55%", "center 55%"];
    return (
      <AbsoluteFill style={{ backgroundColor: accent.studioBg, overflow: "hidden" }}>
        <Audio src={staticFile("audio_product/sfx_shutter.wav")} volume={0.62} />

        {/* Header */}
        <div style={{ position: "absolute", top: 102, left: 56, right: 56, opacity: enter }}>
          <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 800, color: accent.primary, letterSpacing: 2 }}>
            {beat.eyebrow}
          </div>
          <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 60, fontWeight: 900, color: "#FAF6F0" }}>
            {beat.title}
          </div>
        </div>

        {/* Crisp 2x2 High-Res 4-Color Lookbook Grid */}
        <div
          style={{
            position: "absolute",
            top: 290,
            left: 56,
            right: 56,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
          }}
        >
          {cfg.colors.map((c: any, ci: number) => {
            const p = spring({
              frame: Math.max(0, frame - 4 - ci * 6),
              fps,
              config: { damping: 15, stiffness: 150 },
            });
            return (
              <div
                key={c.name}
                style={{
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: `2px solid rgba(255,244,225,0.18)`,
                  borderRadius: 22,
                  overflow: "hidden",
                  opacity: p,
                  transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})`,
                }}
              >
                <div style={{ width: "100%", height: 390, overflow: "hidden" }}>
                  <Img
                    src={staticFile(c.image)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: objectPositions[ci] ?? "center 68%",
                      transform: `scale(${interpolate(frame, [0, timing.durationInFrames], [1.0, 1.08])})`,
                    }}
                  />
                </div>
                <div
                  style={{
                    padding: "16px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "rgba(18,14,12,0.92)",
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: "#FAF6F0" }}>
                    {c.name}
                  </span>
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: c.swatch,
                      border: "2.5px solid #FFFFFF",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Classic 2-Column Size Guide right below 2x2 Grid */}
        <div style={{ position: "absolute", top: 1275, left: 56, right: 56, display: "flex", gap: 22, opacity: enter }}>
          {beat.sizeGuide.map((sg: any) => (
            <div
              key={sg.range}
              style={{
                flex: 1,
                backgroundColor: "rgba(255,244,225,0.08)",
                border: `2px solid ${accent.metalHex}`,
                borderRadius: 20,
                padding: "24px 26px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: accent.primary }}>
                <Ruler size={24} color={accent.primary} />
                {sg.range}
              </div>
              <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 30, fontWeight: 800, color: "#FFFFFF" }}>
                {sg.pick}
              </div>
            </div>
          ))}
        </div>

        <FusionCaption timing={timing} frame={frame} mode="studio_gold" accentColor={accent.primary} />
      </AbsoluteFill>
    );
  }

  const urls = useMemo(() => cfg.colors.map((c: any) => staticFile(c.image)), [cfg]);
  const textures = useFourColorTextures(urls);

  const p = Math.min(1, Math.max(0, frame / Math.max(1, timing.durationInFrames)));
  const smoothP = Easing.inOut(Easing.cubic)(p);
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });

  const spinAngle = interpolate(p, [0, 1], [0, Math.PI * 1.75]);
  const activeColorIdx =
    recipe.color3dModule === "carousel_3d"
      ? Math.round(((spinAngle / (Math.PI / 2)) % 4) + 4) % 4
      : Math.min(3, Math.floor(p * 4));

  // Camera position per 3D architecture
  let camPos: [number, number, number] = [0, 0.4, 10.8];
  let camLook: [number, number, number] = [0, -0.35, 0];
  if (recipe.color3dModule === "fan_wall_3d") {
    camPos = [interpolate(smoothP, [0, 1], [-1.7, 1.7]), 0.35, 11.2];
    camLook = [0, -0.3, 0];
  } else if (recipe.color3dModule === "runway_strips_3d") {
    camPos = [interpolate(smoothP, [0, 1], [1.2, -1.2]), 0.7, 10.6];
    camLook = [0, -0.35, 0];
  }

  return (
    <AbsoluteFill style={{ backgroundColor: accent.studioBg, overflow: "hidden" }}>
      <Audio src={staticFile("audio_archetypes/sfx/sfx_shimmer.wav")} volume={0.68} />

      {textures && (
        <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 100 }}>
          <color attach="background" args={[accent.studioBg]} />
          <fog attach="fog" args={[accent.studioBg, 12, 24]} />
          <RigCamera pos={camPos} lookAt={camLook} />

          <ambientLight intensity={0.96} color="#FFF8F0" />
          <directionalLight position={[5, 7, 7]} intensity={1.9} color="#FFEBD2" />
          <directionalLight position={[-6, 3, 5]} intensity={1.05} color="#C9D8FF" />
          <pointLight position={[0, -2.5, 4.5]} intensity={1.15} color={accent.metalHex} />

          {/* Clean background orbital ring */}
          <mesh position={[0, 0.55, -3.4]} rotation={[Math.PI / 2.25, 0.16, frame * 0.015]}>
            <torusGeometry args={[2.25, 0.025, 18, 96]} />
            <meshStandardMaterial color={accent.metalHex} metalness={0.92} roughness={0.18} />
          </mesh>

          {/* 3D Layout A: Rotating 4-Color Carousel */}
          {recipe.color3dModule === "carousel_3d" && (
            <group position={[0, 0.62, 0]}>
              {textures.map((tex, ci) => {
                const theta = (ci * Math.PI) / 2 - spinAngle;
                const x = Math.sin(theta) * 1.56;
                const z = Math.cos(theta) * 1.62;
                const frontness = (Math.cos(theta) + 1) / 2;
                const s = 0.6 + frontness * 0.36;
                return (
                  <group
                    key={ci}
                    position={[x, (frontness - 0.5) * 0.18, z]}
                    rotation={[0, theta * 0.34, 0]}
                    scale={[s, s, s]}
                  >
                    <mesh>
                      <boxGeometry args={[1.64, 2.26, 0.1]} />
                      <meshStandardMaterial color={accent.metalHex} metalness={0.82} roughness={0.22} />
                    </mesh>
                    <mesh position={[0, 0, 0.056]}>
                      <planeGeometry args={[1.52, 2.14]} />
                      <meshStandardMaterial map={tex} roughness={0.34} metalness={0.04} />
                    </mesh>
                    <mesh position={[0, 0, -0.056]} rotation={[0, Math.PI, 0]}>
                      <planeGeometry args={[1.52, 2.14]} />
                      <meshStandardMaterial map={tex} roughness={0.34} metalness={0.04} />
                    </mesh>
                  </group>
                );
              })}
            </group>
          )}

          {/* 3D Layout B: Arched 4-Color Flagship Wall with Dolly Sweep */}
          {recipe.color3dModule === "fan_wall_3d" && (
            <group position={[0, 0.6, 0]}>
              {textures.map((tex, ci) => {
                const offset = ci - 1.5;
                const spread = interpolate(enter, [0, 1], [0.45, 1.05]);
                const isFocus = ci === activeColorIdx;
                const z = -Math.abs(offset) * 0.52 + (isFocus ? 0.55 : 0);
                const s = isFocus ? 0.9 : 0.76;
                return (
                  <group
                    key={ci}
                    position={[offset * spread, isFocus ? 0.16 : 0, z]}
                    rotation={[0.02, -offset * 0.28, 0]}
                    scale={[s, s, s]}
                  >
                    <mesh>
                      <boxGeometry args={[1.52, 2.18, 0.11]} />
                      <meshStandardMaterial color={accent.metalHex} metalness={0.85} roughness={0.2} />
                    </mesh>
                    <mesh position={[0, 0, 0.06]}>
                      <planeGeometry args={[1.4, 2.06]} />
                      <meshStandardMaterial map={tex} roughness={0.32} metalness={0.04} />
                    </mesh>
                  </group>
                );
              })}
            </group>
          )}

          {/* 3D Layout C: Rising Staggered Runway Monoliths */}
          {recipe.color3dModule === "runway_strips_3d" && (
            <group position={[0, 0.55, 0]}>
              {textures.map((tex, ci) => {
                const rise = spring({
                  frame: Math.max(0, frame - ci * 7),
                  fps,
                  config: { damping: 14, stiffness: 110 },
                });
                const offset = ci - 1.5;
                const x = offset * 0.94;
                const y = interpolate(rise, [0, 1], [-2.2, (ci % 2 === 0 ? 0.18 : -0.12)]);
                const z = (ci % 2 === 0 ? 0.35 : -0.35);
                return (
                  <group
                    key={ci}
                    position={[x, y, z]}
                    rotation={[0.04, 0.24 - p * 0.48, 0]}
                  >
                    <mesh>
                      <boxGeometry args={[1.18, 2.52, 0.14]} />
                      <meshStandardMaterial color={accent.metalHex} metalness={0.88} roughness={0.18} />
                    </mesh>
                    <mesh position={[0, 0, 0.075]}>
                      <planeGeometry args={[1.08, 2.4]} />
                      <meshStandardMaterial map={tex} roughness={0.32} metalness={0.04} />
                    </mesh>
                  </group>
                );
              })}
            </group>
          )}
        </ThreeCanvas>
      )}

      {/* Header */}
      <div style={{ position: "absolute", top: 102, left: 56, right: 56, textAlign: "center", opacity: enter }}>
        <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, letterSpacing: 5, color: accent.metalHex }}>
          {beat.eyebrow}
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: "#FAF6F0", letterSpacing: 2 }}>
          {beat.title}
        </div>
      </div>

      {/* Synced 4-color swatch pills */}
      <div style={{ position: "absolute", top: 1175, left: 56, right: 56, display: "flex", justifyContent: "center", gap: 14 }}>
        {cfg.colors.map((c: any, ci: number) => {
          const isFront = ci === activeColorIdx;
          return (
            <div
              key={c.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "12px 18px",
                borderRadius: 99,
                backgroundColor: isFront ? accent.primary : "rgba(255,255,255,0.09)",
                border: isFront ? "2px solid #FFFFFF" : "1.5px solid rgba(255,255,255,0.22)",
                color: isFront ? "#0B0D10" : "#FAF6F0",
                fontFamily: FONT_SANS,
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              <span style={{ width: 17, height: 17, borderRadius: "50%", backgroundColor: c.swatch, border: "2px solid #FFFFFF" }} />
              {c.name}
            </div>
          );
        })}
      </div>

      {/* Structured Size Guide — Visual Height Ruler OR 2-Column Cards! */}
      {recipe.color3dModule === "fan_wall_3d" ? (
        <div
          style={{
            position: "absolute",
            top: 1272,
            left: 56,
            right: 56,
            backgroundColor: "rgba(18,22,30,0.92)",
            border: `2px solid ${accent.metalHex}`,
            borderRadius: 22,
            padding: "24px 30px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_SANS, fontSize: 26, fontWeight: 900, color: accent.primary }}>
              <Ruler size={24} color={accent.primary} />
              {beat.rulerTitle || "尺码对照标尺 · 精准选码"}
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: "rgba(255,255,255,0.72)" }}>
              {beat.rulerSub || "全尺码齐备"}
            </div>
          </div>
          <div style={{ display: "flex", height: 64, borderRadius: 14, overflow: "hidden", border: "2px solid rgba(255,255,255,0.25)" }}>
            <div
              style={{
                flex: 1,
                backgroundColor: accent.primary,
                color: "#0B0D10",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_SANS,
                fontSize: 23,
                fontWeight: 900,
                padding: "0 12px",
                whiteSpace: "nowrap",
              }}
            >
              {beat.rulerLeft || `${beat.sizeGuide[0].range} → ${beat.sizeGuide[0].pick}`}
            </div>
            <div
              style={{
                flex: 1,
                backgroundColor: "rgba(255,255,255,0.14)",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_SANS,
                fontSize: 23,
                fontWeight: 900,
                padding: "0 12px",
                whiteSpace: "nowrap",
              }}
            >
              {beat.rulerRight || `${beat.sizeGuide[1].range} → ${beat.sizeGuide[1].pick}`}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", top: 1275, left: 60, right: 60, display: "flex", gap: 22, opacity: enter }}>
          {beat.sizeGuide.map((sg: any) => (
            <div
              key={sg.range}
              style={{
                flex: 1,
                backgroundColor: "rgba(22,20,18,0.88)",
                border: `2px solid ${accent.metalHex}`,
                borderRadius: 20,
                padding: "24px 26px",
                boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: accent.primary }}>
                <Ruler size={24} color={accent.primary} />
                {sg.range}
              </div>
              <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 30, fontWeight: 800, color: "#FFFFFF" }}>
                {sg.pick}
              </div>
            </div>
          ))}
        </div>
      )}

      <FusionCaption timing={timing} frame={frame} mode="studio_gold" accentColor={accent.primary} />
    </AbsoluteFill>
  );
};
