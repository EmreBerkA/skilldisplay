# Three.js Game Skills preview source: Skerrow

The game behind `public/previews/threejs-game-skills.webm` (card), `threejs-game-skills-explainer.webm` and `threejs-game-skills.jpg`: **Skerrow**, an original iceboat racer on black lake ice at dusk, built with the Three.js Game Skills (majidmanzarpour/threejs-game-skills at `8cbda8bbfeb9b47b4c683bc32edb9bf04e3e16e2`, installed with its `install.sh --claude`). Skills used: `threejs-game-director` (phase order, premium bar, scorecard), `threejs-gameplay-systems` (scaffold, design brief, core loop, game feel), `threejs-aaa-graphics-builder` (authored models, sky, material and post recipes), `threejs-aaa-vfx-builder` (five-beat gate effect, pooled zero-alloc particles, ribbon trails, HDR rules), `threejs-game-ui-designer` (HUD zones and states). The three paid asset generators (Tripo, Gemini, ElevenLabs) were not used and no keys were set: every model, texture and sound is made in code. No skill files are copied here.

Everything on screen is the running game. A bot drives the player's boat through the same intents a player sends (steer, sheet); the film only picks camera blends.

## Files

This folder holds only the files written for the game. To rebuild, create the scaffold with the skill and copy these files over it:

```sh
python3 ~/.claude/skills/threejs-gameplay-systems/scripts/create_threejs_game.py ./skerrow
cp -r tools/preview-frame/sources/threejs-game-skills/. ./skerrow/
rm -r ./skerrow/src/core/InputController.ts ./skerrow/src/core/Loop.ts ./skerrow/src/core/Renderer.ts \
      ./skerrow/src/entities/Pickup.ts ./skerrow/src/entities/Player.ts ./skerrow/src/systems/AudioSystem.ts \
      ./skerrow/src/systems/CollisionSystem.ts ./skerrow/src/systems/DebugTools.ts   # scaffold files the game replaces
```

Each `.ts` file starts with `// @ts-nocheck` because the site's `astro check` covers the whole repo, where `three` is not installed; inside the game project `npx tsc --noEmit -p .` checks them (strict, as the scaffold sets it).

From the scaffold, unchanged: `src/utils/random.ts` (seeded RNG), `src/utils/dispose.ts`, `src/vite-env.d.ts` (diagnostics and test-hook types), `tsconfig.json`, `vite.config.ts`, `tests/`, `scripts/inspect-threejs-canvas.mjs`.

- `src/game/BoatSim.ts`: iceboat physics: apparent wind on a trimmed sail (no-go zone, drive curve), runner grip and slip, heel and hiking (the windward runner lifts past a heel threshold), spin-outs on pressure ridges or too much heel, gate crossings, typed events (`gate`, `gust`, `lift`, `touchdown`, `spin`, `finish`).
- `src/game/Autopilot.ts`: racing line through the gates and a pure-pursuit pilot; also the record ghost (a second pilot that eases its sheet earlier in gusts).
- `src/game/config.ts`: wind, low sun, tuning, eight gates, three ridges, shacks, gust bands.
- `src/game/Game.ts`: fixed 120 Hz step, events to VFX/HUD/audio/camera, planar reflection pass and HDR post, pause and finish overlays, the scaffold's test hooks, and the film hook (`window.__SKERROW_FILM__.renderFrame(n)` replays the race from the gun with the fixed step, so every frame is exact).
- `src/game/Film.ts`: film frame 0 = race time 27.7 s; camera blend timeline.
- `src/entities/IceBoatModel.ts`: hero boat in code: lofted hull with decals, arched runner plank, steel runners in chocks, raked wing mast and shrouds, boom, a cambered sail rebuilt every frame (twist, camber, leech flutter) with backlight translucency, skipper; rolls about the leeward runner.
- `src/world/Sky.ts`: dusk sky function shared by the dome and a patched fog chunk, so the distance fades into the sky colour behind it. `Ice.ts`: black ice with crack network, bubble streaks, wind-blown snow, mirror from the reflection pass weighted by Fresnel. `Shore.ts`: hill rings and 3,600 instanced pines. `Props.ts`: gates (striped poles, lamps, pennants, number boards, painted timing line), ice-fishing shacks with lit windows and stovepipes, instanced pressure-ridge slabs with fake translucency.
- `src/vfx/Particles.ts`: pooled powder (runner spray, stovepipe smoke, gust snow-snakes) lit by forward scattering of the low sun, faded where quads meet the ice; additive HDR ice chips stretched along velocity. `Trails.ts`: runner scratch ribbons that break where a runner lifts. `GateFx.ts`: gate passage in five beats (lamps pulse faster on approach, timing line warms, a cold light rail races out to both poles, lamps snap white and cool through amber).
- `src/systems/`: `CameraRig.ts` (chase, track, high; blends swing wide of the rig; trauma shake and FOV punch), `PostFX.ts` (HalfFloat MSAA composer, selective bloom at threshold 1.5, OutputPass ACES, vignette and light grain), `Hud.ts` (gate ticks, race time, delta to the record, minimap, wind, heel gauge with RUNNER UP, speed with segment bar, event banner, gust alert), `Audio.ts` (procedural runner hiss and gate chime; silent in the film).
- `film/render.mjs`: serves `dist/`, opens `?film` in headless Chromium with software WebGL (SwiftShader) at 1920x1080 and writes one PNG per frame.

