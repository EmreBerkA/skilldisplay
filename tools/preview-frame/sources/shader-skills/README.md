# Shader Skills preview source: Last Light

The shader behind `public/previews/shader-skills.webm` (card), `shader-skills-explainer.webm` and `shader-skills.jpg`: a 10.5-second opening shot for *Last Light*, an invented full-dome planetarium show at an invented planetarium (Vessal Dome). The camera flies in on a non-rotating black hole as its accretion disk bends over and under the shadow, then holds while the title sets in.

Written with the Shader Skills `shader-art-coding` skill (gokayfem/shader-skills at `2e3d0b30d9b588d727159cc7e21b4a0dce50bb3e`), following its workflow: start from the bundled `templates/lensed-disk.glsl` (the skill's own example for a black hole), call library functions by name instead of pasting them, add debug views, bundle and check with `scripts/glsl_tools.py`. No skill files are copied here: the two `.glsl` files below are our own code and call the library by name; `bundle` inlines the library functions they use.

- `buffer-a.glsl`: Shadertoy Buffer A, linear HDR. Rays follow exact null orbits around the hole (`nullOrbitStep`, RK4 on u'' = 1.5u² − u in orbital angle, lengths in Schwarzschild radii). Unlike the template, the disk is not opaque at its first crossing: every crossing is composited front to back with its own opacity, so the far side arches over the shadow, the underside shows below it through the inner gap, and the thin photon ring sits on the shadow's edge. Disk light: a Novikov–Thorne-like radial profile, blackbody colour (`blackbody`) at the observed temperature, gravitational and Doppler shift g (approaching side brighter and whiter, receding side deep amber), Keplerian shear wound into fine lanes (`fbm`). A point-star sky at infinity seen through the lens (see "Star field" below). The shot is a pure function of `iTime` (no custom uniforms): dolly eased in apparent size, the camera climbing from 1.3° to 8.9° over the disk plane, the roll settling, the framing moving off centre for the title. Four rotated-grid rays per pixel, averaged in a compressed space. Debug: `DEBUG_MODE` 3 crossings (copper first image, blue higher-order), 5 disk opacity, 6 frequency shift.
- `image.glsl`: Image pass, `iChannel0` = Buffer A with mipmaps. Wide bloom from the coarse mips, cos⁴ vignette (`vignette`), signal-dependent grain (`filmGrain`), fade from black, `tonemapAgXPunchy`, `linearToSrgb`, `ditherTPDF`. Debug: 1 bloom only, 2 no bloom.
- `player.html`: a minimal Shadertoy host (WebGL2, Buffer A as an RGBA16F mipmapped texture, then Image) that draws frame n at `iTime = n / 30`, plus the title set in a 2D canvas over the shader (Bodoni Moda and IBM Plex Mono).
- `render.mjs`: opens the player in headless Chromium with software WebGL (SwiftShader; the job has no GPU) and pipes the frames to FFmpeg as a lossless FFV1 master, or writes stills.

## Star field (fix, 2026-12-08)

Emre's review of the first version: the background stars moved in a very artificial way. Frame by frame (crops at 100 %, consecutive-frame contact sheets, a crop clip compared side by side with the new version) the causes were:

- **Dashes that slid in bands.** Each ray's direction at infinity was linearly interpolated inside one 2.6° integration step. Neighbouring pixels therefore mapped onto the sky unevenly, so every star became a short dash, and as the camera moved and the step boundaries swept across the frame the stars jumped and smeared in rings around the hole.
- **Twinkle.** Stars were 0.7 px Gaussians sampled by only four rays and averaged in the disk's compressed space (c / (1 + luma)), so a star's brightness depended on where it fell between the rays.
- **Too regular, too uniform.** One star per 3D grid cell, kept to the middle half of the cell (a faint grid), cubic brightness falloff (no truly bright stars, too many mid ones) and only two tints.

What changed (Buffer A only; the shot, disk, colours, timing, titles and explainer are the same):

- **Exact escape direction.** When a ray's u = 1/r crosses zero, the direction at infinity is taken from the last state as a straight line, `phi + atan(u, -u')`. Out there the remaining bend is far below a pixel, so the pixel-to-sky mapping is smooth and has no step seams. A steep inbound ray that overshoots u in one step now counts as captured, not as sky.
- **Stars drawn through the lens Jacobian.** The four rays of each pixel give the local lens Jacobian J (sky radians per pixel). Each star is the camera's own point-spread function (sigma 0.62 px) carried back through J: an anisotropic Gaussian in sky angles. It is added linearly after the disk, carrying its full flux times the lens magnification, mu = pixelAngle^2 / |det J|. Far from the hole it is a steady 0.6 px point at any sub-pixel position. Where the sky is squeezed beside the shadow, stars dim instead of glittering. Along the Einstein ring they brighten and stretch into short tangential arcs, checked against a brute-force reference (64 rays a pixel, a tiny star kernel). Magnification is capped at 3x, so a star crossing the ring flares rather than pops. The kernel stays well conditioned on the caustics.
- **A natural catalogue.** Three layers of an equal-angle cube map, each turned differently, so no grid or seam lines up. Stars are placed at random in their cells (3 % margin), and the 3 x 3 neighbouring cells are searched so a kernel is never cut. Brightness follows a power law, N(>F) ~ F^-1.5 (stars spread evenly through space: many faint, very few bright, 300:1). Colour comes from `blackbody` at a sampled temperature (mostly 3300–7600 K, 12 % hot 9000–15000 K), desaturated about halfway as the eye sees stars.
- **Motion.** The sky is at infinity, so stars move only with the camera's turn and roll and with the lens. There is no parallax from the dolly. As the camera closes in, the Einstein ring widens and stars stream smoothly away from the hole. The faint warm dust band is unchanged.

Refine passes on the star field: (1) the Jacobian kernel. NaN hot spots on the photon ring (an indefinite covariance) were fixed. Dotted, doubled stars came from a kernel cap smaller than a normal star; the fix was a 3 x 3 cell search with a cap of one cell. (2) Magnification: the first kernel ignored mu, so the compressed sky beside the shadow glittered. Adding mu fixed it, and the cap went from 8x to 3x after a ring crossing flashed for one frame. (3) Brightness: faintest flux +20 % and the range from 220:1 to 300:1, so a few stars still read at card size.

## Storyboard (10.5 s, 315 frames)

| Time | Shot |
|---|---|
| 0–1.4 s | Fade up from black. Far out (80 rs) and almost edge-on: the disk is a hot line through a small ring of light, stars around it. |
| 1–6 s | The dolly gathers pace and the camera climbs over the disk plane: the back of the disk lifts into an arch over the shadow, the underside image hangs below, the left side (receding) darkens to amber while the right (approaching) turns white-hot. |
| 5.6–9.8 s | The framing slides the hole to the right third and lower; the camera settles at about 26 rs. |
| 7.7–10.5 s | *Last Light* sets in at the upper left (Bodoni Moda, roman over italic), then the line "A FULL-DOME SHOW · VESSAL DOME · FROM 12 FEB" (IBM Plex Mono). The gas keeps orbiting. |

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/bodoni-moda` | 5.3.0 | the title (OFL) |
| `@fontsource/ibm-plex-mono` | from the repo's own `package.json` | the line under the title (OFL) |
| `playwright` | the pre-installed one, with its Chromium | `render.mjs` |

