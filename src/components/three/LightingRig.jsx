export function LightingRig({ mobile }) {
  return (
    <>
      <hemisphereLight args={["#fff1d6", "#65594c", 1.2]} />
      <directionalLight
        color="#ffd8a6"
        intensity={2.35}
        position={[-4.5, 7.5, 5.5]}
        castShadow
        shadow-mapSize-width={mobile ? 1024 : 2048}
        shadow-mapSize-height={mobile ? 1024 : 2048}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-2}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.00035}
      />
      <spotLight
        color="#f26a4f"
        intensity={24}
        distance={12}
        angle={0.42}
        penumbra={0.78}
        position={[4.5, 5.5, 1.8]}
        target-position={[0, 1.15, -0.2]}
      />
      <pointLight color="#96b9ad" intensity={5.5} distance={7} position={[-4.4, 2.8, -2.5]} />
    </>
  );
}
