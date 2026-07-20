import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const range = (progress, start, end) => clamp((progress - start) / (end - start));
const ease = (value) => value * value * (3 - 2 * value);

function Label({
  text,
  width = 3.4,
  height = 0.8,
  color = "#f6efe3",
  ink = "#242829",
  fontSize = 82,
  fontWeight = 700,
  textureWidth = 1024,
  textureHeight = 256,
  ...props
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = textureWidth;
    canvas.height = textureHeight;
    const context = canvas.getContext("2d");
    context.fillStyle = color;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = ink;
    context.font = `${fontWeight} ${fontSize}px Arial`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvas.width / 2, canvas.height / 2 + 5);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [color, fontSize, fontWeight, ink, text, textureHeight, textureWidth]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh {...props}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

function StoryCharacter({
  position = [0, 0.13, 0],
  rotation = [0, 0, 0],
  scale = 1,
  clip = "Idle",
  clipProgress = 0,
  mode = "student",
}) {
  const { scene, animations } = useGLTF("/models/anders-locking-character.glb");
  const character = useMemo(() => {
    const cloned = cloneSkeleton(scene);
    cloned.traverse((object) => {
      if (!object.isMesh) return;
      object.castShadow = true;
      object.receiveShadow = true;
      object.frustumCulled = false;
      if (object.material) object.material = object.material.clone();
    });
    return cloned;
  }, [scene]);
  const mixer = useMemo(() => new THREE.AnimationMixer(character), [character]);
  const action = useMemo(() => {
    const selected = animations.find((item) => item.name === clip) ?? animations[0];
    mixer.stopAllAction();
    const next = mixer.clipAction(selected);
    next.reset().setLoop(THREE.LoopOnce, 1).play();
    next.paused = true;
    return next;
  }, [animations, clip, mixer]);

  useEffect(() => {
    character.traverse((object) => {
      if (object.name.includes("NewsboyCap")) object.visible = mode === "dancer";
      if (object.name.includes("DanceSleeves") || object.name.includes("DanceLegs")) object.visible = mode === "dancer";
      if (object.name === "Shirt" && object.material) {
        object.visible = mode !== "dancer" && mode !== "graduate";
        object.material.color.set(mode === "dancer" ? "#9e3f31" : mode === "work" ? "#dfddd3" : "#f2eee4");
      }
      if (object.name === "DanceTop") object.visible = mode === "dancer" || mode === "graduate";
      if (object.name === "ShirtDetails") object.visible = mode !== "dancer" && mode !== "graduate";
      if (object.name === "Trousers" && object.material) object.material.color.set(mode === "dancer" ? "#111318" : "#59626c");
      if (object.name === "DanceTop" && object.material) object.material.color.set("#b5232f");
    });
  }, [character, mode]);

  useEffect(() => () => {
    mixer.stopAllAction();
    mixer.uncacheRoot(character);
  }, [character, mixer]);

  useFrame(() => {
    action.time = clamp(clipProgress) * Math.max(0.001, action.getClip().duration - 0.001);
    mixer.update(0);
  });

  return <primitive object={character} position={position} rotation={rotation} scale={scale} dispose={null} />;
}

function MacBook({ progress }) {
  const close = ease(range(progress, 0.025, 0.072));
  const lidAngle = THREE.MathUtils.lerp(0.06, Math.PI / 2, close);
  return (
    <group position={[0, 1.01, -3.45]}>
      <RoundedBox args={[0.88, 0.045, 0.62]} radius={0.035} smoothness={4} castShadow>
        <meshStandardMaterial color="#aeb5b7" metalness={0.72} roughness={0.24} />
      </RoundedBox>
      <mesh position={[0, 0.031, -0.012]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.76, 0.5]} />
        <meshStandardMaterial color="#263031" roughness={0.32} />
      </mesh>
      <group position={[0, 0.035, -0.29]} rotation-x={lidAngle}>
        <RoundedBox args={[0.88, 0.58, 0.035]} radius={0.035} smoothness={4} position={[0, 0.29, 0]} castShadow>
          <meshStandardMaterial color="#aeb5b7" metalness={0.72} roughness={0.22} />
        </RoundedBox>
        <mesh position={[0, 0.29, -0.021]} rotation-y={Math.PI}>
          <circleGeometry args={[0.075, 24]} />
          <meshStandardMaterial color="#e8e8e2" metalness={0.2} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.29, 0.021]}>
          <planeGeometry args={[0.76, 0.46]} />
          <meshStandardMaterial color="#10191d" emissive="#28535b" emissiveIntensity={0.5 * (1 - close)} />
        </mesh>
      </group>
    </group>
  );
}

function CollegeWorld({ progress }) {
  const run = range(progress, 0.12, 0.19);
  const turn = ease(range(progress, 0.068, 0.12));
  const rotationY = Math.PI * (1 - turn);
  const desiredRunZ = THREE.MathUtils.lerp(-2.55, 1.05, run);
  const stageWalk = range(progress, 0.19, 0.27);
  const stageJump = range(progress, 0.27, 0.31);
  const bowing = range(progress, 0.31, 0.38);
  const atComputer = progress < 0.068;
  const turningInPlace = progress >= 0.068 && progress < 0.12;
  const enteringStage = progress >= 0.19 && progress < 0.27;
  const jumping = progress >= 0.27 && progress < 0.31;
  const characterPosition = atComputer
    ? [0, 0.13, -1.85]
    : turningInPlace
      ? [-0.7 * Math.sin(rotationY), 0.13, -2.55 - 0.7 * Math.cos(rotationY)]
      : progress < 0.19
        ? [0, 0.13, desiredRunZ - 0.7]
        : enteringStage
          ? [0, 0.13, 3.85]
          : [0, 0.13, 2.55];
  const characterRotation = atComputer ? [0, Math.PI, 0] : progress < 0.19 ? [0, rotationY, 0] : [0, 0, 0];
  const clip = atComputer ? "Study" : turningInPlace ? "TurnInPlace" : progress < 0.19 ? "CityWalk" : progress < 0.27 ? "WalkIn" : jumping ? "LockingJump" : "Bow";
  const clipProgress = atComputer
    ? range(progress, 0, 0.068)
    : turningInPlace
      ? range(progress, 0.068, 0.12)
      : progress < 0.19
        ? run
        : enteringStage
          ? stageWalk
          : jumping
            ? stageJump
            : bowing;
  const partnersBow = progress >= 0.31;
  const supportPose = stageWalk < 0.44 ? "point" : stageWalk < 0.72 ? "muscle" : "basicLock";
  const supportPoseProgress = supportPose === "point"
    ? range(stageWalk, 0, 0.44)
    : supportPose === "muscle"
      ? range(stageWalk, 0.44, 0.72)
      : range(stageWalk, 0.72, 1);

  return (
    <group visible={progress < 0.405}>
      <group visible={progress < 0.19}>
        <Classroom progress={progress} />
        <MacBook progress={progress} />
      </group>
      <Stage progress={progress} />
      <group visible={progress < 0.382}>
        <StoryCharacter position={characterPosition} rotation={characterRotation} clip={clip} clipProgress={clipProgress} mode={progress >= 0.19 ? "dancer" : "student"} scale={1.04} />
      </group>
      <group visible={progress >= 0.19 && progress < 0.382}>
        {[-2.5, -1.35, 1.35, 2.5].map((x, index) => (
          <StoryCharacter
            key={x}
            position={[x, 0.13, 1.15 + (index % 2) * 0.42]}
            rotation={[0, index % 2 ? -0.08 : 0.08, 0]}
            scale={0.88}
            clip={partnersBow
              ? "Bow"
              : jumping
                ? "LockingJump"
                : enteringStage
                  ? supportPose === "point"
                    ? index < 2 ? "LockPointLeft" : "LockPointRight"
                    : supportPose === "muscle" ? "MuscleMan" : "BasicLock"
                  : "BasicLock"}
            clipProgress={partnersBow ? bowing : jumping ? stageJump : enteringStage ? supportPoseProgress : 1}
            mode="dancer"
          />
        ))}
      </group>
    </group>
  );
}

