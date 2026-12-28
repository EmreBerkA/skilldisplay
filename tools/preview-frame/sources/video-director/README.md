# Video Director preview: how long is too long?

Source of the Video Director preview (`public/previews/video-director.webm`, `video-director-explainer.webm`, `video-director.jpg`). No
renders, fonts or files of the skill are kept here.

- **Signature feature:** it plans a film in seconds before building it, then measures the finished file.
- **Brief given to the skill:** "Make a 12-second thriller about dunking a biscuit in tea."
- **Idea:** one shot, one clock. "How long is too long?" The biscuit goes in, the wet line climbs, a crack runs through it. At 5.0 s
  it breaks. "That long."

## How it was made (skill at `4ea7a14f5ef164587c39447387d270cd56a5c88b`, in a scratch folder, not `~/.claude`)

`timeline.json` came first (its `check_timeline.py`: 0 errors, 2 warnings: no planned silence, no search words). Then stills, then the
film. `film.html` draws everything in one fragment shader, plus the words and the clock; `film.cjs` saves the pictures.

Its `qa_video.py` found a real fault in the first version: the opening words had a contrast of 6.4:1 and need 7:1. Darker letters
and a lighter wall brought it to 9.3:1; flashes, pops, size and length passed. Two warnings stayed on purpose: the quiet 1.4 s before
the biscuit moves and 1.1 s after the answer, both there to be read.

**Not done:** the skill's independent review by a fresh critic, because this job may not start other agents; and sound.

```sh
npm i --ignore-scripts @fontsource/bricolage-grotesque@6.0.1      # weight 800 as b.woff2
python $SKILL_REPO/video-director/scripts/check_timeline.py timeline.json
node film.cjs frames 0-345      # 1920x1080, 30 fps
python $SKILL_REPO/video-director/scripts/qa_video.py film.mp4 --beats timeline.json --out qa
```

Font: Bricolage Grotesque (OFL). No outside pictures. The five seconds are the film's, not a test of a real biscuit.
