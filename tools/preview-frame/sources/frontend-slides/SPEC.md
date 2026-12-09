# What the lamp found: brief, design system, storyboard

## Brief (given to the skill)

"Make a deck for my conference talk on our deep-sea dive season, with my plates. Show me three styles first."
Phase 1 answers: conference talk, short (5 slides), rough notes, low density / speaker-led.
Notes: Merrow Deep Survey (invented), season report 2026; Oriel Trench (invented), 9 dives with the
submersible Lantern; dive 07 on 14 May reached 10,412 m in 4 h 10 min with a ballast check at 6,000 m;
about 1,070 bar on the floor; finds: a snailfish at 8,190 m, 2,300 amphipods at one bait at 10,380 m,
xenophyophores on the floor at 10,412 m; next season 12 dives from March 2027 on the southern wall.
All names and numbers are invented for the demo.
Images (Phase 1, step 1.2): a folder of survey plates and renders: snailfish, amphipod and xenophyophore
plates, a multibeam render of the trench floor, a sonar map. All made for this preview (see README, "Images").
Outline co-designed with them: the snailfish carries the title, the floor render the descent, one plate per
find, the map the closing slide.

## Phase 2: three title-slide previews (the skill's mix rule)

| File | Kind | Look |
|---|---|---|
| `style-a.html` | safe preset: Swiss Modern | white, black Archivo 800, visible 12-column grid; the snailfish plate in a black field over columns 8 to 12, red square caption |
| `style-b.html` | bold template: Stencil & Tablet (from its `preview.md` only) | bone field, Stardos Stencil, Barlow Condensed chrome, rotated tablets: an ink tablet holding the amphipod plate, teal and sienna stats |
| `style-c.html` | wildcard: a custom system for this talk, "Lamp" | dark water lit by one warm lamp from the top right; Gloock + Martian Mono; one amber accent; the snailfish swims in from the dark toward the lamp, behind the title |

Picked: C. The full deck (`what-the-lamp-found.html`) expands C's system across five slides.

## "Lamp" design system

- Ground `#0e1213`, lamp glow and beam from one source (top right, angled down-left), a vignette that darkens with depth, subtle grain.
- Marine snow: 90 seeded particles per slide, drifting up, visible only inside the lamp's reach (mask).
- Type: Gloock for display (196 px title, 300 px counter), Martian Mono at 87.5 % width for everything else.
- Colour: bone `#ece4d2` type, amber `#f2a541` as the only accent (the lamp), cold grey-green `#5f7473` for rules and ticks.
- Signature device: a depth gauge on the right edge is the deck's progress indicator. Each slide has a depth; on the descent slide the marker falls with the counter and the drawn dive profile, all on one easing.
- Images: light-line engravings on the dark water, never boxed or shadowed. They come up as the lamp finds them (from 20 % brightness, a slow 36 px drift into place) and the title fish keeps drifting slightly. Captions in the label style ("Plate I", "Multibeam render").
- Motion: staggered eased reveals; slides cross-dissolve (out 0.45 s, in 0.7 s); a leaving slide holds its final state until it is gone.

## Card storyboard (12.0 s, 1920x1080, 30 fps)

| t (s) | Shot |
|---|---|
| 0.15 / 0.45 / 0.75 | The three previews appear in a row and play their own title reveals (C's snailfish comes out of the dark); slow push-in on the row |
| 2.5 | C is outlined in amber; A and B dim |
| 3.0 to 4.1 | Camera pushes into C until it fills the frame; A and B fall away |
| 4.0 to 4.3 | The real deck takes over under it on the same title slide; a held beat on the title and the fish |
| 5.75 | Arrow key: the descent. Counter 0 to 10,412 m, profile draws, gauge marker falls; late in the fall the lit trench floor comes up under the chart; the floor point lands at 14:52 |
| 8.95 | Arrow key: three finds; plates come up from dark, columns and depth bars reveal in a stagger |
| 11.6 to 12.0 | Dip to the ground |

The poster is frame 159 (t = 5.3 s): the title slide with the snailfish. The explainer's clip is the same film with `--credits` (the image credit line from 10.3 s).
