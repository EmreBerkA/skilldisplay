# FFmpeg Skill preview: Night Ferry

The source of the FFmpeg Skill preview: a 10.5 s teaser for *Night Ferry*, an invented single by an invented artist (MAREN), edited from three raw night shots by the skill's own scripts into a 16:9 teaser and a 9:16 Reel, shown side by side.

Skill: [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) at `6337b6e05274b99398f1fc12e6775323bbd527cf` (4.37.2), run from a plain checkout with `python3 <skill>/scripts/<tool>.py`, FFmpeg 6.1.1, Python 3.11.

## Files

| File | What it is |
|---|---|
| `footage.html` | The three "camera" shots (harbour with a ferry, city lights in a focus pull, a sodium-lit tunnel), drawn on a canvas as a pure function of time. They stand in for raw footage: no stock, nothing filmed. |
| `render-footage.mjs` | Renders one shot with Playwright (Chromium) at 1920×1080, 30 fps, and writes it **flat and ungraded** (lifted blacks, low contrast and saturation, a slight green cast), like a Log camera clip. |
| `music.py` | Synthesises the 12 s music bed (96 BPM, A minor). Needs numpy (2.1.3 was used). |
| `brand.json` | Brand file the skill's captions and title read: Big Shoulders fonts, amber `#E8A050` accent. |
| `lyrics.txt` | The two lyric lines with their times (caption.py `--text` format). |
| `teaser.json`, `reel.json` | The two edits as `render.py` projects. |
| `edit.sh` | Every skill command of the run, in order. |

## Rebuild

```sh
mkdir -p work/raw work/fonts && cd work
node ../render-footage.mjs harbour 12 raw/harbour.mp4
node ../render-footage.mjs bokeh 6 raw/bokeh.mp4
node ../render-footage.mjs tunnel 6 raw/tunnel.mp4
python3 ../music.py raw/night_ferry_bed.wav
cp ../brand.json ../lyrics.txt ../teaser.json ../reel.json .
SKILL=/path/to/ffmpeg-skill sh ../edit.sh
```

**Fonts** (not in the repo): Big Shoulders Display 800 and Big Shoulders Text 600 (OFL 1.1) from `@fontsource/big-shoulders-display@5.3.0` and `@fontsource/big-shoulders-text@5.3.0`. FFmpeg's text filters need TTF, so the `latin-800-normal.woff` / `latin-600-normal.woff` files were converted with fontTools 4.55.3 (`TTFont(woff).flavor = None; save(...)`) into `work/fonts/BigShouldersDisplay-800.ttf` and `BigShouldersText-600.ttf`.

## What the skill did

1. `scenes.py --beats` measured the music: 95.9 BPM, every one of the 20 grid points backed by an onset; it rated the grid's confidence 0.39 (below its 0.5 bar, because the synth's kick also triggers extra onsets), so the cuts were set by hand on the measured bar lines (2.50, 5.00, 7.50 s) instead of `--snap beats`.
2. `color.py --correct` graded the three flat shots with one set of values (it measured the input as Log-like and the output as normal SDR).
3. `render.py` ran each project: cut (frame-accurate) → join (hard cuts) → fit to 9:16 for the Reel → karaoke captions (`pop`, word sweep) → title card → music → loudness −14 LUFS / −1.5 dBTP → YouTube or Reels export → the platform check (both OK). The first render missed YouTube's true-peak limit (−0.8 dBTP); the skill's check failed it, and the project was changed to `tp: -1.5`.
4. `background.py` and `overlay.py` put both cuts on one 1920×1080 canvas.

## Encodes

```sh
# card: result only, 1280x720
ffmpeg -i night_ferry_both.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -crf 22 -b:v 0 \
  -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p public/previews/ffmpeg-skill.webm
# poster
ffmpeg -ss 6.75 -i night_ferry_both.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 3 public/previews/ffmpeg-skill.jpg
# explainer: the clip is re-tagged sRGB (no re-encode) first, see the note below
ffmpeg -i night_ferry_both.mp4 -c copy -bsf:v h264_metadata=transfer_characteristics=13 -color_trc iec61966-2-1 both_srgbtag.mp4
node tools/preview-frame/record.mjs tools/preview-frame/configs/ffmpeg-skill.json --result both_srgbtag.mp4 \
  --size 1920x1080 --crf 12 --out public/previews/ffmpeg-skill-explainer.webm
```

Note on the re-tag: `record.mjs` turns the result clip into PNG stills. For a clip tagged with the BT.709 transfer, FFmpeg 6.1 writes a `cICP` chunk (BT.709 transfer) into each PNG, and Chromium then colour-manages the stills, which crushes the shadows (the `#141413` ground came out at RGB 5 instead of 19). Tagging the clip's transfer as sRGB makes FFmpeg write an `sRGB` chunk instead, and the stills come through unchanged.
