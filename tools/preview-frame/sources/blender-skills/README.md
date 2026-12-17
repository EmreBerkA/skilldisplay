# Blender Skills preview source: Cinder Ridge lookout

The scene behind `public/previews/blender-skills.webm` (card), `blender-skills-explainer.webm` and `blender-skills.jpg`: a game-ready fire-lookout tower for *Cinder Ridge*, an invented wildfire-watch game, shown on its summit in a thunderstorm at dusk. Built headless with Blender 5.3.1 and the skill's own scripts (EL4CTEO/blender-skills at `71f20f214239fa50b39b5a5fce7bc374899c9848`), called through its `blender-core/scripts/run_in_blender.py`. No skill files are copied here: the shell scripts call them by path. Everything is invented and unbranded; no images, HDRIs or models were downloaded.

## Brief

"Build a game-ready fire lookout for Cinder Ridge, our wildfire game, and show it on its ridge in a storm." Routed by `blender-core` to the `blender-workflow-recipes` playbooks 1 (game prop, mid-poly), 6 (procedural environment) and 9 (mood/weather shot).

## Files

| File | Job |
|---|---|
| `build_lookout.py` | Ours. `SM_Lookout` at real scale with bmesh: four tapered steel legs on sunk footings, girts and X-braces, eight switchback flights with landings, a catwalk with railing and knee braces, a 4.3 m cab (board-and-batten siding, window band with mullions, storm shutters propped open), a hip roof with lightning rod and anemometer, a firefinder inside. One object, six material slots. Perimeter members meet in a pinwheel so no faces overlap. |
| `make_asset.sh` | The asset half, all skill scripts: `uv_pack.py` (smart), `texel_density.py`, `apply_stack.py --preset midpoly` (bevel + weighted normals), six `build_pbr_material.py` presets, `qa_check.py --profile game`, `mesh_stats.py --budget pc`, `make_lods.py`, `export_asset.py --preset godot`. |
| `build_flora.py` | Ours. Scatter sources: four subalpine firs (8.5–19 m, many drooping whorls), two fire-killed snags, three rocks. |
| `place_scene.py` | Ours. Sets the tower on the flattened summit, masks the scatter (pad, lens, a burn scar of snags), two tungsten cab lamps (2700 K), the locked-off camera (48 mm, 95 m out, at cab height). Also quiets the terrain material's snow band (the ridge sits below the snow line) and adds a reroute in front of its BSDF to work around a `surface_weather.py` bug (below). |
| `make_scene.sh` | The scene half, skill scripts except ours: `terrain.py` (900 m, ridged, 40 erosion steps, flattened pad), `scatter.py` ×3, `scene_mood.py --time blue_hour` (sky, sun below the horizon behind the tower, height fog), `precipitation.py` (rain at 8 drops/m³, 85,300 streaks, a 60-frame seamless loop), `surface_weather.py` ×2 (soaked tower with puddles and streaks, lightly wet grass), `lightning.py` (two strikes, three return strokes each), then `add_clouds.py`. |
| `add_clouds.py` | Ours. A storm cloud deck: one heterogeneous volume (noise coverage, lumpy flat base, thinning into the horizon haze), so the sky has form and the flash has clouds to light. Not part of the skill. |
| `render_film.py` | Ours. Renders and assembles the 10 s shot on CPU (below). |
| `make_film.sh` | Runs the renders and encodes the card, poster and the 1080p result clip for the explainer. |

## How the film is rendered (CPU only)

A full Cycles frame of this scene (fog, cloud volume, rain streaks) would take around a quarter of an hour at 1080p on the sandbox's 4 CPU cores (measured: 54 s at 640×360 and 16 samples without rain, 45 s for the rain alone at 1080p), far too slow for 300 frames. The shot is therefore a locked-off camera with a slow lens creep (1.00 → 1.16×), which for a pinhole camera is exactly a crop of a wider frame, and it is put together in linear light:

1. **Plates**, 2240×1260, 32 spp, OpenImageDenoise, fog and clouds: `A` between flashes (bolt hidden), `B` at the lightning peak. `lightning.py` keys the flash lamp, the bolt's emission and the sky flash with one envelope v(t), so any frame is exactly `A + v(t)·(B − A)`. A soft glow around the bolt is added from `B − A`.
2. **Rain**, the 60 frames of `precipitation.py`'s seamless loop (frame 61 = frame 1), 2240×1260, 16 spp, film transparent, with every other object left out: the rain box sits in the 33 m in front of the lens, where no tree, slope or tower is. Looped five times and brightened by the same v(t) at each flash. In the assembly the faint sub-pixel speckle of far drops (alpha below 0.25) is dropped and each streak gets a ±5 px blur along its measured 9° fall line, which joins the dotted 16-sample streaks like a short shutter would. Why: the first pass (25 drops/m³, 266,563 streaks, every speckle kept) looked right but its 1080p explainer was 32 MB at CRF 20 against a 6 MB budget; per the protocol the noise was made subtler instead of raising the CRF.
3. **Assemble** (Blender's own Python and numpy): crop and resample both to 1920×1080 per frame, lay the rain over, save through the scene's view transform (AgX, "Punchy" look, exposure set here).

The ripples in the puddles are frozen with the plate; everything else moves as rendered.

## Problems found in the skill (reported, not patched)

- `surface_weather.py` re-links BSDF inputs by the source socket's identifier, so it fails (`KeyError: 'Result_Color'`) on the material `terrain.py --material` builds (a Mix node feeds Base Color). Worked around with a reroute in `place_scene.py`.
- `make_lods.py` hides LOD1 and up; `export_asset.py` then exports only LOD0, even with the LODs named in `--objects`. Unhidden before export in `make_asset.sh`.
- `review_shots.py` (the headless "look" step) needs Workbench, which needs EGL/OpenGL; the sandbox has none, so visual checks were Cycles renders instead.
- `lightning.py`'s bolt stays visible as a dark line between flashes (emission 0); hidden in plate A here.

## Rebuild

```sh
# Blender 5.3.1 from download.blender.org (blender-5.3.1-linux-x64.tar.xz, SHA-256 checked against blender-5.3.1.sha256)
export BLENDER_EXE=/path/to/blender-5.3.1-linux-x64/blender
git clone https://github.com/EL4CTEO/blender-skills && git -C blender-skills checkout 71f20f214239fa50b39b5a5fce7bc374899c9848
export SK=$PWD/blender-skills/skills
mkdir work && cd work && cp -r /path/to/this/folder src
./src/make_asset.sh && ./src/make_scene.sh && ./src/make_film.sh
```

FFmpeg 6.1 for encoding. Nothing else is installed.
