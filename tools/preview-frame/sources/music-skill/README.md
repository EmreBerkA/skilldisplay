# Music Skill preview: Long Exposure

Source of the Music Skill preview (`public/previews/music-skill.webm`, `music-skill-explainer.webm`, `music-skill.jpg`).
No renders, fonts, audio, images or downloaded assets are kept here; everything below fetches or rebuilds them.

- **Signature feature:** original instrumental music written as editable notes (a project file and MIDI), then
  performed on sampled instruments, mixed and mastered to a finished track, all locally (no audio model, no key).
- **Brief given to the skill:** "Write a calm, original one-minute piece for piano and strings to go under my
  stargazing timelapse."
- **Subject:** music under a stargazing timelapse.
- **v2 (2026-12-27):** the self-made Blender background was replaced by a real night sky, a Poly Haven photo.
- **v3 (2026-12-27):** a new request and a new piece (the v1/v2 film-theme story is gone). Same sky, layout and pace.
  Each note now begins as a point of light, like a star.

## The piece (the skill's run)

Music Skill at `a1ac2f3688aad82f15b09450b843ba782cbcf656`, cloned into a sandbox folder (not `~/.claude`).
Python 3.13 venv: `numpy==2.1.2` from the skill's hash-pinned `requirements.txt`, `pillow==12.1.1` (binary only,
for the roll). System `fluidsynth` 2.3.4, `ffmpeg` 6.1.1, `libarchive-tools` (Ubuntu 24.04 apt).

```sh
python bootstrap.py --system --no-surge-catalog --runtime <work>/.runtime --config <work>/config.json
python fetch_soundbanks.py --config <work>/config.json --runtime <work>/.runtime \
  --output <work>/config.studio.json --only vcsl,vsco,vsco_strings --delete-sources
python studio.py doctor --config <work>/config.studio.json            # PASS
python studio.py words <project>                                        # association.json (kept here)
python compose.py                                                       # song.json, validated
python studio.py review / round r1, r2, r3 (DRAFT_PASS each)            # decisions.md here answers the questions
python studio.py render <project>/song.json --output <project>/final   # TECHNICAL_PASS_AUDITION_PENDING
```

22 bars of 3/4, 72 BPM, E major, 1:00 with its tail (last chord at 0:50); 5 parts: piano right hand (the theme: one
short note, one long one), piano left hand (a walking figure in eighths), violas (held harmony), cellos (bass), violins
(a second melody that answers). High point: E6 in bar 18. The audio was used only to check that the render worked, by
measurement (-14 LUFS, true peak -1.1 dBTP); the published videos are silent.

Sound banks (all downloaded by the skill's own scripts, each checked by size and SHA-256 against its lock files):
MS Basic (MIT, MuseScore), VCSL (CC0, Versilian Studios), VSCO 2 Community Edition (CC0, Versilian Studios: the
`vsco` and `vsco_strings` builds). Surge XT 1.3.4 and its 50 measured patches were installed by `bootstrap.py`
(GPL-3.0) but no part used them.

## The film

1. `plate.py`: the background, one real photo: the "Aarfontein Night" HDRI (CC0) seen through a virtual 16:9 camera
   that pans 5 degrees and pushes in slowly inside the panorama (a true reprojection for every frame), then graded:
   black point, cooler sky, the town lights kept amber, lens bloom, vignette. Nothing is drawn or added.
   `python -I plate.py aarfontein_night_8k.hdr plates 0 479` (numpy 2.1.2, opencv-python-headless 4.10.0.84).
2. `dump_roll.py` and `roll_frames.py`: read the skill's own roll (`musiclib.roll.Roll`, the class `studio.py video`
   draws with) for `final`: the notes as played and the layout, at 2824x1080. `roll_frames.py` draws the roll's
   frames (Roll.frame, 8.75 s from t = 39.6 s) and recolours them into the film's palette (lead amber like the lights
   on the horizon, harmony pale teal at lower opacity, bass blue; ground, grid and labels cleared). Notes, timing and
   positions are the skill's, unchanged.
3. `film.html`: every frame a function of its number; frames 0-375 (12.5 s) are used. 0-6 s: the five parts are written
   one after another in the sky (Melody, Accompaniment, Harmony, Bass, Second melody), from the same notes, while the sky
   is stopped down; 6-7.25 s: the score folds into the roll's scale at 39.6 s; from 7.25 s the skill's roll plays, with a
   glow and the playhead as a ray of light, the title and tempo, key, parts and length. Drawn over the roll: the left
   hand's notes again, brighter, where the violas hold the same pitches, and a small star on each note's head that flares
   as the note is written or played. Reads `roll.json`, `rolls/` and `plates/`. Fonts:
   `@fontsource/cormorant-garamond@5.3.0`, `@fontsource/ibm-plex-mono@5.3.0` (OFL, npm, `--ignore-scripts --save-exact`)
   in `node_modules/`.
4. `record.mjs`: screenshots each frame with Playwright's Chromium from a local server (`python -m http.server
   --bind 127.0.0.1`); the frames go to a lossless FFV1 master. The Playwright path is the sandbox's
   (`/opt/node-tools/node_modules/playwright`).

Encodes: card = master 0-12 s, 1280x720, VP9 CRF 20 two-pass, fade at the end; poster = 11.1 s; explainer =
`tools/preview-frame/record.mjs` with `configs/music-skill.json`, the first 12.5 s of the master as `--result`,
`--size 1920x1080 --crf 20`.

## Assets (CC0, Poly Haven; fetched with curl into a folder outside the repo, MD5 and file header checked; not committed)

| Asset | Author | File | MD5 |
|---|---|---|---|
| Aarfontein Night HDRI, https://polyhaven.com/a/aarfontein_night | Greg Zaal | `aarfontein_night_8k.hdr` | `456fb8a00170b821fa767182a8345380` |

The background is a real photo, graded; no scenery is drawn and no AI images are used.
