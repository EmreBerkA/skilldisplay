# Brand Identity preview: Odd Ones

Source of the Brand Identity preview (`public/previews/brand-identity.webm`, `brand-identity-explainer.webm`,
`brand-identity.jpg`). No renders, fonts, PDF, packages or files of the skill are kept here.

- **Signature feature:** three complete identities from one brief, side by side, and a brand book for the one you pick.
- **Brief given to the skill:** "Our shop, Odd Ones, sells single socks. You lost one, we have it. Give us three brands to choose
  from."
- **Idea:** one sock goes missing from the washing line. The one that is left becomes the logo: a sock that is also a 1.

Odd Ones, Pairwell and Two by Two Hosiery are invented. Nobody checked the marks against real trademarks; the skill does not
either.

## The run (skill at commit 4639362602153ddeed49b593dd7f286bfa9627c2, in a scratch folder)

```sh
brand.py init "Odd Ones" --sets 3 --langs en --sector "clothing shop" --audience "people who have lost one sock" \
  --attributes "dry,warm,exact" --competitors "Pairwell,Two by Two Hosiery" --tagline "One is enough." \
  --sentence en='We sell single socks. You lost one, we have it.' --nav "Left,Right,Size,Post" --cta "Find my sock"
# write the three sets into sets.json (kept here)
brand.py validate … && brand.py logos … && brand.py build …      # three sets, no failed gate, some warnings
brand.py kit … C                                                # 8 pages, all gates passed
```

Warnings left as they are: set A's logo at small sizes, and accent colours on the page backgrounds below 3:1. Python packages:
`fonttools` 4.60.1, `brotli` 1.1.0, `uharfbuzz` 0.51.6, `skia-pathops` 0.9.0. Fonts chosen in the sets come from Google Fonts (OFL).

## The film

`film.html` shows the real results: the three logos (`master-primary.svg` of A and B, the wordmark of C) and pages 1, 2, 5, 6
and 8 of the brand book. The mark of C is drawn again from its paths in `sets.json` so that its flag can grow. The washing
line and the end poster are ours; the poster follows the book (one colour on red, not rotated).
`node cap.cjs <folder> <frames> 0 366` saves the frames. Title font: Bricolage Grotesque 800 (npm `@fontsource` 5.3.0, OFL).
