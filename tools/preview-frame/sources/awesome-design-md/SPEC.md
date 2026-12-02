# Umbra 27: one page, three DESIGN.md files

**Signature feature:** a single DESIGN.md file sets a whole design language (colours, type scale, components, do's and don'ts); swap the file and the same content comes out looking completely different.

**Brief:** the page for Umbra 27, an invented three-night music festival on a dry lake, timed to a total solar eclipse (Sunday 10:21, 4 min 12 s of totality, 12 acts on 1 stage). Build it three times with the same content, each time strictly from one DESIGN.md of the collection at `fcc70284932276d085f01ef9f83edde90b1258cb`. Dark first (it is the poster), then paper, then the 1996 catalogue. 16:9, filmed as one 11 s loop.

| Page | DESIGN.md | What the file dictates | Free font stand-ins |
|---|---|---|---|
| `page-1-night.html` | `design-md/spacex` | pure black, the photograph is the page, uppercase condensed display with wide tracking, one ghost pill CTA, caps eyebrows | Barlow Condensed 700 / Barlow 400, 700 (for D-DIN) |
| `page-2-paper.html` | `design-md/wired` | white paper, masthead band, tall narrow serif headline at 64 px, serif for narrative and sans for structure, square buttons, hairline story rows | Instrument Serif, Source Serif 4, Instrument Sans |
| `page-3-catalog.html` | `design-md/dell-1996` | 8 px black page frame, fixed 760 px sheet, tinted ribbon cards, Arial Black eyebrow block, yellow bevel sticker, NEW! burst, web-safe GIF, link blue | Archivo Black, Arimo, Tinos |

The folder names are only recorded here; nothing on the pages names or imitates a brand: wordmark, copy, icons and the picture are all made for Umbra. The DESIGN.md files themselves are not copied into this repo (read them in the collection at the commit above).

**The picture:** `eclipse.js` draws the one image all three pages share, in code: corona with equatorial streamers, a pink chromosphere hairline, the 360° amber horizon glow of totality, a dry lake reflecting it, two planets. Page 3 shows it as a 96×72 web-safe GIF with ordered dither.

## Storyboard (11.0 s, loops)

| Time | Shot |
|---|---|
| 0.0–3.1 | Page 1, night: the eclipse page; slow push towards the corona, the corona breathes and turns |
| 3.1–3.95 | Hard wipe left to right; the incoming page drifts 48 px against it |
| 3.95–6.9 | Page 2, paper: the cover eases back from 1.07, then scrolls to the night-by-night rows |
| 6.9–7.75 | Wipe to page 3 |
| 7.75–10.2 | Page 3, catalogue: from the banner and icon rail down the ribbon stack, closing in on the dithered eclipse GIF |
| 10.2–11.0 | Wipe back to page 1 exactly as at 0.0, so the card loops without a seam |

## Refine passes

1. Stills of each page at 1920×1080: corona streamers were curling (twist cut to a third), one streamer ran off like a comet (reach capped), the lake streaks ran diagonally (now horizontal), the sky band went purple (blue cut); hero block on page 1 raised; NEW! burst moved off the Sunday title onto the GIF corner; "24 acts" fixed to 12 to match the line-up.
2. First film: page 3's camera zoomed about a fixed point, so the GIF drifted to the edge; camera made centre-framed and the closing zoom deepened (2.15 to 3.4), so the pixel eclipse hands over to the real one.
3. Page 2 scrolled to the end of the page, showing the black footer and cutting the photo; it now stops with the last line-up row 64 px above the bottom edge.
