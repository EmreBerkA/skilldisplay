# Tussock: route replay and split analysis for orienteers

Date: 2026-12-12. Status: approved (see "How this was approved").

## Intent

After a forest race an orienteer wants one answer: **where did I lose time, and why?**
Today that means typing split times into a spreadsheet and squinting at a GPS trace on
a separate map. Tussock takes the course and two GPS tracks (yours and the winner's),
finds every control punch from the tracks alone, and replays both runners on the map
side by side, with the legs where you lost time called out.

Who it is for: club orienteers reviewing a race the same evening, on a laptop.

## Goals

- Splits from GPS alone: no manual entry. A track that never reaches a control's circle
  is a mispunch, shown as such, never guessed.
- Time loss per leg against a reference runner, robust to the reference making a mistake
  of their own (one slow leg of theirs must not hide all of yours).
- A replay you want to watch: both runners as dots with tails on the map, mass start,
  a clock, the splits filling in as they punch.
- One leg in focus: the biggest loss gets a callout on the map and in the panel.

## Non-goals

- GPX/FIT file import (tracks come as JSON `[t, x, y]` in map metres; an importer is
  the next project, not this one).
- Accounts, uploads, sharing, live tracking.
- Map scanning or georeferencing: the map is drawn from map data in this repo.

## Anti-goals (failure even if it "works")

- A punch reported where the runner never reached the circle.
- Blaming a runner for time the reference lost (no naive "you minus winner" per leg).
- A dashboard: the map is the product, numbers sit beside it.

## Constraints

- Plain ES modules, no framework, no runtime dependencies; `node --test` for tests.
- Every analysis function is pure and deterministic; the replay is a pure function
  of time (`renderFrame(n)`), so a recording is frame-exact.
- Sample data is invented: the area "Harrowmoor", its course, the two runners. No real
  club, event, person or place.
- Control circle radius: 10 m (a typical tolerance for GPS punch detection).
- Map scale shown 1:10 000, 5 m contours, colours after the usual forest-map
  conventions (white runnable forest, yellow open land, greens for thicket, blue
  water, black rock and paths, purple course overprint).

## Approaches

1. **Analysis core + canvas replay page (picked).** Pure functions for punches, splits,
   loss and route length; one page draws the map and tracks to canvas. Small, testable,
   and the replay can be recorded frame by frame.
2. Map tiles in a slippy-map library with track layers. Familiar panning, but a library
   and tile pipeline for one invented map is weight without benefit, and frame-exact
   replay is harder.
3. Spreadsheet-style split table first, map later. Fastest to "correct numbers", but it is
   exactly the tool people already have; it works against the intent (the map is why).

Picked 1: it puts the map first and keeps the logic testable without a browser.

## The design

**Data.** `course`: `{ start: [x,y], controls: [{ code, x, y }], finish: [x,y] }`.
`track`: array of `[t, x, y]` (seconds from start, metres), sorted by `t`.

**Analysis** (`src/analysis/`):
- `positionAt(track, t)`: interpolated position; clamps outside the track.
- `detectPunches(track, course, { radius })`: controls in order, each the first time the
  track is within `radius` after the previous punch; the time is interpolated to the
  moment the track crosses into the circle. A control not reached gives `null`, and the
  search for the next control continues from the last good punch.
- `legSplits(punches)`: leg and cumulative times; a leg touching a `null` punch is `null`.
- `timeLoss(you, ref)`: per leg, ratio = yourLeg / refLeg; the **median** ratio is your
  normal pace against theirs; expected = refLeg × median; loss = actual − expected,
  flagged as a mistake when ≥ 20 s and ≥ 10 % of expected.
- `trackLength(track, t0, t1)` and route efficiency = straight-line leg length / run length.
- `fmtClock(s)` → `m:ss` / `h:mm:ss`, `fmtDelta(s)` → `+m:ss` / `−m:ss`.

**Replay page** (`index.html`, `src/ui/`): the map fills the left of the screen with the
course overprint; both runners replay at 30× with fading tails; the right panel lists legs,
filling in as each runner punches, with a loss bar per leg; the biggest mistake gets a map
callout and the camera eases in on it; at the end, the camera pulls back to the whole
course with both routes and a summary line.

**Sample data** (`tools/`): an invented terrain generator (seeded noise → heights,
vegetation, water, rock, paths) that writes the map data, and a route simulator that runs
two virtual orienteers over it (least-cost routes through the runnability grid, one with
a real navigation error on one leg) and writes their 1 Hz tracks. Not product code, but
seeded and deterministic.

## Builder check (self-read, no subagent tool)

Read as a builder would; three gaps, all minor, settled here as my calls:
- The finish counts as the last punch (same radius); the start is `t = 0` at the start triangle.
- `timeLoss` skips legs where either runner has `null`; the median is taken over the legs both completed.
- With fewer than 3 shared legs the median is meaningless: no mistakes are flagged, loss is reported as plain difference.

## Left to the builder

Colours and type of the UI (dark, map-first), exact camera timing, which leg gets the
simulated mistake, terrain generator details.

## How this was approved

The brief named the product, its users and what success means ("show where I lost time
against the winner, on the map"), so brainstorming had one sensible way and the first
message carried the short design for approval. This run is unattended (no human partner to
answer), so the written brief stood as that approval; recorded as a ruling in the ledger.
