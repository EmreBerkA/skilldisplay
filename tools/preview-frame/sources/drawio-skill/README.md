# Draw.io Skill preview source: Ringlog

The diagram behind `public/previews/drawio-skill.webm` (card), `drawio-skill-explainer.webm` and `drawio-skill.jpg`. Made with the Draw.io Skill (Agents365-ai/drawio-skill `skills/drawio-skill` at `9cc31843b5b7f18c9308bec0c374555c489b39fc`): the SQL schema of *Ringlog*, the bird-ringing database of an invented observatory (Harl Point), turned into a native, editable draw.io ER diagram. Every name and table is invented.

## How the skill was followed

The skill's route for "SQL source → ER diagram" (`SKILL.md` table, `references/diagram-types.md` ERD section, `references/autolayout.md`), with its scripts run from a clone at the reviewed commit:

1. `scripts/sqlerd.py ringlog.sql -o erd.json --direction LR`: 11 tables, 11 foreign keys, PK/FK columns.
2. Style pass (`build.py`): a preset made for this preview (warm paper `#f2ede2`, ink, three header colours: moss for field work, slate for ring stock, rust for birds and catches; Schibsted Grotesk and JetBrains Mono) applied to the graph *before* layout, as `autolayout.md` asks; table sizes set to the real row count.
3. `scripts/autolayout.py erd.styled.json -o laid.drawio`: Graphviz `dot` places the tables (left to right, `ranksep` 1.35, `nodesep` 0.5).
4. ERD pass (`build.py`): each table becomes draw.io's native table (`shape=table` / `tableRow` / cells, the styles in `diagram-types.md`), so rows stay editable in draw.io; each FK edge is anchored from its FK row to the referenced PK row, with crow's-foot ends (`ERmany`, or `ERmandOne` for UNIQUE keys) and its vertical run in the corridor between ranks (lane order chosen for the fewest crossings).
5. `scripts/validate.py ringlog.drawio --score`, repeated after each fix (the skill's draft-and-fix loop):
   - draft 1 (grouped containers): too tall for 16:9, score 45 (4 crossings, 1 overlap);
   - draft 2 (ungrouped LR): score 25 (2 crossings);
   - draft 3 (columns in `birds` and `captures` reordered to match the layout, corridor lanes searched): 1 crossing, then 0;
   - final: title moved into the positive quadrant, legend added: **0 errors, 0 warnings, score 0 (0 through-vertex, 0 crossings, 0 overlaps)**.

Not used: `diagramctl.py review` (its architecture rules, such as owners per service, do not fit an ERD), brand icons (`--embed`, none needed), MCP server, style-preset files under `~/.drawio-skill`.

## Rendering

The draw.io desktop app is not available in the sandbox and `viewer.diagrams.net` (the skill's fallback) was refused by the network policy, so the finished `ringlog.drawio` is drawn by `render.js`, a small renderer written for this preview: it reads the file and draws every vertex and edge at its geometry and in its style (table header/body fills, rows, text cells, orthogonal edges with waypoints, exit/entry ports, rounded corners, ER line ends). It covers only the draw.io subset this file uses. Opened in draw.io, the file shows the same diagram (fonts permitting).

## Files

- `ringlog.sql`: the invented schema (the source the skill reads).
- `build.py`: steps 1–5 above. `python3 build.py --skill <clone>/skills/drawio-skill --out out/` writes `out/ringlog.drawio` byte-identical to the one kept here.
- `ringlog.drawio`: the skill's deliverable, as filmed.
- `render.js`: the renderer. `draft.mjs`: renders a `.drawio` to a PNG for inspection (the draft step).
- `film.html`, `film.mjs`: the film, 1920x1080, 30 fps, 10.5 s. The SQL is read table by table while each table appears on its sheet; the sheet fills the frame as the FK edges draw; a camera pushes into the rust "birds and catches" tables, pans to birds → rings → ring series, and pulls back. `node film.mjs --drawio ringlog.drawio --out ringlog.mp4 --fonts <dir>/@fontsource`.

## Packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/schibsted-grotesk` | 5.3.1 | table names, title (OFL-1.1) |
| `@fontsource/jetbrains-mono` | 5.3.1 | columns, SQL (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `draft.mjs`, `film.mjs` |
| Graphviz | 2.42.2-9ubuntu0.1 (Ubuntu 24.04 package) | `dot`, called by the skill's `autolayout.py` |

Python 3.13 (standard library only), FFmpeg 6.1. Installed with `npm install --ignore-scripts --save-exact` and `apt-get install --no-install-recommends graphviz=2.42.2-9ubuntu0.1`. No images or photos: the result is a diagram.
