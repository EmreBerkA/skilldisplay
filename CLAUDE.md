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

## Working with Emre

- Reply in Turkish. Keep answers short; he is careful with token use.
- Security comes first in every task, not only in dedicated audits. The site links people to third-party code that runs with their agent's permissions. See `SECURITY.md` and the safety rules in `docs/preview-protocol.md`.
- Discuss visual and design decisions with him before building. Bulk, repetitive work (reviews, previews) goes to cloud scheduled runs, not the interactive session.
- Never choose cloud-run start times yourself: use the time he gives, or ask. His usage limit decides it.
- Run at most two cloud jobs at the same time. Every job prompt forbids subagents, carries the git identity line above, and pushes only to `nightly`. Six parallel jobs once hit his limit and lost uncommitted work.
- Morning check ("baksana"): fetch `nightly` and summarize what each job did. Emre looks at the previews, then opens and merges the `nightly` → `main` PR himself.

## Listing rules

- A skill is listed only after a security review, logged in `docs/candidates.md` with the reviewed commit SHA (`reviewedCommit` in `items.json`).
- Large repos get targeted risk scans, not line-by-line re-reviews. The scans look at hooks, install scripts, downloads and network calls, child processes, unpinned remote code, and agent-directed text. Where a published package (npm, PyPI) is the install path, diff it against the repo.
- A skill may be listed before its preview exists (`previewStatus: "none"`).
- If a source-available or noncommercial licence leaves legal doubt and other listed skills cover the same job, do not list it. OneTake, Claude Video Effects and Transitions.dev were dropped for this.
- Never use "Claude" or "Anthropic" in the site name or logo; "AI" is fine. Claim only "Agent Skills format, tested in Claude Code".

## Previews

- `docs/preview-protocol.md` is the full spec: steps, safety rules, art direction, format.
- A preview must show what the skill DOES to someone who never heard of it: a real, exciting request, shown with film-title or broadcast art direction. Avoid generic AI-UI tells: SaaS screens, pill buttons, glow shadows, gradient blobs, slogans.
- Cards play the result only. The detail page plays the explainer (request → process → result).
- The quality bar is the HyperFrames ("The Long Hour") and Algorithmic Art ("Nightbloom") previews.
- Images: the run decides between a real open-licensed photo and a self-made image (illustration, 3D, procedural). Never use AI-generated photos, and never credit a made image as a real photo. The cloud sandbox blocks Wikimedia, Openverse and NASA (403), so runs currently make their own images.
- A redo commit is named `Preview vN: <title>`.

## Status (2026-12-13)

- 45 items: 30 with previews, 10 with `previewStatus: "none"`, 5 `needs-api-key`.
- The night of 12–13 Dec ran six jobs to `nightly`, not reviewed yet:
  - Previews: Draw.io, Anidoodle, Ponytail.
  - Scans: Claude Drawing (finish), Graphify, Blender.
- Still to do:
  - Matt Pocock Skills preview.
  - Previews for Claude Drawing, Graphify and Blender, once their scans pass.
- Deferred until Emre decides: seven huge collections (Meng To, Scientific Agent Skills, Trail of Bits, Claude Code Game Studios, gstack, Marketing Skills, Compound Engineering). The discovery longlist is in `docs/longlist.md`.
- Recurring discover-and-preview slots are disabled. Use one-time cloud jobs at times Emre gives.
- Idea he has not decided on: a monthly diff check of listed repos since `reviewedCommit`.
