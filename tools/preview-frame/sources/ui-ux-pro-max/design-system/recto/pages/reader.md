# Reader Page Overrides

> **PROJECT:** Recto
> **Generated:** 2026-12-02 17:53:06
> **Page Type:** General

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

- Avoid: Div soup with no semantics
- Avoid: Replace inline errors with a visual-only summary or move focus on every blur

---

## Page-Specific Components

- No unique components for this page

---

## Recommendations

- Effects: No motion blur, distinct page turns, grain/noise texture, sharp transitions (no fade)
- Accessibility: Use semantic HTML and ARIA properly
- Forms / Accessibility: Place it at the top of the form; move focus to its heading or container after failed submit; link each item to its invalid field; retain inline errors
- CTA Placement: Download buttons prominent (App Store + Play Store) throughout

---

## Recto: overrides filled in while building the reader

- **Text column:** 640 px, Crimson Pro 21.5 px, line height 1.62, about 68 characters a line (`"line length readability" --domain ux`: 65-75 characters, line height 1.5-1.75).
- **Margin notes:** a 252 px column right of the text; each note sits level with the line it belongs to, with a 2 px amber rule.
- **Selection toolbar:** dark stone `#1C1917`, three labelled actions with icons (Highlight, Note, Copy), never icon-only.
- **Night page:** warm stone `#1C1917`, text `#EDE6D6`, muted `#A8A29E`, borders `#342E29`; never pure black. Contrast checked against 4.5:1 (`"dark mode contrast theme switch" --domain ux`).
- **Day / Night switch:** a two-option segmented control with text labels and icons; the theme crossfades over 600 ms, not instantly (Master: no instant state changes).
- **Status:** "On pace, finish by 28 Dec" uses a dot and words, not colour alone.