function Classroom({ progress }) {
  const doorOpen = ease(range(progress, 0.075, 0.115));
  return (
    <group>
      <mesh position={[0, -0.16, -2.65]} receiveShadow>
        <boxGeometry args={[13, 0.3, 8]} />
        <meshStandardMaterial color="#cda97f" roughness={0.84} />
      </mesh>
      {Array.from({ length: 17 }, (_, index) => (
        <mesh key={index} position={[index * 0.75 - 6, 0.005, -2.65]}>
          <boxGeometry args={[0.018, 0.012, 7.8]} />
          <meshStandardMaterial color="#a87b59" roughness={0.9} />
        </mesh>
      ))}
      {[-3.8, 3.8].map((x) => (
        <group key={x} position={[x, 0, -3.1]}>
          <RoundedBox args={[2.7, 0.13, 1.05]} radius={0.055} smoothness={3} position={[0, 0.91, 0]} castShadow>
            <meshStandardMaterial color="#a96541" roughness={0.58} />
          </RoundedBox>
          {[-1.05, 1.05].map((leg) => (
            <mesh key={leg} position={[leg, 0.44, 0]} castShadow>
              <boxGeometry args={[0.09, 0.82, 0.74]} />
              <meshStandardMaterial color="#444c4b" metalness={0.18} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}
      <RoundedBox args={[2.2, 0.13, 1]} radius={0.05} smoothness={3} position={[0, 0.9, -3.35]} castShadow>
        <meshStandardMaterial color="#ad6b43" roughness={0.56} />
      </RoundedBox>
      {[-0.88, 0.88].map((x) => (
        <mesh key={x} position={[x, 0.43, -3.35]} castShadow>
          <boxGeometry args={[0.08, 0.82, 0.72]} />
          <meshStandardMaterial color="#454c4a" metalness={0.18} roughness={0.52} />
        </mesh>
      ))}
      <mesh position={[0, 2.25, -6.5]} receiveShadow>
        <boxGeometry args={[13, 4.8, 0.3]} />
        <meshStandardMaterial color="#e6dbc9" roughness={0.92} />
      </mesh>
      <Label text="ENGINEERING · SYSTEMS · DATA" width={6.6} height={1.55} position={[0, 2.45, -6.32]} />
      <group position={[0, 0, -0.12]} visible={progress < 0.19}>
        <mesh position={[-3.45, 2, 0]} receiveShadow>
          <boxGeometry args={[4.55, 4, 0.34]} />
          <meshStandardMaterial color="#ded2bf" roughness={0.9} />
        </mesh>
        <mesh position={[3.45, 2, 0]} receiveShadow>
          <boxGeometry args={[4.55, 4, 0.34]} />
          <meshStandardMaterial color="#ded2bf" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.65, 0]}>
          <boxGeometry args={[2.4, 0.7, 0.36]} />
          <meshStandardMaterial color="#ded2bf" roughness={0.9} />
        </mesh>
        <group position={[-1.65 * doorOpen, 1.65, 0.15]}>
          <RoundedBox args={[1.95, 3.25, 0.18]} radius={0.04} smoothness={3} castShadow>
            <meshStandardMaterial color="#7f372e" roughness={0.68} />
          </RoundedBox>
        </group>
        <group position={[1.65 * doorOpen, 1.65, 0.15]}>
          <RoundedBox args={[1.95, 3.25, 0.18]} radius={0.04} smoothness={3} castShadow>
            <meshStandardMaterial color="#7f372e" roughness={0.68} />
          </RoundedBox>
        </group>
      </group>
    </group>
  );
}

function Stage({ progress }) {
  const curtainOpen = ease(range(progress, 0.08, 0.15));
  return (
    <group position={[0, 0, 1.35]}>
      <mesh position={[0, -0.2, 1.5]} receiveShadow visible={progress >= 0.19 && progress < 0.382}>
        <boxGeometry args={[13, 0.38, 6]} />
        <meshStandardMaterial color="#28191a" roughness={0.7} />
      </mesh>
      <group visible={progress >= 0.19 && progress < 0.382}>
        <mesh position={[0, 3.4, -1.2]} receiveShadow visible={progress >= 0.19}>
          <boxGeometry args={[13, 7, 0.45]} />
          <meshStandardMaterial color="#100e12" roughness={0.95} />
        </mesh>
        <mesh position={[0, 4.25, -0.93]} castShadow>
          <boxGeometry args={[13, 1.1, 0.34]} />
          <meshStandardMaterial color="#661f2c" roughness={0.82} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * (2.72 + curtainOpen * 1.25), 2.25, -0.9]}>
            <mesh castShadow>
              <boxGeometry args={[5.45, 4.5, 0.3]} />
              <meshStandardMaterial color="#701f2d" roughness={0.78} />
            </mesh>
            {[-2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1].map((fold) => (
              <mesh key={fold} position={[fold, 0, 0.2]} castShadow>
                <cylinderGeometry args={[0.12, 0.16, 4.45, 10]} />
                <meshStandardMaterial color={Math.abs(fold) % 1.4 < 0.1 ? "#8b2b3b" : "#541923"} roughness={0.86} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0, 2.05, -0.72]} visible={progress >= 0.19}>
          <planeGeometry args={[2.55, 3.75]} />
          <meshBasicMaterial color="#08080a" />
        </mesh>
        <Label text="COLLEGE CURTAIN CALL" width={4.7} height={0.72} position={[0, 4.24, -0.73]} color="#3b121b" ink="#f3c785" visible={progress >= 0.19} />
      </group>
      <mesh position={[0, -0.08, 4.45]} visible={progress >= 0.34 && progress < 0.4}>
        <boxGeometry args={[13, 0.68, 0.48]} />
        <meshBasicMaterial color="#050609" />
      </mesh>
      <group visible={progress < 0.382}>
        {[-5.7, 5.7].map((x) => (
          <group key={x} position={[x, 2.2, 1.6]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.46, 0.54, 5.2, 12]} />
              <meshStandardMaterial color="#211619" roughness={0.82} />
            </mesh>
            <mesh position={[0, 2.65, 0]} castShadow>
              <cylinderGeometry args={[0.67, 0.67, 0.22, 12]} />
              <meshStandardMaterial color="#3a2325" roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>
      <spotLight position={[0, 6.4, 3.6]} target-position={[0, 0, 0]} angle={0.42} penumbra={0.55} intensity={245} distance={11} color="#ffd6a5" castShadow />
      <spotLight position={[-3.3, 5.1, 3]} angle={0.3} penumbra={0.7} intensity={145} distance={10} color="#df7d64" />
      <spotLight position={[3.3, 5.1, 3]} angle={0.3} penumbra={0.7} intensity={135} distance={10} color="#8fa7ff" />
      <pointLight position={[0, 3.8, 5]} intensity={52} distance={8} color="#ffd4a0" />
    </group>
  );
}

function Snow({ center, count = 360, radius = 12, speed = 1 }) {
  const points = useRef();
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values[index * 3] = center[0] + (Math.random() - 0.5) * radius * 2;
      values[index * 3 + 1] = Math.random() * 10;
      values[index * 3 + 2] = center[2] + (Math.random() - 0.5) * radius * 2;
    }
    return values;
  }, [center, count, radius]);

  useFrame((_, delta) => {
    if (!points.current) return;
    const array = points.current.geometry.attributes.position.array;
    for (let index = 0; index < count; index += 1) {
      array[index * 3 + 1] -= delta * speed * (0.55 + (index % 7) / 10);
      array[index * 3] += Math.sin(index * 1.7 + array[index * 3 + 1]) * delta * 0.08;
      if (array[index * 3 + 1] < -0.2) array[index * 3 + 1] = 9.8;
    }
    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.075} sizeAttenuation transparent opacity={0.88} depthWrite={false} />
    </points>
  );
}

function CampusExterior({ progress }) {
  const rise = ease(range(progress, 0.415, 0.452));
  const windowXs = [-5.25, -3.75, -2.25, -0.75, 0.75, 2.25, 3.75, 5.25];
  const windowYs = [1.25, 2.65, 4.05, 5.25];
  return (
    <group position={[0, -2.6 + rise * 2.6, 0]} visible={progress < 0.505}>
      <mesh position={[40, -0.2, -2]} receiveShadow>
        <boxGeometry args={[28, 0.35, 20]} />
        <meshStandardMaterial color="#708765" roughness={0.95} />
      </mesh>
      <mesh position={[40, -0.01, 1.6]} receiveShadow>
        <boxGeometry args={[21, 0.08, 3.6]} />
        <meshStandardMaterial color="#b5b5ac" roughness={0.82} />
      </mesh>

      <group position={[40, 0, -4]}>
        <RoundedBox args={[15, 6.4, 3.2]} radius={0.14} smoothness={3} position={[0, 3.2, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#b97047" roughness={0.82} />
        </RoundedBox>
        <mesh position={[0, 6.52, 0]} castShadow>
          <boxGeometry args={[15.35, 0.34, 3.55]} />
          <meshStandardMaterial color="#293438" roughness={0.68} />
        </mesh>
        {[-6.55, 6.55].map((x) => (
          <mesh key={x} position={[x, 3.2, 1.63]} castShadow>
            <boxGeometry args={[0.42, 5.75, 0.12]} />
            <meshStandardMaterial color="#9c5739" roughness={0.88} />
          </mesh>
        ))}
        {windowXs.map((x) => windowYs.map((y) => (
          <group key={`${x}-${y}`} position={[x, y, 1.63]}>
            <mesh castShadow>
              <boxGeometry args={[0.78, 0.98, 0.09]} />
              <meshStandardMaterial color="#4a5557" metalness={0.22} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.055]}>
              <boxGeometry args={[0.62, 0.82, 0.035]} />
              <meshStandardMaterial color="#88b6c1" metalness={0.12} roughness={0.3} emissive="#294b53" emissiveIntensity={0.16} />
            </mesh>
          </group>
        )))}
        <RoundedBox args={[8.8, 1.02, 0.14]} radius={0.045} smoothness={2} position={[0, 6.02, 1.69]}>
          <meshStandardMaterial color="#eee7d8" roughness={0.72} />
        </RoundedBox>
        <Label
          text="METROPOLITAN STATE UNIVERSITY"
          width={8.28}
          height={0.78}
          position={[0, 6.03, 1.78]}
          color="#eee7d8"
          ink="#692821"
          fontSize={96}
          fontWeight={800}
          textureWidth={2048}
          textureHeight={196}
        />
        <mesh position={[0, 0.58, 1.66]} castShadow>
          <boxGeometry args={[2.3, 1.12, 0.12]} />
          <meshStandardMaterial color="#35474d" metalness={0.28} roughness={0.42} />
        </mesh>
        {[-0.53, 0.53].map((x) => (
          <mesh key={x} position={[x, 0.58, 1.73]}>
            <boxGeometry args={[0.92, 0.94, 0.035]} />
            <meshStandardMaterial color="#7faab3" metalness={0.18} roughness={0.26} />
          </mesh>
        ))}
      </group>

      {[-7.5, -5.6, 5.9, 8].map((offset, index) => (
        <group key={offset} position={[40 + offset, 0, 0.6 - (index % 2) * 1.2]} visible={progress < 0.49}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 1.7, 10]} />
            <meshStandardMaterial color="#67442e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.85, 0]} castShadow>
            <sphereGeometry args={[0.78, 14, 10]} />
            <meshStandardMaterial color={index % 2 ? "#6f8b52" : "#7d9658"} roughness={0.92} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StudyRoom({ progress }) {
  const open = ease(range(progress, 0.512, 0.526));
  const studentPositions = [
    [34.05, -3.65, 0], [35.15, -3.62, 0], [36.25, -3.7, 0],
    [34.45, -4.95, Math.PI], [35.75, -4.95, Math.PI],
  ];
  return (
    <group position={[3.95, 0, 0]} visible={progress >= 0.505 && progress < 0.535}>
      <mesh position={[35.3, -0.09, -4]} receiveShadow>
        <boxGeometry args={[7.8, 0.18, 5.8]} />
        <meshStandardMaterial color="#8c9292" roughness={0.88} />
      </mesh>
      <mesh position={[35.3, 4.05, -4]} receiveShadow>
        <boxGeometry args={[7.8, 0.18, 5.8]} />
        <meshStandardMaterial color="#d9d5cb" roughness={0.93} />
      </mesh>
      {[-2.7, 2.7].map((offset) => (
        <mesh key={offset} position={[35.3 + offset, 2, -6.85]} receiveShadow>
          <boxGeometry args={[2.4, 4.1, 0.22]} />
          <meshStandardMaterial color="#e6e0d4" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[35.3, 3.63, -6.85]} receiveShadow>
        <boxGeometry args={[3.2, 0.85, 0.22]} />
        <meshStandardMaterial color="#e6e0d4" roughness={0.92} />
      </mesh>
      {[-3.82, 3.82].map((offset) => (
        <mesh key={offset} position={[35.3 + offset, 2, -4]} receiveShadow>
          <boxGeometry args={[0.18, 4.1, 5.8]} />
          <meshStandardMaterial color="#d5d1c8" roughness={0.9} />
        </mesh>
      ))}

      <RoundedBox args={[4.45, 0.2, 1.55]} radius={0.09} smoothness={3} position={[35.15, 0.89, -4.3]} castShadow>
        <meshStandardMaterial color="#8c5d3d" roughness={0.58} />
      </RoundedBox>
      {[-1.75, 1.75].map((x) => (
        <mesh key={x} position={[35.15 + x, 0.42, -4.3]} castShadow>
          <boxGeometry args={[0.13, 0.84, 1.22]} />
          <meshStandardMaterial color="#343a3d" metalness={0.28} roughness={0.48} />
        </mesh>
      ))}
      {[-1.25, 0, 1.25].map((x, index) => (
        <group key={x} position={[35.15 + x, 1.05, -4.18]} rotation-x={-0.16}>
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.035, 0.46]} />
            <meshStandardMaterial color={index === 1 ? "#b8bec0" : "#4f5960"} metalness={0.45} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.2, -0.22]} rotation-x={-1.05} castShadow>
            <boxGeometry args={[0.7, 0.4, 0.035]} />
            <meshStandardMaterial color="#2b3438" emissive="#38646d" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}
      {[[-1.78, 0.13], [1.72, -0.12]].map(([x, z]) => (
        <group key={x} position={[35.15 + x, 1.04, -4.3 + z]}>
          {[0, 0.045, 0.09].map((y, index) => (
            <mesh key={y} position={[0, y, 0]} rotation-y={index * 0.08}>
              <boxGeometry args={[0.48, 0.035, 0.64]} />
              <meshStandardMaterial color={["#bc4d3f", "#e6d29b", "#386a77"][index]} roughness={0.72} />
            </mesh>
          ))}
        </group>
      ))}

      <RoundedBox args={[2.5, 1.25, 0.08]} radius={0.04} smoothness={2} position={[32.05, 2.3, -4.45]} rotation-y={Math.PI / 2}>
        <meshStandardMaterial color="#f3f1e8" roughness={0.7} />
      </RoundedBox>
      <Label text="PROJECT REVIEW" width={2.25} height={0.42} position={[32.09, 2.58, -4.45]} rotation-y={Math.PI / 2} color="#f3f1e8" ink="#31515b" fontSize={62} />

      {[-1.35, 0, 1.35].map((x) => (
        <group key={x} position={[35.3 + x, 3.72, -4.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.32, 0.44, 0.22, 20]} />
            <meshStandardMaterial color="#30383b" metalness={0.25} roughness={0.5} />
          </mesh>
          <pointLight position={[0, -0.25, 0]} intensity={9} distance={4} color="#ffdca8" />
        </group>
      ))}

      {[-1, 1].map((side) => (
        <group key={side} position={[35.3 + side * (0.72 + open * 0.78), 1.25, -6.7]}>
          <RoundedBox args={[1.35, 2.45, 0.13]} radius={0.045} smoothness={3} castShadow>
            <meshStandardMaterial color="#29383d" roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[1.13, 2.18]} />
            <meshPhysicalMaterial color="#739eaa" transparent opacity={0.34} transmission={0.35} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <Label text="INSIDE THE PROJECT ROOM" width={4.25} height={0.48} position={[35.3, 3.42, -6.72]} color="#25363e" ink="#f4d9a4" fontSize={62} />
      {studentPositions.map(([x, z, rotationY], index) => (
        <StoryCharacter key={`${x}-${z}`} position={[x, 0.13, z]} rotation={[0, rotationY, 0]} clip="Study" clipProgress={(range(progress, 0.46, 0.52) + index * 0.17) % 1} mode="student" scale={0.62} />
      ))}
      <pointLight position={[35.3, 3.25, -4.25]} intensity={38} distance={8} color="#ffe0aa" />
      <pointLight position={[33, 2.1, -5.8]} intensity={16} distance={5} color="#c6e5ed" />
    </group>
  );
}

function GraduateFigure({ position, toss, delay = 0, featured = false, index = 0 }) {
  const lift = ease(clamp((toss - delay) / Math.max(0.1, 1 - delay)));
  const skinColors = ["#c98d68", "#b97855", "#dfad86", "#8e5b43"];
  const skinColor = skinColors[index % skinColors.length];
  const armLift = Math.sin(lift * Math.PI) * 0.95;
  return (
    <group position={[position[0], featured ? Math.sin(lift * Math.PI) * 0.42 : 0, position[1]]}>
      {[-0.2, 0.2].map((x) => (
        <group key={x} position={[x, 0.35, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.1, 0.42, 6, 12]} />
            <meshStandardMaterial color="#24262b" roughness={0.74} />
          </mesh>
          <RoundedBox args={[0.27, 0.14, 0.42]} radius={0.05} smoothness={2} position={[0, -0.29, 0.08]} castShadow>
            <meshStandardMaterial color="#17191c" roughness={0.68} />
          </RoundedBox>
        </group>
      ))}
      <RoundedBox args={[0.82, 1.32, 0.48]} radius={0.16} smoothness={3} position={[0, 1.05, 0]} castShadow>
        <meshStandardMaterial color={featured ? "#c62b37" : index % 2 ? "#a81f2d" : "#b82431"} roughness={0.72} />
      </RoundedBox>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.47, 1.35, 0]} rotation-z={side * (-0.12 - armLift)}>
          <mesh castShadow>
            <capsuleGeometry args={[0.12, 0.55, 6, 12]} />
            <meshStandardMaterial color={featured ? "#c62b37" : "#ab2230"} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.39, 0]} castShadow>
            <sphereGeometry args={[0.12, 14, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.68} />
          </mesh>
        </group>
      ))}
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 1.25, 0.26]} rotation-z={x * 0.7}>
          <boxGeometry args={[0.11, 1.05, 0.035]} />
          <meshStandardMaterial color="#e6d5af" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 2.02, 0]} castShadow>
        <sphereGeometry args={[0.26, 20, 14]} />
        <meshStandardMaterial color={skinColor} roughness={0.68} />
      </mesh>
      <mesh position={[0, 2.17, -0.05]} castShadow>
        <sphereGeometry args={[0.27, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={index % 3 ? "#211b1b" : "#3b2923"} roughness={0.82} />
      </mesh>
      {[-0.085, 0.085].map((x) => (
        <mesh key={x} position={[x, 2.04, 0.245]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshBasicMaterial color="#211b1b" />
        </mesh>
      ))}
      <mesh position={[0, 1.96, 0.252]}>
        <boxGeometry args={[0.1, 0.012, 0.018]} />
        <meshBasicMaterial color="#7f453d" />
      </mesh>
      <group position={[0, 2.3 + lift * (4.2 + delay * 2), -lift * 0.8]} rotation={[lift * 4, lift * 2.4, lift * 1.2]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.055, 0.62]} />
          <meshStandardMaterial color="#20242b" roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.2, 0.25, 0.18, 14]} />
          <meshStandardMaterial color="#252a31" roughness={0.7} />
        </mesh>
        <mesh position={[0.31, -0.11, 0]} rotation-z={-0.32}>
          <cylinderGeometry args={[0.012, 0.012, 0.58, 8]} />
          <meshStandardMaterial color="#d7aa47" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function GraduationHall({ progress }) {
  const toss = range(progress, 0.548, 0.58);
  const graduates = [
    [37.2, -11.2], [38.6, -11.4], [40, -11.25], [41.4, -11.4], [42.8, -11.2],
    [37.8, -12.8], [39.25, -12.65], [40.7, -12.7], [42.2, -12.8],
  ];
  return (
    <group visible={progress >= 0.52 && progress < 0.58} position={[-0.75, 0, 0]}>
      <mesh position={[40, -0.16, -12]} receiveShadow>
        <boxGeometry args={[13, 0.3, 12]} />
        <meshStandardMaterial color="#352d2d" roughness={0.84} />
      </mesh>
      {[-6.15, 6.15].map((offset) => (
        <mesh key={offset} position={[40 + offset, 3, -12]} receiveShadow>
          <boxGeometry args={[0.35, 6, 12]} />
          <meshStandardMaterial color="#25272c" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[40, 2.45, -18]} receiveShadow>
        <boxGeometry args={[13, 4.6, 0.35]} />
        <meshStandardMaterial color="#efe8dc" roughness={0.92} />
      </mesh>
      <mesh position={[40, 0.28, -16.8]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.65, 2.3]} />
        <meshStandardMaterial color="#7e232c" roughness={0.74} />
      </mesh>
      <Label text="METROPOLITAN STATE UNIVERSITY" width={7.6} height={0.68} position={[40, 3.72, -17.8]} color="#f0e6d5" ink="#6f1d28" fontSize={44} />
      <Label text="DUAL DEGREE · CLASS OF 2022" width={8.4} height={0.72} position={[40, 2.82, -17.79]} color="#821f28" ink="#fff2d9" fontSize={62} />
      <group position={[40, 1.5, -6.7]}>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 1.05, 0, 0]} rotation-y={side * 0.92} castShadow>
            <boxGeometry args={[1.75, 3, 0.18]} />
            <meshStandardMaterial color="#6e2630" roughness={0.75} />
          </mesh>
        ))}
      </group>
      {graduates.map(([x, z], index) => (
        <GraduateFigure key={`${x}-${z}`} position={[x, z]} toss={toss} delay={(index % 5) * 0.08} featured={index === 2} index={index} />
      ))}
      {[-4.5, 4.5].map((x) => [-9.2, -11.2, -13.2].map((z) => (
        <group key={`${x}-${z}`} position={[40 + x, 0, z]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <boxGeometry args={[1.3, 1.05, 0.9]} />
            <meshStandardMaterial color="#671e26" roughness={0.78} />
          </mesh>
          {[-0.38, 0.38].map((headX) => (
            <mesh key={headX} position={[headX, 1.45, 0]}>
              <sphereGeometry args={[0.18, 12, 8]} />
              <meshStandardMaterial color="#ba876c" roughness={0.78} />
            </mesh>
          ))}
        </group>
      )))}
      <spotLight position={[40, 7, -10]} angle={0.48} penumbra={0.6} intensity={190} distance={18} color="#ffd8a0" />
    </group>
  );
}

