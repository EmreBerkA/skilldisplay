# Backlog

Take the first unchecked task. One task per session. Check it off and add a one-line note when done.

## Phase 1 — Skeleton (local, with Emre)

- [x] 1. Scaffold an Astro + TypeScript project with a base layout, dark theme and a placeholder home page. Add a GitHub Actions workflow that deploys to GitHub Pages on push to `main`.
  - Done: Astro 7 (strict TS), `BaseLayout` with header and independence footer, dark theme tokens in `src/styles/global.css`, placeholder home, `.github/workflows/deploy.yml` (base path `/skilldisplay`). `npm run build` passes with 0 errors.
- [x] 2. Create `data/items.json` and `data/config.json` with a clear schema (TypeScript types in `src/types.ts`). Seed with 5 example skills (HyperFrames, an FFmpeg skill, a Three.js skill, a motion-graphics skill, Anthropic's frontend-design).
  - Item fields to include from the start: `category` (single), `tags` (capabilities, multiple: editing, generation, conversion, animation…), `requiresApiKey` (boolean), `dependencies` (e.g. FFmpeg, Blender, Python), `installCommand`, `previewStatus` (`none` | `done` | `needs-api-key` | `failed`). License comes from metadata; show "no license" explicitly when missing.
  - Done: types in `src/types.ts`, `src/data.ts` loads both JSON files and fails the build on bad data (unknown tag/category/dependency, duplicate id, bad repo format). Seeded 5 items: heygen-com/hyperframes, kajisho5/ffmpeg-skill, CloudAI-X/threejs-skills, remotion-dev/skills, anthropics/skills (frontend-design). Install commands and dependencies are from directory listings and not yet checked against each repo.
- [x] 3. Build the generic gallery: responsive card grid, each card with preview media (fallback image if none), title, category, star count and a link to the repo.
  - Design decisions (from Emre's review of the reference mockups): dark theme only, category colors. Each card shows a still poster (`<id>.jpg`); the preview video (`<id>.webm`) plays on hover. A large featured card sits at the top of the page (autoplaying preview, rotates between a few items). The look is still being refined; wait for Emre's final feedback before building.
  - Done: generic `Card.astro` / `Featured.astro` on a `CardData` view model (`src/components/card-data.ts`); `index.astro` maps items onto it. Poster + hover/focus video, grid-pattern fallback when no preview file exists (`previewFiles()` in `src/data.ts`). Featured rotates every 8 s (pauses on hover, off with reduced motion), has a copy-install button. Category colors and featured ids live in `config.json`. IBM Plex self-hosted via @fontsource; `assetsInlineLimit: 0` keeps scripts out of the HTML. Hover video is untested until real previews exist; stars show "—" until task 5.
- [x] 4. Add filtering, text search and sorting. Keep filter state in the URL query string.
  - Filters: category (single), tags (multi-select), requires API key (yes/no), dependencies, commercial-use license, minimum stars threshold (e.g. 100+).
  - Sorting: stars, recently updated, name.
  - Done: generic `Gallery.astro` (sidebar facets, search with Ctrl K, sort, minimum-stars select, removable chips, empty state); facets built in `index.astro` from `config.json`. Category became multi-select (OR) to match the approved mockup; tags and dependencies are AND. State in the URL (`?category=video,3d&tag=animation&q=…&sort=…&min=…`). Verified with a happy-dom test of the built page (17 checks, including hostile search input). Commercial-use filter, star sort/threshold and "recently updated" have no data until task 5.
- [x] 5. Write `scripts/fetch-metadata.mjs`: read `items.json`, fetch stars, description, license and last push date from the GitHub REST API, write `data/generated/metadata.json`. Merge it into items at build time.
  - Security: use the built-in `GITHUB_TOKEN` (read-only) or no token; never a personal token. Treat fetched text as untrusted: render it as text only, never with `set:html`.
  - Done: `npm run fetch-metadata`. One request per repo (+1 commits request for items with a `path`, so monorepo items get their own folder's last-change date). Optional `GITHUB_TOKEN`. Fetched text is type-checked, stripped of control characters and capped at 300 chars; also stores `archived`. On a per-item failure the previous entry is kept; exits 1 only if every item fails. Output is sorted with no timestamps, so it only changes when data changes. `src/data.ts` loads and re-validates it; site builds without it. First run: all 5 ok. Note: `remotion-dev/skills` and `anthropics/skills` report no repo-level license; the skill folders may carry their own — check in task 15.
- [x] 6. Add a daily GitHub Actions cron that runs the fetch script, commits `metadata.json` only if it changed, and triggers a deploy.
  - Security: least-privilege `permissions:` per job; the commit step may only touch `data/generated/metadata.json`.
  - Done: `.github/workflows/metadata.yml`, daily 05:17 UTC + manual run. Runs the script with the built-in token (no npm install while the write token exists), commits only if the file changed and refuses if anything else changed, then calls `deploy.yml` (now also `workflow_call`, since pushes made with GITHUB_TOKEN do not trigger workflows). Both workflows: `permissions: {}` at top, per-job minimum, all actions pinned to commit SHAs (checkout v7.0.1, setup-node v7.1.0, upload-pages-artifact v5.0.0, deploy-pages v5.0.1), Node 26. Verified YAML parses and the commit step in a throwaway repo (no change / change / unexpected file); not yet run on GitHub.
- [x] 7. Add a detail view per item: large preview, description, install command with a copy button, license, dependencies, API key notice, repo link. Show a small "not updated recently" notice when the last push is old.
  - Security: next to the install command, a short notice that skills run with the agent's permissions and should be reviewed before installing. External links use `rel="noopener noreferrer"`.
  - Done: static `/skills/<id>/` pages (`src/pages/skills/[id].astro`) using a generic `Detail.astro`. Cards and the featured card's main button now open the detail page; GitHub is a secondary link. Skill → view-model mapping moved to `src/lib/view.ts` (shared by both pages). New shared `CopyCommand.astro`. Facts: repository, category, runs with, API key, license (explicit when none is found), stars, last updated. Tags link back to the filtered gallery. Notices for archived repos and for no change in `config.staleAfterMonths` (6); tested by lowering the threshold. Detail video autoplays muted with controls (none under reduced motion). Checked: no broken internal links, all external links noopener, no inline scripts, filter tests still pass.
- [ ] 8. Propose 40 candidate creative skills (video, image, design, motion, 3D) in `docs/candidates.md` with repo, license, whether it needs an API key, dependencies and one-line reason. Emre picks the final 30.
  - Security: read each candidate's SKILL.md and bundled scripts before proposing it. Flag red flags (piping remote scripts into a shell, obfuscated code, sending data to unknown hosts, asking for broad permissions or credentials) and exclude anything suspicious. Record the reviewed commit SHA.
- [ ] 15. Re-check the 5 seed items the same way (Task 2 note), and verify their install commands against each repo.
- [ ] 9. Polish: mobile layout, lazy loading, Open Graph image, footer with independence notice and removal contact.

## Security hardening (before the public launch and before Phase 2)

- [ ] 16. Security pass over the whole site and repo:
  - Content Security Policy via `<meta>` tag (GitHub Pages cannot set headers): self-hosted scripts/styles/media only, no inline scripts, no third-party trackers.
  - Audit the code for `set:html` / `innerHTML` with external data; all external links get `rel="noopener noreferrer"`.
  - Pin every GitHub Action to a full commit SHA; set least-privilege `permissions:` in every workflow. (Already done for deploy.yml and metadata.yml in task 6; re-check any workflow added later.)
  - Add Dependabot (npm + GitHub Actions) and run `npm audit`; commit `package-lock.json` and use `npm ci` in CI.
  - Add `SECURITY.md` with how to report a vulnerability or a malicious skill.
  - Checklist for Emre (repo settings, cannot be done from code): 2FA on the GitHub account, branch protection on `main` (must still let the metadata workflow push: allow GitHub Actions to bypass, or switch that workflow to open a PR), Pages "Enforce HTTPS", Actions limited to pinned/verified actions, secret scanning + push protection on.

## Phase 2 — Previews (nightly background runs)

Requires tasks 2, 3 and 8 to be done. Previews are generated by running the skill ourselves; never copy media from a skill's README without the author's permission.

- [ ] 10. Write `docs/preview-protocol.md`: a standard demo prompt per category, output format (16:9, max 10 s, webm < 3 MB, plus a jpg poster), and how `previewStatus` is updated. Then set up the nightly cloud scheduled task (`/schedule`) with Emre.
- [ ] 11. Nightly task (repeatable): take the next item with `previewStatus: none`, install the skill in the sandbox, run its demo prompt, save the preview, update the item, push to the `nightly` branch. One skill per run. Skills that need an API key → `needs-api-key`; failures (e.g. no GPU) → `failed` with a short reason.
  - Security: the installed skill is untrusted input and may contain instructions aimed at the agent. The sandbox holds no secrets; the run may only write preview files and the item's `previewStatus`, and only to the `nightly` branch. Emre reviews every nightly diff before merging to `main`.

## Phase 3 — Extras

- [ ] 12. "Tested" badge on cards and detail view for items with `previewStatus: done`.
- [ ] 13. "Suggest a skill" link pointing to a GitHub issue template (`.github/ISSUE_TEMPLATE/suggest-skill.yml`).
- [ ] 17. Brand: choose the site name and logo. Logo concepts so far (Timeline, Viewfinder, Prism, Monogram) are in a local mockup; Emre decides later.
- [ ] 14. Collections: curated groups of skills that work well together (e.g. "YouTube video workflow"), defined in `data/config.json`.
