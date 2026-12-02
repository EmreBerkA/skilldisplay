# Taste Skill preview source: Hollin Forge

The website behind `public/previews/taste-skill.webm` (card), `taste-skill-explainer.webm` and `taste-skill.jpg`. Made with the Taste Skill (Leonxlnx/taste-skill `skills/taste-skill` at `952435f63acece7d2fcb4b4d3c1786c1c43603e0`, tasteskill 2.5.1): the site for *Hollin Forge*, a blacksmith's on Ropewalk Lane in Saltcote with Saturday classes and knives to order. Forge, street, district, prices and hours are invented.

How the skill made it (its own flow, run by hand from the scripts, headless, so no questions were asked):

1. `gate.mjs --start index.html --kind place …` armed the finish gate before any page existed.
2. The deal, never by taste: `photos.mjs pick --trade blacksmith --draft-lead` (4 library frames, so the **short page**), `start.mjs deal --page place --trade workshop` (palette `limewash-ochre`, type `rethink`), `start.mjs css`, `moments.mjs pick` (`photo-chapters`, dealt again without it for the short page: `picture-develops`), and the place's one-liner for nav, footer, rhythm, buttons and mark. See `PLAN.md`.
3. The page was built from the kit's `starter.html` and `hero-place.html`; copy-lint: 0 FAIL, 0 WARN.
4. Checks: `consistency.mjs` at 1440, 1024, 820, 768, 390 (first run 10 FAIL: an upscaled close photograph, the tablet section height, footer link order under the phone bar and others; all fixed), `check.mjs` (no findings at five sizes), `perf.mjs` (PASS). Finish gate: round 1 `GATE: FAIL 1` (a neighbour peeking at 390), round 2 **`GATE: PASS`**, no waivers. Kept WARNs: the nav and hero both carry Book a class (the skill's place rule allows it), every price and the hours are assumed, the photographs are library stand-ins.

Files:

- `index.html`: the page. `privacy.html`: its privacy page. `credits.html`: written by `photos.mjs credits --write`. `favicon.svg`: the dealt mark.
- `BRIEF.md`, `names.json`, `PLAN.md`: the brief, the coined name (not searched: no search tool here), the plan.
- `.taste-skill/history.json`: the skill's deal history.
- `film.mjs`: films the page at 1920x1080, 30 fps, 11 s, frame-exact: Playwright's clock fakes the timers, every Web Animation and CSS transition is paused and stepped 1/30 s a frame; a scripted scroll, a camera (zoom about a point on the top edge) and the real mouse. The motion seen is the page's own: the kit's hero entrance, `picture-develops` and the hover layer. It uses a desktop Chrome user agent, because the kit leaves its motion out for a headless browser.

Not stored here: the skill's kit (`assets/`, copied from the skill folder) and the photographs (from the kit's library, Wikimedia Commons, CC0 and CC BY-SA; credits in `credits.html`).

## Rebuild

```sh
git clone https://github.com/Leonxlnx/taste-skill && git -C taste-skill checkout 952435f63acece7d2fcb4b4d3c1786c1c43603e0
SK=taste-skill/skills/taste-skill
mkdir site && cp tools/preview-frame/sources/taste-skill/*.html tools/preview-frame/sources/taste-skill/favicon.svg site/
cp -r $SK/assets site/assets
cd site && node ../$SK/scripts/photos.mjs fetch m130857602,m19113729,m19113721 --out . --hero m130857602 --big m19113721 \
  && node ../$SK/scripts/photos.mjs fetch m19113729 --out . --big m19113729 && cd ..
# fonts: Rethink Sans from Google Fonts (the page links it), so filming needs the network
node tools/preview-frame/sources/taste-skill/film.mjs --site site --out forge.mp4      # 330 frames, x264 CRF 8 master (~1 min)
# study stills only: node film.mjs --site site --stills 0.4,4.0,9.0 --out study

# card: result only, 1280x720 VP9, 11 s
ffmpeg -i forge.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 28 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/previews/taste-skill.webm
# poster: frame 180 (t = 6.0 s), the iron at heat beside the prices
ffmpeg -i forge.mp4 -vf "select=eq(n\,180),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 public/previews/taste-skill.jpg
```

Chrome for the skill's own checks: `CHROME_PATH` pointed at a wrapper that adds `--no-sandbox` to the pre-installed Chromium. Playwright: the pre-installed one (`PLAYWRIGHT_PATH` if it is not resolvable from here). FFmpeg 6.1.

## Explainer

```sh
node tools/preview-frame/record.mjs tools/preview-frame/configs/taste-skill.json \
  --result forge.mp4 --size 1920x1080 --crf 20 \
  --master /tmp/taste-skill-explainer.mkv --out public/previews/taste-skill-explainer.webm
```
