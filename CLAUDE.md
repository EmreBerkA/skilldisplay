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
- Never choose cloud-run start times yourself: use the times he sends with the night tasks each evening; do not ask. His usage limit decides it.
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
- Edit first: plan the cut (storyboard), then get what the cut needs. Where it needs real footage or images, take them from the asset sites the cloud environment can reach; use Blender for 3D. Real asset, Blender render or a self-made image: choose whichever looks best (Emre, 2026-12-28). Every video as high quality and detailed as possible.
- Images and footage: only open licences that allow reuse (public domain, CC0, CC BY, CC BY-SA), credited as the protocol says. Never use AI-generated photos, real brands or recognisable people, and never credit a made image as a real photo. Assets come only from the allowed hosts and follow the download safety rules in `docs/preview-protocol.md` ("Asset sources and download safety"): Poly Haven and ambientCG (CC0), and footage of people only from `docs/samples/`.
- Blender only from download.blender.org: pinned version, SHA-256 checked, background mode.
- A redo commit is named `Preview vN: <title>`.

## Status (2026-12-26)

- 61 items: 46 with previews, 6 with `previewStatus: "none"`, 9 `needs-api-key`. The 19–26 Dec work is on `nightly`, waiting for merge. Approved: Ghost Editor v2, Take One v2, MapStage v3, Shuohao Short-drama Skills, Drama Skills, Cinematic Skill, Sprite Stacking. Pending fixes (2026-12-27): Papercraft v2 (tortoise head clips through the wall, BACKLOG 27), Award Site Builder v2 (new subject: an invented sneaker launch, BACKLOG 28); both jobs run 2026-12-27 15:00 and 16:00, with reviews #82 PaperMorph and #83 Cinetic. Story to Hand-drawn Video (#71) listed as `needs-api-key` (built for Codex, noted in its texts).
- Two previews are hidden (`previewStatus` set back to `"none"`, files kept): Huashu Motion (Emre did not like it; security concern pending) and the old Matt Pocock versions (v3 approved and live).
- Preview fixes pending Emre's answers (2026-12-23): Music Skill v2 (he disliked the self-made Blender aurora background; his choice: a real Poly Haven photo behind the notes, BACKLOG task 26). Chinese on screen in Shuohao and Drama Skills stays (Emre's decision). Follow "Calm and simple" in `docs/preview-protocol.md`: simple, never basic.
- Waiting for Emre's decision: Graphify (concern), Huashu Motion (concern), REA Video (#55, concern, not listed). Not listed by his decision: OpenMotion (#66), Vox Director (#70), OpenStoryline (#69, also failed the activity gate), CapCut CLI (#73), Digital Human Koubo (#72, removed after listing: vendor promotion), App Store Screenshots (#79, bundles Apple device art its licence forbids redistributing), Geo Sleuth (#84, locates where photos were taken with no real limit on private people, uploads photo and GPS to Baidu and Yandex by default).
- API-key skills are handled by Emre separately: Dream Loop, Video Use, Banana Claude, AI Image Generator, Agent Sprite Forge, OpenShorts, Video Podcast Maker, HeyGen Skills.
- #74–#77 passed 2026-12-23 and listed (Papercraft, Sprite Stacking, Cinematic Skill, Award Site Builder = the Awwwards skill under a neutral title); their previews run the night of 26–27 Dec. Reviews #78–#81 run the same night (Visual Explainer, App Store Screenshots, Kinetograph, Floorplan). Next free Review log number: #146 (#86–#145 ran the night of 27–28 Dec; quick scans, a deep re-review is pending). Cloud jobs use `claude-opus-5-6`.
- Deferred until Emre decides: seven huge collections (Meng To, Scientific Agent Skills, Trail of Bits, Claude Code Game Studios, gstack, Marketing Skills, Compound Engineering). The discovery longlist is in `docs/longlist.md`.
- Recurring discover-and-preview slots are disabled. Emre sends the night tasks and times each evening; do not ask for times.
- `VIDEO-DURUMU.md` (Turkish) tracks which previews wait for his feedback.
- `docs/samples/tos-05-vertical.mp4`: talking clip with sound, sound used only while making a preview; published previews stay silent.
- Dependabot alerts (5 on 2026-12-27: domutils and css-select high, css-what, svgo and astro moderate): all from astro → svgo 4.1.0 → css-select 6.0.0, build-time only, our own SVGs. Emre chose to wait for an `svgo` release that takes css-select 7; no override, no astro downgrade. Until then the Check workflow fails at its `npm audit --audit-level=high` step on every PR and Dependabot cannot update domutils; Emre chose to leave it red for now (option later: ignore just these advisories in the audit step).
- Idea he has not decided on: a monthly diff check of listed repos since `reviewedCommit`.
