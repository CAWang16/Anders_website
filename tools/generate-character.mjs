import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

globalThis.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((value) => {
      this.result = value;
      this.onloadend?.();
    });
  }

  readAsDataURL(blob) {
    blob.arrayBuffer().then((value) => {
      const base64 = Buffer.from(value).toString("base64");
      this.result = `data:${blob.type};base64,${base64}`;
      this.onloadend?.();
    });
  }
};

const outputPath = path.resolve("public/models/anders-locking-character.glb");
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const palette = {
  shirt: 0xf4efe4,
  shirtAccent: 0xd9d1c2,
  pants: 0x59626c,
  skin: 0xc98d68,
  hair: 0x111318,
  shoe: 0x282724,
  sole: 0xe5d4ba,
  eye: 0x211c1a,
  blush: 0xb95f55,
  cap: 0xb6553e,
  capDark: 0x843b30,
  dance: 0xb5232f,
  hairTip: 0x111318,
};

const materials = {
  shirt: new THREE.MeshStandardMaterial({
    name: "Ivory knit shirt",
    color: palette.shirt,
    roughness: 0.62,
    metalness: 0,
  }),
  trim: new THREE.MeshStandardMaterial({
    name: "Shirt seam",
    color: palette.shirtAccent,
    roughness: 0.7,
    metalness: 0,
  }),
  pants: new THREE.MeshStandardMaterial({
    name: "Graphite twill",
    color: palette.pants,
    roughness: 0.76,
    metalness: 0,
  }),
  skin: new THREE.MeshStandardMaterial({
    name: "Warm skin",
    color: palette.skin,
    roughness: 0.68,
    metalness: 0,
  }),
  hair: new THREE.MeshStandardMaterial({
    name: "Soft black hair",
    color: palette.hair,
    roughness: 0.78,
    metalness: 0,
  }),
  shoe: new THREE.MeshStandardMaterial({
    name: "Charcoal canvas",
    color: palette.shoe,
    roughness: 0.7,
    metalness: 0,
  }),
  sole: new THREE.MeshStandardMaterial({
    name: "Warm rubber sole",
    color: palette.sole,
    roughness: 0.82,
    metalness: 0,
  }),
  eye: new THREE.MeshStandardMaterial({
    name: "Face detail",
    color: palette.eye,
    roughness: 0.55,
    metalness: 0,
  }),
  blush: new THREE.MeshStandardMaterial({
    name: "Face warmth",
    color: palette.blush,
    roughness: 0.65,
    metalness: 0,
  }),
  cap: new THREE.MeshStandardMaterial({
    name: "Terracotta newsboy cap",
    color: palette.cap,
    roughness: 0.72,
    metalness: 0,
    transparent: true,
    opacity: 1,
  }),
  capDark: new THREE.MeshStandardMaterial({
    name: "Newsboy cap brim",
    color: palette.capDark,
    roughness: 0.74,
    metalness: 0,
    transparent: true,
    opacity: 1,
  }),
  dance: new THREE.MeshStandardMaterial({
    name: "Burgundy dance knit",
    color: palette.dance,
    roughness: 0.73,
    metalness: 0,
  }),
  hairTip: new THREE.MeshStandardMaterial({
    name: "Warm brown hair tips",
    color: palette.hairTip,
    roughness: 0.8,
    metalness: 0,
  }),
  stripeBlack: new THREE.MeshStandardMaterial({
    name: "Black locking stripe",
    color: 0x111318,
    roughness: 0.76,
    metalness: 0,
  }),
  stripeWhite: new THREE.MeshStandardMaterial({
    name: "Ivory locking stripe",
    color: 0xf4efe4,
    roughness: 0.68,
    metalness: 0,
  }),
};

function bone(name, position, parent) {
  const item = new THREE.Bone();
  item.name = name;
  item.position.fromArray(position);
  parent?.add(item);
  return item;
}

const root = bone("Root", [0, 0, 0]);
const hips = bone("Hips", [0, 1, -2.8], root);
const spine = bone("Spine", [0, 0.28, 0], hips);
const chest = bone("Chest", [0, 0.38, 0], spine);
const neck = bone("Neck", [0, 0.38, 0], chest);
const head = bone("Head", [0, 0.25, 0], neck);
const clavicleL = bone("ClavicleL", [-0.23, 0.25, 0], chest);
const upperArmL = bone("UpperArmL", [-0.17, -0.05, 0], clavicleL);
const lowerArmL = bone("LowerArmL", [0, -0.39, 0], upperArmL);
const handL = bone("HandL", [0, -0.35, 0], lowerArmL);
const clavicleR = bone("ClavicleR", [0.23, 0.25, 0], chest);
const upperArmR = bone("UpperArmR", [0.17, -0.05, 0], clavicleR);
const lowerArmR = bone("LowerArmR", [0, -0.39, 0], upperArmR);
const handR = bone("HandR", [0, -0.35, 0], lowerArmR);
const upperLegL = bone("UpperLegL", [-0.18, -0.06, 0], hips);
const lowerLegL = bone("LowerLegL", [0, -0.5, 0], upperLegL);
const footL = bone("FootL", [0, -0.46, 0.04], lowerLegL);
const upperLegR = bone("UpperLegR", [0.18, -0.06, 0], hips);
const lowerLegR = bone("LowerLegR", [0, -0.5, 0], upperLegR);
const footR = bone("FootR", [0, -0.46, 0.04], lowerLegR);

const bones = [
  root,
  hips,
  spine,
  chest,
  neck,
  head,
  clavicleL,
  upperArmL,
  lowerArmL,
  handL,
  clavicleR,
  upperArmR,
  lowerArmR,
  handR,
  upperLegL,
  lowerLegL,
  footL,
  upperLegR,
  lowerLegR,
  footR,
];
const boneIndex = Object.fromEntries(bones.map((item, index) => [item.name, index]));

function transformGeometry(geometry, position, scale = [1, 1, 1], rotation = [0, 0, 0]) {
  geometry.scale(...scale);
  geometry.rotateX(rotation[0]);
  geometry.rotateY(rotation[1]);
  geometry.rotateZ(rotation[2]);
  geometry.translate(...position);
  geometry.computeVertexNormals();
  return geometry;
}

function weighted(geometry, primary, secondary = primary, blend = 0) {
  if (geometry.index) geometry = geometry.toNonIndexed();
  const count = geometry.getAttribute("position").count;
  const indices = new Uint16Array(count * 4);
  const weights = new Float32Array(count * 4);
  for (let index = 0; index < count; index += 1) {
    indices[index * 4] = boneIndex[primary];
    indices[index * 4 + 1] = boneIndex[secondary];
    weights[index * 4] = 1 - blend;
    weights[index * 4 + 1] = blend;
  }
  geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(indices, 4));
  geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4));
  return geometry;
}

