# Basalt: design plan

The skill's first pass (plan, then review against the brief), written before any code.

**Brief:** a release page for *Basalt*, the new album by Tarn on the Fieldglass label, out 6 March 2027. Dark, editorial, the page people land on from the announcement. Pre-orders for LP, CD and digital.

**Subject, audience, job.** An instrumental record named after volcanic rock that cools into columns. Audience: people who already follow the band and record buyers who find it through the label. Primary job: make the album feel like an object and get the LP pre-ordered.

## Tokens

Color
- Basalt `#161514`: the ground (the brief asks for warm graphite; here it is the rock itself)
- Scoria `#2b2825`: column faces in shade, the sleeve
- Ash `#a39d92`: body text
- Bone `#ece6da`: headline, lit column faces
- Sulphur `#e4bf4c`: the one hot colour, the molten seam under the columns, the record label, the buy button

Type
- Big Shoulders Display 900 / 600: tall, condensed, monolithic; the headline is built out of columns, so the face is chosen for verticals
- Newsreader 400 / 400 italic: body, track titles, credits; a quiet book serif against the industrial display

Layout (1440 grid, 12 columns, 48 px gutters, everything left-aligned to the column edges)

```
hero      Fieldglass                                   Pre-order
          Tarn
          New album, 6 March 2027
          ████ BASALT, full bleed, rising from a sulphur seam ████

sleeve    [  sleeve  ][ record slides out ]      LP, 180 g
                                                  Side A / Side B credits

columns   Side A                Side B
          ▌ ▌▌ ▌                ▌ ▌ ▌ ▌ ▌   nine columns, height = track length
          titles set vertically up each column

buy       Pre-order                LP £28 / CD £12 / Digital £9
```

Principles
1. The type is the rock: the headline letters are columns that rise and cool; nothing else on the page is that loud.
2. Length is height. The tracklist is drawn as columns whose height is the track's running time, so the record's shape is visible before it is heard.
3. Motion answers the person: one load sequence (the columns rise), then everything moves only under the pointer: light rakes across the letters, the record slides out of the sleeve, a column lifts to show its track.
4. Square edges, no cards, no shadows on everything; depth comes from one directional light.

## Review against the brief

- *Near-black with one acid accent* (default 2): the dark ground is fixed by the brief, so the accent moved from a bright signal colour to sulphur, a mineral yellow that belongs to a volcanic subject, and it is used in three places only.
- *Big number with small label hero*: dropped; the hero is the word itself as material.
- *Numbered tracklist 01 / 02*: kept the A1–B5 numbering because a tracklist really is a sequence, and it is vinyl's own vernacular.
- *All-caps labels, mono data labels, middle-dot meta strings*: none. Labels are sentence case in Newsreader; durations in the display face.
- *Section fade-and-slide entrances*: removed from the first draft; only the hero animates on load.
