# Music Skill preview: Northlight

Source of the Music Skill preview (`public/previews/music-skill.webm`, `music-skill-explainer.webm`, `music-skill.jpg`).
No renders, fonts, audio, images or downloaded assets are kept here; everything below fetches or rebuilds them.

- **Signature feature:** original instrumental music written as editable notes (a project file and MIDI), then
  performed on sampled instruments, mixed and mastered to a finished track, all locally (no audio model, no key).
- **Brief given to the skill:** "Write an original main title theme for Northlight, a film about a night train under
  the aurora." (Northlight is invented.)
- **Subject:** a film main title, a night train under the northern lights (no aurora, train or film-music subject
  before on the site).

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

1. `scene.py`: the plate, rendered in Blender 4.5.17 LTS (download.blender.org, SHA-256
   `b7d09d1a…ca0b8d` checked against `blender-4.5.17.sha256`), only as
   `blender -b --disable-autoexec --factory-startup --python scene.py -- <assets> plate.png 96 2400 1350`.
   Snow plain, three procedural mountain ranges, a five-car train with lit windows, two aurora curtains (emission
   shaders). Cycles, 96 samples, denoised.
2. `dump_roll.py` and `roll_frames.py`: read the skill's own roll (`musiclib.roll.Roll`, the class `studio.py video`
   draws with) for `final2`: the notes as played and the layout, at 2824x1080. `roll_frames.py` draws the roll's
   frames (Roll.frame, t = 23.6 s to 32.35 s) and recolours them into the film's palette (lead amber, harmony aurora
   green at lower opacity, bass ice blue; ground, grid and labels cleared). Notes, timing and positions are the
   skill's, unchanged.
3. `film.html`: 16 s, every frame a function of its number. 0–6 s: the five groups of parts are written one after
   another over the darkened sky (Melody, Chords, Bass, Wheels, Colour), from the same notes; 6–7.25 s: the score
   folds into the roll's scale at 23.6 s; 7.25–16 s: the skill's roll plays, with a glow and the playhead as a ray of
   light, the title and tempo, key, instruments and length. Fonts: `@fontsource/cormorant-garamond@5.3.0`,
   `@fontsource/ibm-plex-mono@5.3.0` (OFL, npm, `--ignore-scripts --save-exact`) in `node_modules/`.
4. `record.mjs`: screenshots each frame with Playwright's Chromium from a local server (`python -m http.server
   --bind 127.0.0.1`); the frames go to a lossless FFV1 master. The Playwright path is the sandbox's
   (`/opt/node-tools/node_modules/playwright`).

Encodes: card = master 0–12 s, 1280x720, VP9 CRF 20 two-pass, fade at the end; poster = 9.6 s; explainer =
`tools/preview-frame/record.mjs` with `configs/music-skill.json`, the master as `--result`, `--size 1920x1080`.

## Assets (CC0, Poly Haven; fetched with curl into a folder outside the repo, MD5 and file header checked; not committed)

| Asset | Author | File | MD5 |
|---|---|---|---|
| Kloppenheim 02 (Pure Sky) HDRI, https://polyhaven.com/a/kloppenheim_02_puresky | Greg Zaal, Jarod Guest | `kloppenheim_02_puresky_8k.hdr` | `88b330e7e6260491cfb645f0282a1427` |
| Snow 02, https://polyhaven.com/a/snow_02 | Poly Haven | `snow_02_diff_2k.jpg` | `5541e5601951b071691238ddc70632c0` |
| | | `snow_02_nor_gl_2k.jpg` | `ef128fbdf1b31932c792eb6472c84574` |
| | | `snow_02_rough_2k.jpg` | `8b9787b4c7b1d7390a4b4a1ae67728b1` |

The mountains, train and aurora are made in `scene.py` (no photo; nothing is credited as one). No AI images.
