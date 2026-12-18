# Claude Video Vision preview source: Larkspur, run 7

The source of `public/previews/claude-video-vision.webm` (card), `claude-video-vision-explainer.webm` and
`claude-video-vision.jpg`. Made on 2026-12-18 by the preview job.

**Signature feature:** Claude can't watch a video file on its own. This MCP server samples frames with ffmpeg (plus a
transcript when there is audio), hands them to Claude as images with their timestamps, and Claude answers about what
happens, when.

**Subject:** a workbench chain-reaction machine, "Larkspur" (invented, unbranded, no people). Its maker filmed run 7,
in which the chain dies halfway, and asks: *"Watch run 7 of my domino machine. Where does it stop, and why?"*

## How it was run

- The skill: `jordanrendric/claude-video-vision` cloned and checked out at the reviewed commit
  `4a4f99016f249a24018cd19b66531ebbcd58024b`. Only its MCP server was used, built from that clone:
  `cd mcp-server && npm ci --ignore-scripts && npm run build` (its own lock file). No plugin install, no npm
  `@latest`, nothing added to any Claude configuration. Node 22 (the package asks for 24; it ran without problems).
- The server was started over stdio by `tools/mcp-call.mjs` (our own small MCP client), with `HOME` and `TMPDIR`
  pointed at scratch folders so its config and `cvv-*` work folders stayed out of the machine's real home.
  Backend left `unconfigured`: no Gemini, no OpenAI, no YouTube, no transcription (the clip has no audio).
- Calls, in the order the skill's own workflow gives (`run/` holds the real text results; the images are not kept):
  1. `video_info` → 00:13, 1920×1080, 30 fps, no audio.
  2. `video_analyze` with `freeze`, `motion`, `scene_changes` → no cuts; freeze intervals 00:00:01–00:00:05 and
     one starting at 00:00:08 (to the end).
  3. `video_watch` with `fps: "auto"`, `skip_audio: true` → 26 frames, 2 per second, 512 px wide.
  4. `video_detail` on 00:00:07–00:00:09 at 10 fps, 1920 px, `view_sample: 6` → 6 frames (an earlier identical
     call at 1024 px was used for reading; the 1920 px one for the film's close-up).
- The answer in the film was written from those frames: the marble leaves the gate at 0:01, reaches domino 1 at
  0:05, domino 9 falls flat at 0:08 short of domino 10, and nothing moves after that. The server labels every frame
  to the whole second (`### Frame at 00:00:08`), so the answer uses whole seconds too.

## Files

- `machine/`: the invented test video. `sim.js` is a small deterministic simulation (marble on a switchback ramp,
  14 dominoes, the gap after domino 9 too wide); `index.html` draws it on a canvas, `renderFrame(t, i)`.
- `result/index.html`: the result film (12 s, 1920×1080): the claim (without / with), the clip playing while the
  extracted frames drop into a timeline, then the answer with timestamps, a close-up of the 00:00:08 frame and the
  still stretch marked on the timeline. Every state is a function of time.
- `tools/render.mjs`: writes one PNG per frame with Playwright. `tools/mcp-call.mjs`: the stdio MCP client.
- `run/`: the text parts of the real tool results.
- `package.json`: the fonts (Big Shoulders Display, IBM Plex Sans and Mono from `@fontsource`, OFL).

## Rebuild

```sh
npm install --ignore-scripts                       # fonts, in this folder
node tools/render.mjs machine/index.html out/mframes 13 30
ffmpeg -framerate 30 -i out/mframes/f%05d.png -c:v libx264 -crf 16 -pix_fmt yuv420p larkspur_run07.mp4
# run the server tools (CVV = the clone at the reviewed commit, built; FAKEHOME/FAKETMP = scratch folders)
node tools/mcp-call.mjs out/mcp video_watch '{"path":"…/larkspur_run07.mp4","fps":"auto","skip_audio":true}'
node tools/mcp-call.mjs out/mcp video_detail '{"path":"…","segments":[{"start":"00:00:07","end":"00:00:09","fps":10,"resolution":1920}],"view_sample":6}'
```

`result/index.html` expects, next to it, `assets/video/v001.jpg…v390.jpg` (the clip at 1280×720,
`ffmpeg -i larkspur_run07.mp4 -vf scale=1280:720 -q:v 3 v%03d.jpg`), `assets/watch/video_watch-0-img000…025.jpg`
(the 26 frames `video_watch` returned) and `assets/detail/video_detail-7-img004.jpg` (the 5th `video_detail` frame,
1920 px), and the fonts at `../node_modules`. Render with `node tools/render.mjs result/index.html out/rf 12 30`,
then encode as in `tools/preview-frame/README.md`.

## Images

No photos. Everything on screen is made for this preview: the machine is drawn in code (canvas), and every frame of it
shown in the film is a real frame the server extracted from that clip. Nothing is presented as a real place or object.
