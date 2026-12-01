# Live Sale Page Overrides

> **PROJECT:** Selvane Live
> **Generated:** 2026-12-01 03:08:28 (by the skill, `--page "live-sale"`), then filled in by hand from the searches below
> **Page Type:** Live bidding screen for one lot at a time

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Searches behind these overrides

```
search.py "auction live bidding evening sale" --design-system --variance 8 --motion 7 --density 4
  -> Auction Platform · Real-Time / Operations Landing · Brutalism · "bid green + outbid red + urgency"
search.py "luxury minimalist high-end" --domain typography      -> Bodoni Moda / Jost
search.py "live region price update announce" --domain ux       -> one atomic status message
search.py "number tabular figures layout shift" --domain ux     -> reserve space, no content jumping
```

## Page-Specific Rules

### Layout Overrides

- **Width:** full viewport, 12-column grid with the grid lines left visible (Brutalism: visible grid, large blocks)
- **Layout:** asymmetric: the lot fills 7 columns on the left, the bid desk 5 columns on the right, next lots in a rail underneath

### Typography Overrides

- **Heading / figures:** Bodoni Moda (variable, optical size), from the typography search "luxury minimalist high-end".
  Inter is a UI font, not a display face for an evening sale; Playfair is kept out (one serif only).
- **Labels / body:** Jost 400–600, labels in caps with wide tracking
- **Figures:** tabular, and the bid figure has a fixed-width box so a new bid never moves the layout

### Color Overrides

- **Ground:** warm graphite `#141413` / panels `#1b1a18` instead of slate `#020617` / `#0E1223` (the Master palette is slate-tinted; the sale is lit warm)
- **Foreground:** `#efece6`; muted `#9b968c` (≥ 4.5:1 on the ground)
- **Bid green:** kept from Master, lifted for contrast on dark: `#22b35a` (fills), text on it `#0f140f`
- **Outbid red:** kept from Master `#dc2626`, only for the outbid state
- **Border / grid:** `#3a3833`

### Component Overrides

- **Corners:** 0 px everywhere (Brutalism); no shadows on UI blocks (the only shadow is the lot's own, from its light)
- **Bid state:** one full-width block that changes colour: green "You lead", red "Outbid", graphite "Bidding open"
- **Live region:** only the state block is `aria-live="polite"` and it announces a full sentence
  ("Outbid: phone bid of €132,000"), never a bare number; the ledger is not a live region
- **Bid button:** large rectangular block, label carries the next increment, 150–200 ms colour transition, visible focus ring

### Motion Overrides

- Entrance: the Master's stagger (300–450 ms, 60 ms apart) on the page blocks, but `out` easing instead of `back.out`
  (the Master's own note: no overshoot on informational UI)
- Data changes are instant (Brutalism); only colour fills transition (150–200 ms, the Master's checklist)
- `prefers-reduced-motion`: no entrance, no light sweep; the final state renders at once

---

## Recommendations

- Accessibility: Use one appropriate atomic status message such as 3 items in cart
- Avoid: Announce a bare number or make every badge a competing live region
