# Motion Design Skill preview source: Ostra-3

The film behind `public/previews/motion-design-skill.webm` (card), `motion-design-skill-explainer.webm` and `motion-design-skill.jpg`: 10.5 seconds of launch graphics for *Ostra-3*, an invented satellite, from countdown to orbit. Made following the Motion Design Skill (LottieFiles/motion-design-skill, `skills/motion-design` at `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb`). The skill gives no code; it gives the decisions. `SPEC.md` answers its 8-step checklist for this brief (emotional target, one personality with one borrowed moment, primary property, a duration palette, one signature easing with directional entrance/exit curves, the hero, secondary and ambient layers, the 1/3 rules) and maps its four-act narrative onto the storyboard; `film.js` then follows that spec line by line. No skill files are copied here. The mission, rocket, figures and clock are invented.

- `SPEC.md`: the brief, the checklist answers, the storyboard and the look.
- `index.html`: the page: the world canvas, grain, and the type layers (countdown, mission clock, telemetry, event labels, title). Plain HTML, CSS and JS, no libraries.
- `film.js`: everything that moves, as a pure function of time (`window.__frame(t)`). The easing palette (`SIG`, `ENTER`, `EXIT`, `EXPO`) is the spec's; the planet, atmosphere and dawn rim, the gravity-turn trajectory, the camera (follows the vehicle 0.25 s behind, rolls with it, pulls back in two overlapping moves), ignition ring and dust, the spent stage falling away, the orbit ring, and the staged type. Opened without `?film`, the page plays on a loop.
- `film.mjs`: opens `index.html?film` in headless Chromium at 1920x1080 and writes the 315 frames into an x264 master.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource-variable/archivo` | 5.3.0 | countdown, clock, telemetry figures and title (OFL-1.1), width axis 62 to 125 |
| `@fontsource/dm-mono` | 5.3.0 | labels, units and event names (OFL-1.1), weights 400 and 500 |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/motion-design-skill
npm i --no-package-lock --ignore-scripts      # node_modules stays untracked
node film.mjs --out ostra.mp4                 # 315 frames, 1920x1080, x264 CRF 6 master (~1.5 min)
# study stills only: node film.mjs --stills 3.1,6.4,9.9 --out study

# card: result only, 1280x720, two-pass VP9, CRF 8: 2.0 MB
M="scale=1280:720:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt709:out_range=tv,format=yuv420p"
V="-c:v libvpx-vp9 -crf 8 -b:v 0 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 150 -deadline good \
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30"
ffmpeg -y -i ostra.mp4 -an -vf "$M" $V -cpu-used 4 -pass 1 -f null -
ffmpeg -y -i ostra.mp4 -an -vf "$M" $V -cpu-used 1 -pass 2 ../../../../public/previews/motion-design-skill.webm
# poster: frame 93 (t = 3.1 s), the climb off the pad in its own light
ffmpeg -i ostra.mp4 -vf "select=eq(n\,93),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/motion-design-skill.jpg

# explainer (from the repo root, after npm ci): 17.4 s, 5.1 MB at CRF 11
node tools/preview-frame/record.mjs tools/preview-frame/configs/motion-design-skill.json \
  --result tools/preview-frame/sources/motion-design-skill/ostra.mp4 --size 1920x1080 --crf 11 \
  --master /tmp/motion-design-skill-explainer.mkv --out public/previews/motion-design-skill-explainer.webm
```
