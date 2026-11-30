# Preview frame

The shared wrapper for the **explainer** video on each detail page (`<id>-explainer.webm`): a 15–18 s film in three parts, recorded at 1280×720 or, sharper on large and HiDPI screens, at 1920×1080 (`--size`). The **card** video (`<id>.webm`) is the result clip alone, with nothing from this frame (see "Card video" below).

| Part | Time | Shows |
|---|---|---|
| 1. You ask Claude | 0.45 s, then typed at `typeCps` | the real brief, typed out in IBM Plex Sans 56 px; once fully typed it **holds still for `hold` seconds** (default 1.6) so it can be read |
| 2. *Skill* at work | `workFor` s (default 2.2) | real file names, a few real lines of what it wrote, the real progress / done line |
| 3. Result | the clip's length | the skill's real output: first in a window under the label, then full frame; dips to the ground at the end so the loop restarts cleanly |

The total length follows from the request length, the hold, `workFor` and the clip: about 0.45 + chars/40 + 1.85 + 2.2 + clip. A 10 s clip with a ~105-character request gives ~17 s.

Style: ground `#141413`, text `#ecebe8`, muted `#9d9a93`, labels in the item's category colour, IBM Plex Sans and Mono. Every state is a pure function of time, so a recording is frame-exact and repeatable.

The page is laid out once, in 1280×720 CSS pixels. A larger `--size` renders the same page at a higher device scale factor (1.5 for 1920×1080), so type sizes, margins and line weights all scale in proportion and text is drawn sharp at the new size, not upscaled.

## Files

- `frame.html`: the page. No libraries; fonts come from the repo's own `@fontsource` packages.
- `record.mjs`: renders the page frame by frame with Playwright into a lossless master, then encodes that with two-pass VP9 (BT.709, no audio, 30 fps). Also writes the poster.
- `configs/<id>.json`: the fill-in values for one item.
- `sources/<id>/`: the source of a result film the nightly job made itself (HTML, CSS, spec, build script; no renders, fonts or libraries), so it can be rendered again.

## Fill in a config

```json
{
  "skill": "HyperFrames",
  "meta": "Claude skill · Video",
  "color": "#e07b45",
  "request": "The brief you gave the skill, shortened to one or two sentences.",
  "process": {
    "files": ["files", "the skill", "wrote"],
    "codeTitle": "the file the code lines come from",
    "code": ["a few real lines", "shorten with …, never invent"],
    "renderTitle": "Render",
    "command": "$ the command that produced the result",
    "counter": { "template": "Streaming frame {n}/300 (2 workers)", "from": 1, "to": 300 },
    "done": "the real final line of the run"
  },
  "timing": { "typeCps": 40, "hold": 1.6, "workFor": 2.2 }
}
```

- `color`: the category colour from `data/config.json`.
- `request` reads best at 60–110 characters (two or three lines).
- `files`: up to 5. `code`: up to 6 lines of about 70 characters. Lines starting with `//`, `#` or `<!--` are shown muted.
- `counter` is optional: it animates a progress line the tool really printed (`{n}` counts from `from` to `to`). Without it, only `command` and `done` show.
- `timing`: `typeCps` (typing speed, characters a second), `hold` (seconds the finished request stays still, at least 1.5), `workFor` (length of part 2). The page derives when part 2 and 3 start and the end (`window.FRAME_TIMING`), and `record.mjs` records exactly that long. `work`, `result` and `end` may still be set to push a part later, never to cut the hold short.

Everything shown must come from the actual run. Shorten freely, mark cuts with `…`, never invent output.

## Record

From the repo root, after `npm ci` (for the fonts), with FFmpeg and Playwright (Chromium) installed:

```sh
# 1920x1080 (the default for new explainers)
node tools/preview-frame/record.mjs tools/preview-frame/configs/<id>.json \
  --result path/to/result.mp4 --size 1920x1080 --crf 28 \
  --master /tmp/<id>-explainer.mkv --out public/previews/<id>-explainer.webm

# re-encode the kept master at another CRF without recording again (seconds, not minutes)
node tools/preview-frame/record.mjs --reencode /tmp/<id>-explainer.mkv --size 1920x1080 --crf 20 \
  --out public/previews/<id>-explainer.webm
```

- `--size`: output size, `1280x720` (default) or a larger 16:9 size such as `1920x1080`.
- `--result`: the skill's output clip. It is fitted into the output size on `#141413`, never stretched. Give a clip **at least as large as `--size`** (a 1080p render for a 1080p explainer): a 720p clip would be upscaled and look soft. For a web page or terminal, record that first at the output size, then pass the recording here.
- `--crf` (default 32): the VP9 quality. Start around 28 and lower it while the file stays within budget: **1920×1080 explainer up to 6 MB**, 1280×720 under 3 MB. Grain and dark gradients need the lowest CRF the budget allows; at a high CRF, film grain turns into flat blocks.
- `--master`: keep the lossless master (about 300 MB for 17 s at 1080p) so `--reencode` can try other CRFs.
- `--poster`, `--poster-at`: seconds into the piece. Usually leave the poster out here and take it from the clip itself (below).

Recording takes about 3 minutes at 1920×1080, 1 at 1280×720. Check the output: `ffprobe` for the size, VP9, 30 fps, no audio, the file size; then look at full-size frames at 100 % (grain, dark gradients, the typed request) for blocking or banding before committing.

## Card video and poster

The gallery card shows the result only: no labels, no request, no frame. Encode the skill's clip directly; if the clip is 1080p, this downscales it to 1280×720:

```sh
ffmpeg -i result.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos" \
  -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p public/previews/<id>.webm
ffmpeg -ss <most striking second> -i result.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 4 public/previews/<id>.jpg
```

8–12 s, under 3 MB (raise `-crf` by 4 if not); poster under 200 KB.
