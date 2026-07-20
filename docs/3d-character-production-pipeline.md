# Studio character and locking animation replacement specification

The current `anders-locking-character.glb` is production-integrated and can be replaced without changing the React state machine as long as the following node names and animation clip names are retained.

## Blender scene conventions

- Blender: 4.2 LTS or newer.
- Units: Metric, unit scale `1.0`; one Blender unit equals one meter.
- Character standing height: 2.55–2.7 m in the stylized scene, including hair but excluding the optional cap crown.
- Up axis: +Z in Blender.
- Forward axis while authoring: -Y.
- GLB export axes: glTF defaults (+Y up, +Z forward after export conversion); do not add a manual 90° root correction.
- Apply mesh scale and rotation before rigging. Leave the armature object at location 0, rotation 0, scale 1.
- Put the sole contact plane at Blender Z = 0.

## Model and topology

- Preserve the current personality: large soft-geometric head, curtain hairstyle, warm friendly face, ivory structured shirt, graphite trousers, dark canvas shoes, and removable terracotta newsboy cap.
- Target 25k–45k triangles for the full character including clothing and hair.
- Use clean deformation loops at shoulders, elbows, hips, knees, wrists, and ankles.
- Keep clothing as separate watertight meshes where useful, but remove visible gaps at all joints.
- Give the shirt actual thickness at sleeves and hem. Add restrained sculpted folds at clavicle, underarm, waist compression, and elbows so the off-white material reads under warm light.
- Use flat-to-smooth hybrid normals or weighted normals; avoid faceted silhouette breaks on the face and hands.
- Use one 1k texture set for body/clothing when textures are necessary. Prefer material colors and AO detail over large painted maps.
- Cap origin and attachment must follow the head bone exactly. Provide a clean hidden state without leaving an empty floating strap.

## Humanoid rig mapping

Required exported bone names:

| Production bone | Required GLB name |
| --- | --- |
| global/root | `Root` |
| pelvis | `Hips` |
| lower spine | `Spine` |
| upper spine | `Chest` |
| neck | `Neck` |
| head | `Head` |
| left/right clavicle | `ClavicleL`, `ClavicleR` |
| left/right upper arm | `UpperArmL`, `UpperArmR` |
| left/right forearm | `LowerArmL`, `LowerArmR` |
| left/right hand | `HandL`, `HandR` |
| left/right thigh | `UpperLegL`, `UpperLegR` |
| left/right shin | `LowerLegL`, `LowerLegR` |
| left/right foot | `FootL`, `FootR` |

- A Mixamo skeleton may be the retarget source, but rename or map the final deformation bones to the table above before export.
- Add non-exported IK foot and hand controls for cleanup.
- Add optional toe bones for authoring; bake their result into the foot chain or retain them only if the web asset is updated consistently.
- Weight limit: maximum four bone influences per vertex.
- Normalize all weights and remove influences below 0.01.
- Shoulder vertices should blend through clavicle, chest, and upper arm; do not let the sleeve collapse into the torso.
- Test deep elbow flexion, crossed arms, overhead locks, single-leg support, 100° knee lift, and ankle dorsiflexion before animation cleanup.

## Reference retarget and timing

1. Import the user-provided MOV as a movie clip or image sequence at its source rate (approximately 33.119 fps).
2. Work in a 30 fps Blender scene after conforming the reference; do not interpret source frame numbers as 30 fps without time conversion.
3. Use approximately 3.8–13.9 seconds from the source as the primary phrase.
4. Retarget a compatible base groove only as a starting layer. The final arm pathways, pauses, wrists, chest, pelvis, head, and foot contacts must be keyed against the MOV.
5. Keep the sequence structure: entrance groove → anticipation → outward lock → hold/release → traveling knee accent → wrist/point phrase → opposite knee accent → larger full-body lock → final planted pose.
6. Use stepped keys temporarily to establish locks and freezes. Convert to Bezier after timing approval, keeping short flat tangents through holds.
7. Loose groove should use overlapping offsets; locked poses should arrive within 1–2 frames and hold 2–5 frames depending on the reference accent.

## Root motion and foot cleanup

- Author horizontal travel on `Hips` and keep `Root` as the stable scene root used by the web player.
- Start `WalkIn` at local forward position -2.8 and end near -0.6.
- Start `LockingDance` near -0.6 and finish near +0.7 so the existing camera rig remains valid.
- During every planted interval, add temporary foot-position constraints to the IK controls and verify zero world-space drift.
- Release constraints only during toe-off. Correct knee direction after each foot correction.
- Keep the center of mass over the support foot during freezes. The torso can counter-lean, but the pelvis must not float outside the support polygon without a deliberate recovery.
- Check contact in orthographic front, side, and floor views. Correct sole penetration and floating before polishing upper-body arcs.

## Hands, wrists, and locking cleanup

- Use relaxed, slightly cupped hand poses during groove.
- On points, extend the index silhouette without hyperextending the wrist.
- Wrist rolls must be driven through forearm roll plus wrist rotation; avoid rotating only the hand bone.
- Shoulder locks should include clavicle elevation/depression, chest opposition, a small head accent, and visible bent-knee compression.
- Add one-frame anticipation before major locks and a softer 3–6 frame release afterward.
- Maintain elbow volume with corrective shape keys if weights alone cannot hold the stylized sleeve.

## Actions and NLA organization

Export these exact actions as individual clips:

- `Idle` — 1.8 s
- `WalkIn` — about 3.2 s, root travel -2.8 to -0.6
- `EntranceGroove` — about 1.8 s
- `LockingDance` — 8–12 s; current integration expects about 9.8 s
- `FinalLock` — 1.2–1.8 s with a held final frame
- `IdentitySwitch` — 1.0–1.4 s, hands and head acknowledge the cap
- `ReturnToIdle` — 1.0–1.4 s

Keep one action per strip, mute all non-export strips before final export, and ensure every action has a key at its first and last frame. Remove accidental object animation from meshes and materials.

## GLB export

- Format: glTF Binary (`.glb`).
- Include: Selected Objects only; armature, skinned meshes, and the newsboy cap.
- Transform: +Y Up enabled; export scale 1.0.
- Geometry: apply modifiers; UVs on; normals on; tangents only if a normal map is used; vertex colors only if used.
- Skinning: include skinning; maximum four influences.
- Animation: export animations and NLA strips/actions as separate clips; always sample animations; force sampling at 30 fps; optimize animation size while preserving lock holds.
- Materials: embed images; use Principled BSDF; avoid unsupported nodes.
- Compression: run Meshopt/`gltfpack` after visual comparison. Target 1.5–3 MiB total, including all clips. If textures are added, encode them as KTX2 and keep the complete first-load 3D payload below roughly 5 MiB.
- Do not export lights, cameras, IK controls, constraints, hidden reference meshes, or the MOV plane.

## Web replacement checklist

1. Back up the current GLB.
2. Replace `public/models/anders-locking-character.glb` with the studio export.
3. Confirm the required mesh names `Shirt`, `NewsboyCap`, and `NewsboyCapBrim`, or update the three name checks in `CharacterModel.jsx`.
4. Run `npm run build`.
5. Parse the GLB and confirm all seven clip names and the humanoid bone names.
6. Test crossfades for visible snapping.
7. Verify feet in `WalkIn`, the two knee accents, all major freezes, and `FinalLock`.
8. Test the identity button twice quickly; the second input must remain blocked while the transition is busy.
9. Test desktop and a 390 × 844 mobile viewport with both hands and shoes visible.
10. Test `prefers-reduced-motion: reduce`, tab background/foreground behavior, WebGL fallback, and mixer cleanup after route navigation.
