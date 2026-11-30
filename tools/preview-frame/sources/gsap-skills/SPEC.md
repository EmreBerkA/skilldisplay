# Low Water: title sequence (spec)

## Brief (as given to the skill)

> An opening title for *Low Water*, an invented six-part documentary series about a tidal estuary, built
> as one GSAP timeline in the browser. A nautical chart draws itself in fine lines, the moon waxes to
> full as the tide ebbs to its lowest, sandbanks surface, then the title sets in. Dark warm graphite,
> moonlight silver and one sodium-orange accent (buoys, leading line); Fraunces for the title and
> soundings, Martian Mono for the tide readout. 16:9, about 10 seconds.

Signature feature shown: **one GSAP timeline choreographing SVG line drawing (DrawSVG), a shape morph
(MorphSVG) and split-text reveals (SplitText)**, plus a tweened value (the tide level) driving a canvas.

Everything in it is invented: the series, the estuary, the soundings, the date.

## Look

- Ground `#141413`; land a touch lighter and stippled; water a deep cold graphite that deepens with depth.
- Lines: chart linework in warm grey `#9d9a93` at low opacity, the high-water coastline in `#ecebe8`.
- Light: the moon is the only light source. Its glow grows as it waxes and spills over the chart.
- Accent: sodium orange `#e8743b`, only on the channel buoys and the leading line.
- Type: Fraunces (variable, OFL) light at a large optical size for the title, italic for soundings;
  Martian Mono (OFL) small and tracked for the readout and the credit line. Fine film grain on top, kept subtle (changes every 4th frame) so the chart lines stay crisp.

## Storyboard (10.5 s, 315 frames at 30 fps, 1920x1080)

| Time | Label | What moves |
|---|---|---|
| 0.0–1.2 | `chart` | The neat line (chart border) and its scale ticks draw in from the corners. |
| 0.25–2.0 | | The high-water coastline draws outward from the river mouth (`drawSVG: "50% 50%"` → `"0% 100%"`). |
| 0.7–3.0 | | Depth contours draw in, shallow to deep (stagger), soundings and buoys settle in, the leading line draws. |
| 1.4–2.4 | | The moon's dark disc is traced; a thin crescent appears. |
| 2.5–6.3 | `ebb` | The tide falls from 5.8 m to 0.3 m on `sine.inOut` (a real tide curve is close to a sine): the water canvas follows the level, sandbanks surface, the clock runs 10:24 → 16:37. The moon morphs from crescent to full (MorphSVG) and its light comes up. |
| 5.5–7.2 | `title` | The chart dims under the title; *Low Water* rises letter by letter out of line masks (SplitText), its weight settling; a hairline draws under it. |
| 6.9–8.0 | `credit` | The credit line rises word by word. |
| 8.0–10.05 | | Held; the camera keeps its slow drift. |
| 10.05–10.5 | | Dip to the ground so the card loops cleanly. |
