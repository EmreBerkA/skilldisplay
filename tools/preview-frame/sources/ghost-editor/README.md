# Ghost Editor preview source (v2): one raw phone take, one finished reel

The source of `public/previews/ghost-editor.webm` (card), `ghost-editor-explainer.webm` and `ghost-editor.jpg`.
Everything in this folder was written in this run (2026-12-21). No file from the skill is copied here: the skill's
scripts were run from a scratch clone, and the reel's generator below only calls them. v2 replaces v1 (a reel cut from
a wide film scene, Caption News style), which did not feel like a phone take.

**The skill:** kurbaitaev/ghost-editor at `3f0fd7dd32f78b1d75542fbc7d3ff9e673b5c130`, cloned into a scratch folder
(not `~/.claude`) and checked out at that commit. Free local route only. Not run: `link_skills.sh`, `update_check.sh`,
`library_restore.py`, the helper subagent, the Zernio skill, any Gemini, ElevenLabs or Apify step, the matte and
audio-QA venvs, `denoise.sh`.

**Signature feature:** a raw talking-head phone take in, a finished vertical reel out in a named style: the best take of
each line kept, the false start and repeat dropped, pauses trimmed, captions placed around the face on the spoken
words, 1080x1920.

**Subject:** a relationship tip, how to make up after a fight ("Be tender to her. Be honest! Remind her what love
is."). No title, channel name or brand on screen.

**Brief:** "Keep my best takes and cut this raw phone take into a Kinetic doc reel."

## The footage (real, open licence)

- `docs/samples/tos-05-vertical.mp4` (in this repo; details and SHA-256 in `docs/samples/README.md`): *Tears of Steel*
  3:58.750-4:12.500, one man talking in close-up, cut to 9:16 from the 4K master, with the film's sound. Used as the
  raw phone take exactly as provided (13.75 s, a false start, a repeat and long pauses).
- Credit: "Footage: Tears of Steel, (c) Blender Foundation | mango.blender.org, CC BY 3.0", in the card and explainer
  (end line in the frame) and in the item's `about`.
- **Sound only while making the preview** (Emre, 2026-12-20): the clip's sound was used for the word times and the
  pauses. The published card and explainer have no audio track (checked with ffprobe); the reel's own render has the
  voice, but only its picture is shown. No music or SFX added. The spoken words appear as captions.
- No other images or footage. Nothing is generated.

## What ran (`run/pipeline.sh`)

1. `scripts/prep.sh` (the skill): 1080x1920, 30 fps, voice at -16 LUFS.
2. `scripts/face_track.py` (the skill): face in 69/69 samples. YuNet model `face_detection_yunet_2023mar.onnx` from
   opencv_zoo via Git LFS (`media.githubusercontent.com`), SHA-256 `8f2383e4…52fa4` matched the LFS pointer.
3. Transcription: **Whisper could not run** (its model host `openaipublic.azureedge.net` and Hugging Face are refused
   by the sandbox). `run/mkwords.py` writes the Whisper-format word file: the text is the film's official English
   subtitles (`https://download.blender.org/demo/movies/ToS/subtitles/TOS-en.srt`, lines 30-32), each word placed on
   the speech islands measured in the clip audio (`run/envelope.py`: 20 ms RMS and zero-crossing rate) and checked
   against the mouth in the frames. The skill's `transcribe.py --raw` then printed its take table from that file.
4. `scripts/autocut.py` (the single-clean-take route) was tried first: 0 pauses found, because the film's score stays
   above its silence threshold. So the takes were chosen on word times, as SKILL.md step 3 says (a = first word
   - 0.10..0.15, b = last word + 0.2..0.3):
   Be tender to her 0.87-1.80 | Be honest! 2.67-3.30 | Remind her 6.70-7.73 | what love is 8.20-9.73 (held on the
   face to the payoff). Dropped: "Eh-" 3.34-3.62 (false start), "be tender." 4.97-5.35 (a repeat of the first line),
   and the pauses (1.2, 1.4, 1.5, 0.8 s and the 5 s tail). Cut list: `reel/cut.json`.
5. `recipes/clean-os/assemble.py` (the skill): one wide plate (the take is already a close-up; a tight crop would
   upscale), voice, lip-sync check passed (124 frames = 4.133 s). `run/cutwords.py` maps the word times into edit
   seconds through the cut's `build/edl_map.json`.
6. `reel/tools/build.py`: the reel's generator on the skill's Kinetic doc builder (`kdoc.py`, imported, not copied):
   "be TENDER to her." on the face (the house push-in on frame 1); the turn line "be / HONEST!" on a grey page with the
   cursor block, placed exactly over take 2 so the first jump cut is hidden; "remind her what LOVE IS." with LOVE in red
   as the payoff (no SFX). Builder report: 4.58 s, face on screen 86 %, full screen 0.63 s, captions clear of the
   face; 0 lint errors.
7. Bridges for blocked hosts: GSAP `gsap@3.14.2` from npm instead of jsDelivr (one `sed` on `index.html`); silent
   stand-ins of the same length for the Mixkit SFX (`run/sfx_standins.py`, scratch clone only).
8. `scripts/hf.sh lint` (0 errors, 0 warnings), `snapshot` at every beat, `render -q delivery` with HyperFrames
   0.8.159 exactly (the skill's `HF_VERSION`, `npm i --ignore-scripts`), telemetry off, the sandbox's Chromium:
   7.8 MB, 4.6 s, 1080x1920, rendered in 18.1 s.

Python venv with exact pins: `numpy==2.4.6`, `opencv-python==5.0.0.93`, `pillow==12.3.0`, `fonttools==4.66.1`,
`brotli==1.1.0`. Paths in the scripts are the run's scratch paths.

## The film (`film/`)

`card.html` is a page whose every state is a function of time (`seek(t)`); `render.mjs` renders it frame by frame with
Playwright at 1920x1080 (1280x720 layout, scale 1.5) into a lossless master. It shows real frames only: the raw take
(`frames/raw/`, 30 fps JPEGs of `assets/talk.mp4`) and the rendered reel (`frames/reel/`), both extracted with ffmpeg
and not committed. `data.json` holds the cut (pieces in raw and edit seconds) and the take table; `data.js` is
`window.DATA = <data.json>`. Fonts: Fraunces and IBM Plex Mono (`@fontsource`, OFL, pinned in `package.json`,
`npm i --ignore-scripts`).

Card storyboard (12.0 s, silent):
- 0-2.3 s: the statement "A raw phone take in. / A finished reel out." and one line on what it does.
- 2.3-6.9 s, BEFORE: the raw take plays large on the right at 2x (labelled), its spoken words as a subtitle; on the
  left the take table follows it line by line, each verdict landing as the take passes: keep, false start, repeat,
  pauses cut; a track above shows the speech islands with a playhead.
- 6.9-7.5 s, the cut: the dropped rows are struck in red and collapse, the kept islands pack together, 13.8 s -> 4.6 s;
  the raw take shrinks to the left.
- 7.4-12.0 s, AFTER: the finished reel plays large on the right (Kinetic doc captions around the face), the raw take
  shows the moment each frame was cut from, the kept row lights up as it plays.

Encodes: card VP9 CRF 24 from the 1080p master, scaled to 1280x720 (2.31 MB); explainer through
`tools/preview-frame/record.mjs` with the card master as `--result`, `--size 1920x1080 --crf 14` (5.56 MB, 17.8 s);
poster at 10.4 s of the card ("remind her what LOVE IS", 105 KB).
