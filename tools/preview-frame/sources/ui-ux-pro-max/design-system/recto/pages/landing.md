# Landing Page Overrides

> **PROJECT:** Recto
> **Generated:** 2026-12-02 17:53:05
> **Page Type:** Landing / Marketing

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1200px (standard)
- **Layout:** Full-width sections, centered content
- **Sections:** Hero with device mockup > Screenshots carousel > Features with icons > Reviews/ratings > Download CTAs

### Spacing Overrides

- No overrides — use Master spacing

### Typography Overrides

- No overrides — use Master typography

### Color Overrides

- **Strategy:** Dark/light matching app store feel. Star ratings in gold. Screenshots with device frames.

### Component Overrides

- No overrides — use Master component specs

---

## Page-Specific Components

- No unique components for this page

---

## Recommendations

- Effects: No motion blur, distinct page turns, grain/noise texture, sharp transitions (no fade)
- CTA Placement: Download buttons prominent (App Store + Play Store) throughout

---

## Recto: overrides filled in while building the landing page

- **Sections:** the Master pattern (Hero > Problem statement > Solution overview > Testimonials carousel > CTA) is kept, with pricing added before the last CTA. The testimonials carousel is replaced by "Marked most by readers this week": three real lines from public-domain books (Melville, Woolf, Eliot). The pattern asks for verified testimonials with photo, name and role; an invented app has none, and inventing people would be fake proof.
- **Device mockup / screenshots:** the hero visual is the real reader component (the same markup as the app screen), scaled to 64 %, bleeding off the right edge of the 12-column grid. No device drawing, no store badges.
- **Layout:** 1200 px container, 12 columns, 16 px gutter (Master key effects). Hero copy on columns 1-5, the reader from column 6.
- **Colour:** cream ground `#FFFBEB`; amber `#D97706` only for the main call to action, the active book and highlights; brown `#92400E` for labels and the italic accent word. Border warmed to `#E7E0CC` so hairlines read on cream.
- **Type:** Cormorant Garamond 500 for display (96 px hero), Crimson Pro for everything else (19-22 px body, 15-16 px tracked capitals for labels).
- **Motion:** staggered rise on load and on scroll, ease-out, no overshoot (Master motion "Don't use back.out on dense data"; the reader is informational UI). Grain texture from the recommendations left out: it cost bitrate in the 1080p film without being visible.
- **Transition into the app:** a page turn from the right (the recommendations: "distinct page turns, sharp transitions (no fade)").
