# Preview frame

The shared wrapper for every gallery preview: a 15 s, 1280×720 film in three parts.

| Part | Time | Shows |
|---|---|---|
| 1. You ask Claude | 0–3 s | the real brief, typed out in IBM Plex Sans 56 px |
| 2. *Skill* at work | 3–5 s | real file names, a few real lines of what it wrote, the real progress / done line |
| 3. Result | 5–15 s | the skill's real output: first in a window under the label, then full frame; dips to the ground at the end so the loop restarts cleanly |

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
  "timing": { "work": 3.0, "result": 5.0, "end": 15.0 }
}
```

- `color`: the category colour from `data/config.json`.
- `request` reads best at 60–110 characters (two or three lines).
- `files`: up to 5. `code`: up to 6 lines of about 70 characters. Lines starting with `//`, `#` or `<!--` are shown muted.
- `counter` is optional: it animates a progress line the tool really printed (`{n}` counts from `from` to `to`). Without it, only `command` and `done` show.
- `timing.result` is when the result clip starts; it plays to `end`. A 10 s clip fits `result: 5, end: 15`.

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
- `--poster-at`: seconds into the 15 s piece; pick the result's most representative moment (part 3, not the request card).
- `--crf` (default 32): raise it in steps of 4 if the WebM is over 3 MB.

Takes about 30 s. Check the output: `ffprobe` for 1280×720, VP9, 30 fps, no audio; file size under 3 MB; poster under 200 KB.
