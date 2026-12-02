# FFmpeg Skill preview: Tears of Steel teaser (v2, real footage)

The source of the FFmpeg Skill preview (2026-12-02). The skill edits footage you already have, so the preview edits real footage: the four shared sample clips in `docs/samples/` (cut from *Tears of Steel*, (c) Blender Foundation | mango.blender.org, CC BY 3.0) become a 10 s 16:9 teaser with one grade, captions and a title, plus a 9:16 Reel. No generated footage, no generated backgrounds. It replaces the v1 preview (Night Ferry), which edited stand-in shots made for the preview.

Skill: [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) at `6337b6e05274b99398f1fc12e6775323bbd527cf` (4.37.2), installed as the README says (`npx ffmpeg-skill`, here `node bin/install.js` from a checkout of that commit, so the reviewed code is what ran), into `~/.claude/skills/ffmpeg-skill`. FFmpeg 6.1.1, Python 3.11.

Brief given to the skill: "Cut these four clips into a 10-second teaser on a strong rhythm, grade them to one consistent cinematic look, add a short title and captions, and also export a 9:16 version for Reels."

## Files

| File | What it is |
|---|---|
| `steel_lut.py` | Writes `steel.cube`, the one look applied to all four shots (33³ 3D LUT: filmic contrast, slightly lifted blacks, saturation pulled back except skin, cool shadows, warm highlights). Standard library only. The skill applies LUTs but leaves the taste to the user, so the look is ours and the skill does the applying. |
| `lines.srt` | The four captions. All are real lines from the film's official English subtitles (`https://download.blender.org/demo/movies/ToS/subtitles/TOS-en.srt`: cues 71, 38, 70, 72), retimed to the teaser; nothing invented. Line 2 lands on Thom's own lips. |
| `brand.json` | Fonts and colours: Chakra Petch SemiBold for the title, IBM Plex Sans Medium for captions (both OFL). |
| `teaser.json` | The 16:9 teaser as a `render.py` project: cut, join with hard cuts at 2.5 / 4.5 / 6.5 s (2.5, 2, 2, 3.5 s), letterbox (the film is 2.4:1), captions in the bottom bar, title over the last 2.1 s, YouTube export. |
| `cut.json`, `crop.json` | The same cut at the source size, and the Reel's reframe: a crop path that follows each subject (slow pan across the city, Thom's face, the kneeling team, the soldier, then the old man as he walks in). |
| `reel.json` | The Reel: captions (with an outline, since they sit on the picture), title, Reels export. |
| `edit.sh` | Every skill command of the run, in order. |
| `pair.sh` | The result clip used by the preview: the teaser's first 6.5 s, then the 16:9 and the 9:16 side by side for the last 3.5 s with the footage credit, all with the skill's `cut.py`, `background.py`, `overlay.py` and `join.py`. |
| `strip.sh` | Explainer only: lays a still of each raw (ungraded) clip under the typed request in part 1 of the recorded master (plain FFmpeg; the frame template has no slot for it). |

## Rebuild

Fonts (not in the repo): Chakra Petch 600 from `@fontsource/chakra-petch@5.3.0`, IBM Plex Sans 500 and IBM Plex Mono 400 from the repo's own `@fontsource` packages. FFmpeg's text filters and libass need TTF, so the `latin-*-normal.woff` files were converted with fontTools 4.55.3 (`TTFont(woff).flavor = None; save(...)`) into `fonts/ChakraPetch-600.ttf`, `fonts/IBMPlexSans-500.ttf`, `fonts/IBMPlexMono-400.ttf`, and the first two also copied to `~/.local/share/fonts` (captions find fonts by family name).

```sh
mkdir work && cp tools/preview-frame/sources/ffmpeg-skill/* work/ && cd work   # plus fonts/ as above
SKILL=~/.claude/skills/ffmpeg-skill SAMPLES=../docs/samples sh edit.sh
```

## Encodes

```sh
# card: result only, 1280x720, 10.1 s
ffmpeg -i result.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 \
  -deadline good -cpu-used 1 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  public/previews/ffmpeg-skill.webm
# poster: the graded city at 1.6 s, with its caption
ffmpeg -ss 1.6 -i result.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 3 public/previews/ffmpeg-skill.jpg
# explainer: re-tag the clip sRGB (no re-encode; see the note), record the frame, add the raw-clip strip, encode
ffmpeg -i result.mp4 -c copy -an -bsf:v h264_metadata=transfer_characteristics=13 -color_trc iec61966-2-1 result_srgbtag.mp4
node tools/preview-frame/record.mjs tools/preview-frame/configs/ffmpeg-skill.json --result result_srgbtag.mp4 \
  --size 1920x1080 --crf 14 --master master.mkv --out explainer_raw.webm
sh strip.sh master.mkv docs/samples fonts/IBMPlexMono-400.ttf master2.mkv
node tools/preview-frame/record.mjs --reencode master2.mkv --size 1920x1080 --crf 18 \
  --out public/previews/ffmpeg-skill-explainer.webm
```

Explainer CRF: 14 gave 7.1 MB before the strip was added; with moving thumbnails 16 gave 7.4 MB and 18 gave 6.8 MB; with still thumbnails 16 gives 6.5 MB and 18 gives 5.9 MB. About half the bits go to the 2 s battle shot (smoke, debris, film grain at about 1.2 MB a second), which cannot be shortened without changing the edit; the holds were already at their minimum, so CRF 18 is the lowest that fits 6 MB.

Note on the re-tag: `record.mjs` turns the result clip into PNG stills; for a clip tagged with the BT.709 transfer FFmpeg 6.1 writes a `cICP` chunk and Chromium colour-manages the stills, crushing the shadows. Tagging the transfer as sRGB avoids that (same fix as v1).

## What the skill reported

- `probe.py --analyze`: all four clips normal display-referred SDR (not Log), 1920×800, 24 fps, no audio.
- `color.py`: 8 writes, all completed (the four LUT passes report `verified: true`).
- `render.py teaser.json`: `wrote teaser.mp4 (10.005s, 1920x1080, h264)`; `render.py reel.json`: `wrote reel.mp4 (10.005s, 1080x1920, h264)` (the Reels preset exports 30 fps).
- `check.py`: teaser 9 of 12 YouTube checks pass, Reel 10 of 13 Reels checks pass. The failures are `audio` and `loudness` (the teaser is deliberately silent: the film's soundtrack is CC BY-ND and the preview has no sound) and a `subtitles` WARN (captions are burned in, no separate track). The skill flags these correctly; they are not fixed, on purpose.
- Notes: the join generated a silent track for the picture-only clips; the 9:16 crop uses a 450×800 window of the 2.4:1 frame, scaled up to 1080×1920 (softer than a native vertical shot, as the skill's own gotcha "`--fit crop` 16:9→9:16 drops 70% of width" warns).
