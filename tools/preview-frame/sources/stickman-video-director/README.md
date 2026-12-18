# Stickman Video Director preview: Orrin Skerry Light

Source of the result film in `public/previews/stickman-video-director.*`, made with
[kaomei/stickman-video-director](https://github.com/kaomei/stickman-video-director)
(skill `directing-stickman-videos`) at the reviewed commit `b45664e18657e50f62198bf47f19e52856b65ba3`.

- **Style:** B3 Retro TV (Code Engine, no image API): dark field, white/slate/red pictograms, CRT finish.
- **Story:** an invented script, *Orrin Skerry Light*: the new keeper of an invented lighthouse gets three rules.
  Seven shots, 26 s, nine semantic one-line captions.
- **Everything is drawn in code.** No photos, no generated images, no audio library files.

## Files

| File | What it is |
|---|---|
| `script.json` | The narration script in the skill's `edge-tts-narrate.mjs` format (voice `en-US-AndrewMultilingualNeural`). |
| `timeline.json` | Shot bounds and caption cues (seconds). |
| `film.py` | Project-local B3 renderer: the seven shots, plus the engine's CRT finish scaled to 1080p. |

`film.py` imports the skill's own `scripts/b3_crt_engine.py` from the installed skill folder
(palette, Poppins fonts from `assets/fonts`, drawing helpers, top chrome, CAM HUD). It is not copied here.
The engine renders 1280×720; the site's explainer needs a 1080p source, so `film.py` keeps the
engine's 1280×720 design plane, draws at 3× (3840×2160) and applies the engine's finish recipe
(RGB offset, dual phosphor bloom, scanlines, vignette, rounded bezel) with every pixel constant ×1.5.
The skill's guidance allows a reviewed project-local renderer for B3.

## Narration: not in this render

The skill narrates with free `edge-tts` (Microsoft's online read-aloud voices) and times the captions
from its word boundaries. This sandbox refuses that host (`api.msedgeservices.com`, HTTP 403 from the
egress proxy), so the film was made **captions only**: the caption cues in `timeline.json` were timed
by hand at reading pace, and the film is silent (the site plays previews without sound anyway).
With network access, `node scripts/edge-tts-narrate.mjs script.json <out>` would give the voice track
and word-timed captions.

## Render again

```sh
git clone --filter=blob:none --sparse https://github.com/kaomei/stickman-video-director.git
cd stickman-video-director && git sparse-checkout set skills/directing-stickman-videos
git checkout b45664e18657e50f62198bf47f19e52856b65ba3
python3 -m venv venv && venv/bin/pip install Pillow==11.3.0 numpy==2.2.6
venv/bin/python film.py --skill skills/directing-stickman-videos --out film.mp4      # ~5 min, 780 frames
venv/bin/python film.py --skill … --stills 3.3,13.0 --stills-dir stills/            # single frames
venv/bin/python film.py --skill … --clean --stills 9.0                              # no CRT finish
```

(`numpy` 2.2.6 instead of the B8 requirements' 2.0.2, which has no wheel for Python 3.13.)

## Card and explainer cut

The card and the explainer play a 11.4 s cut of the 26 s film at whole-shot boundaries:
shot 1 (0–3.8 s, the keeper arrives), shot 4 (10.0–14.6 s, the ship's signal and "do not answer")
and shot 5 (14.6–17.6 s, the chart: no sea to the north). The poster is a frame from shot 1.

```sh
ffmpeg -i film.mp4 -filter_complex "[0:v]trim=0:3.8,setpts=PTS-STARTPTS[a];[0:v]trim=10:17.6,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[c];[c]fade=t=out:st=11.1:d=0.3[v]" -map "[v]" cut.mp4
```