Python 3 (standard library) for the skill's `glsl_tools.py`; FFmpeg 6.1 for encoding.

## Rebuild

```sh
# the skill at the reviewed commit, outside this repo
git clone https://github.com/gokayfem/shader-skills && cd shader-skills && git checkout 2e3d0b30d9b588d727159cc7e21b4a0dce50bb3e
cd skills/shader-art-coding
SRC=<repo>/tools/preview-frame/sources/shader-skills; OUT=/tmp/last-light; mkdir -p $OUT/build
python3 scripts/glsl_tools.py bundle $SRC/buffer-a.glsl -o $OUT/build/buffer-a.glsl
python3 scripts/glsl_tools.py bundle $SRC/image.glsl -o $OUT/build/image.glsl
python3 scripts/glsl_tools.py check $OUT/build/buffer-a.glsl $OUT/build/image.glsl   # 0 error(s), 0 warning(s)

# fonts: npm i --ignore-scripts @fontsource/bodoni-moda@5.3.0 somewhere, then
export FONT_DIRS=<that>/node_modules/@fontsource/bodoni-moda/files:<repo>/node_modules/@fontsource/ibm-plex-mono/files
cp $SRC/player.html $SRC/render.mjs $OUT/ && cd $OUT
node render.mjs --build build --size 1920x1080 --frames 0-314 --out master.mkv     # about 5 s a frame here
node render.mjs --build build --size 960x540 --stills 150,300 --dir stills --debug 3  # a debug view
```

Encoding, from the repo root (`$OUT/master.mkv` is the lossless 1080p master, 315 frames, about 300 MB):

```sh
# card: result only, 1280x720, the whole 10.5 s with a 0.4 s fade out so the loop restarts from black
ffmpeg -i $OUT/master.mkv -an -vf "fps=30,scale=1280:720:flags=lanczos,fade=t=out:st=10.1:d=0.4,format=yuv420p" \
  -c:v libvpx-vp9 -crf 20 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/previews/shader-skills.webm
# poster: frame 300 (t = 10 s), the title set over the lensed disk
ffmpeg -i $OUT/master.mkv -vf "select='eq(n\,300)',scale=1280:720:flags=lanczos" -frames:v 1 -q:v 4 public/previews/shader-skills.jpg
# explainer: the shared frame around the 1080p master
node tools/preview-frame/record.mjs tools/preview-frame/configs/shader-skills.json \
  --result $OUT/master.mkv --size 1920x1080 --crf 14 --out public/previews/shader-skills-explainer.webm
```

Card: 10.5 s, 1.9 MB at CRF 20. Explainer: 17.7 s, 4.0 MB at CRF 14 (two-pass VP9). Poster: 75 KB. (Before the star-field fix: 1.2 MB, 3.0 MB, 58 KB; the many fine, steady stars cost some bitrate.)
