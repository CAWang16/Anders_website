import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";

const deskPositions = [
  [-2.45, -4.65, -0.03],
  [2.45, -4.65, 0.03],
  [-2.65, -3.15, 0.025],
  [2.65, -3.15, -0.025],
  [-2.4, -1.75, -0.02],
  [2.4, -1.75, 0.02],
];

function Desk({ position, rotation = 0 }) {
  return (
    <group position={[position[0], 0, position[1]]} rotation-y={rotation}>
      <RoundedBox
        args={[1.25, 0.12, 0.68]}
        radius={0.06}
        smoothness={3}
        position={[0, 0.88, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#b86f42" roughness={0.68} />
      </RoundedBox>
      {[
        [-0.5, -0.24],
        [0.5, -0.24],
        [-0.5, 0.24],
        [0.5, 0.24],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.43, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 0.82, 8]} />
          <meshStandardMaterial color="#59615e" roughness={0.58} metalness={0.12} />
        </mesh>
      ))}
      <RoundedBox
        args={[0.58, 0.1, 0.52]}
        radius={0.045}
        smoothness={3}
        position={[0, 0.47, 0.86]}
        castShadow
      >
        <meshStandardMaterial color="#d49358" roughness={0.72} />
      </RoundedBox>
      <RoundedBox
        args={[0.58, 0.58, 0.1]}
        radius={0.045}
        smoothness={3}
        position={[0, 0.8, 1.08]}
        castShadow
      >
        <meshStandardMaterial color="#d49358" roughness={0.72} />
      </RoundedBox>
      <mesh position={[-0.28, 0.97, 0.02]} rotation={[-0.03, 0.1, 0]} castShadow>
        <boxGeometry args={[0.35, 0.025, 0.24]} />
        <meshStandardMaterial color="#f2d183" roughness={0.8} />
      </mesh>
      <mesh position={[0.3, 0.97, -0.08]} rotation={[0.01, -0.12, 0]} castShadow>
        <boxGeometry args={[0.28, 0.055, 0.2]} />
        <meshStandardMaterial color="#668b82" roughness={0.76} />
      </mesh>
    </group>
  );
}

function Window({ x }) {
  return (
    <group position={[x, 2.25, -6.31]}>
      <RoundedBox args={[1.25, 1.35, 0.12]} radius={0.035} smoothness={2} castShadow>
        <meshStandardMaterial color="#4f6d68" roughness={0.62} />
      </RoundedBox>
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[1.08, 1.17]} />
        <meshStandardMaterial color="#f8dca0" emissive="#d28d4b" emissiveIntensity={0.42} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[0.055, 1.18, 0.035]} />
        <meshStandardMaterial color="#4f6d68" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[1.08, 0.055, 0.035]} />
        <meshStandardMaterial color="#4f6d68" roughness={0.65} />
      </mesh>
    </group>
  );
}

function Blackboard() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 360;
    const context = canvas.getContext("2d");
    context.fillStyle = "#294a43";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(244, 231, 194, .7)";
    context.lineWidth = 5;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(70, 250);
    context.bezierCurveTo(200, 120, 330, 290, 480, 145);
    context.stroke();
    context.fillStyle = "rgba(250, 239, 208, .88)";
    context.font = "600 46px system-ui";
    context.fillText("DATA  ·  DANCE  ·  STORY", 92, 88);
    context.font = "32px system-ui";
    context.fillText("find your rhythm →", 590, 255);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, []);

  return (
    <group position={[0, 2.18, -6.28]}>
      <RoundedBox args={[3.8, 1.48, 0.14]} radius={0.055} smoothness={3} castShadow>
        <meshStandardMaterial color="#bb7448" roughness={0.72} />
      </RoundedBox>
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[3.56, 1.24]} />
        <meshStandardMaterial map={map} roughness={0.82} />
      </mesh>
      <RoundedBox args={[3.78, 0.09, 0.28]} radius={0.035} smoothness={2} position={[0, -0.78, 0.12]} castShadow>
        <meshStandardMaterial color="#9a5938" roughness={0.72} />
      </RoundedBox>
    </group>
  );
}

