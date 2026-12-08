# Saggar launch film (Video Shotcraft source)

The film behind `public/previews/video-shotcraft.webm` (card), `video-shotcraft-explainer.webm` and `video-shotcraft.jpg`: a 12 s launch film for **Saggar**, an invented kiln-firing log for small pottery studios (studio, kilns, firings and glazes are all fictional). Made following the Video Shotcraft skill (Vincentwei1021/video-shotcraft at `4f1fa2d735fae349f40500d9b77d4d478cc56609`) in its "autonomous free creation" mode: a real web app is built and served, its pages are captured with the skill's capture template (full page at 2x, per-element cutouts, `layout.json`), then three of the skill's shot recipe cards are rebuilt on those captures in Remotion.

| Shot | Frames | Shot card (skill) | What happens |
|---|---|---|---|
| 1 Brand open | 0–72 | `brand-ink-open` | the kiln-arch mark draws, "saggar" is pressed in glyph by glyph, the kicker types, 1 s still hold, lift-and-fade exit |
| 2 Live firing | 72–222 | `spotlight-hero-card` | the Firings page in a dark room, a warm spotlight searches three cards and locks on Firing 217 (live, 1,204 °C), push to a left oblique close-up, the card rises, two outline-beam laps, a page-space note, reseat, hold |
| 3 Glaze library | 222–360 | `deck-deal-flyin` | a pile of the 24 real glaze-test cards on a brushed bench, anticipation, a hard-accelerating deal into the Glaze tests grid, the camera chases and settles on a runway view; count line and wordmark sign off |

Timings and parameters follow each card's demo (compressed to fit 12 s); the code here is our own rewrite, not the skill's files. Palette and type come from the app itself (bone paper, ink, one flame-orange accent; Bricolage Grotesque and IBM Plex Mono), reversed onto a dark stage. No audio (the previews are silent), so the skill's sound stage was skipped.

| Path | What it is |
|---|---|
| `app/` | the Saggar web app (static HTML/CSS/JS): `firings.html`, `glazes.html`; fonts expected in `app/fonts/` |
| `capture/capture-config.mjs` | the CONFIG used with the skill's `assets/scripts/capture-template.mjs` |
| `capture/hires.mjs` | the 4x cutout of the hero card (sharp text in the close-up) |
| `src/live-layout.json` | the layout file the capture wrote (page heights, element boxes) |
| `src/Promo.tsx` | the timeline (`SHOTS`), composition `SaggarPromo`, 1920x1080, 30 fps, 360 frames |
| `src/BrandOpen.tsx`, `src/Spotlight.tsx`, `src/Deal.tsx` | the three shots |
| `src/Cam.tsx`, `src/lib.tsx` | 2.5D page camera (CSS `zoom` + perspective), easing, tokens, fonts, grain, mark |

Kept: source only. Not kept: captures (`public/textures/live/`), fonts, `node_modules`, renders.
Source files start with `// @ts-nocheck` only because the site's `astro check` covers the whole repo; drop it to type-check in the project.

## npm packages (exact versions)

| Package | Version |
|---|---|
| `remotion`, `@remotion/cli` | 4.0.484 (the skill's template pin) |
| `react`, `react-dom` | 19.2.7 |
| `puppeteer-core` | 24.10.0 (capture; uses the system Chromium, no browser download) |
| `@fontsource-variable/bricolage-grotesque` (OFL) | 5.3.0, `bricolage-grotesque-latin-standard-normal.woff2` → `brico.woff2` |
| `@fontsource/ibm-plex-mono` (OFL) | 5.3.0, latin 400/500/600 → `plexmono-<w>.woff2` |
| `typescript`, `@types/react` | 6.0.3, 19.2.17 (dev) |

## Rebuild

Copy this folder out of the repo, then:

```sh
npm install --ignore-scripts
mkdir -p app/fonts public/fonts public/textures/live
# copy the font files listed above into app/fonts/ and public/fonts/
(cd app && python3 -m http.server 5311 --bind 127.0.0.1 &)
# capture: paste capture/capture-config.mjs over the CONFIG of the skill's capture-template.mjs, save it as capture/capture.mjs
node capture/capture.mjs && node capture/hires.mjs
npx remotion render src/index.ts SaggarPromo out/promo.mp4 --codec=h264 --crf=8 --color-space=bt709
```

`remotion.config.ts` points Remotion at a local headless Chromium (`/opt/pw-browsers/chromium_headless_shell`); change or remove that line elsewhere. The explainer uses the first 11.5 s of the render.