function capsule(radius, length, position, targetBone, scale = [1, 1, 1], rotation = [0, 0, 0], secondary, blend) {
  return weighted(
    transformGeometry(new THREE.CapsuleGeometry(radius, length, 6, 12), position, scale, rotation),
    targetBone,
    secondary,
    blend,
  );
}

function sphere(radius, position, targetBone, scale = [1, 1, 1], secondary, blend) {
  return weighted(
    transformGeometry(new THREE.SphereGeometry(radius, 18, 12), position, scale),
    targetBone,
    secondary,
    blend,
  );
}

function ovalHead(radius, position, targetBone) {
  const geometry = new THREE.SphereGeometry(radius, 28, 20);
  const points = geometry.getAttribute("position");
  for (let index = 0; index < points.count; index += 1) {
    const y = points.getY(index) / radius;
    const jaw = y < -0.05 ? THREE.MathUtils.lerp(0.72, 0.94, (y + 1) / 0.95) : 0.94;
    points.setX(index, points.getX(index) * jaw);
    points.setZ(index, points.getZ(index) * (y < -0.35 ? 0.82 : 0.9));
  }
  points.needsUpdate = true;
  return weighted(transformGeometry(geometry, position, [1, 1.12, 1]), targetBone);
}

function profile(points, position, targetBone, scale = [1, 1, 1], secondary = targetBone, blend = 0) {
  const shape = points.map(([radius, y]) => new THREE.Vector2(radius, y));
  const geometry = new THREE.LatheGeometry(shape, 24);
  return weighted(transformGeometry(geometry, position, scale), targetBone, secondary, blend);
}

function roundedBox(size, radius, position, targetBone, scale = [1, 1, 1], rotation = [0, 0, 0]) {
  return weighted(
    transformGeometry(new RoundedBoxGeometry(size[0], size[1], size[2], 3, radius), position, scale, rotation),
    targetBone,
  );
}

