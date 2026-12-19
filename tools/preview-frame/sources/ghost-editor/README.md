# Ghost Editor preview source: The note before the take

The source of `public/previews/ghost-editor.webm` (card), `ghost-editor-explainer.webm` and `ghost-editor.jpg`.
Everything in this folder was written in this run (2026-12-19). No file from the skill is copied here: the skill's
scripts were run from a sandbox clone, and the reel's generator below only calls them.

**The skill:** kurbaitaev/ghost-editor at `3f0fd7dd32f78b1d75542fbc7d3ff9e673b5c130`, cloned into a scratch folder
(not `~/.claude`) and checked out at that commit. Not run: `link_skills.sh`, `update_check.sh`, `library_restore.py`,
the helper subagent, the Zernio skill, any Gemini, ElevenLabs or Apify step, the matte and audio-QA venvs.

**Signature feature:** a raw talking-head take in, a finished vertical reel out in a named style: the best take of each
line, pauses trimmed, captions on the spoken words, rendered 1080×1920.

**Subject:** a director's note on a film set ("There she is. Now. You love her. She is your passion! Be tender to
her. Remind her what love is."). Reel title *The note before the take*; chip and bug "NOTES FROM SET", "ON SET / THE
NOTE" (invented framing, no real brand).

**Brief:** "Here's my raw take. Cut it into a vertical reel, Caption News style."

## The footage (real, open licence)

No footage or image site except `download.blender.org` answered from the sandbox (Wikimedia, Openverse, NASA, Pexels,
Pixabay, Mixkit, Polyhaven, Freesound, archive.org, Vimeo all refused by the proxy), so the raw take is cut from
*Tears of Steel* (2012), the Blender Foundation's open movie.

- Picture: `tearsofsteel_4k.mov` from `https://download.blender.org/demo/movies/ToS/tearsofsteel_4k.mov.zip`
  (zip 6,737,593,114 bytes, SHA-256 `9c0b8df301d254e83d0046c530a71438bbfc42d2b7000366edde1596616bad05`; 3840×1714,
  24 fps). Licence: CC BY 3.0, (c) Blender Foundation | mango.blender.org.
- Text of the lines: the film's official English subtitles,
  `https://download.blender.org/demo/movies/ToS/subtitles/TOS-en.srt`.
- The raw take: film time 3:48.0–4:09.0 (21 s, the character in the red shirt coaching an actor, one cutaway, long
  pauses and a real false start: "Be honest! Eh- be tender."), reframed to 9:16 around the speaker
  (crop 964×1714 at x 1238 / 1300 / 1290 for its three shots), because the skill expects a vertical phone take and its
  own landscape route is a centre crop that would cut him out. Not graded or altered. The film's audio track is the
  take's sound (the official stereo mix and the music+FX stem do not cancel, so no clean dialogue stem exists).
- Credit: in the card and explainer (end line in the frame) and in the item's `about`.
- No other images. Nothing is generated.

## What ran (`run/pipeline.sh`)

1. `scripts/prep.sh raw.mp4 reel` (the skill): 1080×1920, 30 fps, voice at -16 LUFS.
2. Transcription: **Whisper could not run.** Its model host (`openaipublic.azureedge.net`) is refused by the sandbox,
   and Hugging Face too. Instead `run/mkwords.py` writes the Whisper-format word file from the official subtitle text,
   with each word placed on the speech islands measured in the film audio (`run/envelope.py`, a 250–3500 Hz
   envelope). The skill's `transcribe.py --raw` then printed its take table from that file.
3. `scripts/face_track.py` (the skill; YuNet model from opencv_zoo via Git LFS, SHA-256 matched the LFS pointer
   `8f2383e4…52fa4`).
4. Takes, chosen by the skill's rules (cut on word times, keep the fluent take): There 3.08–3.80 | she is 4.03–5.12 |
   Now 5.56–6.16 | You love her 7.32–8.44 | She is your passion 9.38–10.55 | Be tender to her 11.62–12.72 | Remind her
   17.47–18.50 | what love is 18.90–19.85. Dropped: the false start and repeat 13.4–16.3. `autocut.py` was tried
   first and found no pauses (the film's music bed never drops under its silence threshold). The cut list is
   `reel/cut.json`.
5. `recipes/clean-os/assemble.py` (the skill): wide, tight (1.18) and alt plates, wide/tight switching at every take
   change, voice, lip-sync check passed (234 frames = 7.8 s). Plate given a 0.6 s held last frame
   (`tpad=stop_mode=clone`, the skill's rule).
6. `run/cutwords.py`: the word times mapped into edit seconds through the cut's own `edl_map.json`.
7. `reel/tools/build.py`: the reel's generator on the skill's Caption News builder (`captionnews.py`, imported, not
   copied). Its checks: every spoken word on screen in order (20 words), the speaker's face 100 %.
8. GSAP: the builder loads `gsap@3.14.2` from jsDelivr, which the sandbox refuses; the page was pointed at the same
   file from the npm package `gsap@3.14.2` instead (one `sed` on the generated `index.html`).
9. Sound: the skill's Mixkit SFX could not be fetched; silent stand-ins of the same length were made in the scratch
   clone so the builder runs. The site's videos have no audio, so nothing visible changes.
10. `scripts/hf.sh lint` (0 errors, 5 expected nested-structure warnings), `hf.sh snapshot` at every beat, then
    `hf.sh render reel -o build/reel.mp4 -q delivery` with HyperFrames 0.8.159 exactly (the skill's `HF_VERSION`,
    installed with `--ignore-scripts`), telemetry off (`DO_NOT_TRACK`, `HYPERFRAMES_NO_TELEMETRY`,
    `HF_CLI_TELEMETRY_DISABLED`), the sandbox's Chromium. Output: 24.8 MB, 8.4 s, 1080×1920.

Python: a venv with `numpy==2.4.6`, `opencv-python==5.0.0.93`, `pillow==12.3.0`, `fonttools==4.66.1`,
`brotli==1.1.0` (the skill's own pins where it has them). Paths in the scripts are the run's scratch paths.

## The film (`film/`)

`card.html` is a page whose every state is a function of time (`seek(t)`); `render.mjs` renders it frame by frame
with Playwright at 1920×1080 into a lossless master. It shows the real frames: the raw take (`frames/raw/`, 30 fps
JPEGs of the raw take) and the rendered reel (`frames/reel/`), both extracted with ffmpeg and not committed.
`data.json` is the cut (pieces in raw and edit seconds) and the word times; `data.js` is `window.DATA = <data.json>`.
Fonts: Big Shoulders Display and IBM Plex Mono (`@fontsource`, OFL, pinned in `package.json`, `--ignore-scripts`).

Card storyboard (12.0 s): 0–2.3 s the statement "One raw take in. A finished reel out." with one line on what it
does; 2.3–2.9 s it shrinks into the title; 2.6 s the raw take plays as shot (the false start); 2.8 s the raw take's
21 s timeline with its speech, pauses and the false start; 3.3 s the eight kept takes drop into a 7.8 s track;
3.6–12.0 s the finished reel plays large on the right, while the raw take shows the moment each frame was cut from
and both playheads run.

Encodes: card VP9 CRF 30 from the 1080p master, scaled to 1280×720 (1.74 MB); explainer through
`tools/preview-frame/record.mjs` with `--size 1920x1080 --crf 16` (5.43 MB, 17.9 s); poster at 6.9 s (101 KB).
