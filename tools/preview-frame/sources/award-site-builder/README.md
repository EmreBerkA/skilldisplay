# Undo (Award Site Builder source)

The source behind `public/previews/award-site-builder.webm` (card), `award-site-builder-explainer.webm` and
`award-site-builder.jpg`: a drop page for **Undo**, an invented sneaker from the invented brand **Bight**, and the score
the skill's jury half gave the page. Brand, shoe, date, prices, address and email are fiction.

Made with juliobsz/skills at `9532295aa6e02a84225c5f41dcbe81386e8e1ca6` (`/awwwards` and `/jury`), used unchanged from a
sandbox clone.

Brief: "Make a drop page for Undo, a sneaker you can take apart."

Idea: the shoe has no glue, only one lace. So the scroll pulls the lace, the shoe floats apart into its five parts, and
laces itself up again: the word behind it goes from UNDO to REDO.

| Path | What it is |
|---|---|
| `site/` | the Astro site: pages, styles, content, the shoe and the motion driver. The skill's own engine files are **not** here (see Rebuild) |
| `site/DESIGN.md` | the skill's planning phases: three concepts, the pick, the system |
| `site/src/shoe/geometry.ts` | the shoe, built from curves in code: upper, foam, outsole, insole, tongue, lace, eyelets |
| `site/src/shoe/scene.ts` | three.js: the materials, the light (several samples per frame, averaged) and how the parts move |
| `site/src/motion/setup.ts` | one driver: scroll position to pose, word, labels and colour |
| `film/film.mjs` | records the built site frame by frame on a paused clock (scroll, one click, pointer) |
| `film/score.ts`, `mkscore.cjs`, `score.mjs`, `score.json` | the closing score beat, with the numbers from this run's score card |
| `film/hdr.mjs`, `stills.cjs`, `dev.ts`, `dev.html`, `srv.cjs` | shrink the HDRI, make the fallback stills, a small test page |

## Pictures

The shoe is a **3D model made in code for this site, not a photograph** and not a real product. No model, texture or photo
was downloaded for it: knit, foam cells, rubber and cord are computed in the shaders.

Reflections: `studio_small_08` (1k HDRI) from Poly Haven, `https://polyhaven.com/a/studio_small_08`, CC0, not in this repo.
MD5 of the `.hdr`: `de3ba64222895aca876b1d1c2e0cf81a`. The site uses it at 256x128 with the colour taken out.

## Font

Anybody (variable width and weight), by Tyler Finck / ETC, SIL OFL 1.1, from Google Fonts through the skill's `font.mjs`.

## Rebuild (in a sandbox folder, not in this repo)

The scripts use `/root/S` as the sandbox; change it to yours.

1. Clone the skill at the commit above into `$S/skill`. Copy `site/` to `$S/site`, then `npm i --ignore-scripts` (exact versions in `package.json`).
2. Copy the code blocks of the skill's `references/engine.md` and `astro.md` to the paths they name under `src/engine/`,
   without the lines marked `// GL`, and the "Engine foundation" CSS to `src/styles/engine.css`.
3. `node <skill>/awwwards/scripts/font.mjs google "Anybody" "wdth,wght@50..150,100..900"`
4. Fetch the HDRI, check its MD5, then `node hdr.mjs studio_small_08.hdr $S/site/public/env/studio.hdr`
5. Bundle `dev.ts` with esbuild 0.27.2, serve it with `srv.cjs` on 127.0.0.1:4501, `node stills.cjs`
6. `npm run build`, serve `dist` on 127.0.0.1:4400 with the skill's `serve.mjs`, `og.mjs` for the share image, then the jury's `shoot.mjs` and `audit.mjs`
7. `node film.mjs frames 12 1.5 0 271` (set `MAX=16` and repeat until it is done: without a GPU the browser stalls after about 25 frames),
   bundle `score.ts`, `mkscore.cjs frames/0270.jpg`, `node score.mjs frames 271 12 89`. Give `record.mjs` an RGB clip, or the colours shift.
   Encode as `docs/preview-protocol.md` says

Left out because no image, font or binary files are kept here: `public/stills/`, `public/env/`, `public/fonts/`,
`public/og.jpg`, `public/favicon.svg`. The `@ts-nocheck` lines were added for this repo's own type check only.

## The score

7.6 out of 10: Design 8.0, Usability 7.0, Creativity 8.0, Content 7.0. It is a **self-score**, not an independent one: the
skill asks for a fresh critic, and this job had to work alone. Evidence from the skill's `shoot.mjs` and `audit.mjs` on
127.0.0.1 only: audit 0 FAIL and 0 WARN, phone LCP 0.87 s, CLS 0.008, no serious accessibility issues. The home page ran at
4 fps on desktop and 10 on the phone profile (software WebGL; the machine has no GPU), so speed on real devices is untested.
