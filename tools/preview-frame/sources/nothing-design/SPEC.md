# Catch: spec

Catch is an invented stroke coach for rowers: a small display clipped to the boat, landscape, 16:9, and the same app on land for the summary. Built by following the Nothing Design skill's workflow (fonts, mode, three layers, compose, tokens, components). Nothing here names or shows a real brand or product.

## Brief given to the skill

"In Nothing style: design Catch, a stroke coach for rowers. The live screen in the last strokes of a 2000 m piece, then the summary. Dark first, then light."

## 1. Fonts (declared first, as the skill asks)

- Doto (dot-matrix display): hero numbers only, 36 px and up.
- Space Grotesk: body and UI.
- Space Mono: all data, all labels (ALL CAPS, 0.08em).

Loaded here from `@fontsource` (same fonts as the Google Fonts the skill names), pinned in `package.json`.

## 2. Mode

Both. On the water: dark (OLED black, white data glowing, "instrument panel in a dark room"). On land: light (#F5F5F5 paper, black ink, "printed technical manual"). The change between them is the hinge of the film.

## 3. Hierarchy (three layers per screen)

| | Live piece (dark) | Summary (light) |
|---|---|---|
| Primary | Split /500 m in Doto, absurdly large, left | Final time in Doto, left |
| Secondary | Stat rows: rate, elapsed, distance, heart rate, stroke; the force curve as a dot grid | 500 m splits table with inline bars; split per 100 m as bars |
| Tertiary | Piece, crew, GPS, clock in mono caps at the edges | Date, nav `[ SUMMARY ] STROKES EXPORT`, axis labels |

One break per screen: the Doto number. One red per screen: stroke rate over target (live), the slowest 500 over target split (summary). Heart rate is the warning value (amber). Colour is applied to values only, never to labels or backgrounds.

## 4. Composition

- Large left, small right. Hero floats on the ground, never boxed.
- Spacing groups; dividers only in the stat rows and the table (structurally identical items).
- Data forms vary: hero number, stat rows, dot-grid force curve, segmented bar (live); hero number, table with compact inline bars, vertical bar chart with a dashed average line (summary).
- Segmented progress bar for the final 250 m, 50 square segments of 5 m, 2 px gaps, with the numeric readout above.
- Force curve: 44 x 10 dot grid; the current stroke lights dot by dot through the drive, the previous stroke stays at 30 % opacity (opacity before colour).

## 5. Motion

Percussive, not fluid: values change in steps (as an instrument updates), elements switch on in stepped opacity, no springs, no slides. The mode change is a hard mechanical shutter: 12 vertical bands flip one after another, 25 ms apart. Bars grow in steps. Ease-out `cubic-bezier(0.25, 0.1, 0.25, 1)` only where something moves.

## 6. Data (invented, consistent)

2000 m, final time 6:42.3. 500 m splits 1:41.2, 1:40.9, 1:41.8, 1:38.4 (sum 6:42.3); target split 1:41.5 (only the third 500 is over it, so one red); average 1:40.6; 224 strokes, average rate 33.4, 8.9 m per stroke; max heart rate 186. The live screen shows the last 26 m in real time: four strokes at 36-37 a minute, 1974 m to 2000 m in 5.9 s.

## Timeline (card, 11 s)

| s | |
|---|---|
| 0.0-0.8 | dark screen switches on in ticks: labels, rows, dot grid |
| 0.25, 1.88, 3.50, 5.10 | catches: split and rate update, the force curve lights through the drive |
| 3.5 | rate goes over target (37 > 36): the value turns red |
| 5.9 | 2000 m: last segment, elapsed freezes, `[ PIECE COMPLETE ]`; the hero becomes the final time 6:42.3 |
| 6.5-6.8 | shutter to light; the final time stays in place (match cut) |
| 7.0-8.3 | summary ticks in: stats, table, bars grow in steps |
| 9.0, 9.9 | the slowest, then the fastest 500 m is selected; the chart dims the other bars to 30 % |
| 10.6-11.0 | dip to the ground, loop |