## Design (per threejs-gameplay-systems)

- **Brief.** Promise: sail a 4 m iceboat past 60 knots across black ice before the light goes. Verb: steer; secondary: trim the sheet. Every 5–30 s: line up the next gate, ride or ease a gust. Over minutes: two laps of eight gates against the record ghost. Lose time by spinning out (ridge or over-heel); restart with R.
- **Core loop.** Player steers and trims to cross gates in order while gusts and ridges create risk; a clean gust ride gives speed (and a better split), over-heeling or hitting a ridge spins the boat and costs seconds.
- **Level plan.** Start heading into the low sun; gate 2 by the shack village; a gust band crosses the first leg; ridges flank the leg on both sides; the loop turns back downwind past gates 4–8.

## Storyboard (10 s card, 300 frames)

| Time | Shot |
|---|---|
| 0–3.3 s | Chase cam low behind the windward quarter, into the sun: the boat runs at gate 2, lamps pulsing, the record ghost a pale sail ahead; at 2.3 s the crossing fires the light rail and the split (+0.14) drops in. |
| 3.3–6.5 s | The camera swings wide to a low front three-quarter: the gust arrives (alert, FOV punch), the boat heels, the windward runner lifts half a metre (RUNNER UP), speed climbs from 56 to 67 kn. |
| 6.5–10 s | Swing out to the raised broadcast cam: overtaking the ghost (delta turns blue), runner trails behind, gate 3 at 8.95 s with its rail flash and a −0.16 split. |

## Rebuild

```sh
cd skerrow
npm install --ignore-scripts          # versions pinned in package.json
npx tsc --noEmit -p . && npx vite build
# frames: two halves in parallel took about 3.5 min here (about 1.3 s a frame each)
CHROMIUM_PATH=/opt/pw-browsers/chromium node film/render.mjs --out frames --from 0 --to 150 &
CHROMIUM_PATH=/opt/pw-browsers/chromium node film/render.mjs --out frames --from 150 --to 300
# card: result only, 1280x720 VP9, 10 s
ffmpeg -framerate 30 -i frames/f%04d.png -an -vf "scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 threejs-game-skills.webm
# poster: frame 112 (3.7 s), the sail lit against the low sun
ffmpeg -i frames/f0112.png -vf scale=1280:720:flags=lanczos -q:v 3 threejs-game-skills.jpg
# explainer: the result from 1.1 s to 9.27 s (both gate passes and the overtake), CRF 20
ffmpeg -framerate 30 -start_number 33 -i frames/f%04d.png -frames:v 245 -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p result_expl.mp4
node tools/preview-frame/record.mjs tools/preview-frame/configs/threejs-game-skills.json \
  --result result_expl.mp4 --size 1920x1080 --crf 20 --master /tmp/threejs-game-skills-explainer.mkv \
  --out public/previews/threejs-game-skills-explainer.webm
```

Card: 10.0 s, 1280x720, 2.88 MB at CRF 30. Poster: 99 KB. Explainer: 15.07 s, 1920x1080, 5.86 MB at CRF 20.

Fonts: Big Shoulders Display and Archivo (OFL) from `@fontsource`; three 0.184.0, Vite 8.0.13, TypeScript 6.0.3 (the scaffold's pins), all installed with `--ignore-scripts`. FFmpeg 6.1.
