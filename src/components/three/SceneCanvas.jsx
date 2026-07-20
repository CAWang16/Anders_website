import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { CameraRig } from "./CameraRig.jsx";
import { CharacterModel } from "./CharacterModel.jsx";
import { ClassroomEnvironment } from "./ClassroomEnvironment.jsx";
import { LightingRig } from "./LightingRig.jsx";

export function SceneCanvas({
  state,
  identity,
  reducedMotion,
  onCharacterReady,
  onAnimationFinished,
}) {
  const [mobile, setMobile] = useState(() => window.innerWidth < 760);

  useEffect(() => {
    const update = () => setMobile(window.innerWidth < 760);
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <Canvas
      className="story-canvas"
      shadows
      dpr={mobile ? [1, 1.35] : [1, 1.8]}
      camera={{ position: [0, 2.08, mobile ? 8.2 : 7.2], fov: mobile ? 45 : 40, near: 0.1, far: 80 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.shadowMap.type = THREE.PCFShadowMap;
      }}
    >
      <color attach="background" args={["#d6c5ad"]} />
      <fog attach="fog" args={["#d6c5ad", 12, 28]} />
      <CameraRig state={state} reducedMotion={reducedMotion} />
      <LightingRig mobile={mobile} />
      <Suspense fallback={null}>
        <ClassroomEnvironment />
        <CharacterModel
          state={state}
          identity={identity}
          reducedMotion={reducedMotion}
          onReady={onCharacterReady}
          onAnimationFinished={onAnimationFinished}
        />
      </Suspense>
    </Canvas>
  );
}