function MinnesotaWorld({ progress }) {
  return (
    <group visible={progress >= 0.405 && progress < 0.58}>
      <CampusExterior progress={progress} />
      <StudyRoom progress={progress} />
      <GraduationHall progress={progress} />
      <Snow center={[40, 0, -2]} count={180} radius={15} speed={0.62} />
      <hemisphereLight intensity={1.45} color="#cce6ee" groundColor="#53664f" />
      <directionalLight position={[34, 10, 9]} intensity={2.35} color="#ffe0ae" castShadow />
    </group>
  );
}

function Taipei101({ position = [80, 0, -3] }) {
  const tiers = Array.from({ length: 8 }, (_, index) => 2.65 - index * 0.075);
  return (
    <group position={position}>
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[2.8, 2.9, 2.8]} />
        <meshStandardMaterial color="#314f55" roughness={0.48} metalness={0.24} />
      </mesh>
      {tiers.map((size, index) => (
        <group key={size} position={[0, 3.25 + index * 0.98, 0]}>
          <mesh castShadow>
            <boxGeometry args={[size, 0.76, size]} />
            <meshStandardMaterial color={index % 2 ? "#426d72" : "#365f64"} roughness={0.42} metalness={0.26} />
          </mesh>
          <mesh position={[0, -0.43, 0]} castShadow>
            <boxGeometry args={[size + 0.28, 0.12, size + 0.28]} />
            <meshStandardMaterial color="#294c51" roughness={0.46} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.04, size / 2 + 0.015]}>
            <boxGeometry args={[size * 0.72, 0.1, 0.03]} />
            <meshStandardMaterial color="#d8b25e" emissive="#d8a345" emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 12.75, 0]}>
        <cylinderGeometry args={[0.055, 0.18, 4.4, 12]} />
        <meshStandardMaterial color="#b9d7d6" metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
  );
}

