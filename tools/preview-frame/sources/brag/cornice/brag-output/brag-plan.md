# brag-plan: Cornice

Invocation: `/brag --tone polished --duration 11` ("brag about Cornice, polished, 11 seconds").
Model check: on Opus 5.5, so /brag hands off to brag-slim (the whole video built here with Playwright + FFmpeg).
Input: project (current directory). Read: `index.html`, `styles.css`, `components.js`, `app.js`, `bulletin.js`, `README.md`.

## Answers

- **What is it:** the daily avalanche bulletin for the Skarda Range, slope by slope.
- **Who for / what it does:** ski tourers and climbers the night before a tour: today's danger level, the elevation split, the avalanche problems, and a check for one slope (aspect, elevation, angle).
- **What sets it apart:** the slope check: tap the direction a slope faces on the danger rose and get the danger *there*, not the region's average.
- **Most impressive claim:** the rose itself, 24 cells (8 aspects × 3 elevations), each with its own level.
- **Visual hook:** the mountain itself: a fluted lee face under a corniced ridge at first light, full frame, which then lands as the app's own cover image.
- **Real UI to show:** the hero over the zone's cover image (`hero()`: 3 Considerable, the 2200 m split drawn across the image), the problem cards with their images (`problem()`), the slope check with the photo of your line (`slopeCheck()` + `verdict()`), all from the project's own `components.js`, `styles.css` and `img/`.
- **Tone:** polished (serious subject, not a joke): 4 scenes, holds, soft moves, no gags.
- **Share caption:** see `share-copy.txt`.

Data: `bulletin.js` is the project's sample bulletin (invented range, no people), used as is. Images: the project's `img/` (cover, two problem images, the sample slope photo): renders of an invented ridge, made for this preview, no real place.

## Visual identity (from the source)

- Ground `--night #151514`, panel `#1c1c1b`, text `--snow #edeceb`, `--mist #a3a19c`.
- Danger scale `--l1 #6fa85a`, `--l2 #e6c24a`, `--l3 #ee8a35` (the accent of the whole video).
- Type: Sofia Sans Condensed (headlines, numbers) and Sofia Sans (UI), the project's own fonts.
- Mark: the ridge-and-cornice glyph from `mark()`.

## Storyboard (11.0 s, 30 fps, 330 frames, 120 bpm: a beat every 0.5 s, cuts on beats)

Images carry the film: the cover image is the hook and becomes the app's hero; the slope photo is where the check happens; the cornice image is the end card.

| # | Time | Beat | On screen | Motion | Sound |
|---|---|---|---|---|---|
| 1 Hook | 0.0–2.5 | 0–5 | The cover image full frame: a corniced ridge, the fluted lee face in first light. Left: "Cornice · Skarda Range", "Avalanche danger, / slope by slope." | Fade up from the ground; the image settles (1.10 → 1.04); headline rises line by line, settled by 1.3 s, held. | Pad + soft kick from 0.0; a ping per headline line |
| 2 Reveal | 2.5–5.0 | 5–10 | The whole bulletin: the same image lands as the app's hero, "3 Considerable" over it, the 2200 m line draws across the slope, problem cards with their images, the slope check; the rose fills ring by ring. | Headline out first, then the image flies into its place in the page (same picture, no crossfade); the page builds round it in a stagger; slow drift down. | Low swell on the cut; soft hits as blocks land; a rising ping per ring |
| 3 Use it | 5.0–8.4 | 10–17 | "Check a slope": your line draws down the photo, tap NE above 2200 m, drag elevation to 2450 m, type 38°, verdict "Wind slab likely here." | Camera pushes into the panel, the rest dims. Line 5.2–5.9, tap 5.95, drag 6.15–6.6, typed digits, verdict at 6.92, held 1.5 s. | Tap, two key ticks, verdict chord |
| 4 Outro | 8.4–11.0 | 17–22 | The cornice close up, dark; the mark, "Cornice", "The Skarda bulletin, every morning at 07:30."; a small credit line. | Page out to the ground (no double exposure), image fades up, mark wipes up, wordmark and line rise, held to 10.6, fade to the ground for a clean loop. | Resolve chord, tail |

Readability: headline 5 words → 1.2 s settled; "3 Considerable" ≥ 1.5 s; verdict 4 words + advice → 1.5 s; outro 8 words → 1.6 s settled.

Mid-transition stills checked (from the timeline): 2.6 (headline leaving, image starting to move), 2.85 (image in flight), 3.1 and 3.35 (image landing, page entering), 5.4 (camera push), 6.5 (drag), 7.3 (verdict settled), 8.45 and 8.7 (page out, outro image in).

## Music cue guidance

No bundled track in brag-slim: synthesized here, 120 bpm in D minor, 22 beats. Kick on every beat, a muted off-beat hat from bar 2, pad chords Dm – B♭ – F – C changing every 2 s on the bar; SFX (pings, taps, key ticks, swells) pitched to the key and kept under the music, on the timeline above.
