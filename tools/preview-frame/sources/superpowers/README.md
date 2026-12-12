# Superpowers preview source: Tussock

The product behind `public/previews/superpowers.webm` (card), `superpowers-explainer.webm` and `superpowers.jpg`:
**Tussock**, an invented route-replay and split-analysis web app for orienteers, built from scratch by following the
Superpowers method (obra/superpowers at `22f0b463e7a5e579904dd6211a520321035526f7`, cloned and checked out at that
commit; no plugin install, no hook, no settings were added to this repo or the machine). The area (Harrowmoor), the
course and both runners ("You" and "Winner") are invented sample data; no club, event, person or place is real. No
skill files are copied here: everything in this folder was written in this run.

Superpowers is a development method, so its own output is not visual. The preview shows what it produced: the
finished product in use on the card; on the detail page, the method in four quick beats (spec, plan, a test going red
to green, the final review catching a bug), then the product.

## How the method was followed (one session, no subagents)

This preview job may not start subagents, so the subagent-driven flow was replaced by the skill's own inline path,
`executing-plans` ("your harness has no subagent tool … run the plan here"). Every step ran for real, in this order:

1. **brainstorming**: the brief named the product, its users and what success means, so the skill's "one sensible
   way" path applied: approaches and a short design in the first message. The run is unattended, so the written brief
   stood as approval (recorded as a ruling). The builder check was a self-read (no subagent), as the skill allows.
   → `docs/superpowers/specs/2026-12-12-tussock-design.md`
2. **writing-plans**: header, global constraints, a Review Focus of five inputs the spec implies (each pinned by a
   test in its task), six tasks with RED → GREEN steps and exact commands. → `docs/superpowers/plans/2026-12-12-tussock.md`
3. **executing-plans** + **test-driven-development**: on a branch (`feat/tussock`) in a throwaway git repo outside
   this one; for every task the skill's `task-start` and `task-done` scripts, each test written and seen failing
   before the code, rulings for every deviation in the ledger. → `docs/superpowers/run/ledger.md`
4. **Final review** (`requesting-code-review`'s reviewer template, done as a self-review because there is no subagent
   tool; the ledger says so): 2 Important, 3 Minor. Both Important findings were fixed in one pass, each with a test
   that failed first: the replay crashed for a race with no mistakes, and a mispunched runner got a finish delta
   instead of "MP". → `docs/superpowers/run/final-review.md`
5. **finishing-a-development-branch**: suite green (21/21); with no partner to choose, option 3 (keep the branch).

After the review, the film polish added a Relief layer, bolder route lines, the explainer's method opener and a tag
crossfade; drawing only, logged as rulings in the ledger.

## Files

- `docs/superpowers/`: the spec, the plan, and copies of the run's ledger and final review (the skill keeps those in
  a git-ignored workspace and deletes it at the end).
- `src/analysis/`: the tested core. `punches.js` (control punches from GPS alone: circle–segment intersection, in
  course order, mispunch as `null`), `splits.js` (leg splits; time loss against your median pace ratio, so the
  reference runner's own mistake does not distort the rest; the MP result line), `track.js`, `time.js`.
- `src/ui/`: `map.js` (the map from the terrain fields after forest-map conventions at 1:10 000: area colours,
  5 m contours, water, rock, paths, the course overprinted in purple; the Relief hillshade), `replay.js` (the replay
  screen; every frame a pure function of time, `?film` exposes `renderFrame(n)`), `camera.js`, `shots.js`.
- `tools/`: `terrain.js` (seeded noise → height, vegetation, wetness, open land, the lake and stream, boulders, knolls,
  depressions, cliffs), `routes.js` (A* least-cost routes, walking a route into a 1 Hz track), `build-data.js` (paths,
  the course snapped to features, two virtual runners; "You" makes a parallel error on leg 7 and overshoots on leg 11).
- `test/`: 21 tests, `npm test` (Node 22, no dependencies).
- `index.html`: the app page. `film/render.mjs`: serves the folder on localhost and writes one PNG per frame with the
  machine's Playwright Chromium. `film/method.html`: the explainer's opener, four beats taken from this run's files
  and test output (shortened with "…").

## Images

No photos. The product's image is the map, and it is **made for this preview**: an invented forest drawn from seeded
noise after the usual orienteering-map conventions, plus a hillshade for the Relief layer. Nothing is presented as a
real place. Open photo sources were also refused by the sandbox (Wikimedia Commons: HTTP 403 from the egress proxy,
checked once on 2026-12-12).

## Rebuild

```sh
cp -r tools/preview-frame/sources/superpowers /tmp/tussock && cd /tmp/tussock
mkdir -p fonts
npm i --no-save --ignore-scripts @fontsource-variable/saira@5.3.1 @fontsource/ibm-plex-mono@5.3.0
cp node_modules/@fontsource-variable/saira/files/saira-latin-standard-normal.woff2 fonts/saira.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2 fonts/plex-mono-400.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2 fonts/plex-mono-500.woff2
node tools/build-data.js 7          # writes data/harrowmoor.json (seeded, about 2 s)
npm test                            # 21 tests
node film/render.mjs --out frames                              # 354 frames, 1920x1080, about 30 s
node film/render.mjs --page film/method.html --out mframes     # 120 frames
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 product.mp4
ffmpeg -framerate 30 -i mframes/f%04d.png -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 method.mp4
# card: the whole 11.8 s replay, 1280x720
ffmpeg -i product.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" -c:v libvpx-vp9 -crf 30 -b:v 0 \
  -row-mt 1 -deadline good -cpu-used 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 superpowers.webm
# poster: frame 350, the finished race (both routes, both mistakes, all splits)
ffmpeg -i frames/f0350.png -vf scale=1280:720:flags=lanczos -q:v 7 superpowers.jpg
# explainer result: the method opener (4.0 s), crossfaded (0.3 s) into the replay from 4.4 s to the end
ffmpeg -i method.mp4 -ss 4.4 -i product.mp4 -filter_complex \
  "[1:v]trim=duration=7.4,setpts=PTS-STARTPTS[p];[0:v][p]xfade=transition=fade:duration=0.3:offset=3.7,format=yuv420p" \
  -c:v libx264 -crf 10 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 result_expl.mp4
# tag the transfer as sRGB: with a BT.709 transfer tag, the template's PNG stills carry a cICP chunk that Chromium
# converts, which crushes the dark ground (#131312 came out near black)
ffmpeg -i result_expl.mp4 -c copy -bsf:v h264_metadata=transfer_characteristics=13 result_expl_srgb.mp4
node <repo>/tools/preview-frame/record.mjs <repo>/tools/preview-frame/configs/superpowers.json \
  --result result_expl_srgb.mp4 --size 1920x1080 --crf 18 --out superpowers-explainer.webm
```

Card: 11.8 s, 1280x720, CRF 30, 2.64 MB. Poster: 190 KB. Explainer: 17.6 s, 1920x1080, CRF 18, 5.88 MB (CRF 16 was
6.84 MB; there is no grain to make subtler here, the cost is the moving map detail).

Fonts: Saira (OFL, `@fontsource-variable/saira` 5.3.1) for the app; IBM Plex Mono (OFL, from the site's own
`@fontsource/ibm-plex-mono`) for paths and test output in the opener. No music. FFmpeg 6.1, Node 22.