function TaipeiWorld({ progress }) {
  const walk = range(progress, 0.64, 0.755);
  const night = range(progress, 0.62, 0.755);
  const jobs = [
    { x: 76, title: "AXV", subtitle: "Data Engineer" },
    { x: 80, title: "TAITRA", subtitle: "Analytics & ETL" },
    { x: 84, title: "BTSE", subtitle: "Data Analyst" },
  ];
  return (
    <group visible={progress >= 0.58 && progress < 0.825}>
      <mesh position={[80, -0.2, 1]} receiveShadow>
        <boxGeometry args={[28, 0.36, 12]} />
        <meshStandardMaterial color="#3f454d" roughness={0.84} />
      </mesh>
      <mesh position={[80, 0.02, 1.1]}>
        <boxGeometry args={[22, 0.03, 1.1]} />
        <meshStandardMaterial color="#bec1b5" roughness={0.76} />
      </mesh>
      <group>
        <Taipei101 />
        {Array.from({ length: 15 }, (_, index) => {
          const x = 69 + index * 1.55;
          const height = 2.2 + (index % 5) * 0.6;
          return (
            <group key={x} position={[x, 0, -5 - (index % 3)]}>
              <mesh position={[0, height / 2, 0]} castShadow>
                <boxGeometry args={[1.15, height, 1.2]} />
                <meshStandardMaterial color={index % 2 ? "#493e51" : "#34505a"} roughness={0.68} />
              </mesh>
              {Array.from({ length: Math.floor(height) }, (_, row) => (
                <mesh key={row} position={[0, 0.55 + row * 0.78, 0.62]}>
                  <boxGeometry args={[0.7, 0.24, 0.025]} />
                  <meshBasicMaterial color={night > 0.45 ? "#ffd777" : "#d8bd8f"} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>
      <mesh position={[80, 0.06, 2.1]}>
        <boxGeometry args={[10.5, 0.06, 0.08]} />
        <meshBasicMaterial color="#f0a24c" />
      </mesh>
      {jobs.map((job, index) => {
        const reached = walk > index / 3 - 0.05;
        return (
          <group key={job.title} position={[job.x, 0, 2.05]} scale={reached ? 1 : 0.72}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.9, 12]} />
              <meshStandardMaterial color="#f0a24c" roughness={0.56} />
            </mesh>
            <mesh position={[0, 0.95, 0]}>
              <sphereGeometry args={[0.16, 16, 12]} />
              <meshBasicMaterial color={reached ? "#ffca68" : "#6f6f72"} />
            </mesh>
            <Label text={`${job.title} · ${job.subtitle}`} width={2.75} height={0.52} position={[0, 1.5, 0]} color="#171a23" ink="#ffe4a3" />
          </group>
        );
      })}
      <StoryCharacter position={[75.1 + walk * 10.3, 0.13, 4.45]} rotation={[0, Math.PI / 2, 0]} clip="CityWalk" clipProgress={(walk * 3) % 1} mode="work" scale={0.88} />
      <hemisphereLight intensity={1.05 - night * 0.25} color="#ffbd8b" groundColor="#17213c" />
      <directionalLight position={[74, 9, 6]} intensity={2.1 - night} color="#ffb36d" castShadow />
    </group>
  );
}

function Airplane({ progress }) {
  const flight = range(progress, 0.755, 0.835);
  const x = THREE.MathUtils.lerp(84, 118, flight);
  const y = 4.5 + Math.sin(flight * Math.PI) * 5;
  return (
    <group visible={progress >= 0.745 && progress < 0.84} position={[x, y, 0]} rotation={[0.08, -Math.PI / 2, -0.05 + flight * 0.1]} scale={0.85}>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <capsuleGeometry args={[0.22, 2.4, 8, 18]} />
        <meshStandardMaterial color="#f1efe8" metalness={0.28} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[1, 0.09, 4.2]} />
        <meshStandardMaterial color="#d6d9db" metalness={0.24} roughness={0.44} />
      </mesh>
      <mesh position={[-1.05, 0.35, 0]} rotation-z={-0.35}>
        <boxGeometry args={[0.8, 0.08, 1.05]} />
        <meshStandardMaterial color="#c65340" roughness={0.5} />
      </mesh>
    </group>
  );
}

function PlaneBody() {
  return (
    <>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <capsuleGeometry args={[0.22, 2.4, 8, 18]} />
        <meshStandardMaterial color="#f1efe8" metalness={0.28} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[1, 0.09, 4.2]} />
        <meshStandardMaterial color="#d6d9db" metalness={0.24} roughness={0.44} />
      </mesh>
      <mesh position={[-1.05, 0.35, 0]} rotation-z={-0.35}>
        <boxGeometry args={[0.8, 0.08, 1.05]} />
        <meshStandardMaterial color="#c65340" roughness={0.5} />
      </mesh>
      <mesh position={[0.05, -0.07, 0.225]}>
        <boxGeometry args={[1.82, 0.055, 0.025]} />
        <meshBasicMaterial color="#c65340" />
      </mesh>
      {[-0.72, -0.38, -0.04, 0.3, 0.64].map((x) => (
        <mesh key={x} position={[x, 0.09, 0.224]}>
          <circleGeometry args={[0.075, 14]} />
          <meshBasicMaterial color="#447c95" />
        </mesh>
      ))}
      <mesh position={[1.02, 0.12, 0.215]} rotation-z={-0.16}>
        <planeGeometry args={[0.28, 0.15]} />
        <meshBasicMaterial color="#263f51" />
      </mesh>
    </>
  );
}

function MinnesotaFlight({ progress }) {
  const takeoff = ease(range(progress, 0.365, 0.405));
  const worldShift = ease(range(progress, 0.395, 0.415));
  const campusFlight = ease(range(progress, 0.415, 0.465));
  const handoffY = -7 + ease(range(0.395, 0.365, 0.405)) * 5.5;
  const handoffZ = 3.2 - ease(range(0.395, 0.365, 0.405)) * 5.2;
  const beforeCampus = progress < 0.395;
  const x = beforeCampus ? 0 : worldShift * 40 + campusFlight * 16;
  const y = beforeCampus ? -7 + takeoff * 5.5 : THREE.MathUtils.lerp(handoffY, 8.4, worldShift) - campusFlight * 0.8;
  const z = beforeCampus ? 3.2 - takeoff * 5.2 : THREE.MathUtils.lerp(handoffZ, -2, worldShift);
  const scale = THREE.MathUtils.lerp(1.25, 0.6, ease(range(progress, 0.395, 0.445)));
  return (
    <group visible={progress >= 0.355 && progress < 0.465} position={[x, y, z]} rotation={[0.08, 0, -0.08 + campusFlight * 0.06]} scale={scale}>
      <PlaneBody />
    </group>
  );
}

function WillisTower() {
  const stacks = [
    { y: 2.3, h: 4.6, w: 2.8 }, { y: 5.55, h: 2.1, w: 2.35 },
    { y: 7.55, h: 1.9, w: 1.85 }, { y: 9.35, h: 1.7, w: 1.28 },
  ];
  return (
    <group position={[-1.7, 0, -0.35]}>
      {stacks.map(({ y, h, w }, index) => (
        <group key={y}>
          <mesh position={[0, y, 0]} castShadow><boxGeometry args={[w, h, 1.7]} /><meshStandardMaterial color={index % 2 ? "#182632" : "#111d27"} metalness={0.25} roughness={0.46} /></mesh>
          {Array.from({ length: Math.max(2, Math.floor(h / 0.65)) }, (_, row) => (
            <mesh key={row} position={[0, y - h / 2 + 0.42 + row * 0.62, 0.865]}><boxGeometry args={[w * 0.72, 0.12, 0.025]} /><meshBasicMaterial color={row % 3 ? "#9bb8c8" : "#f1c776"} /></mesh>
          ))}
        </group>
      ))}
      {[-0.34, 0.34].map((x) => <mesh key={x} position={[x, 11.45, 0]}><cylinderGeometry args={[0.035, 0.07, 3.3, 10]} /><meshStandardMaterial color="#d5e2e8" metalness={0.5} roughness={0.3} /></mesh>)}
    </group>
  );
}

function HancockTower() {
  return (
    <group position={[4.15, 0, -1]}>
      <mesh position={[0, 5.1, 0]} castShadow><boxGeometry args={[2.2, 10.2, 1.65]} /><meshStandardMaterial color="#17212d" metalness={0.26} roughness={0.5} /></mesh>
      {[1.8, 4.6, 7.4].flatMap((y) => [-1, 1].map((direction) => (
        <mesh key={`${y}-${direction}`} position={[0, y, 0.84]} rotation-z={direction * 0.38}><boxGeometry args={[2.55, 0.11, 0.035]} /><meshBasicMaterial color="#7f98a6" /></mesh>
      )))}
      <mesh position={[0, 11.2, 0]}><cylinderGeometry args={[0.035, 0.08, 2.4, 10]} /><meshStandardMaterial color="#d9e7eb" metalness={0.55} roughness={0.28} /></mesh>
    </group>
  );
}

function MarinaCity() {
  return (
    <group position={[-6, 0, -0.4]}>
      {[-0.9, 0.9].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 3.25, 0]} castShadow><cylinderGeometry args={[0.66, 0.78, 6.5, 22]} /><meshStandardMaterial color="#aab6bc" roughness={0.62} /></mesh>
          {Array.from({ length: 9 }, (_, index) => <mesh key={index} position={[0, 0.65 + index * 0.68, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.72, 0.055, 7, 24]} /><meshStandardMaterial color="#e0e5e5" roughness={0.58} /></mesh>)}
        </group>
      ))}
    </group>
  );
}

