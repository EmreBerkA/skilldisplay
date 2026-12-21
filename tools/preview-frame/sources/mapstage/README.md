# MapStage preview source

Preview for **MapStage** (`hopechen067/MapStage`, folder `mapstage/`, reviewed commit
`de55c81d1aa3f2ada429a1c3d5eb920a74e4c36a`, review log #63). The film is the skill's own output:
one `story.json` played by the skill's runtime (`site/host.html`, `MapStage.mount`, `seek(t)`) and shot
frame by frame with the skill's two-stage renderer (`runtime/render.mjs preview` → `approve` → `final`).
Nothing from the skill is copied here; only the demo story and the tools that wrap the result.

## Files

| File | What it is |
|---|---|
| `story.json` | The demo story the skill rendered (`site/work/hannibal.json` in the sandbox copy of the skill): 10 places, one primary route, 7 name beats, 4 camera shots, 4 caption cards, `look.basemap: "paper"` + `parchment` skin, terrain ×1.4, 12 s @ 30 fps. v2 timing: every camera move ends before the next card appears, the Alps close-up uses an explicit `center`/`zoom` (a `fit` put Trebia at the frame edge), and the camera settles on the final wide at 10.6 s and holds still to the last frame. v3: no Trebia stamp (see below). |
| `pw-shim.js` | Sandbox-only Playwright wrapper (see "Blocked hosts"). Installed as `node_modules/playwright/index.js` in a folder put on `NODE_PATH`, so the skill's `runtime/lib/pw.mjs` picks it up. |
| `card.html` | Compositor for the card: the skill's 1080p frames plus one plain-words statement over the opening wide shot (0–2.6 s); in `explainer` mode no statement, only a small terrain credit at the end (fades in at 10.8 s, once the camera is still). Laid out at 1280×720 CSS px, recorded at device scale 1.5 (1920×1080). |
| `record-card.mjs` | Renders `card.html` over each frame (`f#####.jpg` from `final/`) to PNGs. |

## Re-render

```sh
# sandbox (outside the repo)
git clone https://github.com/hopechen067/MapStage.git src && git -C src checkout de55c81d1aa3f2ada429a1c3d5eb920a74e4c36a
mkdir -p skills && cp -R src/mapstage skills/mapstage            # the README's install step, inside the sandbox
mkdir -p skills/mapstage/site/work && cp story.json skills/mapstage/site/work/hannibal.json
mkdir run && cd run && echo '{"private":true}' > package.json \
  && npm i --ignore-scripts --save-exact playwright@1.63.0 pngjs@7.0.0 && cd ..   # Chromium 1243 (bundled with 1.63.0), preinstalled
mkdir -p vendor/ml && (cd vendor && npm pack maplibre-gl@5.6.0 && tar xzf maplibre-gl-5.6.0.tgz -C ml)
mkdir -p tilecache pwshim/node_modules/playwright && cp pw-shim.js pwshim/node_modules/playwright/index.js

cd skills/mapstage && node site/serve.mjs &                      # 127.0.0.1:8770
export NODE_PATH=$PWD/../../pwshim/node_modules SHIM_DSF=1.5
node runtime/render.mjs preview --story work/hannibal.json --out ../../out/hannibal   # 960x540@10 + QA + contact sheet
node runtime/render.mjs approve --out ../../out/hannibal
node runtime/render.mjs final   --out ../../out/hannibal         # 1920x1080@30, final/f#####.jpg + final.mp4 + QA

# card and explainer result clip (repo fonts from npm ci)
node record-card.mjs out/hannibal/final <repo>/node_modules/@fontsource/ibm-plex-sans/files out/card card
node record-card.mjs out/hannibal/final <repo>/node_modules/@fontsource/ibm-plex-sans/files out/expl explainer
```

Note: the explicit `zoom` of the Alps shot is in 1280×720 CSS px, so it frames correctly only in `final` (the 960×540 preview is 640×360 CSS px and looks one zoom level closer there).

Then encode as in `tools/preview-frame/README.md` (card from `out/card/c%05d.png`, explainer via
`record.mjs --result` with a lossless clip from `out/expl`, starting 1.2 s in). v2: card CRF 33, explainer two-pass CRF 33 (CRF 20 is 12.6 MB: the relief is dense real detail).

## v3 (2026-12-21)

Emre found the tilted red "Trebia" stamp at the end careless, so v3 drops it: the stamp beat is removed from `story.json` and the film ends on the still final wide, where the route already ends at the red Trebia marker. The v3 files were not re-rendered. The stamp only appeared after the camera had stopped (card 10.8 s, explainer about 16 s), so its box was replaced in every later frame with the same box from the last still frame before it (card 10.7 s, explainer 15.9 s), feathered 10 px; during the explainer's fade to the end card (RGB 20,20,18) the patch follows the fade measured just left of the box. The result was checked frame by frame, then re-encoded (card CRF 33, 2.73 MB; explainer two-pass CRF 33, 5.43 MB); the poster is the card's last frame (134 KB). A re-render from this `story.json` gives the same film.

## Blocked hosts and what stood in (sandbox only)

The cloud sandbox reaches only some of the hosts the skill uses. `pw-shim.js` routes them inside the browser:

- `unpkg.com/maplibre-gl@5.6.0` → the same pinned version from the npm registry (`npm pack`, integrity-checked).
- Mapterhorn DEM (`tiles.mapterhorn.com`, 512 px terrarium WebP) → AWS Terrain Tiles (`s3.amazonaws.com/elevation-tiles-prod/terrarium`, 256 px terrarium PNG), four tiles at z+1 stitched into each 512 px tile. Both are terrarium-encoded and both are named in the skill (its `DEM_PRESETS.terrarium` is this AWS source).
- OpenFreeMap vector tiles → an empty tileset. The skill would draw water, rivers and coast lines from them; here the sea and coast come from the DEM's bathymetry through the `paper` basemap's elevation colours. No rivers are drawn.
- Google Fonts (Noto Serif SC, used by the labels and cards) answered and was used as is.
- MapLibre's attribution box is hidden, because it named sources that were not used; the terrain credit is below and at the end of the explainer.
- `SHIM_DSF=1.5`: a 1920×1080 viewport becomes 1280×720 CSS px at device scale 1.5, so labels and route lines are 1.5× larger and stay readable at card size. The skill's recording path leaves MapLibre's `pixelRatio` to the device, so the map draws at the full 1920×1080.

The approve step was done by the preview job after studying the 960×540 preview and its contact sheet (no live user in a scheduled run).

## Data credits

- Terrain and bathymetry: AWS Terrain Tiles (Terrarium), from Mapzen; sources include SRTM, ETOPO1, GMTED2010 and others (see the `joerd` attribution list). No photos or footage are used.
- Labels and cards: Noto Serif SC (SIL OFL 1.1), via Google Fonts. Statement and credit: IBM Plex Sans (SIL OFL 1.1), from `@fontsource`.
- Facts on the cards: 37 elephants rafted over the Rhône (Polybius 3.42–46); 15 days to cross the Alps (Polybius 3.56). Places are ancient sites at modern coordinates; the Rhône crossing and the Alpine pass are debated, so they are labelled as the river and the range, not as precise points.
