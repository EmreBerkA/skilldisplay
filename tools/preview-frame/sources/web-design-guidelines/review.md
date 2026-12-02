## index.html

index.html:2 - dark page: add `color-scheme: dark` + `<meta name="theme-color" content="#151413">`
index.html:5 - `maximum-scale=1` disables zoom → remove
index.html:9 - heading font (Fraunces 900) not preloaded → `<link rel="preload" as="font">`
index.html:18 - icon button missing aria-label ("Close")
index.html:18 - `onclick="history.back()"` navigation → `<a href>` to event page
index.html:19 - decorative svg needs aria-hidden="true" (also :28, :29)
index.html:26 - "Loading seats..." → "Loading seats…"
index.html:28 - icon button missing aria-label ("Zoom in")
index.html:29 - icon button missing aria-label ("Zoom out")
index.html:43 - heading jumps h1 → h3; use h2
index.html:45 - total changes on seat pick → aria-live="polite"
index.html:47 - input lacks label
index.html:47 - type="text" → type="email", name="email", autocomplete="email", spellcheck="false"
index.html:47 - placeholder "Email address..." → "you@example.com…"
index.html:48 - "Continue" → specific label, e.g. "Pay $104.00"
index.html:49 - `<span onclick>` → `<button>`

## styles.css

styles.css:20 - body overflow: hidden + fixed heights: order panel clipped on short screens, no scroll
styles.css:42 - transition: all → list properties
styles.css:81 - seats: add touch-action: manipulation
styles.css:87 - transition: all → transform, background-color
styles.css:94 - outline: none on seats, no focus-visible replacement
styles.css:97 - breathe loop ignores prefers-reduced-motion
styles.css:100 - animates box-shadow → animate transform/opacity of a pseudo-element
styles.css:143 - prices: font-variant-numeric: tabular-nums (also :153 total, :32 timer)
styles.css:145 - truncation without text-overflow: ellipsis; flex child needs min-width: 0
styles.css:160 - outline: none on email; border shift too faint as focus → :focus-visible ring
styles.css:168 - transition: all → background-color
styles.css:172 - .clear: no hover state

## seats.js

seats.js:34 - seat is `<div>` with click → `<button>` + aria-label ("Row D, seat 14")
seats.js:43 - click only: seats unreachable by keyboard
seats.js:22 - offsetWidth read in drawHall, rebuilt on every resize → debounce or lay out in %
seats.js:65 - empty state: no seats → bare list + "$0.00"; say "No seats picked yet"
seats.js:69 - hardcoded "$" + toFixed → Intl.NumberFormat (also :71)
seats.js:74 - clearSeats drops selection at once → undo window
seats.js:82 - weekday "Sat" hardcoded, date format by hand → Intl.DateTimeFormat
