# VACUUM KING — first-person rework

A first-person 3D salvage / progression game built with React, TypeScript,
Three.js, React Three Fiber, Drei, postprocessing and Zustand.

## Run

```sh
npm ci
npm run dev
npm run build
```

The live server binds `0.0.0.0:5173` and accepts Arena preview hosts. All models,
fonts and surface textures are served locally; no remote asset service is required.

## New direction

The original isometric pastel diorama has been replaced by an eye-level,
perspective-camera experience with a grounded industrial / conservation-reserve
art direction. The title screen is a live scene, not a screenshot. The first-person
extractor is a new original Blender model, with machined panels, fasteners, fins,
locking collars, a wide intake, OLED bezel, trigger grip and corrugated hose.

Presentation includes:

- Pointer-lock mouse look and a right-drag fallback; touch-drag looking on mobile.
- Accelerated, camera-relative walking and sprinting, subtle head bob and tool sway.
- A restrained crosshair, contextual item / power-requirement readout, recovery
  feedback, compass, terminal direction / distance and tank telemetry.
- A redesigned title screen, full equipment workshop with a live PBR model,
  destinations, contracts, archive, operator record, pause and settings interfaces.
- Procedural concrete / paving / soil / wood / bark textures and normal maps.
- Branched trees with instanced, alpha-cutout foliage clusters, instanced grass,
  fallen leaves, haze, custom atmospheric sky and dust motes.
- A concrete ranger pavilion, conservation monument, benches, lamps, planters,
  perimeter fencing and a lit industrial salvage terminal.
- ACES tone mapping; cinematic mode enables dynamic shadows, restrained bloom,
  vignette and subtle film grain. Performance mode disables the expensive passes
  and reduces foliage / grass density. Pixel density adapts to sustained frame
  pressure. Paused / interface backgrounds render on demand instead of continuously.

## Controls

| Action                    | Desktop                                        |
| ------------------------- | ---------------------------------------------- |
| Move                      | WASD / arrow keys                              |
| Look                      | Mouse (click the scene to capture the cursor)  |
| Look without pointer lock | Hold right mouse and drag                      |
| Extract                   | Hold left mouse or Space                       |
| Sprint                    | Shift                                          |
| Workshop                  | G                                              |
| Deposit                   | Approach the amber terminal, or press E nearby |
| Inventory                 | Tab                                            |
| Pause / release cursor    | Escape                                         |
| Controls reference        | H                                              |

The Begin / Continue button requests mouse capture. If the browser or embedded
preview declines that request, right-drag looking and keyboard movement still
work. Mobile provides directional, sprint and extraction controls, plus touch-drag
looking. Cursor capture is never required to use menu buttons.

## Gameplay

Start with 120 credits and a 20-item tank. Lightweight paper, cans and bottles are
clustered along the initial approach. Objects accelerate toward the actual
first-person nozzle in three dimensions, lift off the ground, rotate and shrink
near the intake. The suction cone uses view direction, distance, mass, strength
and obstacle visibility. Heavier objects need higher motor levels. Moving boxes
can scatter nearby salvage. Capacity prevents overfilling.

Deposit recovered cargo at the amber terminal to earn credits. Upgrade strength,
range, tank capacity and walking speed through five purchasable tiers each.
Combos enhance cargo value; rare golden finds are worth more. The first 25
recoveries award a 50-credit milestone. A one-time 60-second recovery contract
awards 100 credits for collecting 20 objects.

Five sequentially unlockable locations retain working collection and deposit
loops: Willow Reserve, The Galleria, Sunset District, Ironworks and Nova Isle.
The reserve has received the most substantial art rebuild. The other locations
have procedural layouts, textured structures and first-person-scale dressing;
they are not equally developed campaigns.

## Original asset pipeline

Blender 4.2's actual Python API generated the GLB assets included in this repo.
They are not downloaded third-party models. The editable source models include
`assets/vacuum.blend` and `assets/extractor.blend`.

```sh
blender --background --python assets/build_assets.py
blender --background --python assets/build_tool.py
blender --background --python assets/build_salvage.py
npm run assets:optimize
```

- `build_assets.py`: vacuum, bench, tree, cart, car, generator and energy prop.
- `build_tool.py`: the new first-person VX–01 industrial extractor.
- `build_salvage.py`: close-up aluminum can, PET bottle, crumpled printed paper,
  shipping carton with tape / barcode, and a wheeled refuse bin.

The scripts apply bevels, weighted normals and smart UV mapping before exporting
PBR GLBs. The optimizer deduplicates, flattens, joins material batches, welds and
prunes assets. There is no external Draco decoder; the models are uncompressed
GLBs. Environmental foliage and ground materials are authored procedurally in
TypeScript rather than exported from Blender.

The sandbox did not have a standalone Blender executable. The `bpy` 4.2 wheel
was installed and used for mesh creation and export. Missing, unused display
linkage was supplied by abort-only display symbols; no display call was made.
The normal Blender commands above need no sandbox-specific linkage. Rendering
and screenshots are produced by Three.js, not Blender.

Fonts are distributed locally by Fontsource under their package OFL licenses.
All game model / texture artwork and procedural audio are original to this project.

## Architecture

- `src/FirstPerson.tsx`: input, mouse capture, eye-level camera, movement, viewmodel.
- `src/World.tsx`: force integration, collections, effects and renderer setup.
- `src/Park.tsx`: reserve architecture, vegetation, local model loader and terminal.
- `src/materials.ts` / `src/Sky.tsx`: procedural PBR maps, foliage atlas and atmosphere.
- `src/Environments.tsx`: the other four sector layouts.
- `src/physics.ts`: lightweight obstacle collision and line-of-sight queries.
- `src/store.ts`: validated versioned save data, economy, upgrades and inventory.
- `src/audio.ts`: user-gesture-activated procedural motor and ambient sound.
- `src/main.tsx` / `src/style.css`: redesigned responsive interface.

Progress, cargo, currencies, equipment, inventory, contracts and preferences save
to `vacuum-king-v1` in localStorage. Invalid JSON and invalid fields are handled
with defaults. Reset progress is confirmation-protected. The new presentation
retains existing version-one progress.

## Verification

```sh
npm run build
# With the development server running:
npm run test:smoke
npm run test:rules
# Optional visual captures into /tmp:
node scripts/visual-check.mjs
```

The browser scripts use Playwright and the npm-packaged Sparticuz Chromium, or
`CHROMIUM_PATH`. Minimal Linux systems may require browser shared libraries.
They use performance mode for software-rendered verification. The smoke test
covers the title screen, actual rendered suction, movement, mouse-look state,
workshop purchases, reload persistence including cargo, settings, contract reward
rules, destination deployments, inventory, mobile layout and corrupted-save
recovery. A dev-only store bridge supplies test fixtures; it is removed from
production builds. Real physics collection is exercised through normal controls;
contract completion / world-economy fixtures are not manual playthroughs.

## Production limits

This is a playable independent browser-game implementation, **not a completed AAA
production or a photorealism / hardware-performance claim**. Collision and suction
use custom force integration and approximate obstacles, not Rapier rigid-body
stacking. There is no full LOD chain, destructible architecture, material-specific
licensed soundtrack, vast campaign or physical-mobile certification. Further work
should focus on environment-specific gameplay depth, collision refinement,
GPU/device profiling, richer animation and more realistic art variations.