function meshFrom(parts, material, name) {
  const geometry = mergeGeometries(parts, false);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

const shirt = meshFrom(
  [
    profile([[0.22, -0.44], [0.25, -0.35], [0.265, -0.15], [0.29, 0.12], [0.35, 0.31], [0.27, 0.43]], [0, 1.56, -2.8], "Chest", [1, 1, 0.76], "Spine", 0.32),
    sphere(0.19, [0, 1.8, -2.8], "Chest", [2.05, 0.58, 0.75], "Spine", 0.08),
    profile([[0.105, -0.22], [0.13, -0.11], [0.145, 0.04], [0.13, 0.18], [0.09, 0.24]], [-0.4, 1.61, -2.8], "UpperArmL", [1, 1, 0.9], "ClavicleL", 0.14),
    profile([[0.105, -0.22], [0.13, -0.11], [0.145, 0.04], [0.13, 0.18], [0.09, 0.24]], [0.4, 1.61, -2.8], "UpperArmR", [1, 1, 0.9], "ClavicleR", 0.14),
  ],
  materials.shirt,
  "Shirt",
);

const danceTop = meshFrom(
  [
    profile([[0.205, -0.43], [0.23, -0.32], [0.245, -0.08], [0.27, 0.15], [0.32, 0.3], [0.24, 0.4]], [0, 1.55, -2.8], "Chest", [1, 1, 0.74], "Spine", 0.32),
    sphere(0.18, [0, 1.78, -2.8], "Chest", [1.96, 0.52, 0.72], "Spine", 0.08),
  ],
  materials.dance,
  "DanceTop",
);

const sleeveBands = Array.from({ length: 10 }, (_, index) => ({
  y: 1.83 - index * 0.075,
  bone: index < 5 ? "UpperArm" : "LowerArm",
  index,
}));
const danceSleeveParts = (parity) => [-1, 1].flatMap((side) => sleeveBands
  .filter(({ index }) => index % 2 === parity)
  .map(({ y, bone }) => profile(
    [[0.095, -0.041], [0.112, 0], [0.095, 0.041]],
    [side * 0.4, y, -2.8],
    `${bone}${side < 0 ? "L" : "R"}`,
    [1, 1, 0.92],
  )));
const danceSleevesBlack = meshFrom(danceSleeveParts(0), materials.stripeBlack, "DanceSleevesBlack");
const danceSleevesWhite = meshFrom(danceSleeveParts(1), materials.stripeWhite, "DanceSleevesWhite");

const legBands = Array.from({ length: 9 }, (_, index) => ({
  y: 0.58 - index * 0.067,
  bone: index < 3 ? "UpperLeg" : "LowerLeg",
  index,
}));
const danceLegParts = (parity) => [-1, 1].flatMap((side) => legBands
  .filter(({ index }) => index % 2 === parity)
  .map(({ y, bone }) => profile(
    [[0.105, -0.038], [0.125, 0], [0.105, 0.038]],
    [side * 0.18, y, -2.8],
    `${bone}${side < 0 ? "L" : "R"}`,
    [1, 1, 0.92],
  )));
const danceLegsBlack = meshFrom(danceLegParts(0), materials.stripeBlack, "DanceLegsBlack");
const danceLegsWhite = meshFrom(danceLegParts(1), materials.stripeWhite, "DanceLegsWhite");

const shirtTrim = meshFrom(
  [
    sphere(0.22, [0, 1.82, -2.785], "Chest", [1, 0.25, 0.82]),
    roundedBox([0.055, 0.34, 0.035], 0.014, [0, 1.53, -2.526], "Chest"),
  ],
  materials.trim,
  "ShirtDetails",
);

const pants = meshFrom(
  [
    profile([[0.23, -0.2], [0.29, -0.08], [0.3, 0.1], [0.24, 0.22]], [0, 1.03, -2.8], "Hips", [1.12, 1, 0.82]),
    profile([[0.115, -0.31], [0.13, -0.2], [0.15, 0.02], [0.16, 0.24], [0.12, 0.31]], [-0.18, 0.73, -2.8], "UpperLegL", [1, 1, 0.9], "Hips", 0.08),
    profile([[0.115, -0.31], [0.13, -0.2], [0.15, 0.02], [0.16, 0.24], [0.12, 0.31]], [0.18, 0.73, -2.8], "UpperLegR", [1, 1, 0.9], "Hips", 0.08),
    profile([[0.095, -0.3], [0.105, -0.15], [0.12, 0.12], [0.13, 0.26], [0.105, 0.31]], [-0.18, 0.23, -2.8], "LowerLegL", [1, 1, 0.88], "UpperLegL", 0.08),
    profile([[0.095, -0.3], [0.105, -0.15], [0.12, 0.12], [0.13, 0.26], [0.105, 0.31]], [0.18, 0.23, -2.8], "LowerLegR", [1, 1, 0.88], "UpperLegR", 0.08),
  ],
  materials.pants,
  "Trousers",
);

const skin = meshFrom(
  [
    profile([[0.075, -0.13], [0.085, 0], [0.078, 0.13]], [0, 1.98, -2.8], "Neck", [1, 1, 0.93]),
    ovalHead(0.255, [0, 2.29, -2.8], "Head"),
    profile([[0.072, -0.2], [0.082, -0.1], [0.105, 0.08], [0.115, 0.19], [0.09, 0.23]], [-0.4, 1.7, -2.8], "UpperArmL", [1, 1, 0.9], "ClavicleL", 0.18),
    profile([[0.072, -0.2], [0.082, -0.1], [0.105, 0.08], [0.115, 0.19], [0.09, 0.23]], [0.4, 1.7, -2.8], "UpperArmR", [1, 1, 0.9], "ClavicleR", 0.18),
    profile([[0.07, -0.28], [0.08, -0.16], [0.088, 0.08], [0.1, 0.25], [0.08, 0.3]], [-0.4, 1.35, -2.8], "LowerArmL", [1, 1, 0.9], "UpperArmL", 0.07),
    profile([[0.07, -0.28], [0.08, -0.16], [0.088, 0.08], [0.1, 0.25], [0.08, 0.3]], [0.4, 1.35, -2.8], "LowerArmR", [1, 1, 0.9], "UpperArmR", 0.07),
    sphere(0.105, [-0.4, 1.05, -2.77], "HandL", [0.76, 1.2, 0.55]),
    sphere(0.105, [0.4, 1.05, -2.77], "HandR", [0.76, 1.2, 0.55]),
    sphere(0.037, [-0.252, 2.29, -2.79], "Head", [0.48, 1, 0.62]),
    sphere(0.037, [0.252, 2.29, -2.79], "Head", [0.48, 1, 0.62]),
    sphere(0.055, [0, 2.245, -2.56], "Head", [0.46, 0.7, 0.7]),
  ],
  materials.skin,
  "Skin",
);

const hair = meshFrom(
  [
    sphere(0.275, [0, 2.44, -2.83], "Head", [0.98, 0.72, 0.94]),
    roundedBox([0.16, 0.38, 0.09], 0.045, [-0.12, 2.46, -2.585], "Head", [1, 1, 1], [0.02, 0, 0.2]),
    roundedBox([0.16, 0.38, 0.09], 0.045, [0.12, 2.46, -2.585], "Head", [1, 1, 1], [0.02, 0, -0.2]),
    roundedBox([0.13, 0.32, 0.1], 0.048, [-0.23, 2.37, -2.66], "Head", [1, 1, 1], [0, 0, 0.08]),
    roundedBox([0.13, 0.32, 0.1], 0.048, [0.23, 2.37, -2.66], "Head", [1, 1, 1], [0, 0, -0.08]),
  ],
  materials.hair,
  "Hair",
);

const hairTips = meshFrom(
  [
    roundedBox([0.12, 0.18, 0.095], 0.04, [-0.23, 2.25, -2.64], "Head", [1, 1, 1], [0.03, 0, 0.08]),
    roundedBox([0.12, 0.18, 0.095], 0.04, [0.23, 2.25, -2.64], "Head", [1, 1, 1], [0.03, 0, -0.08]),
  ],
  materials.hairTip,
  "HairTips",
);

const shoes = meshFrom(
  [
    roundedBox([0.25, 0.16, 0.42], 0.065, [-0.18, -0.03, -2.66], "FootL", [1, 1, 1], [-0.06, 0, 0]),
    roundedBox([0.25, 0.16, 0.42], 0.065, [0.18, -0.03, -2.66], "FootR", [1, 1, 1], [-0.06, 0, 0]),
  ],
  materials.shoe,
  "Shoes",
);

const soles = meshFrom(
  [
    roundedBox([0.27, 0.055, 0.44], 0.025, [-0.18, -0.115, -2.65], "FootL"),
    roundedBox([0.27, 0.055, 0.44], 0.025, [0.18, -0.115, -2.65], "FootR"),
  ],
  materials.sole,
  "Soles",
);

const face = meshFrom(
  [
    sphere(0.034, [-0.09, 2.31, -2.558], "Head", [1.45, 0.52, 0.42]),
    sphere(0.034, [0.09, 2.31, -2.558], "Head", [1.45, 0.52, 0.42]),
    roundedBox([0.105, 0.018, 0.022], 0.007, [-0.09, 2.36, -2.56], "Head", [1, 1, 1], [0, 0, 0.08]),
    roundedBox([0.105, 0.018, 0.022], 0.007, [0.09, 2.36, -2.56], "Head", [1, 1, 1], [0, 0, -0.08]),
    roundedBox([0.11, 0.015, 0.02], 0.006, [0, 2.17, -2.557], "Head"),
  ],
  materials.eye,
  "FaceDetails",
);

const blush = meshFrom(
  [
    sphere(0.035, [-0.175, 2.21, -2.545], "Head", [1.35, 0.55, 0.35]),
    sphere(0.035, [0.175, 2.21, -2.545], "Head", [1.35, 0.55, 0.35]),
  ],
  materials.blush,
  "Cheeks",
);

const cap = meshFrom(
  [
    sphere(0.31, [0, 2.53, -2.82], "Head", [1.06, 0.46, 1]),
    sphere(0.09, [0, 2.66, -2.82], "Head", [0.45, 0.28, 0.45]),
  ],
  materials.cap,
  "NewsboyCap",
);
const capBrim = meshFrom(
  [roundedBox([0.34, 0.055, 0.18], 0.025, [0, 2.47, -2.54], "Head", [1, 1, 1], [-0.08, 0, 0])],
  materials.capDark,
  "NewsboyCapBrim",
);

const character = new THREE.Group();
character.name = "AndersCharacter";
character.add(root, danceTop, danceSleevesBlack, danceSleevesWhite, danceLegsBlack, danceLegsWhite, shirt, shirtTrim, pants, skin, hair, hairTips, shoes, soles, face, blush, cap, capBrim);
character.updateMatrixWorld(true);

const skeleton = new THREE.Skeleton(bones);
for (const object of character.children) {
  if (object.isSkinnedMesh) object.bind(skeleton);
}

function q(x = 0, y = 0, z = 0) {
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "XYZ"));
}

function quaternionTrack(name, times, values) {
  return new THREE.QuaternionKeyframeTrack(
    `${name}.quaternion`,
    times,
    values.flatMap((value) => q(...value).toArray()),
  );
}

function positionTrack(name, times, values) {
  return new THREE.VectorKeyframeTrack(`${name}.position`, times, values.flat());
}