function AutumnTree({ position, scale = 1, color = "#4f8f48", accentColor = "#70a957" }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 1.1, 10]} />
        <meshStandardMaterial color="#63412d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.28, 0]} castShadow>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color={color} roughness={0.94} />
      </mesh>
      <mesh position={[0.34, 1.18, 0.05]} castShadow>
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color={accentColor} roughness={0.94} />
      </mesh>
    </group>
  );
}

function IITCampusExperience() {
  return (
    <group position={[-4.65, 0, 0.35]}>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[5.9, 0.12, 4]} />
        <meshStandardMaterial color="#78a963" roughness={0.92} />
      </mesh>
      <mesh position={[-0.55, 0.72, 0]} castShadow>
        <boxGeometry args={[4.8, 1.35, 2.45]} />
        <meshStandardMaterial color="#372f2d" roughness={0.75} />
      </mesh>
      {[-2.25, -1.5, -0.75, 0, 0.75, 1.5].map((x) => (
        <mesh key={x} position={[x - 0.18, 0.76, 1.24]}>
          <boxGeometry args={[0.58, 0.82, 0.045]} />
          <meshStandardMaterial color="#82aeb2" metalness={0.2} roughness={0.28} emissive="#24464b" emissiveIntensity={0.16} />
        </mesh>
      ))}
      <mesh position={[0.45, 1.83, 0.58]} castShadow>
        <torusGeometry args={[2.15, 0.29, 12, 56, Math.PI]} />
        <meshStandardMaterial color="#c5c9c6" metalness={0.62} roughness={0.3} />
      </mesh>
      <mesh position={[0.45, 1.82, 0.55]}>
        <torusGeometry args={[1.72, 0.11, 10, 48, Math.PI]} />
        <meshStandardMaterial color="#9c332b" metalness={0.28} roughness={0.5} />
      </mesh>
      <mesh position={[0.45, 0.38, 0.58]} castShadow>
        <boxGeometry args={[4.45, 0.22, 0.58]} />
        <meshStandardMaterial color="#b6bab8" metalness={0.45} roughness={0.34} />
      </mesh>
      <AutumnTree position={[-2.55, 0.05, 1.45]} scale={0.82} color="#3f8543" accentColor="#68a94f" />
      <AutumnTree position={[-1.7, 0.05, 1.6]} scale={0.68} color="#57984a" accentColor="#82b95c" />
      <AutumnTree position={[2.45, 0.05, 1.35]} scale={0.88} color="#428b48" accentColor="#70ad55" />
      <AutumnTree position={[1.78, 0.05, 1.6]} scale={0.66} color="#5b9c4d" accentColor="#8bbc62" />
    </group>
  );
}

function HyperflexOfficeExperience({ progress }) {
  return (
    <group position={[4.75, 0, 0.25]}>
      <mesh position={[0, 2.45, -1.2]} receiveShadow>
        <boxGeometry args={[5.15, 4.9, 0.18]} />
        <meshStandardMaterial color="#17252d" roughness={0.74} />
      </mesh>
      {[-2.52, 2.52].map((x) => (
        <mesh key={x} position={[x, 2.45, 0]} castShadow>
          <boxGeometry args={[0.18, 4.9, 2.55]} />
          <meshStandardMaterial color="#26373e" metalness={0.28} roughness={0.5} />
        </mesh>
      ))}
      {[0.08, 1.22, 2.38, 3.54, 4.82].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.15, 0.14, 2.55]} />
          <meshStandardMaterial color="#d4d8d5" roughness={0.68} />
        </mesh>
      ))}
      {[-1.65, -0.82, 0, 0.82, 1.65].map((x) => (
        <mesh key={x} position={[x, 2.45, 1.3]}>
          <boxGeometry args={[0.055, 4.75, 0.055]} />
          <meshStandardMaterial color="#45616b" metalness={0.48} roughness={0.34} />
        </mesh>
      ))}
      <mesh position={[0, 2.45, 1.28]}>
        <planeGeometry args={[4.95, 4.72]} />
        <meshPhysicalMaterial color="#7fb7c0" transparent opacity={0.24} transmission={0.42} roughness={0.16} metalness={0.05} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[-1.25, 1.25].map((x, index) => (
        <group key={x} position={[x, 1.38 + index * 1.14, 0.1]}>
          <RoundedBox args={[1.45, 0.12, 0.72]} radius={0.045} smoothness={2} castShadow>
            <meshStandardMaterial color="#9b704f" roughness={0.62} />
          </RoundedBox>
          <mesh position={[0, 0.42, -0.12]} castShadow>
            <boxGeometry args={[0.72, 0.48, 0.045]} />
            <meshStandardMaterial color="#26353b" emissive="#4a8b91" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}
      <StoryCharacter position={[-1.25, 0.18, 0.15]} rotation={[0, 0.12, 0]} clip="Study" clipProgress={range(progress, 0.825, 1)} mode="work" scale={0.48} />
      <StoryCharacter position={[1.25, 1.32, 0.15]} rotation={[0, -0.12, 0]} clip="Study" clipProgress={(range(progress, 0.825, 1) + 0.37) % 1} mode="work" scale={0.48} />
      <pointLight position={[0, 3.4, 0.7]} intensity={18} distance={6} color="#c9fff2" />
    </group>
  );
}

