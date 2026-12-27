# Pixel2Motion preview: Slow Boat Tea

Source of the Pixel2Motion preview (`public/previews/pixel2motion.webm`, `pixel2motion-explainer.webm`,
`pixel2motion.jpg`). No renders, fonts, images or skill files are kept here.

- **Signature feature:** a small flat picture of a logo redrawn as clean curves, then animated.
- **Brief given to the skill:** "The only copy of our logo is this tiny, blurry picture. Make it sharp, and make it move."
- **Idea:** the mark is a teacup, and the motion shows what else it is: a boat sails in, the wind drops, the sails go soft
  and rise as steam, a handle appears, and the sea becomes the saucer.

Slow Boat Tea and its logo are invented. **The tiny picture is our own drawing made small** (128 x 96 pixels, a strongly
compressed JPEG), so the shapes were known before they were fitted; the comparison below still ran on that small picture.

Pixel2Motion at `ac0077c429d44b415ad16fe8ab463f892d00d413`, cloned into a scratch folder: its guidance for structure (one
element with an id for each part, last frame equal to the static logo, as few curves as will do) and its
`scripts/render_overlay.py`, which compared the redrawn logo with the small picture: `IoU=0.9412 src_only=60
render_only=31`. The script expects a logo on white, so both pictures were inverted and `--fg-threshold 540` was used.

`logo_motion.html` is the finished page: it plays by itself and again on a click. `film.html` and `film.cjs` film it
(`node film.cjs <folder that holds w/> <outdir> 0 366`), with the tiny picture and the drawn curves before it. `src.cjs`
writes `logo.svg` and `final.png`; the tiny picture is
`ffmpeg -i final.png -vf "crop=1067:800:267:60,scale=128:96:flags=area" -q:v 9 logo.jpg`.

Font: Young Serif 400 (OFL, npm `@fontsource/young-serif@5.3.0`). No downloaded pictures, no Blender.
