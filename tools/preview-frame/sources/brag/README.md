# Cornice launch video (Brag source)

The source behind `public/previews/brag.webm` (card), `brag-explainer.webm` and `brag.jpg`: an 11 s launch video for
**Cornice**, an invented avalanche-bulletin web app (the Skarda Range, its zones and the bulletin are fictional).
The app was built first, as "the project you just built"; then Brag (latent-spaces/brag at
`06379432a9243c951dfcc051153be18d2d261044`) was run on it with `/brag --tone polished --duration 11`. On Opus 5.5
/brag hands off to its bundled brag-slim flow, which builds the whole video itself with the tools on the machine
(here: headless Chromium via Playwright, FFmpeg, Python with NumPy).

**Redo (2026-12-09), images.** The first version was type and charts only. Now the app has images (a cover image
behind today's danger, one image per avalanche problem, a photo of the line in the slope check), and the film is
carried by them: the cover image is the hook, lands as the app's hero, the check happens on the slope photo, and the
end card sits on a cornice close-up. The rose, the slope check, the verdict and the end card are kept.

| Path | What it is |
|---|---|
| `cornice/` | the project: `index.html`, `styles.css`, `components.js` (rose, hero, problem cards, slope check, verdict), `app.js`, `bulletin.js` (sample data), `README.md`; fonts expected in `cornice/fonts/`, images in `cornice/img/` (not committed, see below) |
| `cornice/brag-output/brag-plan.md` | the skill's plan: answers, identity taken from the source, storyboard on a 120 bpm grid |
| `cornice/brag-output/work/film.html` | the video page: imports the project's own `components.js`, `app.js`, `bulletin.js`, `styles.css` and images; every frame is `seek(t)` |
| `cornice/brag-output/work/render.mjs` | renders the page frame by frame (1920x1080, 30 fps, 330 frames) |
| `cornice/brag-output/work/music.py` | the synthesized soundtrack (120 bpm, D minor, effects on the same grid); only in `brag.mp4`, the site's videos are silent |
| `cornice/brag-output/share-copy.txt` | the share caption the skill writes |
| `imagery/` | how the four mountain images were made: `terrain.html` (a raymarched terrain shader), `render.cjs`, `grade.py`, `shots/*.json` (camera, sun, size per image), `make.sh` |

Not kept: fonts, images, frames, renders, `node_modules`.

## Images

No real photos. The sandbox's network policy refused every open-licence source the protocol allows (Wikimedia
Commons, Openverse, NASA, NOAA: HTTP 403 from the egress proxy), so all four images were **made for this preview**:
one invented corniced ridge, rendered with a raymarched heightfield terrain shader (eroded fBm and ridged noise, a
spine-and-flute pattern on the lee face, a cornice lip as a signed-distance shape along the crest, soft sun shadows, sky
light, aerial haze), in headless Chromium (WebGL2 on SwiftShader), 2x2 supersampled, then tone-mapped and graded in
`grade.py` (filmic curve, cool shadows towards the app's night, warm highlights, slight grain). No people, places,
brands or real bulletins; nothing is credited as a photo. The film's end card says "Mountain images rendered for this
film".

| File (in `cornice/img/`) | Used for | What it shows | Source |
|---|---|---|---|
| `ridge.jpg` (2400x1350) | the app's cover image; the film's hook | fluted lee face under a corniced ridge, first light from the side | made for this preview: `imagery/shots/ridge.json` |
| `slope.jpg` (1000x1080, crop of 1920x1080) | the slope check's sample photo, "Your line" | a fluted face under the cornice, rock outcrops | made for this preview: `imagery/shots/slope.json` |
| `cornice.jpg` (2112x1188) | the wind slab card; the film's end card | the cornice lip close up | made for this preview: `imagery/shots/cornice.json` |
| `north.jpg` (1280x720) | the persistent weak layer card | a shaded north face, cold light | made for this preview: `imagery/shots/north.json` |

Rebuild them (about 5 minutes on 4 CPU cores): `sh imagery/make.sh /tmp/cornice` writes the four JPEGs into
`/tmp/cornice/img/`.

## Packages (exact versions)

| What | Package | Version | File used |
|---|---|---|---|
| Sofia Sans (OFL) | `@fontsource-variable/sofia-sans` | 5.3.1 | `sofia-sans-latin-wght-normal.woff2` → `cornice/fonts/sofia-sans.woff2` |
| Sofia Sans Condensed (OFL) | `@fontsource-variable/sofia-sans-condensed` | 5.3.1 | `sofia-sans-condensed-latin-wght-normal.woff2` → `cornice/fonts/sofia-sans-condensed.woff2` |
| Playwright | `playwright` | the system install (Chromium) | |

## Rebuild

```sh
cp -r cornice /tmp/cornice && cd /tmp/cornice          # copy out of the repo
sh <repo>/tools/preview-frame/sources/brag/imagery/make.sh /tmp/cornice   # the four images into img/
npm i --ignore-scripts @fontsource-variable/sofia-sans@5.3.1 @fontsource-variable/sofia-sans-condensed@5.3.1
# copy the two font files above into fonts/
python3 -m http.server 5420 --bind 127.0.0.1 &          # serve the project root
node brag-output/work/render.mjs http://127.0.0.1:5420/brag-output/work/film.html brag-output/work/frames
python3 -I brag-output/work/music.py brag-output/work/music.wav
# clean master (used for the site's videos):
ffmpeg -framerate 30 -i brag-output/work/frames/f%04d.png -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 brag-output/work/clean.mp4
# the skill's brag.mp4: same frames with the poster (t = 1.8 s, frame 54) replacing frame 0, plus the music
```

## Videos for the site

The card is the whole 11 s clean master (not `brag.mp4`, whose frame 0 is the baked-in poster and would flash on loop),
1280x720, two-pass VP9 CRF 16 (same flags as `sources/hyperframes/README.md`), 2.24 MB. Poster: t = 1.8 s, the cover
image with the settled headline, 100 KB. Explainer: `record.mjs` with `configs/brag.json`,
`--result clean.mp4 --size 1920x1080 --crf 14`, 5.95 MB (CRF 12 was 7.9 MB; the film's animated grain was made subtler,
0.05 → 0.028, instead of raising the CRF further).
