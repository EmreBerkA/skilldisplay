# The Hill That Woke (Papercraft source)

The source behind `public/previews/papercraft.webm` (card), `papercraft-explainer.webm` and `papercraft.jpg`: an animated
pop-up scene for an invented storybook. A hill village folds up out of a flat page before dawn, its windows light, then
the hill opens an eye, stands up as a giant tortoise and walks while the meadow folds up ahead of it. Everything is
invented; no brands, no people, none of the skill's gallery scenes or template pieces.

Made with Papercraft (xikhar/papercraft at `d47993ebd53cb26e9ea9ad8af4a145ef8bfe033b`): its 2D and 3D kit and its 3D
harness, used unchanged. All pieces, prints, the tortoise, the light and the camera are our own code. No image, model
or texture files, no downloaded assets, no image generator, no key, no sound.

Brief: "A pop-up paper scene for our storybook: a hill village wakes at dawn, then the hill stands up and walks."

| Path | What it is |
|---|---|
| `scene.js` | the page, the village, the meadow, the light (before dawn to sunrise), the timeline and the camera. `?stage=card` shows the same pieces in plain stock, `?stage=print` with ink under bench light; `?late=1.2` holds the first shot longer (both for the explainer) |
| `tortoise.js` | the hill: four telescoping terraces of flat shell panels; legs and neck as sleeves that slide out of one another, the neck along the path of the head; the head, the eyes and their lids |
| `prints.js` | the palette, outlines and layered prints: shell scutes, lawns, houses, trees, flowers, villagers, sheep |
| `comp.html`, `compose.cjs` | the cut-paper title strips and torn-edge wipes laid over the rendered frames |
| `capture.cjs` | renders frames through the skill's `window.__papercraft` hook, on a fixed clock, from a loopback server with all other hosts blocked |

Not kept here: the skill's own files (`lib/`, `harness.js`), three.js, the font, renders. Title font: Caprasimo
(`@fontsource/caprasimo` 6.0.0, SIL OFL 1.1).

## v2 (2026-12-27)

In v1 the head and neck came out through the front wall of the shell. Now the front of the hill lifts a little higher
first, the head slides out level under the rim, and only then rises in front of the wall. The neck follows the head's
own path (ten short sleeves instead of four), so it stays under the rim and in front of the wall to the end.

A mesh-against-mesh check (moving pieces in every film frame, the standing set once unfolded) found smaller cuts, also
fixed: birds that took off through roofs climb outside the village; the eyelids roll up behind the brow instead of
passing back through the eye; the flower the neck sat on moved aside; a few village pieces, four far hills and the meadow
pieces in the `APART` list moved a little. Joints still overlap by design where nobody sees them: legs and neck go into
the belly sheet under the shell.

## v3 (2026-12-27)

In v2 the neck read as a loose tube under the shell: it had one width all the way back, hung well below the rim, and
nothing widened it into the body. Now a broad sheet, the root of the neck (`root` in `tortoise.js`), comes out of the
belly, narrows to the neck and carries the same scales, with the shade of the rim printed on it. It slides forward last,
behind the head. Once the head is out, the neck also draws up close under the rim. A ball inside the joint of head
and neck closes a thin dark slit at the nape, and the sleeves have finer lips, so the neck reads as one skin. Checked again on every film frame: head, neck and root never
cross the shell wall and never touch the page.

## Rebuild

```sh
git clone https://github.com/xikhar/papercraft skill && git -C skill checkout d47993ebd53cb26e9ea9ad8af4a145ef8bfe033b
npm install --ignore-scripts --save-exact three@0.187.0 @fontsource/caprasimo@6.0.0
mkdir -p film/three film/papercraft && cp <this folder>/{index.html,comp.html,*.js} film/ && cp <this folder>/*.cjs .
cp node_modules/three/build/three.{module,core}.js film/three/
cp node_modules/@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2 film/title.woff2
cp -r skill/skills/papercraft/assets/lib film/papercraft/ && cp skill/skills/papercraft/assets/templates/popup-3d/harness.js film/
node capture.cjs out/hd/film 1920x1080 30 film 0-357           # the film; frame ranges can run in parallel
X="&late=1.2" node capture.cjs out/hd/card 1920x1080 30 card 0-83
X="&late=1.2" node capture.cjs out/hd/print 1920x1080 30 print 69-122
X="&late=1.2" node capture.cjs out/hd/light 1920x1080 30 film 108-156
node compose.cjs card out/card 0-357 out/hd && node compose.cjs exp out/exp 0-393 out/hd
```

Playwright 1.63.0 with its Chromium (software WebGL is enough: about 5 s a frame). Card: `out/card` scaled to 1280x720.
Explainer: `out/exp` as the result clip of `tools/preview-frame/record.mjs` (config `configs/papercraft.json`,
`--size 1920x1080`, `--master` kept). The film is full of moving fine detail, so both were encoded
from the lossless frames with two-pass VP9 at a target bitrate (card 1880 kb/s, explainer 2330 kb/s) to fit the limits. Poster: film frame 288, without the title strips.