function clip(name, duration, tracks) {
  return new THREE.AnimationClip(name, duration, tracks);
}

const animations = [];

animations.push(
  clip("Idle", 1.8, [
    positionTrack("Hips", [0, 0.45, 0.9, 1.35, 1.8], [
      [0, 1, -2.8],
      [0, 0.985, -2.8],
      [0, 1.01, -2.8],
      [0, 0.985, -2.8],
      [0, 1, -2.8],
    ]),
    quaternionTrack("Chest", [0, 0.9, 1.8], [[0.01, 0, 0], [-0.03, 0.03, 0], [0.01, 0, 0]]),
    quaternionTrack("Head", [0, 0.9, 1.8], [[0, -0.05, 0], [0.03, 0.05, 0], [0, -0.05, 0]]),
  ]),
);

const walkTimes = [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8, 3.2];
const alternating = (left) => walkTimes.map((_, index) => [index % 2 === (left ? 0 : 1) ? -0.55 : 0.5, 0, 0]);
animations.push(
  clip("WalkIn", 3.2, [
    positionTrack("Hips", walkTimes, walkTimes.map((time, index) => [0, 1 + (index % 2 ? -0.025 : 0.03), -2.8 + (2.2 * time) / 3.2])),
    quaternionTrack("UpperLegL", walkTimes, alternating(true)),
    quaternionTrack("UpperLegR", walkTimes, alternating(false)),
    quaternionTrack("LowerLegL", walkTimes, walkTimes.map((_, index) => [index % 2 ? 0.08 : 0.56, 0, 0])),
    quaternionTrack("LowerLegR", walkTimes, walkTimes.map((_, index) => [index % 2 ? 0.56 : 0.08, 0, 0])),
    quaternionTrack("UpperArmL", walkTimes, walkTimes.map((_, index) => [index % 2 ? -0.42 : 0.4, 0, -0.08])),
    quaternionTrack("UpperArmR", walkTimes, walkTimes.map((_, index) => [index % 2 ? 0.4 : -0.42, 0, 0.08])),
    quaternionTrack("Chest", walkTimes, walkTimes.map((_, index) => [0, 0, index % 2 ? -0.045 : 0.045])),
  ]),
);

animations.push(
  clip("CityWalk", 3.2, [
    positionTrack("Hips", walkTimes, walkTimes.map((_, index) => [0, 1 + (index % 2 ? -0.025 : 0.03), 0.7])),
    quaternionTrack("UpperLegL", walkTimes, alternating(true)),
    quaternionTrack("UpperLegR", walkTimes, alternating(false)),
    quaternionTrack("LowerLegL", walkTimes, walkTimes.map((_, index) => [index % 2 ? 0.08 : 0.56, 0, 0])),
    quaternionTrack("LowerLegR", walkTimes, walkTimes.map((_, index) => [index % 2 ? 0.56 : 0.08, 0, 0])),
    quaternionTrack("UpperArmL", walkTimes, walkTimes.map((_, index) => [index % 2 ? -0.42 : 0.4, 0, -0.08])),
    quaternionTrack("UpperArmR", walkTimes, walkTimes.map((_, index) => [index % 2 ? 0.4 : -0.42, 0, 0.08])),
    quaternionTrack("Chest", walkTimes, walkTimes.map((_, index) => [0, 0, index % 2 ? -0.045 : 0.045])),
  ]),
);

const grooveTimes = [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8];
animations.push(
  clip("EntranceGroove", 1.8, [
    positionTrack("Hips", grooveTimes, grooveTimes.map((_, index) => [0, index % 2 ? 0.91 : 0.98, -0.6])),
    quaternionTrack("Spine", grooveTimes, grooveTimes.map((_, index) => [index % 2 ? -0.08 : 0.03, index % 2 ? -0.08 : 0.08, index % 2 ? -0.04 : 0.04])),
    quaternionTrack("UpperArmL", grooveTimes, grooveTimes.map((_, index) => [-0.18, 0, index % 2 ? -0.46 : -0.18])),
    quaternionTrack("UpperArmR", grooveTimes, grooveTimes.map((_, index) => [-0.18, 0, index % 2 ? 0.18 : 0.46])),
    quaternionTrack("UpperLegL", grooveTimes, grooveTimes.map((_, index) => [index % 2 ? -0.18 : 0.08, 0, -0.035])),
    quaternionTrack("UpperLegR", grooveTimes, grooveTimes.map((_, index) => [index % 2 ? 0.08 : -0.18, 0, 0.035])),
  ]),
);

const danceTimes = [0, 0.35, 0.72, 1.02, 1.34, 1.75, 2.08, 2.36, 2.82, 3.18, 3.48, 3.86, 4.18, 4.48, 4.78, 5.08, 5.42, 5.85, 6.18, 6.48, 6.86, 7.28, 7.62, 7.98, 8.34, 8.72, 9.1, 9.42, 9.8];
const rootZ = danceTimes.map((time) => (time < 2.5 ? -0.6 : time < 5.5 ? -0.6 + (time - 2.5) * 0.18 : time < 8.7 ? -0.06 + (time - 5.5) * 0.17 : 0.48 + (time - 8.7) * 0.2));
const bounceY = danceTimes.map((_, index) => 0.94 + (index % 2 ? -0.055 : 0.035));

const pose = {
  neutralL: [-0.12, 0, -0.14],
  neutralR: [-0.12, 0, 0.14],
  openL: [-0.28, -0.08, -1.42],
  openR: [-0.28, 0.08, 1.42],
  crossL: [-0.72, 0.05, 0.5],
  crossR: [-0.72, -0.05, -0.5],
  pointL: [-0.18, 0, -1.5],
  pointR: [-0.18, 0, 1.5],
  highL: [-0.25, -0.12, -2.18],
  highR: [-0.25, 0.12, 2.18],
};

const upperArmLValues = [
  pose.neutralL, pose.crossL, pose.openL, pose.openL, pose.neutralL,
  pose.crossL, pose.crossL, pose.neutralL, pose.openL, pose.openL,
  pose.neutralL, pose.neutralL, pose.pointL, pose.pointL, pose.crossL,
  pose.pointL, pose.pointL, pose.neutralL, pose.openL, pose.openL,
  pose.neutralL, pose.highL, pose.highL, pose.highL, pose.neutralL,
  pose.crossL, pose.pointL, pose.pointL, pose.pointL,
];
const upperArmRValues = [
  pose.neutralR, pose.crossR, pose.openR, pose.openR, pose.neutralR,
  pose.pointR, pose.pointR, pose.pointR, pose.neutralR, pose.openR,
  pose.openR, pose.neutralR, pose.openR, pose.openR, pose.crossR,
  pose.neutralR, pose.neutralR, pose.pointR, pose.pointR, pose.pointR,
  pose.neutralR, pose.highR, pose.highR, pose.highR, pose.neutralR,
  pose.openR, pose.highR, pose.highR, pose.highR,
];