function ChicagoWorld({ progress }) {
  const rise = ease(range(progress, 0.825, 0.885));
  return (
    <group visible={progress >= 0.825}>
      <mesh position={[120, -0.22, 0]} receiveShadow>
        <boxGeometry args={[30, 0.4, 22]} />
        <meshStandardMaterial color="#d8d4bc" roughness={0.9} />
      </mesh>
      <mesh position={[120, 0.02, 4.1]}><boxGeometry args={[30, 0.08, 3.4]} /><meshStandardMaterial color="#4f8794" metalness={0.08} roughness={0.38} /></mesh>
      <mesh position={[120, 0.13, 4.1]}><boxGeometry args={[5.8, 0.18, 3.7]} /><meshStandardMaterial color="#a33a35" metalness={0.22} roughness={0.55} /></mesh>
      {[-2.35, 2.35].map((x) => <mesh key={x} position={[120 + x, 0.25, 4.1]}><boxGeometry args={[0.18, 0.42, 3.9]} /><meshStandardMaterial color="#ded0b5" roughness={0.62} /></mesh>)}
      <group position={[120, -8 + rise * 8, -3]}>
        <WillisTower />
        <HancockTower />
        <MarinaCity />
        {[-8.2, 7.2].map((x, index) => <mesh key={x} position={[x, 2.5 + index, -1.2]} castShadow><boxGeometry args={[1.4, 5 + index * 2, 1.4]} /><meshStandardMaterial color={index ? "#2d3e4c" : "#394b57"} roughness={0.58} /></mesh>)}
      </group>
      <Label text="CHICAGO · WILLIS TOWER · 875 N MICHIGAN" width={8.5} height={0.56} position={[120, 10.4, -1.95]} color="#172531" ink="#e7f2f5" fontSize={44} />
      <group position={[120, 0, 1.75]}>
        <IITCampusExperience />
        <HyperflexOfficeExperience progress={progress} />
        <Label text="ILLINOIS INSTITUTE OF TECHNOLOGY" width={3.9} height={0.58} position={[-2.7, 2.42, 1.55]} color="#a81922" ink="#ffffff" fontSize={42} />
        <mesh position={[-4.98, 2.42, 1.55]}>
          <boxGeometry args={[0.62, 0.055, 0.055]} />
          <meshBasicMaterial color="#f2bd63" />
        </mesh>
        <mesh position={[-5.32, 2.42, 1.55]}>
          <sphereGeometry args={[0.1, 14, 10]} />
          <meshBasicMaterial color="#f2bd63" />
        </mesh>
        <Label text="HYPERFLEX" width={2.75} height={0.58} position={[3.72, 2.82, 1.55]} color="#1c272e" ink="#8ce0cf" fontSize={58} />
        <mesh position={[2.02, 2.82, 1.55]}>
          <boxGeometry args={[0.58, 0.055, 0.055]} />
          <meshBasicMaterial color="#8ce0cf" />
        </mesh>
        <mesh position={[1.7, 2.82, 1.55]}>
          <sphereGeometry args={[0.1, 14, 10]} />
          <meshBasicMaterial color="#8ce0cf" />
        </mesh>
      </group>
      <hemisphereLight intensity={1.62} color="#dff5ff" groundColor="#71915d" />
      <directionalLight position={[114, 12, 8]} intensity={2.8} color="#fff0c4" castShadow />
    </group>
  );
}

function RoomHotspot({ id, label, color, position, labelPosition, hitbox, onSelect, children }) {
  const beacon = useRef();
  const halo = useRef();

  useEffect(() => () => {
    if (typeof document !== "undefined") document.body.style.cursor = "";
  }, []);

  useFrame(({ clock }) => {
    const wave = (Math.sin(clock.elapsedTime * 3.2 + position[0]) + 1) * 0.5;
    if (beacon.current) beacon.current.position.y = labelPosition[1] + Math.sin(clock.elapsedTime * 2.2 + position[0]) * 0.06;
    if (halo.current) {
      halo.current.scale.setScalar(0.86 + wave * 0.28);
      halo.current.material.opacity = 0.22 + wave * 0.28;
    }
  });

  return (
    <group position={position}>
      {children}
      <group ref={beacon} position={labelPosition}>
        <mesh ref={halo}>
          <ringGeometry args={[0.16, 0.23, 28]} />
          <meshBasicMaterial color={color} transparent opacity={0.36} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.075, 18, 12]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <Label text={label} width={1.7} height={0.35} position={[0, -0.38, 0]} color="#172024" ink={color} fontSize={48} />
      </group>
      <mesh
        position={[0, hitbox[1] / 2, 0.25]}
        onClick={(event) => { event.stopPropagation(); onSelect?.(id); }}
        onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      >
        <boxGeometry args={hitbox} />
        <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ProjectBookcase({ onSelect }) {
  const shelfYs = [0.45, 1.45, 2.45, 3.45, 4.35];
  return (
    <RoomHotspot id="projects" label="PROJECTS + SKILLS" color="#ffd06f" position={[1.25, 0, 23.05]} labelPosition={[0, 4.78, 0.62]} hitbox={[3, 4.8, 0.95]} onSelect={onSelect}>
      <RoundedBox args={[3.05, 4.75, 0.72]} radius={0.08} smoothness={3} position={[0, 2.38, 0]} castShadow>
        <meshStandardMaterial color="#56392c" roughness={0.74} />
      </RoundedBox>
      <mesh position={[0, 2.4, 0.42]}>
        <boxGeometry args={[2.68, 4.3, 0.08]} />
        <meshStandardMaterial color="#2f2422" roughness={0.86} />
      </mesh>
      {shelfYs.map((y) => (
        <mesh key={y} position={[0, y, 0.54]} castShadow>
          <boxGeometry args={[2.78, 0.13, 0.76]} />
          <meshStandardMaterial color="#825841" roughness={0.68} />
        </mesh>
      ))}
      {Array.from({ length: 18 }, (_, index) => {
        const row = Math.floor(index / 5);
        const column = index % 5;
        const colors = ["#c75846", "#e0b85e", "#497f83", "#d7d0bd", "#7e5b8e"];
        return (
          <mesh key={index} position={[-1.04 + column * 0.49, 0.83 + row * 1.0, 0.64]} rotation-z={(index % 4 === 1 ? -1 : 1) * 0.025} castShadow>
            <boxGeometry args={[0.34 + (index % 2) * 0.06, 0.62 + (index % 3) * 0.08, 0.25]} />
            <meshStandardMaterial color={colors[index % colors.length]} roughness={0.72} emissive={colors[index % colors.length]} emissiveIntensity={0.035} />
          </mesh>
        );
      })}
      <Label text="OPEN SHELF" width={1.7} height={0.32} position={[0, 4.52, 0.58]} color="#422c24" ink="#f7d889" fontSize={47} />
    </RoomHotspot>
  );
}

function WorkDesk({ onSelect }) {
  return (
    <RoomHotspot id="experience" label="WORK EXPERIENCE" color="#72d5dc" position={[-4.45, 0, 27.25]} labelPosition={[0.1, 3.15, 0.15]} hitbox={[4.25, 3.2, 2.2]} onSelect={onSelect}>
      <RoundedBox args={[4.4, 0.18, 1.7]} radius={0.06} smoothness={3} position={[0, 1.45, 0]} castShadow>
        <meshStandardMaterial color="#9d6d4d" roughness={0.66} />
      </RoundedBox>
      {[-1.82, 1.82].map((x) => (
        <mesh key={x} position={[x, 0.7, 0]} castShadow>
          <boxGeometry args={[0.14, 1.4, 1.35]} />
          <meshStandardMaterial color="#3d4647" metalness={0.22} roughness={0.46} />
        </mesh>
      ))}
      <group position={[0.35, 1.55, -0.15]}>
        <RoundedBox args={[1.75, 1.12, 0.11]} radius={0.07} smoothness={3} position={[0, 0.64, 0]} castShadow>
          <meshStandardMaterial color="#242d31" metalness={0.26} roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0.64, 0.065]}>
          <planeGeometry args={[1.52, 0.9]} />
          <meshStandardMaterial color="#17333b" emissive="#4ca2ad" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[0, 0.02, 0]} castShadow><boxGeometry args={[0.12, 0.38, 0.1]} /><meshStandardMaterial color="#343e40" /></mesh>
        <mesh position={[0, -0.16, 0.08]} castShadow><boxGeometry args={[0.72, 0.06, 0.42]} /><meshStandardMaterial color="#40494a" /></mesh>
      </group>
      <RoundedBox args={[1.3, 0.06, 0.42]} radius={0.035} smoothness={2} position={[0.15, 1.58, 0.48]} castShadow>
        <meshStandardMaterial color="#d5d2c7" roughness={0.5} />
      </RoundedBox>
      <mesh position={[-1.35, 1.72, 0.22]} castShadow><cylinderGeometry args={[0.22, 0.18, 0.44, 18]} /><meshStandardMaterial color="#cf684b" roughness={0.56} /></mesh>
      <Label text="AXV · TAITRA · BTSE · HYPERFLEX" width={3.15} height={0.36} position={[0, 1.2, 0.9]} color="#263234" ink="#b9f1ee" fontSize={38} />
    </RoomHotspot>
  );
}

function Dumbbell({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.08, 0.08, 0.72, 12]} /><meshStandardMaterial color="#b8bdc0" metalness={0.72} roughness={0.28} /></mesh>
      {[-0.43, 0.43].map((x) => <mesh key={x} position={[x, 0, 0]}><cylinderGeometry args={[0.25, 0.25, 0.24, 12]} /><meshStandardMaterial color="#25292b" metalness={0.2} roughness={0.54} /></mesh>)}
    </group>
  );
}

function InterestsRack({ onSelect }) {
  return (
    <RoomHotspot id="interests" label="INTERESTS" color="#ff9e67" position={[5.15, 0, 26.05]} labelPosition={[0, 4.35, 0.55]} hitbox={[3.15, 4.5, 1.65]} onSelect={onSelect}>
      <RoundedBox args={[3.25, 4.35, 0.72]} radius={0.08} smoothness={3} position={[0, 2.18, 0]} castShadow>
        <meshStandardMaterial color="#28363a" roughness={0.72} />
      </RoundedBox>
      {[0.55, 1.7, 2.82, 3.95].map((y) => <mesh key={y} position={[0, y, 0.48]} castShadow><boxGeometry args={[2.85, 0.12, 0.8]} /><meshStandardMaterial color="#536166" roughness={0.62} /></mesh>)}
      <group position={[-0.62, 2.72, 0.65]} rotation-z={-0.12}>
        <mesh><torusGeometry args={[0.62, 0.1, 12, 36]} /><meshStandardMaterial color="#d9e2d9" roughness={0.48} /></mesh>
        {[-0.34, 0, 0.34].map((x) => <mesh key={x} position={[x, 0, 0.02]}><boxGeometry args={[0.018, 1.05, 0.02]} /><meshBasicMaterial color="#b1c2b8" /></mesh>)}
        <mesh position={[0, -1, 0]} rotation-z={-0.04}><boxGeometry args={[0.18, 0.95, 0.16]} /><meshStandardMaterial color="#d1794b" roughness={0.52} /></mesh>
      </group>
      <mesh position={[0.72, 1.1, 0.68]} castShadow>
        <sphereGeometry args={[0.48, 24, 18]} />
        <meshStandardMaterial color="#d76f34" roughness={0.62} />
      </mesh>
      <mesh position={[0.72, 1.1, 0.68]} rotation-x={Math.PI / 2}><torusGeometry args={[0.47, 0.018, 6, 32]} /><meshBasicMaterial color="#382a27" /></mesh>
      <mesh position={[0.72, 1.1, 0.68]} rotation-y={Math.PI / 2}><torusGeometry args={[0.47, 0.018, 6, 32]} /><meshBasicMaterial color="#382a27" /></mesh>
      <Dumbbell position={[-0.55, 0.65, 0.72]} rotation={[Math.PI / 2, 0, -0.18]} />
      <Dumbbell position={[-0.55, 1.18, 0.72]} rotation={[Math.PI / 2, 0, 0.14]} />
      <Label text="TENNIS · TRAINING · BASKETBALL" width={2.6} height={0.33} position={[0, 4.12, 0.52]} color="#1f2b2f" ink="#ffb27c" fontSize={36} />
    </RoomHotspot>
  );
}

