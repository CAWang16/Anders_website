# 3D story upgrade audit

## Source prototype

- Source of truth: `story-prototype.html`
- Recovery copy: `story-prototype.original.html`
- SHA-256 for both at backup time: `fb9bf042f7dbab89f5866033426c203b5e2239c3712e28874ecf53b2a01fb128`
- Launch method: open directly in a browser or serve as a static file.
- Rendering: Three.js r128 from a CDN, with GSAP and ScrollTrigger from CDNs. Chapter 3 uses inline SVG.
- Character construction: grouped sphere, cylinder, box, and lathe meshes. It is not a skinned mesh and contains no skeleton.
- Motion: scroll-driven GSAP values plus per-frame trigonometric limb rotation. Five fixed upper-body pose arrays are used for the dance. Walking alternates independent leg group rotations.
- Identity interaction: the newsboy cap is hidden above the character, then made visible and dropped by GSAP; the pale shirt group is thrown away to reveal another top. It is timeline-driven, not directly keyboard-operable.
- Reusable concepts: classroom, central doorway, after-class transition, white top/gray trousers, newsboy cap, Chinese identity-switch meaning, and character-led chapter presentation.
- Replaced systems: primitive character, independent joint motion, pose snapping, scroll-only choreography, flat lighting, unbounded render loop, and CDN runtime dependencies.

## Repository and migration decision

- Existing application: Vite 7 + React 19 + React Router.
- Added runtime: Three.js, React Three Fiber, and Drei.
- No framework migration was needed. The production implementation is a lazy-loaded `/story` route so the normal portfolio does not download the 3D runtime.
- No local GLB, GLTF, FBX, or humanoid animation assets existed before this work.
- `story-prototype.html` remains unchanged and available as the legacy reference.

## Reference audit

### Emons screenshot

The reference was used only for finish level: dense but controlled scene dressing, clean soft geometry, strong architectural framing, separated warm/cool materials, readable shadows, isometric-like clarity, and restrained interface hierarchy. No branding, vehicles, warehouse layout, or company identity was reproduced.

### Locking MOV

- Accessible local file: `Screen Recording 2026-07-18 at 4.27.24 PM.mov`
- Duration: 24.303 seconds
- Display size: 1322 × 1102
- Nominal frame rate: approximately 33.119 fps
- Selected phrase: approximately 3.8–13.9 seconds, adapted into the 9.8-second `LockingDance` clip.
- Observed movement: low bent-knee groove; alternating arm opens and crosses; sharp outward locks with short holds; releases back into bounce; forward pointing; knee-lift/kick accents; side-facing arm extension; traveling line handoff; torso/head accents; planted finishing shape.
- Loop decision: the selected section is better as a finite entrance-to-freeze performance than a literal loop. The production state machine returns through named clips instead of hiding the cut inside continuous procedural motion.

## Production implementation

- Route: `/story`
- Asset: `public/models/anders-locking-character.glb`
- Rig: 20 named humanoid bones with spine, chest, neck/head, clavicles, upper/lower arms, hands, pelvis, upper/lower legs, and feet.
- Rendering asset: 11 weighted `SkinnedMesh` objects sharing one skeleton. Hair, face, clothing, shoes, and cap are delivered inside the GLB.
- Animation controller: Three.js `AnimationMixer`, loop-once clips, clamped endings, mixer `finished` events, guarded transitions, and crossfades.
- Named clips: `Idle`, `WalkIn`, `EntranceGroove`, `LockingDance`, `FinalLock`, `IdentitySwitch`, and `ReturnToIdle`.
- Interaction: the identity action is a native semantic button outside the canvas. It cannot retrigger while switching.
- Accessibility: full semantic copy outside WebGL, skip/replay controls, visible focus rings, reduced-motion static final pose, and a WebGL fallback illustration.
- Performance: lazy route chunk, adaptive DPR, lower mobile shadow resolution, shared procedural materials, tab-visibility mixer pause, suspense loading, and asset preloading only within the lazy story bundle.

## Measured payload

- Rigged GLB with all clips: about 2.66 MiB (2,725 KiB).
- Textures: 0 bytes; the asset uses material colors and a small runtime-generated blackboard canvas texture.
- Production story JavaScript: about 995 KiB minified / 270 KiB gzip in the verified build.
- Normal site entry JavaScript after route splitting: about 243 KiB minified / 79 KiB gzip.
- Initial 3D route payload before HTTP transfer compression: about 3.65 MiB plus CSS.
- Main mobile compromise: DPR caps at 1.35 and shadow map resolution drops from 2048 to 1024.

## Verification summary

- The GLB was parsed independently after export: 20 bones, 11 skinned meshes, and 7 named clips.
- The clean temporary build transformed 623 modules and completed without compile errors.
- Desktop browser verification covered loading, walking/dance state progression, final lock, full-body framing, identity switching, replay/skip presence, and console errors.
- Mobile verification used a 390 × 844 viewport and confirmed full-body final framing and visible controls.
- No third-party model or animation was downloaded; the only choreography source is the user-provided MOV.

## Known production limits

The included asset is a genuine skeletal GLB and the site is fully functional, but it was generated locally from procedural low-poly surfaces rather than sculpted, retopologized, and hand-weighted in Blender. The authored bone animation follows the reference phrase and has intentional locks, freezes, wrist rotation, knee accents, weight shifts, and root travel, but it is not optical motion capture or a frame-exact retarget of the performer. See `docs/3d-character-production-pipeline.md` for the studio asset replacement specification.