animations.push(
  clip("LockingDance", 9.8, [
    positionTrack("Hips", danceTimes, danceTimes.map((_, index) => [0, bounceY[index], rootZ[index]])),
    quaternionTrack("Hips", danceTimes, danceTimes.map((time, index) => [index % 2 ? -0.06 : 0.04, time > 6.8 && time < 8.4 ? -0.24 : 0, index % 2 ? -0.055 : 0.055])),
    quaternionTrack("Spine", danceTimes, danceTimes.map((time, index) => [index % 2 ? -0.1 : 0.08, time > 4 && time < 5.3 ? 0.28 : time > 8.7 ? -0.2 : 0, index % 2 ? 0.07 : -0.07])),
    quaternionTrack("Chest", danceTimes, danceTimes.map((time, index) => [time > 7.2 && time < 8.2 ? -0.22 : index % 2 ? 0.08 : -0.03, time > 4.1 && time < 5.2 ? 0.32 : time > 8.8 ? -0.34 : 0, index % 2 ? -0.08 : 0.08])),
    quaternionTrack("Head", danceTimes, danceTimes.map((time, index) => [index % 3 === 0 ? -0.08 : 0.04, time > 4.1 && time < 5.2 ? -0.28 : time > 8.7 ? 0.3 : 0, index % 2 ? 0.08 : -0.08])),
    quaternionTrack("UpperArmL", danceTimes, upperArmLValues),
    quaternionTrack("UpperArmR", danceTimes, upperArmRValues),
    quaternionTrack("LowerArmL", danceTimes, danceTimes.map((time, index) => [time > 4.1 && time < 5.2 ? -1.25 : time > 7.2 && time < 8.2 ? -0.35 : index % 4 < 2 ? -0.7 : -0.18, 0, 0])),
    quaternionTrack("LowerArmR", danceTimes, danceTimes.map((time, index) => [time > 4.1 && time < 5.2 ? -1.25 : time > 7.2 && time < 8.2 ? -0.35 : index % 4 < 2 ? -0.18 : -0.7, 0, 0])),
    quaternionTrack("HandL", danceTimes, danceTimes.map((time, index) => [0, 0, time > 4.05 && time < 5.25 ? ((index % 6) * Math.PI) / 3 : time > 8.8 ? -0.55 : 0])),
    quaternionTrack("HandR", danceTimes, danceTimes.map((time, index) => [0, 0, time > 4.05 && time < 5.25 ? -((index % 6) * Math.PI) / 3 : time > 8.8 ? 0.55 : 0])),
    quaternionTrack("UpperLegL", danceTimes, danceTimes.map((time, index) => [time > 2.72 && time < 3.58 ? -1.05 : time > 6.1 && time < 6.7 ? 0.18 : index % 2 ? -0.14 : 0.06, 0, time > 8.8 ? -0.18 : -0.04])),
    quaternionTrack("LowerLegL", danceTimes, danceTimes.map((time) => [time > 2.72 && time < 3.58 ? 1.2 : 0.12, 0, 0])),
    quaternionTrack("UpperLegR", danceTimes, danceTimes.map((time, index) => [time > 6.05 && time < 6.72 ? -1.08 : time > 2.72 && time < 3.58 ? 0.16 : index % 2 ? 0.06 : -0.14, 0, time > 8.8 ? 0.18 : 0.04])),
    quaternionTrack("LowerLegR", danceTimes, danceTimes.map((time) => [time > 6.05 && time < 6.72 ? 1.2 : 0.12, 0, 0])),
    quaternionTrack("FootL", danceTimes, danceTimes.map((time) => [time > 2.72 && time < 3.58 ? -0.48 : 0, 0, 0])),
    quaternionTrack("FootR", danceTimes, danceTimes.map((time) => [time > 6.05 && time < 6.72 ? -0.48 : 0, 0, 0])),
  ]),
);

const lockingPoseTimes = [0, 0.18, 1.2];

animations.push(
  clip("LockPointLeft", 1.2, [
    positionTrack("Hips", lockingPoseTimes, [[0, 0.9, 0.7], [0, 0.87, 0.7], [0, 0.87, 0.7]]),
    quaternionTrack("Chest", lockingPoseTimes, [[0, 0, 0], [0.02, -0.12, -0.03], [0.02, -0.12, -0.03]]),
    quaternionTrack("Head", lockingPoseTimes, [[0, 0, 0], [0, -0.48, 0], [0, -0.48, 0]]),
    quaternionTrack("UpperArmL", lockingPoseTimes, [pose.neutralL, pose.pointL, pose.pointL]),
    quaternionTrack("LowerArmL", lockingPoseTimes, [[-0.2, 0, 0], [-0.02, 0, 0], [-0.02, 0, 0]]),
    quaternionTrack("UpperArmR", lockingPoseTimes, [pose.neutralR, [0, 0, 0.04], [0, 0, 0.04]]),
    quaternionTrack("LowerArmR", lockingPoseTimes, [[-0.2, 0, 0], [0, 0, 0], [0, 0, 0]]),
    quaternionTrack("UpperLegL", lockingPoseTimes, [[0, 0, 0], [-0.12, 0, -0.06], [-0.12, 0, -0.06]]),
    quaternionTrack("UpperLegR", lockingPoseTimes, [[0, 0, 0], [-0.12, 0, 0.06], [-0.12, 0, 0.06]]),
    quaternionTrack("LowerLegL", lockingPoseTimes, [[0, 0, 0], [0.22, 0, 0], [0.22, 0, 0]]),
    quaternionTrack("LowerLegR", lockingPoseTimes, [[0, 0, 0], [0.22, 0, 0], [0.22, 0, 0]]),
  ]),
);

