import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

const CLIP_BY_STATE = {
  idle: "Idle",
  walking: "WalkIn",
  groove: "EntranceGroove",
  dancing: "LockingDance",
  finalLock: "FinalLock",
  transitioningIdentity: "IdentitySwitch",
  switched: "FinalLock",
  returning: "ReturnToIdle",
};

export function CharacterModel({
  state,
  identity,
  reducedMotion,
  onReady,
  onAnimationFinished,
}) {
  const { scene, animations } = useGLTF("/models/anders-locking-character.glb");
  const character = useMemo(() => {
    const cloned = cloneSkeleton(scene);
    cloned.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
        object.frustumCulled = false;
        if (object.material) object.material = object.material.clone();
      }
    });
    return cloned;
  }, [scene]);
  const mixer = useMemo(() => new THREE.AnimationMixer(character), [character]);
  const actions = useMemo(
    () => Object.fromEntries(animations.map((animation) => [animation.name, mixer.clipAction(animation)])),
    [animations, mixer],
  );
  const activeAction = useRef(null);
  const stateRef = useRef(state);
  const paused = useRef(false);
  const shirtMaterials = useRef([]);
  const capMeshes = useRef([]);
  const offWhite = useMemo(() => new THREE.Color("#f4efe4"), []);
  const switchedShirt = useMemo(() => new THREE.Color("#c5543f"), []);

  useEffect(() => {
    const shirts = [];
    const caps = [];
    character.traverse((object) => {
      if (object.name === "Shirt" && object.material) shirts.push(object.material);
      if (object.name.includes("NewsboyCap")) {
        caps.push(object);
        object.visible = false;
        if (object.material) {
          object.material.transparent = true;
          object.material.opacity = 0;
        }
      }
    });
    shirtMaterials.current = shirts;
    capMeshes.current = caps;
    onReady?.({ clips: animations.map(({ name, duration }) => ({ name, duration })) });
  }, [animations, character, onReady]);

  useEffect(() => {
    stateRef.current = state;
    const clipName = CLIP_BY_STATE[state];
    const next = actions[clipName];
    if (!next) return;

    const previous = activeAction.current;
    if (previous === next && state !== "switched") return;

    next.enabled = true;
    next.paused = false;
    next.reset();
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
    next.play();

    if (reducedMotion && state === "finalLock") {
      next.time = next.getClip().duration;
      mixer.update(0);
      next.paused = true;
    } else if (previous && previous !== next) {
      previous.crossFadeTo(next, state === "finalLock" ? 0.22 : 0.38, false);
    } else {
      next.fadeIn(0.25);
    }

    activeAction.current = next;
  }, [actions, mixer, reducedMotion, state]);

  useEffect(() => {
    const handleFinished = (event) => {
      if (event.action !== activeAction.current) return;
      onAnimationFinished?.(stateRef.current);
    };
    mixer.addEventListener("finished", handleFinished);
    return () => mixer.removeEventListener("finished", handleFinished);
  }, [mixer, onAnimationFinished]);

  useEffect(() => {
    const updateVisibility = () => {
      paused.current = document.hidden;
    };
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(character);
    },
    [character, mixer],
  );

  useFrame((_, delta) => {
    if (!paused.current) mixer.update(Math.min(delta, 0.05));

    const colorTarget = identity ? switchedShirt : offWhite;
    for (const material of shirtMaterials.current) {
      material.color.lerp(colorTarget, 1 - Math.exp(-delta * 4.5));
    }

    for (const object of capMeshes.current) {
      const targetOpacity = identity ? 1 : 0;
      const material = object.material;
      if (!material) continue;
      if (identity) object.visible = true;
      material.opacity = THREE.MathUtils.lerp(
        material.opacity,
        targetOpacity,
        1 - Math.exp(-delta * 7),
      );
      if (!identity && material.opacity < 0.015) object.visible = false;
    }
  });

  return <primitive object={character} position={[0, 0.13, 0]} dispose={null} />;
}

useGLTF.preload("/models/anders-locking-character.glb");
