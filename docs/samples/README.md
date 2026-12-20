# Sample footage

Four short shots for previews of skills that **edit existing footage** (FFmpeg Skill, video-use …). Those skills never get generated stand-in footage: they edit these real clips, and the preview shows before → after.

Footage: Tears of Steel, (c) Blender Foundation | mango.blender.org, CC BY 3.0

## Source

- Film: *Tears of Steel* (2012), the Blender Foundation's live-action open movie (Project Mango).
- File: `tears_of_steel_1080p.mov`, from `https://download.blender.org/demo/movies/ToS/tears_of_steel_1080p.mov.zip` (zip 583,774,281 bytes, SHA-256 `d87a41de040d3814dbde143e9ab85ef122caf22265f660b0bebf476cd8b357a5`; the .mov inside is 583,774,083 bytes). Downloaded 2026-12-02. No 1080p file without a zip exists in that directory; the 720p `.mov` there was not used.
- Source format: H.264, 1920×800 (2.4:1), 24 fps, 12:14. The clips keep that size: nothing was upscaled or padded.
- License: [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/) (the film's picture). The soundtrack is licensed separately (CC BY-ND, see `copyright.txt` in the same directory); the clips have **no audio**, so it is not used.
- Changes: cut into four shots and re-encoded. They are otherwise as they come from the film (its own grade), not degraded or graded.

## Clips

| File | Shot | From (film time) | Length | Size |
|---|---|---|---|---|
| `tos-01.mp4` | Wide establishing shot: the city's rooftops under smoke, a tower with a docked airship | 1:10.000 – 1:14.000 | 4.0 s | 0.8 MB |
| `tos-02.mp4` | Close-up face: Thom in a park, shallow focus (he says "Look Celia … we have to follow our passions") | 5:15.500 – 5:19.917 | 4.4 s | 0.8 MB |
| `tos-03.mp4` | Action / VFX: the team kneels and fires at giant robots in a ruined church | 7:53.500 – 7:58.000 | 4.5 s | 2.8 MB |
| `tos-04.mp4` | Moody interior: lamplit room, a soldier waits, an old man walks in | 2:56.000 – 3:01.500 | 5.5 s | 1.3 MB |

Total 5.8 MB. Each clip is one shot (cut points found with FFmpeg's scene score and checked by eye on the first and last frame); none has on-screen text, titles or logos.

## Commands

FFmpeg 6.1.1. `-ss` before `-i` with a re-encode is frame-accurate.

```sh
SRC=tears_of_steel_1080p.mov
enc="-an -c:v libx264 -preset slow -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart"
ffmpeg -ss 70.0  -i $SRC -t 4.0 $enc -crf 23 docs/samples/tos-01.mp4
ffmpeg -ss 315.5 -i $SRC -t 4.4 $enc -crf 23 docs/samples/tos-02.mp4
ffmpeg -ss 473.5 -i $SRC -t 4.5 $enc -crf 24 docs/samples/tos-03.mp4   # CRF 24: at 23 this busy shot was 3.3 MB
ffmpeg -ss 176.0 -i $SRC -t 5.5 $enc -crf 23 docs/samples/tos-04.mp4
```

(`tos-02` is 106 frames, 4.417 s: `-t 4.4` ends on the next whole frame.)

## Using them

- Credit the film in every preview that uses them: a small end line in the video ("Footage: Tears of Steel, (c) Blender Foundation, CC BY 3.0") and in the item's `about` ("Footage: Tears of Steel, Blender Foundation, CC BY 3.0.").
- Captions, if a brief needs them, should be real lines from the film (its official subtitles: `https://download.blender.org/demo/movies/ToS/subtitles/TOS-en.srt`), not invented dialogue.
- Used by: `ffmpeg-skill` (2026-12-02).

## Vertical talking clip with sound (2026-12-20)

`tos-05-vertical.mp4`: one man (Barley) talking in close-up, cut to 9:16 so it can stand in for a raw phone take. For skills that edit talking-head footage (Ghost Editor). Unlike the four clips above, it **keeps the film's sound**.

- Source: `tearsofsteel_4k.mov` (3840×1714, 24 fps, H.264, AAC stereo 44.1 kHz) from `https://download.blender.org/demo/movies/ToS/tearsofsteel_4k.mov.zip` (zip 6,737,593,114 bytes, SHA-256 `9c0b8df301d254e83d0046c530a71438bbfc42d2b7000366edde1596616bad05`; stored, one file, no paths). Downloaded 2026-12-20.
- Shot: film time 3:58.750 – 4:12.500 (13.75 s), one continuous shot (scene cuts at 3:58.667 and 4:13.417). Lines (official subtitles): "Be tender to her. Be honest! Eh- be tender. Remind her what love is." A false start and a repeat, then a pause: a real raw take.
- Crop: x 1378–2342 of the 3840-wide frame (964×1714), scaled to 1080×1920 (lanczos). The other actor's shoulder shows at the left edge.
- File: 1080×1920, 24 fps, H.264 CRF 25, AAC 160 kb/s, 6.7 MB, SHA-256 `94bd8e304885d17deae0952e5dd6277dbac5e2b66f87f40fac05123d598a66c2`.
- License: picture and dialogue CC BY 3.0, credit as above. The mix has a quiet score under this shot; the score is CC BY-ND 3.0 (`copyright.txt`, "(C) Joram Letwory - www.tearsofsteel.org"). Emre decided on 2026-12-20: the sound is used only while making a preview (transcription, finding takes and pauses); the published preview videos are **silent** (no audio track), so neither the dialogue nor the score is published. Never add other music.

```sh
ffmpeg -ss 238.75 -i tearsofsteel_4k.mov -t 13.75 \
  -vf "crop=964:1714:1378:0,scale=1080:1920:flags=lanczos" \
  -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 160k -movflags +faststart docs/samples/tos-05-vertical.mp4
```