animations.push(
  clip("LockPointRight", 1.2, [
    positionTrack("Hips", lockingPoseTimes, [[0, 0.9, 0.7], [0, 0.87, 0.7], [0, 0.87, 0.7]]),
    quaternionTrack("Chest", lockingPoseTimes, [[0, 0, 0], [0.02, 0.12, 0.03], [0.02, 0.12, 0.03]]),
    quaternionTrack("Head", lockingPoseTimes, [[0, 0, 0], [0, 0.48, 0], [0, 0.48, 0]]),
    quaternionTrack("UpperArmL", lockingPoseTimes, [pose.neutralL, [0, 0, -0.04], [0, 0, -0.04]]),
    quaternionTrack("LowerArmL", lockingPoseTimes, [[-0.2, 0, 0], [0, 0, 0], [0, 0, 0]]),
    quaternionTrack("UpperArmR", lockingPoseTimes, [pose.neutralR, pose.pointR, pose.pointR]),
    quaternionTrack("LowerArmR", lockingPoseTimes, [[-0.2, 0, 0], [-0.02, 0, 0], [-0.02, 0, 0]]),
    quaternionTrack("UpperLegL", lockingPoseTimes, [[0, 0, 0], [-0.12, 0, -0.06], [-0.12, 0, -0.06]]),
    quaternionTrack("UpperLegR", lockingPoseTimes, [[0, 0, 0], [-0.12, 0, 0.06], [-0.12, 0, 0.06]]),
    quaternionTrack("LowerLegL", lockingPoseTimes, [[0, 0, 0], [0.22, 0, 0], [0.22, 0, 0]]),
    quaternionTrack("LowerLegR", lockingPoseTimes, [[0, 0, 0], [0.22, 0, 0], [0.22, 0, 0]]),
  ]),
);

animations.push(
  clip("MuscleMan", 1.2, [
    positionTrack("Hips", lockingPoseTimes, [[0, 0.9, 0.7], [0, 0.84, 0.7], [0, 0.84, 0.7]]),
    quaternionTrack("Spine", lockingPoseTimes, [[0, 0, 0], [-0.08, 0, 0], [-0.08, 0, 0]]),
    quaternionTrack("Chest", lockingPoseTimes, [[0, 0, 0], [-0.16, 0, 0], [-0.16, 0, 0]]),
    quaternionTrack("Head", lockingPoseTimes, [[0, 0, 0], [0.08, 0, 0], [0.08, 0, 0]]),
    quaternionTrack("UpperArmL", lockingPoseTimes, [pose.neutralL, [-0.08, 0, -1.48], [-0.08, 0, -1.48]]),
    quaternionTrack("UpperArmR", lockingPoseTimes, [pose.neutralR, [-0.08, 0, 1.48], [-0.08, 0, 1.48]]),
    quaternionTrack("LowerArmL", lockingPoseTimes, [[-0.2, 0, 0], [0, 0, -1.42], [0, 0, -1.42]]),
    quaternionTrack("LowerArmR", lockingPoseTimes, [[-0.2, 0, 0], [0, 0, 1.42], [0, 0, 1.42]]),
    quaternionTrack("UpperLegL", lockingPoseTimes, [[0, 0, 0], [-0.2, 0, -0.08], [-0.2, 0, -0.08]]),
    quaternionTrack("UpperLegR", lockingPoseTimes, [[0, 0, 0], [-0.2, 0, 0.08], [-0.2, 0, 0.08]]),
    quaternionTrack("LowerLegL", lockingPoseTimes, [[0, 0, 0], [0.34, 0, 0], [0.34, 0, 0]]),
    quaternionTrack("LowerLegR", lockingPoseTimes, [[0, 0, 0], [0.34, 0, 0], [0.34, 0, 0]]),
  ]),
);

animations.push(
  clip("BasicLock", 1.2, [
    positionTrack("Hips", lockingPoseTimes, [[0, 0.9, 0.7], [0, 0.73, 0.7], [0, 0.73, 0.7]]),
    quaternionTrack("Spine", lockingPoseTimes, [[0, 0, 0], [0.22, 0, 0], [0.22, 0, 0]]),
    quaternionTrack("Chest", lockingPoseTimes, [[0, 0, 0], [0.28, 0, 0], [0.28, 0, 0]]),
    quaternionTrack("Head", lockingPoseTimes, [[0, 0, 0], [-0.18, 0, 0], [-0.18, 0, 0]]),
    quaternionTrack("UpperArmL", lockingPoseTimes, [pose.neutralL, [-0.72, 0.08, 0.52], [-0.72, 0.08, 0.52]]),
    quaternionTrack("UpperArmR", lockingPoseTimes, [pose.neutralR, [-0.72, -0.08, -0.52], [-0.72, -0.08, -0.52]]),
    quaternionTrack("LowerArmL", lockingPoseTimes, [[-0.2, 0, 0], [-1.3, 0, -0.12], [-1.3, 0, -0.12]]),
    quaternionTrack("LowerArmR", lockingPoseTimes, [[-0.2, 0, 0], [-1.3, 0, 0.12], [-1.3, 0, 0.12]]),
    quaternionTrack("HandL", lockingPoseTimes, [[0, 0, 0], [0, 0, -0.35], [0, 0, -0.35]]),
    quaternionTrack("HandR", lockingPoseTimes, [[0, 0, 0], [0, 0, 0.35], [0, 0, 0.35]]),
    quaternionTrack("UpperLegL", lockingPoseTimes, [[0, 0, 0], [-0.38, 0, -0.1], [-0.38, 0, -0.1]]),
    quaternionTrack("UpperLegR", lockingPoseTimes, [[0, 0, 0], [-0.38, 0, 0.1], [-0.38, 0, 0.1]]),
    quaternionTrack("LowerLegL", lockingPoseTimes, [[0, 0, 0], [0.58, 0, 0], [0.58, 0, 0]]),
    quaternionTrack("LowerLegR", lockingPoseTimes, [[0, 0, 0], [0.58, 0, 0], [0.58, 0, 0]]),
  ]),
);

animations.push(
  clip("FinalLock", 1.6, [
    positionTrack("Hips", [0, 0.25, 1.6], [[0, 0.94, 0.7], [0, 0.9, 0.7], [0, 0.9, 0.7]]),
    quaternionTrack("Chest", [0, 0.25, 1.6], [[0, 0, 0], [-0.12, -0.34, -0.08], [-0.12, -0.34, -0.08]]),
    quaternionTrack("Head", [0, 0.25, 1.6], [[0, 0, 0], [-0.08, 0.32, 0.08], [-0.08, 0.32, 0.08]]),
    quaternionTrack("UpperArmL", [0, 0.25, 1.6], [pose.neutralL, pose.pointL, pose.pointL]),
    quaternionTrack("UpperArmR", [0, 0.25, 1.6], [pose.neutralR, pose.highR, pose.highR]),
    quaternionTrack("LowerArmL", [0, 0.25, 1.6], [[-0.3, 0, 0], [-0.12, 0, 0], [-0.12, 0, 0]]),
    quaternionTrack("LowerArmR", [0, 0.25, 1.6], [[-0.3, 0, 0], [-1.1, 0, 0], [-1.1, 0, 0]]),
    quaternionTrack("UpperLegL", [0, 0.25, 1.6], [[0, 0, 0], [-0.24, 0, -0.16], [-0.24, 0, -0.16]]),
    quaternionTrack("UpperLegR", [0, 0.25, 1.6], [[0, 0, 0], [0.05, 0, 0.16], [0.05, 0, 0.16]]),
  ]),
);

