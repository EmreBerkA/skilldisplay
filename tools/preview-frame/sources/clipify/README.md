# Clipify preview: two good moments

Source of the Clipify preview (`public/previews/clipify.webm`, `clipify-explainer.webm`, `clipify.jpg`). No renders, footage, fonts or
files of the skill are kept here.

- **Signature feature:** it finds the good moments in a long take and cuts them into short clips with word-by-word captions.
- **Brief given to the skill:** "This take is mostly mumbling. Find the good moments and cut them into short clips with captions."
- **Idea:** the whole take lies there as one strip with its sound. Two moments light up, lift out and play: he changes his mind
  ("Be honest! Eh- … be tender.") and the good line ("Remind her what love is.").

**Footage: Tears of Steel, (c) Blender Foundation | mango.blender.org, CC BY 3.0** (`docs/samples/tos-05-vertical.mp4`), cut, scaled
and captioned. The sound was only used while making the preview; the published videos are silent.

## How it was made (skill at `4cf39e798693c1e4c810f942ad7d2d6d019c4bd7`, in a scratch folder, not `~/.claude`)

The picks follow the skill's own list (a reversal, a line that stands alone). `cut.sh` cuts them and burns in the captions that the
skill's `build_ass.py` wrote, preset `opus`. `film.html` and `film.cjs` show the take and the clips.

Different from a normal run:
- **Whisper did not run**, its model host is blocked in the sandbox. The word times are the ones made for the Ghost Editor preview
  (`../ghost-editor/run/mkwords.py`: the film's official English subtitles, timed on the sound).
- The preset asks for Arial Black, which is not free; Archivo Black (OFL) stands in.
- The take was already upright, so turning wide video into tall video, following two speakers and the action mode are not shown.
- The take is 13.75 s, the longest speech clip we may use. The skill is made for much longer recordings.

```sh
npm i --ignore-scripts @fontsource/archivo-black@6.0.0 @fontsource/ibm-plex-sans@6.0.1      # and fonts/ab.ttf, made with fonttools
python ../ghost-editor/run/mkwords.py words.json; bash cut.sh docs/samples/tos-05-vertical.mp4 $SKILL_REPO
# im/r, im/a, im/b: the take and the two clips as 608x1080 JPEGs at 30 fps; wave.json: 275 loudness values of the take
node film.cjs frames 0-342      # 1920x1080, 30 fps
```