function BarberCart({ onSelect }) {
  return (
    <group position={[4.15, 0, 29.25]}>
      {[-0.9, 0.2, 1.3, 2.4].map((y, index) => index > 0 && (
        <RoundedBox key={y} args={[2.15, 0.16, 1.3]} radius={0.05} smoothness={2} position={[0, y, 0]} castShadow>
          <meshStandardMaterial color={index === 3 ? "#5d4c68" : "#34393d"} metalness={0.28} roughness={0.52} />
        </RoundedBox>
      ))}
      {[-0.86, 0.86].flatMap((x) => [-0.47, 0.47].map((z) => <mesh key={`${x}-${z}`} position={[x, 1.28, z]}><cylinderGeometry args={[0.05, 0.05, 2.32, 10]} /><meshStandardMaterial color="#20272b" metalness={0.48} roughness={0.38} /></mesh>))}
      {[-0.78, 0.78].flatMap((x) => [-0.43, 0.43].map((z) => <mesh key={`wheel-${x}-${z}`} position={[x, 0.08, z]} rotation-x={Math.PI / 2}><torusGeometry args={[0.13, 0.04, 8, 18]} /><meshStandardMaterial color="#171a1c" /></mesh>))}
      <group position={[-0.48, 2.72, 0.12]} rotation-z={-0.08}>
        <RoundedBox args={[0.34, 0.76, 0.18]} radius={0.08} smoothness={3} castShadow><meshStandardMaterial color="#b9c4c6" metalness={0.58} roughness={0.3} /></RoundedBox>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.3, 0.22, 0.15]} /><meshStandardMaterial color="#343b3e" metalness={0.3} /></mesh>
      </group>
      <group position={[0.4, 2.75, 0.1]} rotation-z={0.12}>
        {[-0.13, 0.13].map((x) => <mesh key={x} position={[x, -0.25, 0]}><torusGeometry args={[0.12, 0.035, 8, 20]} /><meshStandardMaterial color="#d9dada" metalness={0.78} roughness={0.2} /></mesh>)}
        {[-0.08, 0.08].map((x) => <mesh key={`blade-${x}`} position={[x, 0.28, 0]} rotation-z={x * 1.8}><boxGeometry args={[0.055, 0.72, 0.04]} /><meshStandardMaterial color="#e1e4e5" metalness={0.82} roughness={0.18} /></mesh>)}
      </group>
      <mesh position={[0.83, 2.68, 0.08]} rotation-z={-0.12}><boxGeometry args={[0.32, 0.76, 0.05]} /><meshStandardMaterial color="#9e6bba" roughness={0.56} /></mesh>
      <Label text="BARBERING · CRAFT" width={2.1} height={0.33} position={[0, 2.18, 0.74]} color="#302735" ink="#e5b9ff" fontSize={42} />
      <mesh
        position={[0, 1.75, 0.2]}
        onClick={(event) => { event.stopPropagation(); onSelect?.("interests"); }}
        onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      >
        <boxGeometry args={[2.35, 3.55, 1.7]} />
        <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PersonalRoom({ progress, onHotspotSelect }) {
  const reveal = ease(range(progress, 0.925, 0.975));
  return (
    <group visible={progress >= 0.925} position={[120, -0.15 - (1 - reveal) * 0.1, 0]}>
      <mesh position={[0, 0, 29]} receiveShadow><boxGeometry args={[14.5, 0.3, 14]} /><meshStandardMaterial color="#7a6856" roughness={0.86} /></mesh>
      {Array.from({ length: 13 }, (_, index) => <mesh key={index} position={[-6.5 + index * 1.08, 0.17, 29]}><boxGeometry args={[0.025, 0.012, 13.7]} /><meshStandardMaterial color="#4e4238" roughness={0.9} /></mesh>)}
      <mesh position={[0, 6.25, 29]}><boxGeometry args={[14.5, 0.22, 14]} /><meshStandardMaterial color="#ded6c8" roughness={0.94} /></mesh>
      <mesh position={[-7.1, 3.05, 29]}><boxGeometry args={[0.25, 6.2, 14]} /><meshStandardMaterial color="#b79f86" roughness={0.92} /></mesh>
      <mesh position={[7.1, 3.05, 29]}><boxGeometry args={[0.25, 6.2, 14]} /><meshStandardMaterial color="#a9917d" roughness={0.92} /></mesh>
      <mesh position={[0, 0.78, 22.25]}><boxGeometry args={[14.3, 1.45, 0.3]} /><meshStandardMaterial color="#c3ad96" roughness={0.92} /></mesh>
      <mesh position={[0, 5.65, 22.25]}><boxGeometry args={[14.3, 1.05, 0.3]} /><meshStandardMaterial color="#c3ad96" roughness={0.92} /></mesh>
      <mesh position={[-6.25, 3.15, 22.25]}><boxGeometry args={[1.7, 3.85, 0.3]} /><meshStandardMaterial color="#c3ad96" roughness={0.92} /></mesh>
      <mesh position={[3.08, 3.15, 22.25]}><boxGeometry args={[7.8, 3.85, 0.3]} /><meshStandardMaterial color="#c3ad96" roughness={0.92} /></mesh>
      <mesh position={[-3.2, 3.18, 20.45]}>
        <planeGeometry args={[4.45, 3.82]} />
        <meshBasicMaterial color="#79c5eb" />
      </mesh>
      <mesh position={[-3.2, 1.32, 21.05]} receiveShadow>
        <boxGeometry args={[4.45, 0.08, 3.1]} />
        <meshStandardMaterial color="#93ad78" roughness={0.9} />
      </mesh>
      <group position={[-3.2, 1.28, 20.85]} scale={[0.4, 0.52, 0.4]}>
        <IITCampusExperience />
        <HyperflexOfficeExperience progress={progress} />
      </group>
      <Label text="IIT" width={1.15} height={0.28} position={[-4.35, 4.72, 21.1]} color="#a81922" ink="#ffffff" fontSize={52} />
      <Label text="HYPERFLEX" width={1.65} height={0.28} position={[-2.15, 4.72, 21.1]} color="#1c272e" ink="#8ce0cf" fontSize={44} />
      <mesh position={[-3.2, 3.18, 22.42]}>
        <planeGeometry args={[4.5, 3.8]} />
        <meshPhysicalMaterial color="#91cddc" transparent opacity={0.11} transmission={0.76} roughness={0.08} metalness={0.04} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[-5.45, -3.2, -0.95].map((x) => <mesh key={x} position={[x, 3.18, 22.55]}><boxGeometry args={[0.11, 3.92, 0.14]} /><meshStandardMaterial color="#3e4d51" metalness={0.32} roughness={0.42} /></mesh>)}
      {[1.25, 5.1].map((y) => <mesh key={y} position={[-3.2, y, 22.55]}><boxGeometry args={[4.6, 0.11, 0.14]} /><meshStandardMaterial color="#3e4d51" metalness={0.32} roughness={0.42} /></mesh>)}
      <RoundedBox args={[5.6, 0.12, 3.4]} radius={0.08} smoothness={3} position={[0, 0.22, 30.3]}>
        <meshStandardMaterial color="#625078" roughness={0.88} />
      </RoundedBox>
      <WorkDesk onSelect={onHotspotSelect} />
      <ProjectBookcase onSelect={onHotspotSelect} />
      <InterestsRack onSelect={onHotspotSelect} />
      <BarberCart onSelect={onHotspotSelect} />
      <Label text="ANDERS · PERSONAL SPACE" width={4.3} height={0.48} position={[3.4, 5.62, 22.44]} color="#4a3a34" ink="#f0cf91" fontSize={48} />
      <pointLight position={[-3.2, 4.6, 27]} intensity={52} distance={12} color="#a5e7ff" />
      <pointLight position={[2.5, 4.4, 30]} intensity={42} distance={10} color="#ffd1a1" />
      <spotLight position={[0, 6, 34]} target-position={[0, 1.2, 27]} angle={0.58} penumbra={0.72} intensity={110} distance={16} color="#ffe0b2" castShadow />
    </group>
  );
}