animations.push(
  clip("Bow", 2.0, [
    positionTrack("Hips", [0, 0.42, 0.82, 1.55, 2], [[0, 0.9, 0.7], [0, 0.92, 0.7], [0, 0.9, 0.7], [0, 0.9, 0.7], [0, 0.9, 0.7]]),
    quaternionTrack("Hips", [0, 2], [[0, 0, 0], [0, 0, 0]]),
    quaternionTrack("Spine", [0, 0.42, 0.82, 1.55, 2], [[0, 0, 0], [0, 0, 0], [0.42, 0, 0], [0.42, 0, 0], [0, 0, 0]]),
    quaternionTrack("Chest", [0, 0.42, 0.82, 1.55, 2], [[0, 0, 0], [-0.05, 0, 0], [0.54, 0, 0], [0.54, 0, 0], [0, 0, 0]]),
    quaternionTrack("Head", [0, 0.42, 0.82, 1.55, 2], [[0, 0, 0], [-0.12, 0, 0], [0.18, 0, 0], [0.18, 0, 0], [0, 0, 0]]),
    quaternionTrack("UpperArmL", [0, 0.42, 0.82, 1.55, 2], [pose.openL, pose.highL, [-0.18, -0.08, -1.38], [-0.18, -0.08, -1.38], pose.openL]),
    quaternionTrack("UpperArmR", [0, 0.42, 0.82, 1.55, 2], [pose.openR, pose.highR, [-0.18, 0.08, 1.38], [-0.18, 0.08, 1.38], pose.openR]),
    quaternionTrack("LowerArmL", [0, 0.42, 2], [[-0.12, 0, 0], [-0.22, 0, 0], [-0.12, 0, 0]]),
    quaternionTrack("LowerArmR", [0, 0.42, 2], [[-0.12, 0, 0], [-0.22, 0, 0], [-0.12, 0, 0]]),
  ]),
);

animations.push(
  clip("Study", 2.4, [
    positionTrack("Hips", [0, 1.2, 2.4], [[0, 0.86, 0.7], [0, 0.84, 0.7], [0, 0.86, 0.7]]),
    quaternionTrack("Spine", [0, 1.2, 2.4], [[0.14, 0, 0], [0.19, 0.04, 0], [0.14, 0, 0]]),
    quaternionTrack("Chest", [0, 1.2, 2.4], [[0.1, 0, 0], [0.14, -0.04, 0], [0.1, 0, 0]]),
    quaternionTrack("Head", [0, 0.8, 1.6, 2.4], [[0.28, -0.08, 0], [0.34, 0.08, 0], [0.27, 0.12, 0], [0.28, -0.08, 0]]),
    quaternionTrack("UpperArmL", [0, 1.2, 2.4], [[-0.82, -0.1, -0.38], [-0.76, -0.06, -0.42], [-0.82, -0.1, -0.38]]),
    quaternionTrack("UpperArmR", [0, 0.8, 1.6, 2.4], [[-0.78, 0.1, 0.38], [-0.72, 0.08, 0.46], [-0.82, 0.06, 0.34], [-0.78, 0.1, 0.38]]),
    quaternionTrack("LowerArmL", [0, 2.4], [[-1.1, 0, 0], [-1.1, 0, 0]]),
    quaternionTrack("LowerArmR", [0, 0.8, 1.6, 2.4], [[-1.05, 0, 0], [-1.22, 0, 0], [-0.96, 0, 0], [-1.05, 0, 0]]),
  ]),
);

animations.push(
  clip("TurnInPlace", 1.2, [
    positionTrack("Hips", [0, 0.45, 1.2], [[0, 0.86, 0.7], [0, 0.9, 0.7], [0, 0.9, 0.7]]),
    quaternionTrack("Spine", [0, 0.45, 1.2], [[0.14, 0, 0], [0.04, 0, 0], [0, 0, 0]]),
    quaternionTrack("Chest", [0, 0.45, 1.2], [[0.1, 0, 0], [0.03, 0, 0], [0, 0, 0]]),
    quaternionTrack("Head", [0, 0.45, 1.2], [[0.28, -0.08, 0], [0.08, 0, 0], [0, 0, 0]]),
    quaternionTrack("UpperArmL", [0, 0.45, 1.2], [[-0.82, -0.1, -0.38], [-0.36, -0.04, -0.2], pose.neutralL]),
    quaternionTrack("UpperArmR", [0, 0.45, 1.2], [[-0.78, 0.1, 0.38], [-0.34, 0.04, 0.2], pose.neutralR]),
    quaternionTrack("LowerArmL", [0, 0.45, 1.2], [[-1.1, 0, 0], [-0.52, 0, 0], [-0.2, 0, 0]]),
    quaternionTrack("LowerArmR", [0, 0.45, 1.2], [[-1.05, 0, 0], [-0.5, 0, 0], [-0.2, 0, 0]]),
  ]),
);

animations.push(
  clip("GraduateJump", 2.2, [
    positionTrack("Hips", [0, 0.35, 0.72, 1.15, 1.6, 2.2], [[0, 0.9, 0.7], [0, 0.66, 0.7], [0, 1.28, 0.7], [0, 1.58, 0.7], [0, 1.18, 0.7], [0, 0.9, 0.7]]),
    quaternionTrack("Chest", [0, 0.35, 0.72, 1.6, 2.2], [[0, 0, 0], [0.22, 0, 0], [-0.08, 0, 0], [-0.08, 0, 0], [0, 0, 0]]),
    quaternionTrack("UpperArmL", [0, 0.35, 0.72, 1.6, 2.2], [pose.openL, pose.neutralL, pose.highL, pose.highL, pose.openL]),
    quaternionTrack("UpperArmR", [0, 0.35, 0.72, 1.6, 2.2], [pose.openR, pose.neutralR, pose.highR, pose.highR, pose.openR]),
    quaternionTrack("LowerArmL", [0, 0.72, 2.2], [[-0.2, 0, 0], [-0.75, 0, 0], [-0.2, 0, 0]]),
    quaternionTrack("LowerArmR", [0, 0.72, 2.2], [[-0.2, 0, 0], [-0.75, 0, 0], [-0.2, 0, 0]]),
    quaternionTrack("UpperLegL", [0, 0.35, 0.85, 1.6, 2.2], [[0, 0, 0], [-0.75, 0, -0.1], [-0.45, 0, -0.15], [-0.2, 0, -0.08], [0, 0, 0]]),
    quaternionTrack("UpperLegR", [0, 0.35, 0.85, 1.6, 2.2], [[0, 0, 0], [-0.75, 0, 0.1], [-0.3, 0, 0.15], [-0.12, 0, 0.08], [0, 0, 0]]),
    quaternionTrack("LowerLegL", [0, 0.35, 0.85, 2.2], [[0, 0, 0], [1.1, 0, 0], [0.72, 0, 0], [0, 0, 0]]),
    quaternionTrack("LowerLegR", [0, 0.35, 0.85, 2.2], [[0, 0, 0], [1.1, 0, 0], [0.54, 0, 0], [0, 0, 0]]),
  ]),
);

