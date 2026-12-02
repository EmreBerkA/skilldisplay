# Journey Page Overrides

> **PROJECT:** Kade
> **Generated:** 2026-12-02 15:29:59
> **Page Type:** General

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** none: an app screen, not a marketing page (the Master's "Product Demo + Features" landing pattern does not apply here)
- **Layout:** top bar, then two columns: route list (500px) and the selected route (rest). Left-aligned, no centred hero

### Spacing Overrides

- No overrides — use Master spacing (8 / 16 / 24 / 32)

### Typography Overrides

- Lexend Mega only for figures (times, countdown) and the wordmark, never for running text: it is very wide
- Public Sans for everything else; all figures tabular so live times do not jitter

### Color Overrides

- Ground warmed from slate `#0F172A` to graphite `#141413`, surfaces `#1B1A18` / `#23221F`, border `#2F2D2A`, muted text `#A29E96`
- Line colours: M2 = Primary `#2563EB`, T7 = Secondary `#0891B2`, Bus 31 `#15803D`, M4 `#CA8A04`; every line also carries its name
- Accent `#EA580C` for the one call to action only
- Delays use Destructive `#DC2626` (text `#F87171`) plus the word and the minutes, never colour alone

### Component Overrides

- Avoid: Announce a bare number or make every badge a competing live region
- Flat: no shadows, corners 4-8px, no pill buttons
- Disruption alert stays until the delay clears (no auto-dismiss toast)
- Stagger on load 300-450ms, eased out without overshoot (back.out reads as sloppy on informational UI)

---

## Page-Specific Components

- Route row: times, a segment bar on a shared time scale (walk dotted, each line its colour and name), leave-in, changes, fare
- Time strip: the selected route on the same scale, with a now marker
- Itinerary: time column, line spine, leg details, crowding as text plus bars
- One atomic live status line (`role="status"`), e.g. "M2 delayed 8 min at Weir Bridge. Route via Bus 31 now arrives first."

---

## Recommendations

- Effects: Minimal glow (text-shadow: 0 0 10px), dark-to-light transitions, low white emission, high readability, visible focus
- Accessibility: Use one appropriate atomic status message such as 3 items in cart
