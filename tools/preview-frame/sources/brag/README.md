# Cornice launch video (Brag source)

The source behind `public/previews/brag.webm` (card), `brag-explainer.webm` and `brag.jpg`: an 11 s launch video for
**Cornice**, an invented avalanche-bulletin web app (the Skarda Range, its zones and the bulletin are fictional).
The app was built first, as "the project you just built"; then Brag (latent-spaces/brag at
`06379432a9243c951dfcc051153be18d2d261044`) was run on it with `/brag --tone polished --duration 11`. On Opus 5.5
/brag hands off to its bundled brag-slim flow, which builds the whole video itself with the tools on the machine
(here: headless Chromium via Playwright, FFmpeg, Python with NumPy).

| Path | What it is |
|---|---|
| `cornice/` | the project: `index.html`, `styles.css`, `components.js` (rose, hero, problem cards, slope check, verdict), `app.js`, `bulletin.js` (sample data), `README.md`; fonts expected in `cornice/fonts/` |
| `cornice/brag-output/brag-plan.md` | the skill's plan: answers, identity taken from the source, storyboard on a 120 bpm grid |
| `cornice/brag-output/work/film.html` | the video page: imports the project's own `components.js`, `app.js`, `bulletin.js` and `styles.css`; every frame is `seek(t)` |
| `cornice/brag-output/work/render.mjs` | renders the page frame by frame (1920x1080, 30 fps, 330 frames) |
| `cornice/brag-output/work/music.py` | the synthesized soundtrack (120 bpm, D minor, effects on the same grid); only in `brag.mp4`, the site's videos are silent |
| `cornice/brag-output/share-copy.txt` | the share caption the skill writes |

Not kept: fonts, frames, renders, `node_modules`.

## Packages (exact versions)

| What | Package | Version | File used |
|---|---|---|---|
| Sofia Sans (OFL) | `@fontsource-variable/sofia-sans` | 5.3.1 | `sofia-sans-latin-wght-normal.woff2` → `cornice/fonts/sofia-sans.woff2` |
| Sofia Sans Condensed (OFL) | `@fontsource-variable/sofia-sans-condensed` | 5.3.1 | `sofia-sans-condensed-latin-wght-normal.woff2` → `cornice/fonts/sofia-sans-condensed.woff2` |
| Playwright | `playwright` | the system install (Chromium) | |

## Rebuild

```sh
cp -r cornice /tmp/cornice && cd /tmp/cornice          # copy out of the repo
npm i --ignore-scripts @fontsource-variable/sofia-sans@5.3.1 @fontsource-variable/sofia-sans-condensed@5.3.1
# copy the two font files above into fonts/
python3 -m http.server 5420 --bind 127.0.0.1 &          # serve the project root
node brag-output/work/render.mjs http://127.0.0.1:5420/brag-output/work/film.html brag-output/work/frames
python3 -I brag-output/work/music.py brag-output/work/music.wav
# clean master (used for the site's videos):
ffmpeg -framerate 30 -i brag-output/work/frames/f%04d.png -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 brag-output/work/clean.mp4
# the skill's brag.mp4: same frames with the poster (t = 2.3 s, frame 69) replacing frame 0, plus the music
```

## Videos for the site

The card is the whole 11 s clean master (not `brag.mp4`, whose frame 0 is the baked-in poster and would flash on loop),
1280x720, two-pass VP9 CRF 16 (same flags as `sources/hyperframes/README.md`). Poster: t = 2.3 s, the full rose and headline.
Explainer: `record.mjs` with `configs/brag.json`, `--result clean.mp4 --size 1920x1080 --crf 12`.