animations.push(
  clip("LockingJump", 1.8, [
    positionTrack("Hips", [0, 0.34, 0.72, 1.15, 1.8], [[0, 0.9, 0.7], [0, 0.68, 0.7], [0, 1.48, 0.7], [0, 1.48, 0.7], [0, 0.9, 0.7]]),
    quaternionTrack("Chest", [0, 0.34, 0.72, 1.15, 1.8], [[0, 0, 0], [0.18, 0, 0], [-0.08, -0.08, -0.05], [-0.08, -0.08, -0.05], [0, 0, 0]]),
    quaternionTrack("Head", [0, 0.72, 1.15, 1.8], [[0, 0, 0], [-0.08, 0.16, -0.08], [-0.08, 0.16, -0.08], [0, 0, 0]]),
    quaternionTrack("UpperArmL", [0, 0.34, 0.72, 1.15, 1.8], [pose.openL, pose.neutralL, pose.pointL, pose.pointL, pose.openL]),
    quaternionTrack("LowerArmL", [0, 0.34, 0.72, 1.15, 1.8], [[-0.2, 0, 0], [-0.35, 0, 0], [-0.04, 0, 0], [-0.04, 0, 0], [-0.2, 0, 0]]),
    quaternionTrack("UpperArmR", [0, 0.34, 0.72, 1.15, 1.8], [pose.openR, pose.neutralR, pose.highR, pose.highR, pose.openR]),
    quaternionTrack("LowerArmR", [0, 0.34, 0.72, 1.15, 1.8], [[-0.2, 0, 0], [-0.4, 0, 0], [0, 0, 1.72], [0, 0, 1.72], [-0.2, 0, 0]]),
    quaternionTrack("HandR", [0, 0.72, 1.15, 1.8], [[0, 0, 0], [0.1, 0.18, 0.35], [0.1, 0.18, 0.35], [0, 0, 0]]),
    quaternionTrack("UpperLegL", [0, 0.34, 0.72, 1.15, 1.8], [[0, 0, 0], [-0.6, 0, -0.1], [-1.48, 0, -0.08], [-1.48, 0, -0.08], [0, 0, 0]]),
    quaternionTrack("LowerLegL", [0, 0.34, 0.72, 1.15, 1.8], [[0, 0, 0], [0.9, 0, 0], [1.42, 0, 0], [1.42, 0, 0], [0, 0, 0]]),
    quaternionTrack("FootL", [0, 0.72, 1.15, 1.8], [[0, 0, 0], [-0.32, 0, 0], [-0.32, 0, 0], [0, 0, 0]]),
    quaternionTrack("UpperLegR", [0, 0.34, 0.72, 1.15, 1.8], [[0, 0, 0], [-0.35, 0, 0.08], [-0.08, 0, 0.06], [-0.08, 0, 0.06], [0, 0, 0]]),
    quaternionTrack("LowerLegR", [0, 0.34, 0.72, 1.15, 1.8], [[0, 0, 0], [0.62, 0, 0], [0.18, 0, 0], [0.18, 0, 0], [0, 0, 0]]),
  ]),
);

animations.push(
  clip("IdentitySwitch", 1.2, [
    positionTrack("Hips", [0, 0.45, 0.8, 1.2], [[0, 0.9, 0.7], [0, 0.84, 0.7], [0, 0.9, 0.7], [0, 0.9, 0.7]]),
    quaternionTrack("Head", [0, 0.45, 0.8, 1.2], [[-0.08, 0.32, 0.08], [0.18, 0, 0], [-0.12, 0, 0], [0, 0.12, 0]]),
    quaternionTrack("UpperArmL", [0, 0.45, 0.8, 1.2], [pose.pointL, [-0.82, -0.18, -1.0], [-0.72, -0.12, -0.9], pose.neutralL]),
    quaternionTrack("UpperArmR", [0, 0.45, 0.8, 1.2], [pose.highR, [-0.82, 0.18, 1.0], [-0.72, 0.12, 0.9], pose.neutralR]),
    quaternionTrack("LowerArmL", [0, 0.45, 0.8, 1.2], [[-0.12, 0, 0], [-1.38, 0, 0], [-1.1, 0, 0], [-0.2, 0, 0]]),
    quaternionTrack("LowerArmR", [0, 0.45, 0.8, 1.2], [[-1.1, 0, 0], [-1.38, 0, 0], [-1.1, 0, 0], [-0.2, 0, 0]]),
  ]),
);

animations.push(
  clip("ReturnToIdle", 1.2, [
    positionTrack("Hips", [0, 0.5, 1.2], [[0, 0.9, 0.7], [0, 0.88, 0.7], [0, 0.9, 0.7]]),
    quaternionTrack("Head", [0, 0.5, 1.2], [[0, 0.12, 0], [0.15, 0, 0], [-0.08, 0.32, 0.08]]),
    quaternionTrack("UpperArmL", [0, 0.5, 1.2], [pose.neutralL, [-0.7, -0.16, -0.9], pose.pointL]),
    quaternionTrack("UpperArmR", [0, 0.5, 1.2], [pose.neutralR, [-0.7, 0.16, 0.9], pose.highR]),
    quaternionTrack("LowerArmL", [0, 0.5, 1.2], [[-0.2, 0, 0], [-1.25, 0, 0], [-0.12, 0, 0]]),
    quaternionTrack("LowerArmR", [0, 0.5, 1.2], [[-0.2, 0, 0], [-1.25, 0, 0], [-1.1, 0, 0]]),
  ]),
);

const exportScene = new THREE.Scene();
exportScene.name = "AndersCharacterAsset";
exportScene.add(character);
exportScene.updateMatrixWorld(true);

const exporter = new GLTFExporter();
const binary = await new Promise((resolve, reject) => {
  exporter.parse(
    exportScene,
    resolve,
    reject,
    {
      binary: true,
      animations,
      trs: true,
      onlyVisible: false,
    },
  );
});

fs.writeFileSync(outputPath, Buffer.from(binary));
console.log(`Wrote ${outputPath}`);
console.log(`Size ${(fs.statSync(outputPath).size / 1024).toFixed(1)} KiB`);
console.log(`Bones ${bones.length}`);
console.log(`Clips ${animations.map((item) => `${item.name}:${item.duration.toFixed(1)}s`).join(", ")}`);
