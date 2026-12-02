# UI UX Pro Max preview source (v2): Kade, journey screen

The screen behind `public/previews/ui-ux-pro-max.webm` (card), `ui-ux-pro-max-explainer.webm` and `ui-ux-pro-max.jpg`. Made with the UI UX Pro Max skill (nextlevelbuilder/ui-ux-pro-max-skill `.claude/skills/ui-ux-pro-max` at `8dcc92c1970fa40d204dcdcce42bda9862371501`): the journey screen of Kade, a city transit app, from Ropewalk to Glassworks. App, city, lines, stops and times are all invented. No images: the screen is type, colour, layout and live data only.

v2 replaces the Selvane meteorite auction (v1), whose drawn lot images pulled attention from the interface.

- `design-system/kade/`: what the skill wrote. `MASTER.md`, `tokens.css` and `tokens.json` are its output, unchanged, from
  `python3 scripts/search.py "public transit live departures journey planner dark mode" --design-system --variance 7 --motion 5 --density 7 --persist --tokens css -p "Kade" --page "journey" --output-dir <here>`
  (Public Transit Guide profile: Flat Design, "Transit blue + line colors" `#2563EB` / `#0891B2` / accent `#EA580C`, Lexend Mega / Public Sans, avoid complex shadows, 3D effects and colour-only indicators; "dark mode" in the query makes the skill derive its dark palette).
  `pages/journey.md` was created by the skill (`--page "journey"`) and then filled in with the page's overrides, following its Master + Overrides pattern: graphite ground instead of slate, line colours, Lexend Mega for figures only, flat corners, no overshoot on the list stagger (the skill's own motion "Don't"), delays shown as words and minutes as well as red (from `"color only indicators" --domain ux`), one atomic live status message (`"live status update screen reader" --domain ux`), a persistent alert.
- `index.html`: the screen itself (plain HTML, CSS and JS, no libraries). Open it in a browser and it runs live: the delay arrives after 2.6 s, the list re-ranks, and clicking a route or Start journey really works. With `?film` it runs on a set clock (`window.__frame(t)`) and scripted clicks so it can be filmed frame by frame. Times before 0 draw the design-system build-up used at the start of the explainer.
- `film.mjs`: films the screen at 1920x1080, 30 fps: the screen rises in, M2 is delayed 8 min, the list re-ranks, the camera eases in and the pointer picks the new fastest route, the route panel rebuilds, the pointer presses Start journey, the camera eases back.

Nothing from the skill itself (SKILL.md, scripts, CSV data) is stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/lexend-mega` | 5.3.0 | figures and wordmark (OFL-1.1) |
| `@fontsource-variable/public-sans` | 5.3.0 | all text (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/ui-ux-pro-max
npm i --no-save --ignore-scripts @fontsource/lexend-mega@5.3.0 @fontsource-variable/public-sans@5.3.0   # node_modules stays untracked
# open index.html in a browser to use the screen; or film it:
node film.mjs --out kade.mp4                              # card film: 315 frames, 10.5 s, x264 CRF 8 master
node film.mjs --out kade-build.mp4 --from -2.2 --end 9    # explainer's result: build-up + screen, 11.2 s
# study stills only: node film.mjs --stills 3.0,5.0,8.6 --out study

# card: result only, 1280x720 VP9
ffmpeg -i kade.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/ui-ux-pro-max.webm
# poster: frame 258 (t = 8.6 s), the journey started on the new route
ffmpeg -i kade.mp4 -vf "select=eq(n\,258),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/ui-ux-pro-max.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/ui-ux-pro-max.json \
  --result tools/preview-frame/sources/ui-ux-pro-max/kade-build.mp4 --size 1920x1080 --crf 13 \
  --master /tmp/ui-ux-pro-max-explainer.mkv --out public/previews/ui-ux-pro-max-explainer.webm
```
