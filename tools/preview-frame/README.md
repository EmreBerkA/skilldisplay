# Preview frame

The shared wrapper for the **explainer** video on each detail page (`<id>-explainer.webm`): a 15–18 s, 1280×720 film in three parts. The **card** video (`<id>.webm`) is the result clip alone, with nothing from this frame (see "Card video" below).

| Part | Time | Shows |
|---|---|---|
| 1. You ask Claude | 0.45 s, then typed at `typeCps` | the real brief, typed out in IBM Plex Sans 56 px; once fully typed it **holds still for `hold` seconds** (default 1.6) so it can be read |
| 2. *Skill* at work | `workFor` s (default 2.2) | real file names, a few real lines of what it wrote, the real progress / done line |
| 3. Result | the clip's length | the skill's real output: first in a window under the label, then full frame; dips to the ground at the end so the loop restarts cleanly |

The total length follows from the request length, the hold, `workFor` and the clip: about 0.45 + chars/40 + 1.85 + 2.2 + clip. A 10 s clip with a ~105-character request gives ~17 s.

Style: ground `#141413`, text `#ecebe8`, muted `#9d9a93`, labels in the item's category colour, IBM Plex Sans and Mono. Every state is a pure function of time, so a recording is frame-exact and repeatable.

## Files

- `frame.html`: the page. No libraries; fonts come from the repo's own `@fontsource` packages.
- `record.mjs`: renders the page frame by frame with Playwright and pipes it into FFmpeg (VP9, BT.709, no audio, 30 fps). Also writes the poster.
- `configs/<id>.json`: the fill-in values for one item.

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
node tools/preview-frame/record.mjs tools/preview-frame/configs/<id>.json \
  --result path/to/result.mp4 \
  --out public/previews/<id>.webm \
  --poster public/previews/<id>.jpg --poster-at 10.2
```

- `--result`: the skill's output clip (any size; it is fitted into 1280×720 on `#141413`, never stretched). For a web page or terminal, record that first, then pass the recording here.
- `--poster-at`: seconds into the piece. Usually leave the poster out here and take it from the clip itself (below).
- `--crf` (default 32): raise it in steps of 4 if the WebM is over 3 MB.

Takes about a minute. Check the output: `ffprobe` for 1280×720, VP9, 30 fps, no audio; file size under 3 MB; poster under 200 KB.

## Card video and poster

The gallery card shows the result only: no labels, no request, no frame. Encode the skill's clip directly:

```sh
ffmpeg -i result.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos" \
  -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p public/previews/<id>.webm
ffmpeg -ss <most striking second> -i result.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 4 public/previews/<id>.jpg
```

8–12 s, under 3 MB (raise `-crf` by 4 if not); poster under 200 KB.
