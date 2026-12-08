# Skill Showcase

A visual showcase gallery and library for Claude skills. Focus is creative skills (video, image, design, motion, 3D); popular development skills are listed too, in their own category, so the library is complete. Each skill gets a card with a real output preview (where the skill produces something visual), links to its source GitHub repo, and can be filtered by category and sorted by GitHub stars.

Owner: Emre. He reviews every change and makes commits himself.

## Stack

- Astro + TypeScript, static output
- Plain CSS (no UI framework); dark, cinematic, minimal aesthetic
- Deployed to GitHub Pages via GitHub Actions
- Node.js >= 22

## Structure

- `data/items.json` — curated list of skills (hand-edited source of truth)
- `data/config.json` — categories, tags, sort options; the UI reads these, nothing is hardcoded
- `data/generated/metadata.json` — GitHub metadata (stars, description, license, last update), written only by the fetch script
- `scripts/fetch-metadata.mjs` — fetches metadata from the GitHub REST API
- `public/previews/` — preview media per item (`<id>.webm`, `<id>.jpg`)
- `src/` — site code

## Design principles

- The gallery is generic: components know about "items" with title, media, tags and numeric fields, never about "skills". The same skeleton should be reusable for other galleries later.
- Keep it simple. No abstractions until a second use case actually exists.
- Performance matters: lazy-load preview media, keep each card preview small (target < 3 MB). The 1080p explainer video, loaded only on its detail page, may be up to 6 MB.

## Rules

- Never copy a skill's files or SKILL.md into this repo. Only metadata and links.
- Footer must state the site is an independent project, not affiliated with Anthropic, with a contact for removal requests.
- Secrets (API keys, tokens) never go into the repo. Use GitHub Secrets / environment variables.
- Do not commit or push unless Emre explicitly asks. In scheduled background runs, commit only to the `nightly` branch, never to `main`.
- No `Co-Authored-By` lines or any Claude/AI attribution in commits, PRs or code.
- Commit as Emre: before the first commit in any run, set `git config user.name "Emre Berk Aktepe"` and `git config user.email "268146031+EmreBerkA@users.noreply.github.com"` (his GitHub noreply address).
- Work from `BACKLOG.md`: take the first unchecked task, do only that task, check it off, and add a short note under it on what was done.
