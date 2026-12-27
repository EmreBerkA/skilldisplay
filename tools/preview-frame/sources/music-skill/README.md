# Music Skill preview: Northlight

Source of the Music Skill preview (`public/previews/music-skill.webm`, `music-skill-explainer.webm`, `music-skill.jpg`).
No renders, fonts, audio, images or downloaded assets are kept here; everything below fetches or rebuilds them.

- **Signature feature:** original instrumental music written as editable notes (a project file and MIDI), then
  performed on sampled instruments, mixed and mastered to a finished track, all locally (no audio model, no key).
- **Brief given to the skill:** "Write an original main title theme for Northlight, a film about a night train under
  the aurora." (Northlight is invented.)
- **Subject:** a film main title for a night journey.
- **v2 (2026-12-27):** the self-made Blender background (snow plain, train, aurora) is gone. The notes now stand in a
  real night sky, a Poly Haven photo. The piece, the brief and the part-by-part writing are unchanged.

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
python studio.py start <project> --title Northlight --tempo 76 ...      # skeleton; compose.py here is the filled script
python compose.py                                                       # song.json, validated
python studio.py review / round r1, r2, r3 (DRAFT_PASS each)            # decisions.md here answers the questions
python studio.py render <project>/song.json --output <project>/final2   # TECHNICAL_PASS_AUDITION_PENDING
python studio.py video <project>/final2 --output roll.webm --size 1920x1080   # the skill's own piano roll
```

14 bars, 76 BPM, D major, 0:49 with its tail; 8 parts: horn (theme), violins, strings, cellos, Steinway piano
(the "wheels", eighths grouped 3+3+2), harp, glockenspiel, timpani. The audio was used only to check that the
render worked; the published videos are silent.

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
   draws with) for `final2`: the notes as played and the layout, at 2824x1080. `roll_frames.py` draws the roll's
   frames (Roll.frame, 8.75 s from t = 23.6 s) and recolours them into the film's palette (lead amber like the lights
   on the horizon, harmony pale teal at lower opacity, bass blue; ground, grid and labels cleared). Notes, timing and
   positions are the skill's, unchanged.
3. `film.html`: 16 s, every frame a function of its number. 0-6 s: the five groups of parts are written one after
   another in the sky (Melody, Chords, Bass, Wheels, Colour), from the same notes, while the sky is stopped down;
   6-7.25 s: the score folds into the roll's scale at 23.6 s; 7.25-16 s: the skill's roll plays, with a glow and the
   playhead as a ray of light, the title and tempo, key, instruments and length. Reads `roll.json`, `rolls/` and
   `plates/`. Fonts: `@fontsource/cormorant-garamond@5.3.0`, `@fontsource/ibm-plex-mono@5.3.0` (OFL, npm,
   `--ignore-scripts --save-exact`) in `node_modules/`.
4. `record.mjs`: screenshots each frame with Playwright's Chromium from a local server (`python -m http.server
   --bind 127.0.0.1`); the frames go to a lossless FFV1 master. The Playwright path is the sandbox's
   (`/opt/node-tools/node_modules/playwright`).

Encodes: card = master 0-12 s, 1280x720, VP9 CRF 20 two-pass, fade at the end; poster = 10.0 s; explainer =
`tools/preview-frame/record.mjs` with `configs/music-skill.json`, the first 12.5 s of the master as `--result`,
`--size 1920x1080 --crf 20`.

## Assets (CC0, Poly Haven; fetched with curl into a folder outside the repo, MD5 and file header checked; not committed)

| Asset | Author | File | MD5 |
|---|---|---|---|
| Aarfontein Night HDRI, https://polyhaven.com/a/aarfontein_night | Greg Zaal | `aarfontein_night_8k.hdr` | `456fb8a00170b821fa767182a8345380` |

The background is a real photo, graded; no scenery is drawn and no AI images are used.
