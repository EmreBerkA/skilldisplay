# Motion2Code preview: Tomorrow's weather

Source of the Motion2Code preview (`public/previews/motion2code.webm`, `motion2code-explainer.webm`, `motion2code.jpg`).
No renders, fonts, videos or packages are kept here.

- **Signature feature:** a flat video clip rebuilt as code you can change.
- **Brief given to the skill:** "This weather clip promises sun, and the forecast just changed. Rebuild the video as code,
  so I can fix it."
- **Idea:** nobody can change the weather in a finished video. In the code it is one word: "sunny" becomes "rain", and
  the man and his dachshund each put up an umbrella.

**The clip is ours.** `source.py` draws it (skia-python 138.0) and ffmpeg makes the 1280x720 H.264 file with a little noise.
`forecast.html` is the rebuild, a separate program (SVG and GSAP). We designed both, so its low scores say the check works,
not how well the skill would do on a stranger's clip.

## The run (skill at commit 0f0032889976, in a scratch folder)

```sh
python source.py jost800.ttf jost600.ttf | ffmpeg -f rawvideo -pix_fmt rgba -s 1280x720 -r 30 -i - \
  -vf "noise=alls=5:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 30 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 source.mp4
python study_video.py source.mp4 -o study         # no cuts, the clip already loops, 12 colours
python frame_diff.py source.mp4 forecast.html -o diff   # 1.8 on every pair; 4.6 at 8.0 s, where the clip has no frame left
python check_anim.py forecast.html --runtime      # ok: seam_end 0.0, determinism 0.0; also ok with weather = "rain"
```

`forecast.html` loads GSAP 3.12.5 (npm `gsap@3.12.5`) from beside itself; the skill's template loads it from cdnjs.
The rain version was not in the clip: it is our edit of the rebuilt code.

## The film

`film.html` lays the clip's frames, an outline view (made live from the page's own shapes, with their anchor points) and
the page itself over each other. `cap.cjs` saves its frames: `node cap.cjs <folder> <out> 0 366`. The folder needs
`index.html` (= `forecast.html`), `film.html`, `gsap.min.js`, the fonts and `s/0001.png` to `s/0240.png` from the clip.

Fonts (npm `@fontsource` 5.3.0, OFL): Jost 600 and 800, IBM Plex Mono 500. No photos or other outside assets.
