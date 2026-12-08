# brag-plan: Cornice

Invocation: `/brag --tone polished --duration 11` ("brag about Cornice, polished, 11 seconds").
Model check: on Opus 5.5, so /brag hands off to brag-slim (the whole video built here with Playwright + FFmpeg).
Input: project (current directory). Read: `index.html`, `styles.css`, `components.js`, `app.js`, `bulletin.js`, `README.md`.

## Answers

- **What is it:** the daily avalanche bulletin for the Skarda Range, slope by slope.
- **Who for / what it does:** ski tourers and climbers the night before a tour: today's danger level, the elevation split, the avalanche problems, and a check for one slope (aspect, elevation, angle).
- **What sets it apart:** the slope check: tap the direction a slope faces on the danger rose and get the danger *there*, not the region's average.
- **Most impressive claim:** the rose itself, 24 cells (8 aspects × 3 elevations), each with its own level.
- **Visual hook:** the rose building up the mountain ring by ring, the orange level-3 cells landing last.
- **Real UI to show:** the rose (`rose()`), the hero (`hero()`: 3 Considerable, the 2200 m split), the slope check (`slopeCheck()` + `verdict()`), all imported from the project's own `components.js` and styled by its own `styles.css`.
- **Tone:** polished (serious subject, not a joke): 4 scenes, holds, soft moves, no gags.
- **Share caption:** see `share-copy.txt`.

Data: `bulletin.js` is the project's sample bulletin (invented range, no people), used as is.

## Visual identity (from the source)

- Ground `--night #151514`, panel `#1c1c1b`, text `--snow #edeceb`, `--mist #a3a19c`.
- Danger scale `--l1 #6fa85a`, `--l2 #e6c24a`, `--l3 #ee8a35` (the accent of the whole video).
- Type: Sofia Sans Condensed (headlines, numbers) and Sofia Sans (UI), the project's own fonts.
- Mark: the ridge-and-cornice glyph from `mark()`.

## Storyboard (11.0 s, 30 fps, 330 frames, 120 bpm: a beat every 0.5 s, cuts on beats)

| # | Time | Beat | On screen | Motion | Sound |
|---|---|---|---|---|---|
| 1 Hook | 0.0–2.5 | 0–5 | Left: "Cornice · Skarda Range", then "Avalanche danger, / slope by slope." (the page's own title). Right: the rose, large. | Rose outline, then cells fill from the valley (outer ring) up to the summit, staggered round the compass; orange lands on beat 3. Headline rises line by line, settled by 1.0 s, held. | Pad + soft kick from 0.0; a rising tick per ring |
| 2 Reveal | 2.5–5.0 | 5–10 | The whole bulletin: top bar, "3 Considerable", the 2200 m massif, the split, the problems; the rose now sits in "Check a slope". | Headline out first, then the rose flies into its place in the page (same element, no crossfade); the page builds round it in a stagger; slow drift. Held from 3.8 s. | Low swell on the cut; soft hits as blocks land |
| 3 Use it | 5.0–8.5 | 10–17 | "Check a slope": tap NE above 2200 m, drag elevation to 2450 m, type 38°, verdict "Wind slab likely here." | Camera pushes into the panel, the rest dims. Pointer tap with ring, slider drag, typed digits, verdict slides in at 7.0, held 1.5 s. | Tap, two key ticks, verdict chord |
| 4 Outro | 8.5–11.0 | 17–22 | The mark, "Cornice", "The Skarda bulletin, every morning at 07:30." | Dip to the ground, mark wipes up, wordmark and line rise, held to 10.6, fade to the ground for a clean loop. | Resolve chord, tail |

Readability: headline 5 words → 1.5 s settled; "3 Considerable" ≥ 1.2 s; verdict 4 words → 1.5 s; outro 8 words → 1.5 s settled.

Mid-transition stills to check (from the timeline): 2.62 (headline leaving, rose starting to move), 2.95 (rose in flight, page entering), 3.25 (rose landing), 5.35 (camera push), 7.1 (verdict entering), 8.7 (page out, mark in).

## Music cue guidance

No bundled track in brag-slim: synthesized here, 120 bpm in D minor, 22 beats. Kick on every beat, a muted off-beat hat from bar 2, pad chords Dm – B♭ – F – C changing every 2 s on the bar; SFX (taps, key ticks, swells) pitched to the key and kept under the music.