function CameraDirector({ progress, reducedMotion }) {
  const { camera, scene, size } = useThree();
  const position = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const background = useMemo(() => new THREE.Color(), []);
  const targetBackground = useMemo(() => new THREE.Color(), []);
  const college = useMemo(() => new THREE.Color("#c5ad8d"), []);
  const minnesota = useMemo(() => new THREE.Color("#6d9fbb"), []);
  const dusk = useMemo(() => new THREE.Color("#c96c56"), []);
  const night = useMemo(() => new THREE.Color("#071225"), []);
  const chicago = useMemo(() => new THREE.Color("#79c5eb"), []);
  const transitionSky = useMemo(() => new THREE.Color("#72b9e6"), []);

  useFrame((_, delta) => {
    const p = progress;
    if (p < 0.19) {
      const walk = range(p, 0.12, 0.19);
      const characterZ = THREE.MathUtils.lerp(-2.55, 1.05, walk);
      target.set(0, 0.95, characterZ);
      position.set(0, 7.25, characterZ + 0.001);
      targetBackground.copy(college);
    } else if (p < 0.31) {
      const settle = ease(range(p, 0.19, 0.24));
      position.set(0, THREE.MathUtils.lerp(7.25, 3.4, settle), THREE.MathUtils.lerp(1.051, 10.8, settle));
      target.set(0, THREE.MathUtils.lerp(0.95, 1.25, settle), THREE.MathUtils.lerp(1.05, 2.2, settle));
      targetBackground.set("#211419");
    } else if (p < 0.35) {
      position.set(0, 3.4, 10.8);
      target.set(0, 1.25, 2.2);
      targetBackground.set("#211419");
    } else if (p < 0.395) {
      const bowDrop = ease(range(p, 0.35, 0.395));
      const takeoff = ease(range(p, 0.365, 0.405));
      const followPlane = ease(range(p, 0.38, 0.395));
      const planeY = -7 + takeoff * 5.5;
      const planeZ = 3.2 - takeoff * 5.2;
      position.set(0, 3.4 - bowDrop * 7.05, 10.8);
      target.set(0, THREE.MathUtils.lerp(1.25 - bowDrop * 6.25, planeY, followPlane), THREE.MathUtils.lerp(2.2, planeZ, followPlane));
      targetBackground.set("#211419").lerp(transitionSky, ease(range(p, 0.365, 0.395)));
    } else if (p < 0.415) {
      const shift = ease(range(p, 0.395, 0.415));
      const handoffY = -7 + ease(range(0.395, 0.365, 0.405)) * 5.5;
      const handoffZ = 3.2 - ease(range(0.395, 0.365, 0.405)) * 5.2;
      position.set(40 * shift, THREE.MathUtils.lerp(-3.65, 9.5, shift), THREE.MathUtils.lerp(10.8, 16, shift));
      target.set(40 * shift, THREE.MathUtils.lerp(handoffY, 8.4, shift), THREE.MathUtils.lerp(handoffZ, -2, shift));
      targetBackground.copy(transitionSky);
    } else if (p < 0.58) {
      if (p < 0.465) {
        const reveal = ease(range(p, 0.415, 0.465));
        position.set(40, THREE.MathUtils.lerp(9.5, 5.8, reveal), THREE.MathUtils.lerp(16, 15, reveal));
        target.set(40, THREE.MathUtils.lerp(8.4, 2.7, reveal), THREE.MathUtils.lerp(-2, -3.2, reveal));
      } else if (p < 0.505) {
        const zoom = ease(range(p, 0.465, 0.505));
        position.set(THREE.MathUtils.lerp(40, 39.25, zoom), THREE.MathUtils.lerp(5.8, 2.65, zoom), THREE.MathUtils.lerp(15, 2.4, zoom));
        target.set(THREE.MathUtils.lerp(40, 39.25, zoom), THREE.MathUtils.lerp(2.7, 2.65, zoom), THREE.MathUtils.lerp(-3.2, -2.32, zoom));
      } else if (p < 0.52) {
        const throughGlass = ease(range(p, 0.505, 0.52));
        position.set(39.25, THREE.MathUtils.lerp(2.65, 2.2, throughGlass), THREE.MathUtils.lerp(2.4, -2.2, throughGlass));
        target.set(39.25, THREE.MathUtils.lerp(2.65, 1.55, throughGlass), -4.35);
      } else if (p < 0.535) {
        const throughDoor = ease(range(p, 0.52, 0.535));
        position.set(39.25, THREE.MathUtils.lerp(2.2, 2.4, throughDoor), THREE.MathUtils.lerp(-2.2, -4.2, throughDoor));
        target.set(39.25, 1.45, THREE.MathUtils.lerp(-6.75, -13.2, throughDoor));
      } else {
        const ceremonyPush = ease(range(p, 0.535, 0.565));
        const toss = ease(range(p, 0.548, 0.58));
        position.set(39.25, THREE.MathUtils.lerp(2.4, 2.75, ceremonyPush) + toss * 4.8, THREE.MathUtils.lerp(-4.2, -5.45, ceremonyPush));
        target.set(39.25, THREE.MathUtils.lerp(1.45, 1.8, ceremonyPush) + toss * 4.9, -13.4);
      }
      targetBackground.copy(minnesota);
    } else if (p < 0.755) {
      const verticalDrop = ease(range(p, 0.58, 0.64));
      position.set(80, THREE.MathUtils.lerp(15.2, 5.6, verticalDrop), 14);
      target.set(80, THREE.MathUtils.lerp(9, -0.6, verticalDrop), -2.4);
      targetBackground.copy(dusk).lerp(night, range(p, 0.62, 0.755));
    } else if (p < 0.825) {
      const flight = ease(range(p, 0.755, 0.825));
      position.set(84 + flight * 34, 5.2 + Math.sin(flight * Math.PI) * 4.2, 11);
      target.set(84 + flight * 34, 5.2 + Math.sin(flight * Math.PI) * 4.2, 0);
      targetBackground.copy(night).lerp(chicago, flight);
    } else if (p < 0.93) {
      const settle = ease(range(p, 0.825, 0.91));
      position.set(120, 7.8 - settle * 1.4, 13 + settle * 5.3);
      target.set(120, 4.5 - settle * 2.8, -1 + settle * 1.2);
      targetBackground.copy(chicago);
    } else if (p < 0.955) {
      const throughWindow = ease(range(p, 0.93, 0.955));
      position.set(
        THREE.MathUtils.lerp(120, 116.8, throughWindow),
        THREE.MathUtils.lerp(6.4, 3.25, throughWindow),
        THREE.MathUtils.lerp(18.3, 24.7, throughWindow),
      );
      target.set(
        THREE.MathUtils.lerp(120, 116.8, throughWindow),
        THREE.MathUtils.lerp(1.7, 3.05, throughWindow),
        THREE.MathUtils.lerp(0.2, 21.6, throughWindow),
      );
      targetBackground.copy(chicago);
    } else {
      const roomReveal = ease(range(p, 0.955, 0.99));
      position.set(
        THREE.MathUtils.lerp(116.8, 120, roomReveal),
        THREE.MathUtils.lerp(3.25, 4.8, roomReveal),
        THREE.MathUtils.lerp(24.7, 36.2, roomReveal),
      );
      target.set(
        THREE.MathUtils.lerp(116.8, 120, roomReveal),
        THREE.MathUtils.lerp(3.05, 2.55, roomReveal),
        THREE.MathUtils.lerp(21.6, 26.8, roomReveal),
      );
      targetBackground.copy(chicago);
    }

    if (p < 0.19) {
      camera.up.set(0, 0, -1);
    } else if (p < 0.24) {
      const upright = ease(range(p, 0.19, 0.24));
      camera.up.set(0, upright, -(1 - upright)).normalize();
    } else {
      camera.up.set(0, 1, 0);
    }

    const mobile = size.width < 720;
    const mobileDistance = p < 0.19 ? 1.3 : p < 0.405 ? 1.35 : p < 0.465 ? 1.25 : p < 0.535 ? 1 : p < 0.58 ? 1.15 : p < 0.825 ? 1 : p < 0.93 ? 1.38 : 1.52;
    if (mobile) position.sub(target).multiplyScalar(mobileDistance).add(target);
    const roomWide = ease(range(p, 0.955, 0.99));
    const nextFov = mobile ? 47 + roomWide * 5 : 39 + roomWide * 5;
    if (Math.abs(camera.fov - nextFov) > 0.01) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }

    const responsiveness = reducedMotion ? 1 : 1 - Math.exp(-delta * 7.5);
    camera.position.lerp(position, responsiveness);
    camera.lookAt(target);
    background.copy(targetBackground);
    scene.background = background;
    if (scene.fog) {
      scene.fog.color.copy(background);
      scene.fog.near = p > 0.755 && p < 0.825 ? 18 : 20;
      scene.fog.far = p > 0.755 && p < 0.825 ? 58 : 75;
    }
  });

  return null;
}

function LifeStoryWorld({ progress, reducedMotion, onRoomHotspotSelect }) {
  return (
    <>
      <fog attach="fog" args={["#c5ad8d", 20, 75]} />
      <CameraDirector progress={progress} reducedMotion={reducedMotion} />
      <ambientLight intensity={progress < 0.198 ? 0.58 : progress < 0.365 ? 0.16 : progress < 0.405 ? 0.75 : 0.38} />
      <directionalLight position={[-5, 10, 7]} intensity={progress < 0.198 ? 2.1 : progress < 0.365 ? 0.32 : progress < 0.405 ? 1.1 : 0.8} color="#ffdeb3" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <CollegeWorld progress={progress} />
      <MinnesotaFlight progress={progress} />
      <MinnesotaWorld progress={progress} />
      <TaipeiWorld progress={progress} />
      <Airplane progress={progress} />
      <ChicagoWorld progress={progress} />
      <PersonalRoom progress={progress} onHotspotSelect={onRoomHotspotSelect} />
    </>
  );
}

export function LifeStoryScene({ progress, reducedMotion, onRoomHotspotSelect }) {
  return (
    <Canvas
      className="story-canvas"
      shadows
      dpr={[1, 1.6]}
      camera={{ position: [0, 6.5, -2.8], fov: 39, near: 0.08, far: 260 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.03 }}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
      }}
    >
      <Suspense fallback={null}>
        <LifeStoryWorld progress={progress} reducedMotion={reducedMotion} onRoomHotspotSelect={onRoomHotspotSelect} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload("/models/anders-locking-character.glb");
