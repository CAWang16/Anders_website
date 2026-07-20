import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const settledStates = new Set(["finalLock", "transitioningIdentity", "switched", "returning"]);

export function CameraRig({ state, reducedMotion }) {
  const { camera, size } = useThree();
  const current = useRef(new THREE.Vector3(0, 2.08, 7.2));
  const lookAt = useRef(new THREE.Vector3(0, 1.22, -0.75));
  const targetPosition = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    camera.near = 0.1;
    camera.far = 80;
    camera.updateProjectionMatrix();
  }, [camera]);

  useFrame(({ clock }, delta) => {
    const portrait = size.width / Math.max(size.height, 1) < 0.8;
    const compact = size.width < 760;
    const settled = settledStates.has(state);
    const travel = state === "walking" ? 0.25 : state === "groove" ? 0.55 : state === "dancing" ? 1 : settled ? 1 : 0;
    const lateral = !reducedMotion && state === "dancing" ? Math.sin(clock.elapsedTime * 0.38) * 0.16 : 0;

    targetPosition.set(
      lateral,
      portrait ? 2.15 : 2.08,
      portrait ? 8.7 + travel * 0.5 : compact ? 7.9 + travel * 0.35 : 7.2 + travel * 0.3,
    );
    targetLook.set(0, portrait ? 1.18 : 1.22, -0.75 + travel * 0.35);

    const ease = 1 - Math.exp(-delta * (settled ? 5.8 : 2.2));
    current.current.lerp(targetPosition, ease);
    lookAt.current.lerp(targetLook, ease);
    camera.position.copy(current.current);
    camera.fov = THREE.MathUtils.lerp(camera.fov, portrait ? 45 : 40, ease);
    camera.updateProjectionMatrix();
    camera.lookAt(lookAt.current);
  });

  return null;
}