function Bookshelf() {
  const colors = ["#cf6b4e", "#e0b665", "#628f84", "#d79564", "#71809b"];
  return (
    <group position={[-5.3, 1.25, -5.95]}>
      <RoundedBox args={[1.1, 2.35, 0.55]} radius={0.055} smoothness={3} castShadow>
        <meshStandardMaterial color="#9f623e" roughness={0.76} />
      </RoundedBox>
      {[0.42, 1.08, 1.74].map((y, row) => (
        <group key={y} position={[-0.38, y - 1.25, 0.31]}>
          {colors.slice(0, 4).map((color, index) => (
            <mesh key={`${row}-${color}`} position={[index * 0.24, 0, 0]} rotation-z={(index - 1.5) * 0.025} castShadow>
              <boxGeometry args={[0.16, 0.44 - (index % 2) * 0.05, 0.24]} />
              <meshStandardMaterial color={color} roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Plant() {
  return (
    <group position={[5.18, 0, -5.72]}>
      <RoundedBox args={[0.62, 0.52, 0.62]} radius={0.12} smoothness={3} position={[0, 0.28, 0]} castShadow>
        <meshStandardMaterial color="#c85d45" roughness={0.74} />
      </RoundedBox>
      {[[-0.2, 0.85, -0.05], [0.14, 1.05, 0], [0.28, 0.76, 0.08], [-0.05, 1.32, -0.06]].map((value, index) => (
        <mesh key={index} position={value} rotation={[0.1, index * 0.8, index % 2 ? -0.28 : 0.28]} castShadow>
          <sphereGeometry args={[0.24, 10, 8]} />
          <meshStandardMaterial color={index % 2 ? "#4e8272" : "#609789"} roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
}

export function ClassroomEnvironment() {
  return (
    <group>
      <mesh position={[0, -0.18, -2.2]} receiveShadow>
        <boxGeometry args={[14, 0.35, 12]} />
        <meshStandardMaterial color="#d6b889" roughness={0.82} />
      </mesh>

      {Array.from({ length: 13 }, (_, index) => (
        <mesh key={index} position={[index - 6, 0.006, -2.2]} receiveShadow>
          <boxGeometry args={[0.025, 0.018, 11.5]} />
          <meshStandardMaterial color="#b88d64" roughness={0.88} />
        </mesh>
      ))}

      <mesh position={[0, 0.018, -2.2]} receiveShadow>
        <boxGeometry args={[1.5, 0.025, 10.6]} />
        <meshStandardMaterial color="#ead8ba" roughness={0.86} />
      </mesh>
      {[-0.58, 0.58].map((x) => (
        <mesh key={x} position={[x, 0.038, -2.2]} receiveShadow>
          <boxGeometry args={[0.07, 0.035, 10.5]} />
          <meshStandardMaterial color="#b84d3e" roughness={0.7} />
        </mesh>
      ))}
      {[-4.8, -3.4, -2, -0.6, 0.8].map((z) => (
        <mesh key={z} position={[0, 0.04, z]} receiveShadow>
          <boxGeometry args={[1.16, 0.035, 0.045]} />
          <meshStandardMaterial color="#d3a65c" roughness={0.7} />
        </mesh>
      ))}

      <mesh position={[0, 1.85, -6.48]} receiveShadow>
        <boxGeometry args={[13.5, 3.8, 0.32]} />
        <meshStandardMaterial color="#e8ddca" roughness={0.9} />
      </mesh>
      <mesh position={[-6.55, 1.75, -2.1]} receiveShadow>
        <boxGeometry args={[0.32, 3.5, 9]} />
        <meshStandardMaterial color="#dfd0bb" roughness={0.9} />
      </mesh>
      <mesh position={[6.55, 1.75, -2.1]} receiveShadow>
        <boxGeometry args={[0.32, 3.5, 9]} />
        <meshStandardMaterial color="#dfd0bb" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.16, -6.28]} receiveShadow>
        <boxGeometry args={[13, 0.26, 0.3]} />
        <meshStandardMaterial color="#56756d" roughness={0.75} />
      </mesh>

      <Blackboard />
      <Window x={-4.55} />
      <Window x={4.55} />
      <Bookshelf />
      <Plant />

      {deskPositions.map(([x, z, rotation], index) => (
        <Desk key={`${x}-${z}`} position={[x, z]} rotation={rotation + (index % 2 ? -0.015 : 0.015)} />
      ))}

      <group position={[0, 0, -0.18]}>
        <RoundedBox args={[4.55, 3.65, 0.36]} radius={0.07} smoothness={3} position={[-3.35, 1.83, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#eee4d4" roughness={0.86} />
        </RoundedBox>
        <RoundedBox args={[4.55, 3.65, 0.36]} radius={0.07} smoothness={3} position={[3.35, 1.83, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#eee4d4" roughness={0.86} />
        </RoundedBox>
        <RoundedBox args={[2.35, 0.5, 0.42]} radius={0.07} smoothness={3} position={[0, 3.4, 0]} castShadow>
          <meshStandardMaterial color="#e7dac6" roughness={0.86} />
        </RoundedBox>
        {[-1.15, 1.15].map((x) => (
          <RoundedBox key={x} args={[0.23, 3.3, 0.54]} radius={0.055} smoothness={3} position={[x, 1.65, 0.1]} castShadow>
            <meshStandardMaterial color="#b84d3e" roughness={0.7} />
          </RoundedBox>
        ))}
        <RoundedBox args={[2.52, 0.24, 0.54]} radius={0.055} smoothness={3} position={[0, 3.17, 0.1]} castShadow>
          <meshStandardMaterial color="#b84d3e" roughness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0.035, 0.12]} receiveShadow>
          <boxGeometry args={[2.5, 0.07, 0.92]} />
          <meshStandardMaterial color="#4f6f68" roughness={0.72} />
        </mesh>
      </group>

    </group>
  );
}
