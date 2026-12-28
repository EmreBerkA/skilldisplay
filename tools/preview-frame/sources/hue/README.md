# Hue preview: Cod & Cardigan

Source of the Hue preview (`public/previews/hue.webm`, `hue-explainer.webm`, `hue.jpg`). No renders, fonts or files of the skill
are kept here.

- **Signature feature:** it studies how something looks and writes a design style that every new page then follows.
- **Brief given to the skill:** "This is my grandad's ugly jumper. Make everything in our fish and chip shop look like it."
- **Idea:** the source of the brand is a terrible jumper with fish and chips on it. Its five yarns become the colours, its stitch
  becomes the grid, and the website, the order screen and the menu board are knitted from it.

## How it was made (skill at `6bdb9379166177db818a78f1e7a9688751600ecc`, in a scratch folder, not `~/.claude`)

Hue is a way of working for the agent plus templates and one check script. From the jumper came `design-model.yaml` (kept here), a
new skill `cardigan-design` with short reference files, a landing page and an app screen, and a menu board as a third use. The
skill's two reference sheets (`preview.html`, `component-library.html`) were left out. Its `validate.mjs` passed: 0 errors, 0
warnings (`npx js-yaml` is what it calls for the YAML check).

| File | Job |
|---|---|
| `knit.js` | the stitch, the five yarns and the charts (fish, chips, waves); used by the jumper and by the pages |
| `pages.mjs` | writes the three real pages in the new style, bands drawn as flat stitches |
| `cap.cjs` | takes pictures of the pages |
| `film.html`, `film.cjs`, `blur.py` | the jumper, the yarn and the pages being knitted, frame by frame. The knitting is the film's, not part of the pages |

```sh
npm i --ignore-scripts @fontsource/bowlby-one@6.0.0 @fontsource/karla@6.0.0
# into cardigan-design/fonts/: display.woff2 (Bowlby One 400), body.woff2 and bold.woff2 (Karla 400, 700)
node pages.mjs; node cap.cjs; node film.cjs sub 0-330 blur; python blur.py sub frames 1 331      # 1920x1080, 30 fps
```

The jumper is drawn by us in code: no photo, no real brand, no AI picture. Fonts: Bowlby One, Karla (OFL). The shop is invented.

Size: the 1080p explainer is encoded at CRF 20; the film part of its master got `gblur=sigma=0.62` first, so the wool fits in 6 MB.
