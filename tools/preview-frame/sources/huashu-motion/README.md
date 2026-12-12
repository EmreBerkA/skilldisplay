# Tamber One (huashu-motion source)

Source of the huashu-motion sample film used for `public/previews/huashu-motion*.webm` and `huashu-motion.jpg`:
a 10.4 s launch film for Tamber One, an invented countertop coffee roaster. Everything in it is made in code:
the roaster, the drum and the coffee beans are procedural Three.js geometry, their textures are drawn on canvases
at load time (bean mottling, brushed steel, walnut, the ember glow), and the roast curve is SVG
drawn from the same data the display on the roaster reads. No photos, no image files, no AI-generated images.

Kept here: `index.html` (the composition: variables, scenes, camera, roast data), `materials.md`, `treatment.md`.
Not kept: the vendor runtime (`vendor/`: GSAP 3.14.2, three.js r186, `om.js`, `om-three.js`, copied by
`om new --template object-3d`), the fonts, the music, the generated soundtrack and the renders.

## Dependencies

| What | Source | Version | Files used |
|---|---|---|---|
| huashu-motion CLI | npm `huashu-motion` | 0.6.1 exactly (tarball sha512 checked against the registry `integrity`) | `cli/om.js`, run with `node`; the skill's own `bin/om` launcher (unpinned `npx --yes huashu-motion`) was never used |
| Runtime (`vendor/`) | the same package, `om new <dir> --template object-3d` | 0.6.1 | GSAP 3.14.2, three.js r186 bundle, `om.js`, `om-three.js` |
| Young Serif (OFL) | npm `@fontsource/young-serif` | 5.3.1 | `young-serif-latin-400-normal.woff2` → `assets/fonts/` |
| Spline Sans Mono (OFL) | npm `@fontsource/spline-sans-mono` | 5.3.1 | `spline-sans-mono-latin-400-normal.woff2`, `-500-` → `assets/fonts/` |
| Music | huashu-motion default library, `om music build forward-motion` (sha256 checked against the shipped catalog) | catalog v1 | `forward-motion.mp3` → `assets/music/` |

The music only sets the cut grid (120 bpm, first bar line 0.37 s, cuts on bars 1–4 and the beats of bar 2); the
videos on the site have no sound. "Forward Motion" is from the huashu-motion default library: instrumental, made by
the repository author with AI music tools and dedicated to the public (`music/LICENSE.md` in the package: any use,
no credit required; please do not register it with content-ID systems).

## Rebuild and render

```sh
export OM_HOME=$PWD/.omhome OM_MUSIC=$PWD/.music OM_SAMPLES=off   # keep the CLI's caches out of $HOME
OM="node <huashu-motion-0.6.1>/package/cli/om.js"
$OM new tamber --template object-3d                # vendor/ runtime; then copy index.html, materials.md, treatment.md in
rm tamber/assets/studio.jpg tamber/assets/*.svg tamber/assets/fonts/*.woff
cp <fontsource>/young-serif/files/young-serif-latin-400-normal.woff2 \
   <fontsource>/spline-sans-mono/files/spline-sans-mono-latin-{400,500}-normal.woff2 tamber/assets/fonts/
$OM music build forward-motion && $OM music use forward-motion tamber
$OM check tamber                                   # 0 errors
$OM sound tamber                                   # beat map; 4 of 4 cuts on the beat
$OM render tamber --format mov                     # ProRes master, 1920x1080, 30 fps, 10.4 s (the site used tamber-v8.mov)
$OM qa tamber --sheet
```

No Kokoro or whisper models, no sample packs and no `om grab` are needed or were used.

## Videos for the site

```sh
# explainer (1920x1080, two-pass VP9)
node tools/preview-frame/record.mjs tools/preview-frame/configs/huashu-motion.json \
  --result tamber/out/tamber-v8.mov --size 1920x1080 --crf 25 \
  --master /tmp/hm-master.mkv --out public/previews/huashu-motion-explainer.webm
# card: the film alone, 1280x720, two-pass VP9 CRF 30 (commands in tools/preview-frame/README.md, "Card video and poster")
# poster: the hero frame at 9.6 s, JPEG q 3
```

Why the explainer is CRF 25, not 20: about 450 beans tumble and turn in every shot, so almost every pixel is new
each frame. At CRF 20 the film part alone was 13.6 MB, and the whole explainer 7.3 MB after seven passes that took out detail (solid drum
instead of a perforated one, no bump wrinkles, slower slow-motion tumble, fewer beans, chaff only at first crack,
more depth of field, held frames in the burst). CRF 23 gave 6.5 MB, CRF 25 gives 5.9 MB with no visible blocking
at 100 %.
