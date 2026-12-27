# Halm (Award Site Builder source)

The source behind `public/previews/award-site-builder.webm` (card), `award-site-builder-explainer.webm` and
`award-site-builder.jpg`: a website for **Halm**, an invented workshop that builds pipe organs, and the score the
skill's jury half gave it. The workshop, the three organs, the address and the email are fiction. The acoustics are real.

Made with juliobsz/skills at `9532295aa6e02a84225c5f41dcbe81386e8e1ca6` (`/awwwards` and `/jury`), used unchanged from a
sandbox clone.

Brief: "Make a website for Halm, a workshop that builds pipe organs."

Idea: halve a pipe and it sounds an octave higher, so every section is half as long as the one before it: 16, 8, 4, 2, 1.
The scroll travels down a sixteen foot pipe front while light moves across the metal. That light is live: each lamp was
rendered on its own, and a WebGL shader mixes them as you scroll, point, or play the small pipes.

| Path | What it is |
|---|---|
| `site/` | the Astro site: our pages, styles, content, the relighting shader and the motion driver. The skill's own engine files are **not** here (see Rebuild) |
| `site/DESIGN.md` | the skill's planning phases: three concepts, the pick, the system |
| `film/organ.py` | the organ pipes, modelled and lit in Blender; `forest`, `mouth`, `bench` for the site, `score` for the closing beat |
| `film/ph.py` | fetches the Poly Haven files and checks each MD5 |
| `film/prep.py`, `lights.sh`, `enc.mjs`, `look.py` | light groups to packed AVIFs, fallback stills |
| `film/film.mjs` | records the built site frame by frame on a paused clock (scroll, pointer) |
| `film/score.mjs`, `score.sh`, `score.json` | the closing score beat, with the numbers from this run's score card |

## Pictures

Every picture is a **3D render made for this site, not a photograph**. Blender 4.5.17 LTS from download.blender.org,
SHA-256 checked against `blender-4.5.17.sha256`, always `-b --disable-autoexec --factory-startup`.

Surfaces and reflections from Poly Haven (`https://polyhaven.com/a/<id>`), CC0, not in this repo. MD5 of the `.exr` or `diff` file:

| Id | Use | MD5 |
|---|---|---|
| `afrikaans_church_interior` (2k HDRI) | what the metal reflects | `e5f5bec4fd49a0c0be6b0d628c455af9` |
| `smoked_walnut_veneer` (2k) | the wind chest | `9a4cd76d1eda59b6d2b8ec88214658d2` |

## Font

Instrument Sans (variable width and weight), Rodrigo Fuenzalida and Jordan Egstad, SIL OFL 1.1, from Google Fonts through
the skill's `font.mjs`. The name's letters are its outlines, with the stems of h and l lengthened.

## Rebuild (in a sandbox folder, not in this repo)

The scripts use `/root/S` as the sandbox; change it to yours.

1. Clone the skill at the commit above. Copy `site/` to `$S/site`, then `npm i --ignore-scripts` (exact versions in `package.json`).
2. Copy the code blocks of the skill's `references/engine.md`, `webgl.md` and `astro.md` to the paths they name under
   `src/engine/`, and the "Engine foundation" CSS to `src/styles/engine.css`; then apply `site/engine-changes.diff` (adds the `relight` plane).
3. `node <skill>/awwwards/scripts/font.mjs google "Instrument Sans" "wdth,wght@75..100,400..700"`
4. `python3 -I ph.py <dir> h:afrikaans_church_interior:2k t:smoked_walnut_veneer:2k`
5. `blender -b --disable-autoexec --factory-startup -P organ.py -- <dir> r2 forest 1920 34` (also `mouth 2000 40`, `bench 2000 40`, and `SCORES=7.5,7.0,8.0,7.0` with `score 1920 40`), then `lights.sh r2`
6. `npm run build`, serve `dist` on 127.0.0.1:4400 with the skill's `serve.mjs`, run the jury's `shoot.mjs --crawl --nav` and `audit.mjs`
7. `node film.mjs frames`, then `score.sh`; encode as `docs/preview-protocol.md` says

`public/og.jpg` (from the skill's `og.mjs`) and `public/favicon.svg` (three bars, each half as long as the last) are left
out because no image files are kept here. The `@ts-nocheck` lines were added for this repo's own type check only.

## The score

7.4 out of 10: Design 7.5, Usability 7.0, Creativity 8.0, Content 7.0. It is a **self-score**, not an independent one: the
skill asks for a fresh critic, and this job had to work alone. Three evidence passes with the skill's `shoot.mjs` and
`audit.mjs` on 127.0.0.1 only. Last pass: audit 0 FAIL and 0 WARN, phone LCP 0.92 s, CLS 0, no serious accessibility
issues, 34 fps on desktop and 26 on the throttled phone (software WebGL; the machine has no GPU).
