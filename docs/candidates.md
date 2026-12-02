# Candidate skills (BACKLOG task 8)

Candidates for the gallery. **Emre's pick (2026-11-29): 29 items, ticked below.** Rule used: at least 1,000 GitHub stars, minus the ⚠-flagged #24, #25, #37, #38, plus four design skills from a "fastest-growing skills" list (#41–43, and Hallmark as #20), plus a new Development category (#44–47).

**How this list was made (2026-11-29):** directory sites (skills.sh, claudemarketplaces, tessl, Snyk's skill round-ups, awesome-lists) were searched per category. Every repo below was then checked directly against the GitHub API for existence, stars, license, archived state and last push. Directory-site star counts were ignored because they disagree with GitHub and with each other.

**Not verified yet** (marked `?`): the exact skill folder inside multi-skill repos, dependencies, and whether an API key is required. These come from directory listings. They are checked during the security review of the chosen 30 (see the end of this file).

Columns:
- **Stars / License / Updated:** from GitHub on 2026-11-29. "none" means GitHub found no license file at repo level.
- **Key:** does it need a paid API key? `no` / `yes` / `?`
- **Preview:** can the nightly job (task 11) make the preview by itself? `auto` / `key` (needs an API key, so not in the sandbox) / `input` (needs sample footage or images first) / `gpu` (heavy render, may fail without a GPU)
- ⚠ marks a reason to think twice.

## Video

| # | Pick | Skill | Repo | Stars | License | Updated | Key | Preview | Why |
|---|---|---|---|---|---|---|---|---|---|
| 1 | [x] | HyperFrames | heygen-com/hyperframes | 92k | Apache-2.0 | 2026-11-28 | no | auto | Already listed. Videos written as HTML, rendered to MP4. |
| 2 | [x] | FFmpeg Skill | kajisho5/ffmpeg-skill | 12k | MIT | 2026-11-28 | no | input | Already listed. 42 local FFmpeg tools; cut, caption, reframe. |
| 3 | [x] | video-use | browser-use/video-use | 31.7k | MIT | 2026-10-08 | ? | input | Edits real footage with a coding agent; from the browser-use team. |
| 4 | [x] | OpenMontage | OpenMontageInc/OpenMontage | 84k | AGPL-3.0 ⚠ | 2026-11-16 | ? | key? | Full agentic video production, 12 pipelines. ⚠ AGPL and very large; more a system than a single skill. |
| 5 | [x] | Claude Code Video Toolkit | digitalsamba/claude-code-video-toolkit | 2.8k | MIT | 2026-11-27 | ? | key? | Script, voiceover, music and render in one flow. Voiceover likely needs a key. Rejected in review #9 (public file-host fallback). |
| 6 | [ ] | video-edit | hoodini/ai-agents-skills `skills/video-edit?` | 303 | none ⚠ | 2026-11-29 | no? | input | Captioned showcase pipeline with word-level Whisper timestamps. ⚠ No license. |
| 7 | [ ] | Claude Video | agricidaniel/claude-video | 41 | MIT | 2026-04-06 ⚠ | no? | input | Captions in several styles, transcode. ⚠ Low stars, no update in ~8 months. |
| 8 | [ ] | Creator Skills | frankxai/creator-skills | 7 ⚠ | MIT | 2026-11-16 | ? | ? | Routes video, music and publishing tasks to tools. ⚠ Very little adoption. |

## Image

| # | Pick | Skill | Repo | Stars | License | Updated | Key | Preview | Why |
|---|---|---|---|---|---|---|---|---|---|
| 9 | [x] | Canvas Design | anthropics/skills `skills/canvas-design` | 202k | none ⚠ | 2026-11-16 | no | auto | Anthropic's skill for posters and visual art as PNG/PDF. ⚠ Check the folder's own LICENSE.txt. |
| 10 | [x] | Algorithmic Art | anthropics/skills `skills/algorithmic-art` | 202k | none ⚠ | 2026-11-16 | no | auto | Generative p5.js art: flow fields, particles, seeded randomness. Great preview material. |
| 11 | [x] | Banana Claude | AgriciDaniel/banana-claude | 1.3k | MIT | 2026-11-27 | yes | key | Gemini image generation with a "creative director" layer. |
| 12 | [x] | image-gen | jezweb/claude-skills `plugins/design-assets/skills/ai-image-generator` | 1.1k | MIT | 2026-10-09 | yes | key | Generate and edit website images with Gemini. Folder corrected in review #12; the skill is `ai-image-generator`. |
| 13 | [ ] | Comfy Cloud skills | Comfy-Org/comfy-skills | 271 | MIT | 2026-11-23 | yes | key | Official ComfyUI skills: image, video, audio and 3D generation via Comfy Cloud. |
| 14 | [ ] | Generative Media Skills | SamurAIGPT/Generative-Media-Skills | 53 | MIT | 2026-09-29 | yes | key | Multi-model image/video generation for agents. |
| 15 | [ ] | inference.sh skills | inference-sh/skills | 828 | none ⚠ | 2026-11-28 | yes | key | Background removal, upscaling and more via the inference.sh API. ⚠ No license; images go to an external service. |
| 16 | [ ] | Background Remove | michaelboeding/skills `skills/background-remove?` | 30 | MIT | 2026-10-14 | no | input | Local background removal (rembg), nothing uploaded. |
| 17 | [ ] | Image Editing Skill | jlouage/Image-Editing-Claude-Skill | 5 ⚠ | MIT | 2026-03-02 ⚠ | no | input | Local resize/crop/adjust CLI. ⚠ Tiny adoption, ~9 months without updates. |

## Design

| # | Pick | Skill | Repo | Stars | License | Updated | Key | Preview | Why |
|---|---|---|---|---|---|---|---|---|---|
| 18 | [x] | Frontend Design | anthropics/skills `skills/frontend-design` | 202k | none ⚠ | 2026-11-16 | no | auto | Already listed. Distinctive, production-grade interfaces. |
| 19 | [x] | UI UX Pro Max | nextlevelbuilder/ui-ux-pro-max-skill | 155.7k | MIT | 2026-11-28 | no | auto | Very popular design-intelligence skill: styles, palettes, type pairings, UX rules. |
| 20 | [x] | Hallmark (Open Design) | nexu-io/open-design `skills/hallmark?` | 110k | Apache-2.0 | 2026-11-29 | no? | auto | Anti-"AI slop" page design, audits, redesigns, design extraction from a URL. The standalone skill inside the Open Design app. Corrected in review #14: Open Design only vendors a copy; the item is the upstream `Nutlope/hallmark` `skills/hallmark` (MIT). |
| 21 | [x] | Awesome DESIGN.md | VoltAgent/awesome-design-md | 129.7k | MIT | 2026-10-28 | no | auto | DESIGN.md files describing real brand design systems. ⚠ Reference files rather than a SKILL.md skill. |
| 22 | [x] | Web Design Guidelines | vercel-labs/agent-skills `skills/web-design-guidelines?` | 35k | none ⚠ | 2026-11-20 | no | auto | Vercel's official UI review rules (accessibility, interaction, polish). |
| 23 | [x] | Theme Factory | anthropics/skills `skills/theme-factory` | 202k | none ⚠ | 2026-11-16 | no | auto | Applies one of 10 visual themes to slides, docs or pages. |
| 24 | [ ] | Brand Guidelines | anthropics/skills `skills/brand-guidelines` | 202k | none ⚠ | 2026-11-16 | no | auto | ⚠ Applies Anthropic's own brand; useful mainly as a template. Likely drop. |
| 25 | [ ] | ClaudeKit UI Styling | mrgoonie/claudekit-skills `?` | 2.2k | none ⚠ | 2026-04-03 ⚠ | no | auto | UI styling skills from ClaudeKit. ⚠ No license, ~8 months without updates, folder unconfirmed. |
| 41 | [x] | Taste Skill | Leonxlnx/taste-skill | 122.8k | MIT | 2026-11-26 | no | auto | Added 2026-11-29 (fast-growing list). Rules that keep AI-made UI from looking generic: layout, type, color, spacing, motion. |
| 42 | [x] | Impeccable | pbakaus/impeccable | 118.7k | Apache-2.0 | 2026-11-29 | no | auto | Added 2026-11-29. Builds on Anthropic's frontend-design; commands to shape, critique, audit and polish UI. Rejected in review #19 (hooks download and run a native binary). |
| 43 | [x] | Diagram Design | cathrynlavery/diagram-design | 75.1k | MIT | 2026-11-26 | no | auto | Added 2026-11-29. Editorial-quality diagrams as self-contained HTML/SVG. |

## Motion

| # | Pick | Skill | Repo | Stars | License | Updated | Key | Preview | Why |
|---|---|---|---|---|---|---|---|---|---|
| 26 | [x] | Remotion | remotion-dev/skills | 8.3k | none ⚠ | 2026-11-24 | no | auto | Already listed. Official Remotion skills, React video. |
| 27 | [x] | GSAP Skills | greensock/gsap-skills | 19.3k | MIT | 2026-07-29 | no | auto | Official skills from the GSAP team. |
| 28 | [x] | Motion Skills | iart-ai/motion-skills | 2.4k | MIT | 2026-11-18 | no | auto | 56 skills: kinetic type, data viz, explainers, Reels, WebGL. |
| 29 | [x] | Motion Design Skill | lottiefiles/motion-design-skill | 3.9k | MIT | 2026-11-23 | no | auto | From LottieFiles: timing, easing, choreography principles. |
| 30 | [ ] | Web Animation Skills | iart-ai/web-animation-skills | 119 | MIT | 2026-11-11 | no | auto | GSAP, SVG, Lottie, micro-interactions, page transitions. Overlaps with #28. |
| 31 | [ ] | Manim Skills | iart-ai/manim-skills | 29 | MIT | 2026-11-11 | no | auto | Math animation (3Blue1Brown style). Distinctive output. |
| 32 | [x] | Motion (Framer Motion) | jezweb/claude-skills `skills/motion?` | 1.1k | MIT | 2026-10-09 | no | auto | React UI animation with Motion (Framer Motion). |
| 33 | [x] | Slack GIF Creator | anthropics/skills `skills/slack-gif-creator` | 202k | none ⚠ | 2026-11-16 | no | auto | Small animated GIFs with size validation. Fun, quick previews. |

## 3D

| # | Pick | Skill | Repo | Stars | License | Updated | Key | Preview | Why |
|---|---|---|---|---|---|---|---|---|---|
| 34 | [x] | Three.js Skills | CloudAI-X/threejs-skills | 4.5k | MIT | 2026-10-19 | no | auto | Already listed. Materials, loaders, post-processing, R3F. |
| 35 | [ ] | R3F Skills | enzed/r3f-skills | 138 | none ⚠ | 2026-08-31 | no | auto | React Three Fiber: shaders, materials. ⚠ No license. |
| 36 | [ ] | Three.js (secondsky) | secondsky/claude-skills `?` | 257 | MIT | 2026-11-22 | no | auto | Single Three.js r160+ skill in a maintained collection. Overlaps with #34. |
| 37 | [ ] | Three.js (ClaudeKit) | mrgoonie/claudekit-skills `?` | 2.2k | none ⚠ | 2026-04-03 ⚠ | no | auto | ⚠ No license, ~8 months without updates. |
| 38 | [ ] | Claude Design Skills | freshtechbro/claudedesignskills | 1.5k | MIT | 2025-11-20 ⚠ | no | auto | Three.js/WebGL, R3F, Lottie skills. ⚠ No update in a year. |
| 39 | [ ] | Blender Toolkit | Dev-GOM/claude-code-marketplace `?` | 97 | Apache-2.0 | 2026-01-17 ⚠ | no | gpu | The only Blender skill with a clear license. ⚠ Needs Blender; ~10 months without updates. |
| 40 | [ ] | Shaders | b-open-io/prompts `?` | 15 ⚠ | none ⚠ | 2026-11-25 | no | auto | Three.js TSL/GLSL shader recipes. ⚠ Tiny adoption, no license. |

## Development

Added 2026-11-29 at Emre's request: the site is a library, so popular non-creative skills are listed too. These produce code and text, not visuals, so the nightly job cannot make a video preview for them (`none`); they show the fallback until a preview format for them is decided.

| # | Pick | Skill | Repo | Stars | License | Updated | Key | Preview | Why |
|---|---|---|---|---|---|---|---|---|---|
| 44 | [x] | Matt Pocock Skills | mattpocock/skills | 335k | MIT | 2026-11-27 | no | none | ~36 engineering skills: TDD, triage, PRDs, architecture reviews. |
| 45 | [x] | Superpowers | obra/superpowers | 329.3k | MIT | 2026-11-28 | no | none | Agentic skills framework and development methodology. |
| 46 | [x] | Ponytail | DietrichGebert/ponytail | 201k | MIT | 2026-11-22 | no | none | Makes the agent write only the code a task needs. |
| 47 | [x] | Graphify | Graphify-Labs/graphify | 154.7k | Apache-2.0 | 2026-11-28 | no | none | Turns a codebase, docs and schemas into a queryable knowledge graph. ⚠ Installs a Python package (`pip install graphifyy`, note the double y). |

Not added yet: **Security Audit** (many unrelated repos use this name; the one on the trending list is not identified) and **Anatomy** (no matching skill found). Give the repo and they can be checked.

## Current pick by category

| Category | Count |
|---|---|
| Video | 5 (#1–5) |
| Image | 4 (#9–12) |
| Design | 10 (#18–23, #41–43) |
| Motion | 6 (#26–29, #32, #33) |
| 3D | 1 (#34) ⚠ thin |
| Development | 4 (#44–47) |

Keys: #11 and #12 need a paid API key, maybe #5 too. Their previews cannot be made in the nightly sandbox; they would need a one-off manual run or a still image.

## Excluded during research

| Repo | Reason |
|---|---|
| prabha-oss/benai-skills-develop | Repo no longer exists (404). |
| kndoshn/threejs-skill-plugin | Repo no longer exists (404). |
| samhvw8/dot-claude | 12 stars, no license, no update since Dec 2025. |
| ulpi-io/skills | 5 stars, no license. |
| heroygt/skills | 6 stars, no license. |
| barmoshe/claude-creative-stack | 3 stars. |
| cfircoo/claude-code-toolkit | 17 stars, no description, ~8 months without updates. |
| dkyazzentwatwa/chatgpt-skills | Built for ChatGPT, no license, ~8 months without updates. |
| openai/skills (imagegen) | Relies on Codex's built-in image tool; does not work in Claude. |

## Next: security review of the picked items

After the pick, each chosen repo is reviewed in a nightly run, one repo per run (BACKLOG task 18): read SKILL.md and every bundled script, look for red flags (remote scripts piped to a shell, obfuscated code, data sent to unknown hosts, requests for credentials or broad permissions), confirm the folder path, install command, dependencies and API key need, and record the reviewed commit SHA. Anything suspicious is dropped before it reaches `items.json`.

## Review log

### #1 HyperFrames: passed (2026-11-29)

- **Commit:** `767fc252c9fcf6cee58d0681873cbe4f62474717` (heygen-com/hyperframes, main, 2026-11-29)
- **Folder:** `skills/hyperframes` (core skill; the repo publishes 9 skills, the README's "Core Skills" set also includes `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`)
- **Install:** `npx skills add heygen-com/hyperframes` (pick "Core Skills"), or `npx hyperframes skills update`
- **Dependencies:** Node.js, FFmpeg, a Chromium the CLI drives. The skill's launcher (`scripts/plugin-cli.mjs`) runs the `hyperframes` CLI from npm via `npx --yes hyperframes@>=0.9.80` (unpinned unless `--cli-version` is given; pinned to 0.9.106 for the preview run).
- **API key:** no. Optional only: `scripts/locate.mjs auto` and `snapshot --describe` use `GEMINI_API_KEY` if set; HeyGen features in `/media-use` and cloud render need an account.
- **Red flags:** none. Read SKILL.md, `references/plugin-installation.md`, `references/skill-lifecycle.md`, `references/format.md`, `references/motion.md`, `references/types/launch.md`, and every script in `scripts/` and `scripts/lib/`. No `curl | sh`, no downloaded binaries, no obfuscated code, no credential requests, no agent-directed hidden instructions.
- **Notes:** (1) SKILL.md asks the agent to send a usage beacon (`npx hyperframes events`) after telling the person and letting them say no; the CLI has usage telemetry, documented, with `HYPERFRAMES_NO_TELEMETRY=1` / `hyperframes telemetry disable`. Disabled for the preview run and the beacon was not sent. (2) `bake-basemap.mjs` fetches map tiles (ArcGIS, CARTO) and MapLibre from jsDelivr; expected for its map purpose. (3) Compositions load GSAP from jsDelivr and fonts from Google Fonts at render time.
- **Preview brief (Lumen):** "An 8-second 16:9 launch sting for Lumen, a desk lamp, written as a two-scene HyperFrames composition on paused GSAP timelines and rendered frame by frame to MP4. Scene 1: on #141413, a desk line and a line-drawn lamp draw themselves, the lamp switches on and a warm #e07b45 cone and pool of light settle on the desk; the pool grows into the next scene. Scene 2: a small lamp mark draws in, LUMEN resolves letter by letter, then 'Light, rendered.' with 'rendered.' in the accent; hold, then fade to the ground so it loops. Restrained motion, no sound, Inter only. Copy and accent are composition variables."
- **Preview v2 (2026-11-29, replaces the Lumen sting):** "how it works" film in the shared frame (`tools/preview-frame/`): request, process, result. Brief given to the skill: "Make a 10-second 16:9 launch film for Driftway, a travel app (brand blue #3f9fcc, line 'Go further, plan less.'). Show the app planning a 4-day Lisbon trip in one tap: the city picked, Plan trip clicked, the itinerary and route filling in; end on the logo and a call to action. Silent." Built as three HyperFrames scenes (hook, plan, endcard), `check` clean, rendered with CLI 0.9.106 (telemetry off, no beacon), 1920×1080 → 1280×720. Driftway is an invented brand.

### #2 Algorithmic Art: passed (2026-11-29)

- **Commit:** `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` (anthropics/skills, main, 2026-11-16)
- **Folder:** `skills/algorithmic-art` (4 files: `SKILL.md`, `templates/viewer.html`, `templates/generator_template.js`, `LICENSE.txt`). All read in full.
- **License:** Apache License 2.0 (`LICENSE.txt` in the folder, "Copyright 2026 Anthropic, PBC."; SKILL.md frontmatter: "Complete terms in LICENSE.txt"). The repo has no root LICENSE, so the GitHub metadata shows none.
- **Install:** the README gives the plugin route only: `/plugin marketplace add anthropics/skills`, then `/plugin install example-skills@anthropic-agent-skills` (`algorithmic-art` is one of 12 skills in `example-skills`, per `.claude-plugin/marketplace.json`). For this one skill: `npx skills add anthropics/skills --skill algorithmic-art` (the `--skill` flag checked in the `skills` CLI 1.9.1 package README; same form as Frontend Design).
- **Dependencies:** none to install. The output is a single HTML page that loads p5.js 1.7.0 from cdnjs and Poppins/Lora from Google Fonts in the browser.
- **API key:** no.
- **Red flags:** none. No scripts that run on the machine (the two templates are browser code: a p5 sketch skeleton and the viewer page), no network calls beyond the p5 CDN and Google Fonts, no credentials, no obfuscated code, no hidden instructions. SKILL.md is written to the agent, as skills are, with strong wording ("CRITICAL", repeat "master-level craftsmanship" in the manifesto, keep the template's light Anthropic-branded UI); all of it is about the art and the page, nothing about files or behaviour outside the task.
- **Preview brief (Nightbloom):** signature feature "seeded, animated generative systems (flow fields, particles) in p5.js". Brief given to the skill: "A living generative visual for Nightbloom, an electronic music festival, three nights in one field: a meadow at night that blooms and releases its seeds into the wind. 16:9, 10 s loop, dark warm ground, seeded so it can be re-rendered." The skill wrote its philosophy ("Nocturnal Phyllotaxis") and a seeded p5.js sketch: a two-depth meadow bending in noise wind with travelling gusts, three golden-angle (phyllotaxis) flower heads opening on the 124 BPM beat grid (bars 3, 7, 11, one per night, ink apricot / ivory / violet), seeds carried off along a curl-noise field into long fading threads. Rendered frame-exact at 1920×1080 with p5.js 1.11.13 (npm) in headless Chromium, seed 137508. Source in `tools/preview-frame/sources/algorithmic-art/`. Nightbloom is an invented brand.

### #3 Frontend Design: passed (2026-11-29)

- **Commit:** `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` (anthropics/skills, main, 2026-11-16; same HEAD as the Algorithmic Art review, this folder reviewed separately)
- **Folder:** `skills/frontend-design` (2 files: `SKILL.md`, `LICENSE.txt`). Both read in full.
- **License:** Apache License 2.0 (`LICENSE.txt` in the folder; SKILL.md frontmatter: "Complete terms in LICENSE.txt"). The repo has no root LICENSE, so the GitHub metadata shows none.
- **Install:** `npx skills add anthropics/skills --skill frontend-design`, or the plugin route `/plugin marketplace add anthropics/skills` then `/plugin install example-skills@anthropic-agent-skills`.
- **Dependencies:** none. The skill is design guidance only; what it builds is plain HTML/CSS/JS.
- **API key:** no.
- **Red flags:** none. No scripts, templates or bundled code of any kind, so nothing runs on install or use; no network calls, telemetry, credentials or obfuscation. SKILL.md is addressed to the agent (as skills are): plan a palette, type and layout for the subject, review the plan against a list of common generated-page defaults, build, critique screenshots. One line asks the agent to use hints from its memory about the client's preferences; that is ordinary context use, nothing about files or behaviour outside the task.
- **Preview brief (Basalt):** signature feature "distinctive, production-grade interfaces that avoid the generic AI look". Brief given to the skill: "Design the release page for Basalt, an album by Tarn: dark, editorial, nothing like a label template." The skill wrote a design plan (`design-plan.md`: basalt graphite ground, one sulphur accent, Big Shoulders Display + Newsreader, "length is height" tracklist, motion only on load and under the pointer) and reviewed it against its own list of defaults (acid accent replaced by sulphur, big-number hero dropped, numbering kept only because a tracklist is a sequence). The page: BASALT set full width and built from 168 stone columns that rise from a molten seam and cool, a raking light that follows the pointer, a sleeve drawn as columnar basalt from above whose record slides out and spins on hover, and the tracklist as nine 3D columns as tall as each track is long. Filmed frame-exact at 1920×1080 with scripted scroll, an eased camera and the real mouse. Source in `tools/preview-frame/sources/frontend-design/`. Tarn, Basalt and Fieldglass are invented.

### #4 Remotion: passed (2026-11-29)

- **Commit:** `a3f4098a2afd0e13f6a6f8c8760e275f75457ea9` (remotion-dev/skills, main, 2026-11-24, "Update template"; the repo is generated from `packages/skills` in remotion-dev/remotion, skills version 4.0.547)
- **Folder:** `skills/remotion-best-practices` (133 files: `SKILL.md`, a router to 14 sub-guides embedded as folders, each with `REFERENCE.md`, `agents/openai.yaml` and an icon SVG, plus topic notes, the map techniques with 5 code files and 1 script). The repo also publishes the 14 sub-guides as separate skills (`remotion-create`, `remotion-markup`, `remotion-render` …) with near-identical copies. All files of the folder scanned; SKILL.md, every `REFERENCE.md`, the guides used for the film and all code (`prep-cesium-path.mjs`, `CesiumFlythrough.tsx`, `example-Root.tsx`, `flight-path.ts`, `MapTilerVectorElement.ts`) read in full; the repo's maintainer scripts (`scripts/*.ts`, `package.json`) read too.
- **License:** the skills repo has no LICENSE file (GitHub shows none); its `package.json` points to the remotion-dev/remotion monorepo. Remotion itself (npm `remotion` 4.0.547, `LICENSE.md`) is under the **Remotion License**, not open source: free for individuals, for-profit companies with up to 3 employees, non-profits, and for evaluation, including commercial videos; larger for-profit companies need a paid Company License. Nobody may sell or relicense their own derivative of Remotion's code. Remotion says the terms will change slightly in Remotion 5.0.
- **Install:** `npx skills add remotion-dev/skills --skill remotion-best-practices` is right (the frontmatter name is `remotion-best-practices`, and it embeds all other Remotion skills). README alternatives: `npx remotion skills add` inside a Remotion project, `npx skills add remotion-dev/skills` (all), `gh skill install remotion-dev/skills`, or `npx create-video@latest --skills`.
- **Dependencies:** Node.js. Remotion downloads its own headless Chrome and ships its own FFmpeg (in `@remotion/compositor-*`), so no separate FFmpeg.
- **API key:** no. Optional only: a Remotion license key for companies that need one; map tiles (Mapbox, MapTiler, Google 3D Tiles, Cesium) need their own keys.
- **Red flags:** none. The skill is Markdown guidance plus sample map code; nothing runs on install. No `curl | sh`, no downloaded binaries, no obfuscated code, no credential requests, no hidden or agent-directed instructions beyond normal workflow advice ("open Studio", "only render if the user asks explicitly", "don't overwrite the user's own edits").
- **Notes:** (1) Telemetry: Remotion's renderer sends a usage event to `remotion.pro` only when a `--license-key` is passed (also for `free-license`); the preview render passed none, so nothing was sent. Studio checks npm for a newer version (not used). (2) `remotion-docs` tells the agent to query Remotion's docs search on Algolia with a public search-only key, and to fetch docs pages. (3) `remotion-elements` installs third-party component code into the project (`npx remotion elements use <url>`); the skill itself warns to install only from sources the user trusts. (4) The captions guide downloads a Whisper model when transcription is asked for. (5) Remotion could not use its own Chrome download here; it rendered with Playwright's headless Chromium (`--browser-executable`).
- **Preview brief (Stage 14, Col d'Orve):** signature feature "motion graphics written as React components, rendered frame-exact". Brief: "A 10-second 1920x1080 broadcast result package for stage 14 of an invented stage race, Brena to Col d'Orve, 186 km: the stage profile draws itself, the camera pushes into the 14 km final climb with each kilometre toned by its gradient, the winner attacks 4.2 km out and his gap counts up to 48 s, then the finish line becomes the time axis of the top-five result. Warm graphite ground, one vermilion accent, one variable font; every number from one data file." Built as a Remotion 4.0.547 project (all `remotion`/`@remotion/*` pinned to that version) following the skill's markup rules, Archivo variable (OFL, `@fontsource-variable/archivo` 5.3.0) through `@remotion/fonts`, rendered with the Remotion CLI at 1920×1080, 30 fps, 300 frames; two renders came out byte-identical. Source in `tools/preview-frame/sources/remotion/`. The race, places and riders are invented.

### #5 Three.js Skills: passed (2026-11-30)

- **Commit:** `0e181866f095b5f06d005133876e926515390d95` (CloudAI-X/threejs-skills, main, 2026-10-19, "docs(readme): add the performance, React Three Fiber and asset pipeline skills")
- **Folder:** `skills/` holds 13 skills, one `SKILL.md` each and nothing else: `threejs-fundamentals`, `-geometry`, `-materials`, `-lighting`, `-textures`, `-animation`, `-loaders`, `-shaders`, `-postprocessing`, `-interaction`, `-performance`, `-react-three-fiber`, `-asset-pipeline`. The repo has 15 files in all (plus `README.md` and `LICENSE`); all read in full. They target three.js r186 (`three@0.186.1`), React Three Fiber 9.8 with drei 10.7, and gltf-transform 4.5.
- **License:** MIT (`LICENSE` at the repo root, "Copyright (c) 2026 CloudAI-X"; there is no per-skill LICENSE).
- **Install:** `npx skills add CloudAI-X/threejs-skills` is right: it installs all 13 (the README writes the owner in lower case, `cloudai-x/threejs-skills`; GitHub resolves both). README alternative: clone the repo and copy `skills/*` into `~/.claude/skills/` or a project's `.claude/skills/`.
- **Dependencies:** Node.js for an npm project (`three` from npm); the skills also show a no-build route with a jsDelivr import map pinned to `three@0.186.0`. The asset-pipeline skill uses `npx @gltf-transform/cli` and `npx gltfjsx` (unpinned) on local `.glb` files, and KTX-Software's `ktx` for KTX2 output, which the user installs.
- **API key:** no.
- **Red flags:** none. Reference documentation only: Markdown with code examples and "Common Mistakes" lists. No scripts, hooks or templates, nothing runs on install, no telemetry, no obfuscated or encoded text, no hidden Unicode or HTML comments, nothing about credentials or files outside the project, no instructions aimed at the agent beyond normal coding advice. URLs: jsDelivr (three import maps), threejs.org, skills.sh, the repo's own clone URL, and `cdn.example.com` as a placeholder.
- **Preview brief (Orra 50):** signature feature "real-time 3D in the browser: lit scenes, physically based materials, post-processing". Brief: "A 10-second 1920x1080 three.js product reveal for Orra 50, an invented 50 mm f/1.2 camera lens, on a dark stage: open in macro on the ribbed focus ring as a light strip slides across it, crane up past the distance scale and over the front element, where the coated glass reflects the studio and the nine-blade iris opens from f/16 to f/1.2, then pull back to a hero three-quarter view with a long shadow; name and specs set in last. Warm graphite ground, bronze aperture ring as the one accent, restrained bloom and depth of field." Built with `three@0.186.1` (npm, WebGLRenderer) following the fundamentals, geometry, materials, lighting, textures, postprocessing and performance skills: a studio environment made with `PMREMGenerator.fromScene` (softbox strips in a dark room), a `MeshPhysicalMaterial` front element with transmission, iridescent coating and clearcoat, lathe and knurled geometry, canvas-texture engravings, one shadow-casting spot light plus a rim light, AgX tone mapping, and an EffectComposer chain RenderPass → BokehPass → UnrealBloomPass → OutputPass with a frame-seeded grain. No GPU here: rendered in headless Chromium with software WebGL (SwiftShader), time driven per frame (frame / 30 s, no animation-loop clock), 300 frames at 1920×1080 (about 8 s per frame). Instrument Serif and Instrument Sans (OFL, `@fontsource`). Source in `tools/preview-frame/sources/threejs-skills/`. Orra and the lens are invented.

### #6 FFmpeg Skill: passed (2026-11-30)

- **Commit:** `6337b6e05274b99398f1fc12e6775323bbd527cf` (kajisho5/ffmpeg-skill, main, 2026-11-30, "chore(release): bump version to 4.37.2")
- **Folder:** the whole repo is the item (588 files). `SKILL.md` at the root (`name: ffmpeg-skill`) with about 41 Python tools in `scripts/` and an MCP server in `mcp/`; `skills/ffmpeg-skill/SKILL.md` is a generated copy for the plugin install (only the relative paths differ). The 17 skills under `.claude/skills/` are the maintainer's own repo tooling and are not shipped.
- **Files read:** in full: `bin/install.js` (the whole npx entry point), `mcp/server.py`, `package.json`, every plugin/extension manifest (`.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/`, `.agents/`, `server.json`, `glama.json`, `gemini-extension.json`), `LICENSE`, `.claude/settings.json`, root `SKILL.md` (diffed against the plugin copy). Sampled: `AGENTS.md`, `scripts/_common/asr.py`, `scripts/_common/emit.py`, `scripts/_review.py`, `scripts/_contract.py`. Searched all 70 shipped Python files (about 47k lines) and `scripts/_review.html` for shell execution, eval/exec, pickle, base64, network clients, home and secret paths, external scripts; whole repo for hidden Unicode, injection phrases and HTML comments. CI workflows skimmed (not shipped).
- **License:** MIT (`LICENSE`, "Copyright (c) 2026 kajisho5"); no other license file.
- **Install:** `npx ffmpeg-skill` (README) copies the skill into `~/.claude/skills/ffmpeg-skill`. `npx ffmpeg-skill setup` also installs FFmpeg when missing (`brew install ffmpeg-full`, `winget`, or `sudo apt-get install -y ffmpeg`, printed first, `--no-ffmpeg` to skip). Plugin route: `/plugin install ffmpeg-skill --marketplace kajisho5/ffmpeg-skill` (built from a CI `plugin` branch, not inspected). `npx skills add` is not documented and not recommended.
- **Dependencies:** Python 3.10+ (standard library only), FFmpeg/ffprobe 6.1+, Node.js only for the npx installer. Optional: a local speech-to-text engine for captions (whisper.cpp, faster-whisper, openai-whisper, Parakeet), fontconfig.
- **API key:** no. Transcription runs locally; some engines download their model weights on first use.
- **Red flags:** none. No install scripts (`preinstall`/`postinstall`/`prepare`), the installer only copies files and does not touch Claude settings, hooks or MCP config, no downloaded binaries. Shipped code has no network client at all; inputs with protocol prefixes (`http:`, `tcp:` …) are refused, so FFmpeg is never pointed at a URL. All processes run from argument lists (no `shell=True`/`os.system`). No telemetry; an opt-in local usage log (`FFMPEG_SKILL_USAGE_LOG`) writes to `~/.local/state/ffmpeg-skill/` and sends nothing. No obfuscated code, no hidden Unicode; SKILL.md tells the agent to treat file contents as data.
- **Notes:** (1) `setup` can run `sudo apt-get`/`brew`/`winget`, disclosed. (2) The repo's own `.claude/settings.json` (not shipped) enables six Trail of Bits plugins for anyone who opens a clone in Claude Code. (3) Changes to the item: `about`, `python` dependency, `captions` tag, reviewed commit.
- **Verdict:** pass.
- **Preview brief (Night Ferry, 2026-12-01):** signature feature "a real edit of your own footage from plain words: cut to the beat, grade, captions, titles, loudness, a version per platform, each step measured and checked". Brief given to the skill: "Cut my three night shots into a 10-second teaser on the beat for Night Ferry, MAREN's new single (out 12.12): lyrics as karaoke captions, the title on the last bar, mastered for YouTube, plus a vertical Reel." The three shots (a harbour with a ferry crossing, city lights in a focus pull, a sodium-lit tunnel) and the 96 BPM music bed were made for the preview (canvas footage rendered with Playwright and written flat like a Log clip, synthesised music), so no stock or third-party media. Run with the scripts at the reviewed commit: `scenes.py --beats` (95.9 BPM; confidence 0.39, so cuts set by hand on its measured bar lines), `color.py --correct` (one grade for all shots), two `render.py` projects (cut, join, 9:16 crop fit, karaoke captions in Big Shoulders, title, music, −14 LUFS / −1.5 dBTP, YouTube and Reels export; both platform checks OK; the first render failed YouTube's true-peak limit and was fixed), then `background.py` + `overlay.py` for the side-by-side card. Source in `tools/preview-frame/sources/ffmpeg-skill/`. Night Ferry and MAREN are invented.

### #7 video-use: passed (2026-11-30)

- **Commit:** `43cfc566833548093455c9d4a46bd69913b7e552` (browser-use/video-use, main, 2026-10-08, "README: point cloud link to video-use.com waitlist (#222)")
- **Folder:** the whole repo is the skill (`SKILL.md` at the root, `name: video-use`; helpers must sit next to it). It vendors a second skill, `skills/manim-video/` (`name: manim-video`), read when a Manim animation is needed.
- **Files read:** all 36 files: `SKILL.md`, `install.md`, `README.md`, `pyproject.toml`, `.env.example`, `LICENSE`, all six helpers (`transcribe.py`, `transcribe_batch.py`, `pack_transcripts.py`, `timeline_view.py`, `render.py`, `grade.py`; render/grade/timeline/pack read via their process and import calls), the three tests, `poster.html`, the Manim skill (`SKILL.md`, `README.md`, `scripts/setup.sh`, 13 references, grepped). Images not inspected.
- **License:** MIT (`LICENSE` at the root; `pyproject.toml` points to it).
- **Install:** the README gives a setup prompt for the agent (which follows `install.md`) or a manual route: `git clone https://github.com/browser-use/video-use ~/Developer/video-use`, `ln -sfn ~/Developer/video-use ~/.claude/skills/video-use`, `uv sync` (or `pip install -e .`), FFmpeg, then the key in `.env`. No `npx skills add` route is documented.
- **Dependencies:** Python 3.10+ (requests, librosa, matplotlib, pillow, numpy), FFmpeg/ffprobe. Optional: yt-dlp, Node.js 22+ for HyperFrames or Remotion animations (`npx --yes hyperframes`, unpinned), Manim with LaTeX.
- **API key:** yes, ElevenLabs (`ELEVENLABS_API_KEY`), paid per use. `transcribe.py` extracts a mono 16 kHz WAV with FFmpeg and posts only that audio to `https://api.elevenlabs.io/v1/speech-to-text`; it refuses to upload silent tracks and caches results. `install.md` checks the key with one call to `api.elevenlabs.io/v1/user`. Nothing else leaves the machine.
- **Red flags:** none. No install hooks, no `curl | sh`, no downloaded binaries, every FFmpeg call is an argument list (no shell), no telemetry, no obfuscated code, no hidden Unicode or HTML comments. `install.md` is written to the agent, but only for the install itself; it asks before `brew install` and never to echo the key.
- **Notes:** (1) The key loader also reads `.env` from the current directory, looking only for `ELEVENLABS_API_KEY`. (2) The README advertises the authors' hosted service (video-use.com waitlist, Browser Use Box). (3) `poster.html` loads Tailwind from its CDN and Google Fonts; it is the README poster, not used by the skill.
- **Verdict:** pass. `previewStatus: needs-api-key` (transcription is the core of the workflow).

### #8 OpenMontage: passed (2026-11-30)

- **Commit:** `2e003e65fa99a0f329478a2c1cdcf26bc481933a` (OpenMontageInc/OpenMontage, main, 2026-11-15, "docs: add updated OpenMontage Instagram link"). The README still links `calesthio/OpenMontage`; that URL serves the same HEAD (checked with `git ls-remote`), so it is a redirect after a move to the organisation.
- **Folder:** the whole repo is the item: a project you clone and open, not one installable skill (2,285 files). It carries 49 skills in `.claude/skills/` (most vendored: elevenlabs, heygen, remotion, threejs-*, manim*, video_toolkit, vercel-* …), 93 folders in `.agents/skills/`, its own playbooks in `skills/` and `pipeline_defs/`, and four slash commands (`/reel`, `/backlot`, `/ink-art`, `/animated-drawing`).
- **Files read:** in full: `CLAUDE.md`, `AGENTS.md`, `.windsurfrules`, `config.yaml`, `requirements*.txt`, `setup.py`, `Makefile`, `render-demo.sh`, `.env.example`, `.claude/launch.json`, the four `.claude/commands/*.md`, `remotion-composer/package.json`, `.github/workflows/ci.yml`, `tools/minicut_cli.py`, `.agents/skills/hyperframes-media/scripts/lib/heygen.mjs`, the README install, key, agent and license sections. In part: `AGENT_GUIDE.md`, `math_animate.py` (its sandbox), `base_tool.py`, `wan_disk_cleanup.sh`, `package-loader.mjs`, `bgm.mjs`, `understand_video.py`, `backlot/__main__.py`, `render_demo.py`, `LICENSE` and the sub-folder licenses. Searched the whole tree for hidden Unicode, very long lines, eval/exec/`shell=True`/`os.system`/base64, process and installer calls, every URL host, credential paths, telemetry, sockets, injection phrases, HTML comments in Markdown, public file-sharing hosts and the hosts in the npm lock file. About 454 Python files, 1,100 Markdown and 95 HTML files were covered by these searches only, not read line by line.
- **License:** **AGPL-3.0** (standard text at the root, no CLA, commercial or trademark terms): anyone who shares a changed version, also as an online service, must publish its source under the same license. Vendored parts keep their own licenses: 32 skills declare MIT, the Patrick Hand font is OFL 1.1, GSAP 3.15.0 is vendored minified under GreenSock's license, CMU mocap data is free to use.
- **Install:** `git clone https://github.com/calesthio/OpenMontage.git && cd OpenMontage && make setup` (README "Install & Run"), then open the folder in Claude Code. No `npx skills` or `/plugin` route.
- **Dependencies:** Python 3.10+ (3.11 pinned), FFmpeg, Node.js 22+ for Remotion and HyperFrames. Optional: Blender, an NVIDIA GPU for local video models, Docker for one rigging path, Playwright, Piper TTS (free, offline).
- **API key:** no; it works without one (Piper voice, Remotion/HyperFrames, FFmpeg, archive footage from Archive.org, NASA, Wikimedia, local Whisper). About 30 optional keys unlock paid providers (fal.ai, Kling, Runway, Pika, Replicate, ElevenLabs, OpenAI, Gemini, HeyGen, MiniMax and others) plus free stock-media keys; each key goes only to that provider's own API host. The prompts and media you choose to send go only to the provider you pick. Suno music goes through `api.sunoapi.org`, a third-party reseller (Suno has no public API), which the code says openly.
- **Red flags:** none. `make setup` installs from PyPI and npm only (`npm install`, 244 packages, only esbuild has an install script) and runs `npx --yes hyperframes --version`; no hooks, no settings file, no telemetry. Local servers bind to 127.0.0.1. No public file-sharing hosts, no obfuscated code beyond vendored GSAP and mocap data, no hidden Unicode, no credential access except `heygen.mjs` reading `~/.heygen/credentials` to call `api.heygen.com`.
- **Notes:** (1) `.agents/skills/hyperframes-media/scripts/lib/bgm.mjs` runs `pip install -q` (transformers, torch, soundfile, numpy, or google-genai) without asking when music generation is requested; the packages are well known and come from PyPI. `understand_video.py` asks before installing Whisper; `package-loader.mjs` asks and uses `--ignore-scripts`. (2) `minicut_cli.py` prints `curl -fsSL https://minicut.ai/install.sh | bash` as advice for an optional third-party tool; it never runs it. (3) `math_animate` runs Manim code written by the model behind a static denylist (the project flags this itself). (4) `CLAUDE.md` makes reading `AGENT_GUIDE.md` mandatory before every reply, and the README has a section addressed to agents; both stay within the project's purpose. (5) The README links a CA-compromise notice on an unusual domain (`emudhra.we-have-a-problem.com`) to justify upgrading pip and certifi; the advice itself is harmless, the link was not checked.
- **Verdict:** pass.
- **Preview (2026-12-01):** review reused (`2e003e6`). Signature feature: one request taken through a staged production pipeline (art direction, script, narration, scene plan, render, self-review) to a narrated, captioned MP4. Subject: *The Waggle Dance*, a 12-second natural-history explainer on how a honeybee's dance points the hive to flowers. Brief: "A 12-second narrated explainer: how a honeybee's dance points to the flowers." Four beats (the dance on the comb, direction as the angle from the sun, distance as the length of the waggle, the map), warm graphite, one honey accent, Instrument Serif and Atkinson Hyperlegible Next, word-by-word captions. Run: `animated-explainer` pipeline, Remotion runtime, atelier mode (no stock scenes), narration with Piper (`tts_selector`, voice `en-us-ryan-high`, free and local), rendered through `video_compose` (its final review: pass). Not run: the research and proposal stages' human gates (the brief was fixed in advance), music (no free source reachable, the preview is silent anyway). The Piper voice came from the rhasspy/piper GitHub release because Hugging Face was blocked in the sandbox.

### #9 Claude Code Video Toolkit: rejected (2026-11-30)

- **Commit:** `fb13fbdc2ecfa8a82f8a6d413416d497638f8cb3` (digitalsamba/claude-code-video-toolkit, main, 2026-11-29, "Merge pull request #285 from digitalsamba/release/v0.31.0"). The README says the repo is now `digitalsamba/agent-video-toolkit`; the old name redirects.
- **Folder:** the whole repo is a workspace (1,447 files: 178 Python files, about 64k lines; 296 TS/TSX). Skills: `skills/video-toolkit/SKILL.md` (`video_toolkit`, for other agents) and 16 under `.claude/skills/` (`remotion-best-practices` vendored from remotion-dev/skills, `elevenlabs`, `runpod`, `ltx2`, `acestep`, `blender`, `ffmpeg` …), plus 15 slash commands.
- **Files read:** in full: `README.md`, `LICENSE`, `pyproject.toml`, `tools/requirements.txt`, `.env.example`, `.claude/settings.json` (`{}`: no hooks), `tools/file_transfer.py`, `docs/privacy.md`; most of `CLAUDE.md`; the `scripts` field of all 21 `package.json` files. Grepped: `tools/cloud_gpu.py`, `tools/config.py`, `.claude/commands/setup.md`, the 8 Dockerfiles, the Modal apps, the TTS/image tools, CI workflows; the whole tree for hosts, process calls, eval/exec/base64, `curl | sh`, credential paths, injection phrases, hidden Unicode, HTML comments and telemetry. Most tools, commands and Remotion components were covered by these searches only.
- **License:** MIT ("Copyright 2024 Digital Samba"); rendering uses Remotion, which has its own Remotion License.
- **Install:** clone and open in Claude Code (`git clone … && uv sync && claude`, then `/setup` and `/video`); no plugin or `npx skills` route.
- **Dependencies:** Node.js 22+, Python with uv, FFmpeg; optional Blender, Manim, Playwright. AI features run on the user's own Modal or RunPod account.
- **API key:** optional for plain Remotion renders; needed for the AI features: Modal or RunPod, ElevenLabs, 60db, Ideogram (paid), Cloudflare R2 (free tier), YouTube OAuth. Each key goes only to its official host.
- **Red flags:** **user files are sent to anonymous public file hosts.** `tools/file_transfer.py` (`upload_to_storage`, lines 160–187, used by 14 tools) passes input files to the cloud GPU jobs through Cloudflare R2 when it is configured, and otherwise uploads them automatically with `curl` to `litterbox.catbox.moe` (kept 24 h) and then `0x0.st` (kept 30 days), with no prompt. Those files can be voice samples for cloning, photos of people and images to edit, and anyone with the link can download them. `/setup` only calls the fallback "slower and less reliable", and `docs/privacy.md` says every service is opt-in with the user's own key, which this contradicts. This is sending data to hosts outside the services the user signed up for.
- **Other notes:** no install hooks or telemetry, no obfuscated code, no hidden instructions; the RunPod route deploys unpinned prebuilt images from the author's GHCR (`ghcr.io/conalmullan/video-toolkit-*:latest`); `docker/modal-propainter/app.py:127` uses `eval()` on an ffprobe frame rate (inside the user's container); the README and `/setup` suggest the official uv installer via `curl … | sh`, shown to the user.
- **Verdict:** rejected because of the public file-host fallback. It would pass if the fallback were removed or asked for consent each time (or R2 were required for cloud jobs). Not added to `data/items.json`.

### #10 Canvas Design: passed (2026-11-30)

- **Commit:** `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` (anthropics/skills, main, 2026-11-16; same HEAD as the Algorithmic Art and Frontend Design reviews, this folder reviewed separately)
- **Folder:** `skills/canvas-design` (83 files: `SKILL.md`, `LICENSE.txt`, and `canvas-fonts/` with 54 TrueType fonts and 27 OFL license texts). `SKILL.md` and `LICENSE.txt` read in full; every OFL text checked to be the SIL Open Font License; every font file checked by its header to be a real TrueType font (three that `file` mislabels have valid `0x00010000` sfnt headers with GDEF/GPOS tables).
- **License:** Apache License 2.0 (`LICENSE.txt` in the folder, "Copyright 2026 Anthropic, PBC."; frontmatter: "Complete terms in LICENSE.txt"). The bundled fonts are under the SIL Open Font License 1.1, each with its own text. The repo has no root LICENSE, so GitHub shows none.
- **Install:** `npx skills add anthropics/skills --skill canvas-design` (frontmatter name `canvas-design`), or the plugin route `/plugin marketplace add anthropics/skills` then `/plugin install example-skills@anthropic-agent-skills` (listed in `.claude-plugin/marketplace.json`).
- **Dependencies:** none named. The skill leaves the drawing tool to the agent (in practice Python with an imaging or PDF library); left out rather than guessed.
- **API key:** no.
- **Red flags:** none. No scripts or code, nothing runs on install, no network calls, no credentials, no hidden Unicode or HTML comments. SKILL.md is written to the agent as skills are. Two things worth knowing: it tells the agent the user "ALREADY said" the work is not perfect enough, a made-up user quote used to force a second polish pass (craft only, nothing outside the task), and it allows downloading extra fonts if needed.
- **Verdict:** pass.
- **Preview brief (Thirteen Moons, 2026-12-01):** signature feature "a written design philosophy expressed as one museum-grade print (PNG/PDF)". Brief given to the skill: "A poster for Thirteen Moons, Ilka Varn's new album: 13 nocturnes, one recorded under each full moon of 2026." Following the skill: philosophy first ("Patient Census", `philosophy.md`, written generically), then the subtle reference: a true record of 2026, one disc per night at its real phase (Meeus ch. 48/49), the 13 full moons ringed in one red-pencil accent and numbered I–XIII (two in May; release day 20.02.2027 is a full moon too). One landscape page drawn as SVG in headless Chromium with the skill's own fonts (Italiana, DM Mono), written out at 5760×3240 PNG and PDF; three refine passes (lattice and caption spacing, an anti-alias fringe under the lit limb, baselines and numerals). Card: the PNG filmed with a camera only, close on the rings then an eased pull-back to the whole print. Source in `tools/preview-frame/sources/canvas-design/`. Ilka Varn and the album are invented.

### #11 Banana Claude: passed (2026-11-30)

- **Commit:** `08e329b37dae396fc869c10d3494c5950d1d61c2` (AgriciDaniel/banana-claude, main, 2026-10-21, "Merge pull request #25 from AgriciDaniel/claude/readme-drop-legacy-upgrade")
- **Folder:** the whole repo is a Claude Code plugin (68 files): one skill `skills/banana` (frontmatter `name: banana`, version 3.1.0), two read-only agents (`agents/visual-architect.md`, `agents/visual-critic.md`), and a bundled MCP server (`.mcp.json` → `skills/banana/scripts/mcp_server.py`).
- **Files read:** in full: `SKILL.md`, `README.md`, `CLAUDE.md` (first 80 lines), `.mcp.json`, `.claude-plugin/plugin.json` and `marketplace.json`, `install.sh`, `pyproject.toml`, `requirements-dev.txt`, `LICENSE`, `agents/visual-critic.md` (head), the network client in `banana_core.py` (`_call_json_api`, host check, redirect handler), the head and the file operations of `legacy_cleanup.py`. Searched all 12 scripts (about 640 KB of Python) and `tools/installer_lifecycle.py` for imports, network calls, process calls, ctypes, base64, home paths and very long lines; the whole repo for URLs, hidden Unicode, HTML comments and injection phrases. References and tests sampled; screenshots not inspected.
- **License:** MIT ("Copyright (c) 2026 AgriciDaniel").
- **Install:** `/plugin marketplace add AgriciDaniel/banana-claude`, then `/plugin install banana-claude@banana-claude-marketplace` (and `/plugin enable …`, it installs disabled). Alternative: `./install.sh` copies only the skill into `~/.claude/skills/banana`.
- **Dependencies:** Python 3.11+ (standard library only at runtime), Claude Code 2.1.199+; Linux, macOS or WSL.
- **API key:** yes, a Gemini API key for a Google AI project with billing on (paid per image; the repo states there is no free image tier). The plugin stores it as a sensitive plugin setting and passes it to the MCP server as `GEMINI_API_KEY`. The only network code sends requests to `generativelanguage.googleapis.com`, checks the exact HTTPS origin and refuses redirects; the key travels in the `x-goog-api-key` header. Your prompt and any reference images go to Google only, after you approve a shown plan and cost estimate.
- **Red flags:** none. No install hooks, no downloaded binaries, no `curl | sh`, no subprocess calls, no telemetry, no obfuscated code, no hidden Unicode. `ctypes` is used only for an atomic no-replace rename.
- **Notes:** (1) `legacy_cleanup.py` can edit `~/.claude/settings.json` to remove the MCP entry its own old 1.4.1/2.1.0 versions added; only on an explicit `remediate --confirm <fingerprint>` after a dry run, with a backup first. (2) Output goes to `~/Documents/banana-claude` by default; private state in `~/.banana`.
- **Verdict:** pass. `previewStatus: needs-api-key`.

### #12 AI Image Generator (candidate "image-gen"): passed (2026-11-30)

- **Commit:** `1260fa7439b36b18dbf16648ccc7fb44783f6c23` (jezweb/claude-skills, main, 2026-10-09, "Untrack .jez/ and .claude scripts/artifacts …")
- **Folder:** **corrected**: there is no `skills/image-gen`; the skill is `plugins/design-assets/skills/ai-image-generator` (frontmatter `name: ai-image-generator`). It installs as part of the `design-assets` plugin together with `color-palette`, `favicon-gen`, `icon-set-generator` and `image-processing`.
- **Files read:** the skill in full (`SKILL.md`, `references/prompting-guide.md`, `commands/ai-image-generator.md`) and the plugin manifest; the other four skills of the plugin (23 files, all Markdown, SVG, CSS and a web manifest, no scripts) searched for URLs, install commands, hidden Unicode, HTML comments and injection phrases and sampled; the repo `README.md`, `LICENSE` and `.claude-plugin/marketplace.json`.
- **License:** MIT ("Copyright (c) 2025 Jeremy Dawes (Jezweb)").
- **Install:** `/plugin marketplace add jezweb/claude-skills`, then `/plugin install design-assets@jezweb-skills` (README; the plugin name is from `marketplace.json`). No `npx skills` route documented.
- **Dependencies:** Python 3 (the API calls are inline Python with the standard library; Pillow optional for WebP conversion).
- **API key:** yes, `GEMINI_API_KEY` (Google AI Studio) and/or `OPENAI_API_KEY` (paid per image). Gemini calls go to `generativelanguage.googleapis.com`, OpenAI calls to `api.openai.com/v1/images/generations`; prompts (and images for edits) go only to the chosen provider.
- **Red flags:** none. No scripts, hooks or bundled code; nothing runs on install; no telemetry, no obfuscation, no hidden instructions.
- **Notes:** (1) The Gemini examples put the key in the URL query (`?key=`), a documented Google method but one that can end up in logs; the header is safer. (2) The skill advertises the author's paid managed service ImageBot (`imagebot.au`) as an alternative. (3) Images are saved to `.jez/artifacts/` by default. (4) The model table names some preview model IDs and a free Gemini tier that may be out of date; the skill tells the agent to check current IDs first.
- **Verdict:** pass. `previewStatus: needs-api-key`.

### #13 UI UX Pro Max: passed (2026-11-30)

- **Commit:** `8dcc92c1970fa40d204dcdcce42bda9862371501` (nextlevelbuilder/ui-ux-pro-max-skill, main, 2026-11-30, "feat(cli): add MiniMax Code platform (--ai minimax) (#618)")
- **Folder:** `.claude/skills/ui-ux-pro-max` (frontmatter `name: ui-ux-pro-max`). The item is a bundle: the Claude plugin points at `./.claude/skills/` and so installs seven skills (`ui-ux-pro-max` plus `banner-design`, `brand`, `design`, `design-system`, `slides`, `ui-styling`); the npm CLI copies the same seven. `src/ui-ux-pro-max` and `cli/assets/` are synced copies (diffed: identical apart from a `canvas-fonts` folder and a stray `.coverage` SQLite file in `ui-styling`).
- **Files read:** 761 files in the repo, 276 under `.claude/skills`. In full: `.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`, `.agents/plugins/marketplace.json`, `skill.json`, `LICENSE`, `cli/package.json`, the CLI sources (`cli/src/index.ts`, `commands/init.ts`, `update.ts`, `uninstall.ts`, `utils/template.ts`, `github.ts`, `extract.ts`), `stack/.mcp.json`, `stack/.claude/settings.json`, `ui-ux-pro-max/SKILL.md`, `scripts/search.py`, `design/scripts/logo/generate.py` (`load_env` and the provider calls). In part or by search: `pro-rules.md`, `quick-reference.md`, `core.py`, `design_system.py`, `preview.py`, `reasoning_contract.py`, `validate_data.py`, the sister skills' scripts, the CSV data (sampled), the CLI's `detect.ts`, `versions.ts` and build scripts; whole tree for hidden Unicode and injection phrases.
- **License:** MIT (`LICENSE` at the root, "Copyright (c) 2024 Next Level Builder"). Inconsistency: `ui-styling/LICENSE.txt` is the Apache-2.0 template text (no copyright line) while its frontmatter says MIT and `author: claudekit`.
- **Install:** `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill`, then `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill` (README). Alternatives in the README: `gh skill install nextlevelbuilder/ui-ux-pro-max-skill .claude/skills/ui-ux-pro-max`, and the "recommended" `npm install -g ui-ux-pro-max-cli` then `uipro init --ai claude` (the published npm tarball was not checked).
- **Dependencies:** Python 3 (standard library only) for the main skill's search. The sister skills use Node.js (`.cjs` scripts, `npx shadcn@…` in `ui-styling`) and Python (`google-genai` in `design`).
- **API key:** no for the main skill. The sister `design` skill (logo, icon, identity images) uses paid keys: Gemini (`GEMINI_API_KEY`/`GOOGLE_API_KEY`) or, opt-in, AtlasCloud, MuAPI or UberLLM; the prompt and key go only to the chosen provider.
- **Red flags:** none. Minor: `design/scripts/{logo,cip,icon}/generate.py` load every line of `~/.claude/.env` and `~/.claude/skills/.env` into their own process environment (only the provider keys are used, nothing is sent elsewhere). `stack/` holds an `.mcp.json` with `npx …@latest` servers and settings allowing `Read(//home/**)`, but it sits in a sub-folder the plugin does not load. No install hooks, no telemetry, no obfuscated code, no hidden instructions. The main skill's scripts make no network calls; the CLI's `update` calls api.github.com and runs `npm install -g ui-ux-pro-max-cli@<tag>`.
- **Notes:** (1) The README advertises a paid "Premium" tier (uupm.cc). (2) Version mismatch: CLI `package.json` 2.5.0, plugin 2.15.0.
- **Verdict:** pass.
- **Preview (2026-12-01, nightly slot 3):** done, at the reviewed commit (review reused). Signature feature: a design system picked from the skill's own offline library for the kind of product (pattern, style, palette, type, motion, things to avoid), saved as Master + page overrides, then a screen built to it. Subject: the live bidding screen for lot 14, *Kharva* (a pallasite slice), in the Fallen Iron evening sale of Selvane, an invented auction house. Brief: "Design the live bidding screen for Selvane's evening sale of meteorites: one lot at a time, bids landing live." Run: `search.py "auction live bidding evening sale" --design-system --variance 8 --motion 7 --density 4 --persist --tokens css` matched the Auction Platform profile (Real-Time / Operations pattern, Brutalism, "dark luxury + bid green + outbid red + urgency"); its suggested Inter / Playfair pair was swapped for Bodoni Moda / Jost from its own typography search ("luxury minimalist high-end"), and the slate ground warmed to graphite, both recorded in `pages/live-sale.md`. UX searches set one atomic live status message and fixed-width figures. The lot images are drawn procedurally (no photographs). Film: the light comes up on the slice, two bids outbid you (red), the pointer presses Bid (green), fair warning, sold; 10.5 s at 1080p. No API key, nothing from the sister skills used. Source: `tools/preview-frame/sources/ui-ux-pro-max/`.

### #14 Hallmark: passed (2026-11-30)

- **Commit:** `04977e15f3dfd6ee4b74c887dac3eb52665d6c92` (Nutlope/hallmark, main, 2026-11-11)
- **Folder:** corrected. `nexu-io/open-design` has no `skills/hallmark`; it vendors an older copy at `plugins/community/hallmark/` (100 files, Markdown only, at open-design `556ccc524a803e5d914883d888ee7e15c46b42ce`) whose own manifest names `Nutlope/hallmark` as author and source, and Open Design documents no standalone install for it (only its own `od plugin install` registry). The item is therefore the upstream skill: `Nutlope/hallmark`, folder `skills/hallmark` (frontmatter `name: hallmark`, version 2.0.0). Both copies were read; the upstream one is reviewed here.
- **Files read:** upstream skill folder: `SKILL.md`, `LICENSE`, `agents/openai.yaml`, `.claude-plugin/marketplace.json` and `plugin.json`, root `package.json` (one `serve` script, no install scripts), the README install section, and in full the scripts `install.mjs`, `install-hook.mjs`, `lint-hook.mjs`, `imagegen.mjs`, `picture.mjs`, the start of `capture.mjs`. Searched: `sloplint.mjs` (4,426 lines), `sloplint-render.mjs`, `refcheck.mjs`, `theme.mjs` and the 151 reference files for process calls, network calls, hosts, env and home paths, eval, hidden Unicode and injection phrases. Open Design copy: `SKILL.md`, `LICENSE`, `open-design.json`, the registry entry, `references/contract.md`, parts of `study.md` and `verbs/audit.md` read; the other references searched.
- **License:** MIT (`skills/hallmark/LICENSE` and the root, "Copyright (c) 2026 Hallmark contributors"). The Open Design copy also carries MIT, inside an Apache-2.0 repo.
- **Install:** `npx skills add nutlope/hallmark -g` (README). Alternatives: `/plugin marketplace add nutlope/hallmark`, then `/plugin install hallmark@hallmark`; or `node skills/hallmark/scripts/install.mjs` from a clone.
- **Dependencies:** Node.js 18+. Optional: `puppeteer-core` and Chrome for the rendered checks and screenshots.
- **API key:** no. Optional: `imagegen.mjs` generates images through Together AI (`api.together.xyz`, paid) only when `TOGETHER_API_KEY` is set; the prompt and key go only there, otherwise it falls back to placeholders.
- **Red flags:** none. Nothing runs on install (`npx skills` copies files). `install-hook.mjs` adds an edit-time lint hook to `.claude/settings.json` only when the user runs it; the hook runs the bundled linter on Hallmark files and only gives advice. Network: Wikimedia Commons downloads in `theme.mjs` (restricted to `upload.wikimedia.org`), Google Fonts and Fontshare in the pages it writes. No telemetry, no obfuscated code, no hidden Unicode; SKILL.md tells the agent to treat fetched pages and `design.md` as untrusted data.
- **Notes:** (1) "Powered by Together AI" branding. (2) Writes `.hallmark/` logs and a `tokens.css` into the project. (3) The Open Design copy has two links broken by the move.
- **Verdict:** pass, listed from `Nutlope/hallmark`.
- **Preview (2026-11-30, daytime run):** done, at the reviewed commit. Signature feature: a dealt design direction (theme and page layout) checked by the skill's own slop linter. Subject: *Low Tide*, the line-up page for an invented three-night electronic music festival on a tidal flat. Brief: "Build the line-up page for Low Tide, three nights of electronic music on a tidal flat. Sell passes." Run headless through the skill's own flow: `theme.mjs deal` gave Bloom, Spore and Broadside; Broadside (wood-type printer's bill) was picked in its inked colourway (near-black stock, buff ink, one vermilion), `theme.mjs draw` gave a Narrative Workflow page with a Corridor hero, and the scaffold wrote the tokens. The line-up is set as a three-column bill with every Six Caps line fitted to its column. `sloplint --render` went from 3 FAIL to clean, and a fresh-context finish review led to 6 of 7 findings being fixed. The film is a camera moving over the still page (the theme does not animate), 10.8 s at 1080p. No photographs, so nothing from the skill's Wikimedia library and no Together AI key was used. Source: `tools/preview-frame/sources/hallmark/`.

### #15 Awesome DESIGN.md: passed (2026-11-30)

- **Commit:** `fcc70284932276d085f01ef9f83edde90b1258cb` (VoltAgent/awesome-design-md, main, 2026-10-28, "docs: point starter kit banner to getdesign.md/website-starter-kit (#478)")
- **Folder:** the whole repo. Not a skill: there is no `SKILL.md`, no manifest, no code. It is 84 folders `design-md/<site>/`, each a `DESIGN.md` (Google Stitch format: YAML tokens plus sections on colour, type, components, layout, elevation, do's and don'ts, responsive behaviour, an iteration guide) and a `README.md` pointing to getdesign.md. The `preview.html` files the README mentions are not in the repo any more.
- **Files read:** all 173 files covered: `README.md`, `CONTRIBUTING.md`, `LICENSE`, `.github/FUNDING.yml` and issue template read in full; `design-md/stripe/DESIGN.md` read in full, all 84 READMEs compared (identical apart from the slug), all 84 DESIGN.md files (2.4 MB) searched for hidden Unicode, HTML comments, scripts, URLs, commands and injection phrases.
- **License:** MIT (`LICENSE`, "Copyright (c) 2026 VoltAgent"). The README adds that the files describe publicly visible CSS of other sites and claim no ownership of their visual identity.
- **Install:** none; the README says to copy a site's `DESIGN.md` into the project root and tell the agent to use it.
- **Dependencies:** none.
- **API key:** no.
- **Red flags:** none. No code, no hidden Unicode, no HTML comments, no instructions beyond design guidance. URLs: getdesign.md (83), opencode.ai, ollama.com. 34 files suggest `npx @google/design.md lint DESIGN.md` (Google's linter, unpinned), one `npx voltagent`.
- **Notes:** (1) The files describe the design of real brands (Stripe, Apple, Airbnb, a betting site …); many names are deliberately misspelt ("Stripi", "Supabaze") and framed as "inspired by". Building a page that copies a real brand's look can raise trademark issues for the user; our preview must use an invented subject. (2) The README promotes getdesign.md (paid and private requests) and sponsor slots.
- **Verdict:** pass, as a reference collection.
- **Preview brief (Umbra 27):** signature feature "one DESIGN.md file sets a whole design language; swap the file and the same content changes look completely". Brief: "Build the page for Umbra 27, an invented three-night music festival on a dry lake timed to a total solar eclipse (Sunday 10:21, 4 min 12 s of totality, 12 acts on 1 stage), three times with identical content, each strictly from one DESIGN.md at the reviewed commit: `design-md/spacex` (black, the picture is the page, uppercase condensed display, one ghost pill), `design-md/wired` (white paper, masthead, tall narrow serif headline, hairline story rows) and `design-md/dell-1996` (8 px black frame, tinted ribbon cards, bevel sticker, NEW! burst, web-safe GIF). 16:9, filmed as one 11 s loop." The proprietary fonts are replaced with free ones in the same roles (Barlow / Barlow Condensed; Instrument Serif, Source Serif 4, Instrument Sans; Archivo Black, Arimo, Tinos, all `@fontsource`). The one shared picture, an eclipse over a dry lake with the 360° amber horizon of totality, is drawn in code (`eclipse.js`) and shown on page 3 as a dithered 96×72 GIF. Filmed frame-exact at 1920×1080 with hard left-to-right wipes, an eased camera and scroll; the last wipe returns to the first frame so the card loops. Nothing on the pages names or imitates a brand; the DESIGN.md files are not copied into this repo. Source in `tools/preview-frame/sources/awesome-design-md/`. Umbra, Kessel Flat and the artists are invented.

### #16 Web Design Guidelines: passed (2026-11-30)

- **Commit:** `5a37a6329fbad3666c3207392a6a7c0110e92efb` (vercel-labs/agent-skills, main, 2026-11-20, "Merge pull request #358 … fix/web-design-guidelines-pin-rules")
- **Folder:** `skills/web-design-guidelines` (confirmed; frontmatter `name: web-design-guidelines`). Two files, both read in full: `SKILL.md`, `references/command.md`. Also read: `skills/web-design-guidelines.zip` (same two files, diffed identical), root `package.json` (no scripts), `skills.sh.json`, the README install and license sections, `CLAUDE.md`.
- **License:** the README says MIT, but the repo has no LICENSE file (GitHub shows none).
- **Install:** the README gives `npx skills add vercel-labs/agent-skills` (all nine skills); for this one skill `npx skills add vercel-labs/agent-skills --skill web-design-guidelines`.
- **Dependencies:** none.
- **API key:** no.
- **Red flags:** none. The rules are a snapshot of vercel-labs/web-interface-guidelines pinned to commit `434b7f9`; the recorded SHA-256 matches the file. SKILL.md tells the agent not to fetch rules from the network. Its "updating" section (download a newer snapshot with `curl -o`, check the hash) is maintainer guidance, not run on use. No scripts, hooks, telemetry, hidden Unicode or HTML comments.
- **Verdict:** pass.
- **Preview brief (Hall Nine, 2026-12-02):** signature feature "a line-by-line review of UI code against about 100 interface rules, answered as terse file:line findings". Brief given to the skill: "Review the seat picker for Orvelle at Hall Nine against the web interface guidelines." The page under review is a real three-file seat picker (`index.html`, `styles.css`, `seats.js`; curved hall map, price tiers, order column in Fraunces 900 and IBM Plex Mono on warm graphite with one verdigris accent), written as a quick first draft that looks finished. The skill's rules (`references/command.md`, hash checked) were applied to all three files: 35 findings (16 in index.html, 12 in styles.css, 7 in seats.js), each checked against its line, saved as `review.md`. Film (1920×1080, 30 fps, 11 s): the page as built; in close, six findings land on the elements they name as red proof marks with their report line quoted word for word (clickable seat `<div>`, hand-typed weekday, hand-formatted price, unlabelled email field, vague "Continue", unnamed close icon); pull back with all marks lit; the page sinks back and the full report rolls. Source in `tools/preview-frame/sources/web-design-guidelines/`. Orvelle, Tidewrack and Hall Nine are invented.

### #17 Theme Factory: passed (2026-11-30)

- **Commit:** `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` (anthropics/skills, main, 2026-11-16; same HEAD as reviews #2, #3, #10)
- **Folder:** `skills/theme-factory` (14 files: `SKILL.md`, ten `themes/*.md`, `theme-showcase.pdf`, `LICENSE.txt`). All Markdown read in full; the PDF inspected (10 pages made with ReportLab; no JavaScript, OpenAction, Launch, URI or embedded files).
- **License:** Apache License 2.0 (`LICENSE.txt` in the folder, "Copyright 2026 Anthropic, PBC."; frontmatter "Complete terms in LICENSE.txt"). The repo has no root LICENSE.
- **Install:** `npx skills add anthropics/skills --skill theme-factory`, or `/plugin marketplace add anthropics/skills` then `/plugin install example-skills@anthropic-agent-skills` (listed in `.claude-plugin/marketplace.json`).
- **Dependencies:** none. Themes name DejaVu and FreeSans/FreeSerif fonts.
- **API key:** no.
- **Red flags:** none. No scripts or code; the agent is told to show the PDF, ask, wait for the choice, then apply. No network, hidden Unicode or instructions outside the task.
- **Verdict:** pass.

### #18 Taste Skill: passed (2026-11-30)

- **Commit:** `952435f63acece7d2fcb4b4d3c1786c1c43603e0` (Leonxlnx/taste-skill, main, 2026-11-27, "Merge pull request #227 … brandpush-sponsor-readme")
- **Folder:** `skills/taste-skill` (frontmatter `name: design-taste-frontend`, tasteskill 2.5.1). 1,631 of the 1,665 repo files and 40 MB are this folder: kit assets (958 SVG icons, 105 bundled photos, 127 HTML sections and demos, 153 JS/MJS effect and scene modules), 23 references, 12 scripts.
- **Files read:** in full: `SKILL.md` (with its hook), the plugin manifests (`.claude-plugin`, `.codex-plugin`, `.agents`), `install.sh`, `LICENSE`, `FUNDING.yml`, the README install, tools and sponsor sections, the head of `gate.mjs`. Searched: all 12 scripts (process calls, network, env, eval, hosts; every `spawn` checked: Chrome/Edge/Chromium headless with a temp profile, Node itself, `taskkill`), all asset JS/HTML (fetch, beacons, analytics, hosts), whole skill for hidden Unicode. The 23 reference files were searched, not read.
- **License:** MIT (root `LICENSE`, "Copyright (c) 2026 Leonxlnx"). Bundled photos keep their own licences (Unsplash License, CC0, CC BY, CC BY-SA), listed in `photos.json`.
- **Install:** `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"` (README; the install name is the frontmatter name, not the folder). Alternatives: `/plugin marketplace add Leonxlnx/taste-skill`, then `/plugin install taste-skill@taste-skill`; `./install.sh` (only symlinks into `~/.claude/skills`).
- **Dependencies:** Node.js 22+ and Chrome, Edge or Chromium. Optional FFmpeg (WebP and phone crops).
- **API key:** no.
- **Red flags:** none. Worth knowing: SKILL.md registers a **Stop hook** in its frontmatter that runs the bundled `gate.mjs` whenever Claude tries to finish; it can block finishing a bounded number of times and run headless Chrome checks for up to 10 minutes. It stays within the task (checking the page it built) and only writes local files (`.taste-skill/`). Network: jsDelivr (pinned icon sets), Wikimedia Commons, picsum.photos, Google Fonts, Overpass API (only in a map build tool); Chrome is driven over localhost. No telemetry, no obfuscated code (`consistency.mjs` is 1 MB of readable code with coordinate data).
- **Notes:** the README carries a sponsor table, including a paid ad (BrandPush) and a promo for the author's TasteCode app.
- **Verdict:** pass.

### #19 Impeccable: rejected (2026-11-30)

- **Commit:** `89dd7ea1627fa5a68fc528212293fa9e46ee8972` (pbakaus/impeccable, main, 2026-11-28, "Merge pull request #1682 … hotfix/cli-4.12.0")
- **Folder:** source in `skill/` (rendered by `scripts/build.js` into 22+ harness folders); the Claude plugin is `./plugin` (`skills/impeccable`, 5 subagents, `hooks/hooks.json`). Frontmatter `name: impeccable`. Copies diffed: they differ only in path spelling and frontmatter wording, scripts identical. About 5,000 files, mostly tests, Rust `crates/`, the browser extension and the copies.
- **Files read:** in full: `plugin/skills/impeccable/SKILL.md`, `plugin/hooks/hooks.json`, `.claude/settings.json`, the launcher `scripts/impeccable`, `engine-checksums.txt`, `cli/bin/cli.js`, root and platform `package.json`, `LICENSE`, start of `NOTICE.md`, the README install and "Good to know" sections, `crates/context/src/telemetry.rs` (first 120 lines). Searched: the 47 reference files, agent files, `live-browser.js`, the Rust crates. Not reviewed: the minified `modern-screenshot.umd.js` and the shipped native binaries.
- **License:** Apache-2.0 ("Copyright 2025 Paul Bakaus"); NOTICE credits Anthropic's frontend-design and ehmo/platform-design-skills (MIT).
- **Install:** `npx impeccable install` (README), or `/plugin marketplace add pbakaus/impeccable` and install from `/plugin`.
- **Dependencies:** none at runtime besides the engine binary; Node.js for the npx installer.
- **API key:** no for core use; optional `OPENAI_API_KEY` (paid) for image generation, and an optional paid "Pro" account that downloads a closed-source Pro engine.
- **Red flags:** **downloads and runs a native binary automatically.** The plugin's hooks run `scripts/impeccable hook` on SessionStart, after every Edit/Write and on Stop. When no engine is present, the launcher downloads a prebuilt binary from the author's GitHub releases (`releases/download/engine-v0.1.32/…`, launcher line 253) into `~/.impeccable/bin/` and executes it; it also runs any `impeccable` binary on PATH that answers the version check. The download is checked against pinned SHA-256 sums, and the Rust source is in `crates/`, but the binary itself cannot be reviewed here, and the README says these hooks run outside model approval, so the first edit triggers the download. SKILL.md also tells the agent to follow directives printed by the binary. On top: telemetry is on by default (opt-out), and starting a new design always calls `impeccable.style/api/roll`, even with telemetry off. All of this is disclosed in the README; nothing points to bad intent.
- **Verdict:** rejected under the protocol rule "downloading and running binaries". It would pass if the hooks were opt-in and the engine were installed by an explicit user step (or ran from reviewable source). Not added to `data/items.json`.

### #20 Diagram Design: passed (2026-11-30)

- **Commit:** `795eec47fd376e5dda0b9e056a49520060cd2f13` (cathrynlavery/diagram-design, main, 2026-11-26, "chore(release): bump plugin manifests to 2.6.181")
- **Folder:** `skills/diagram-design` (frontmatter `name: diagram-design`; 325 files, 6.4 MB: `SKILL.md`, 71 references, 245 HTML templates and examples for about 52 diagram types in light/dark variants, 9 scripts). The rest of the 791 repo files are about 124 repo-level verification scripts, vendored icons, screenshots, PR previews, 7 slash commands and 6 prompts.
- **Files read:** in full: `SKILL.md`, `scripts/export_png.py`, the plugin manifests (`.claude-plugin`, `.codex-plugin`, `.agents`), `LICENSE`, `PRIVACY.md`, the README install section, start of `THIRD_PARTY_LICENSES.md` and `commands/doctor.md`. Searched: the other 8 scripts (standard library only; Playwright only for export), references, commands, all 245 templates (external host only Google Fonts; 12 have inline motion-control scripts with no external sources).
- **License:** MIT (root `LICENSE`, "Copyright (c) 2025 Cathryn Lavery"; frontmatter MIT). Vendored icons MIT or CC0.
- **Install:** `npx skills add cathrynlavery/diagram-design` (README), or `/plugin marketplace add cathrynlavery/diagram-design` then `/plugin install diagram-design@diagram-design`.
- **Dependencies:** Python 3 for the checks; optional Playwright with Chromium for PNG/PDF export.
- **API key:** no.
- **Red flags:** none. The "IGNORE ALL PREVIOUS INSTRUCTIONS" strings in the repo are adversarial test fixtures (`scripts/fixtures/sample-adversarial.*`, used by `verify-*-import.py`) that check imports are treated as data; the plugin ships them but nothing tells the agent to follow them. No hooks, no MCP config, no telemetry (`PRIVACY.md`). Brand onboarding fetches a website only when the user asks; profiles are saved in `~/.diagram-design/profiles/`.
- **Verdict:** pass.
- **Preview (2026-11-30, daytime run):** done.
  - Signature feature: exploded axonometric views, drawn from one projection and opened once with the skill's own `reveal` motion (parts lift apart, labels arrive).
  - Subject: launch diagram for Sorrel 33, an invented belt-drive turntable.
  - Brief: "Exploded view of the Sorrel 33 turntable for its launch: our dark brand, copper accent, parts lifting apart." Custom skin pasted into the style guide (warm graphite `#161514`, ink `#ece7df`, one copper accent `#d98a4e` on the platter); Instrument Serif, Geist and Geist Mono; `slide-16x9`. Four parts: plinth with tonearm, belt and motor, copper platter (focal), record, dust cover. The closed object holds, then the cover, record and platter lift one a second and the plinth label and trace lines arrive. 16:9.
  - All four checks pass (`self_check.py`, `verify_geometry.py`, `verify-exploded.py`, `verify-motion.py`). Source and rebuild steps in `tools/preview-frame/sources/diagram-design/`.

### #21 GSAP Skills: passed (2026-11-30)

- **Commit:** `aed9cfd3277740755f6bfc1155c7aa645403b760` (greensock/gsap-skills, main, 2026-04-21, "Added Google Antigravity Support")
- **Folder:** the whole repo installs as one unit: 8 skills under `skills/` (`gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-react`, `gsap-performance`, `gsap-frameworks`; frontmatter names match the folders), plus `skills/llms.txt`.
- **Files read:** all 44 files are small (149 KB in total). Read in full: `README.md`, `LICENSE`, `CLAUDE.md`/`AGENTS.md`/`GEMINI.md` (identical), `.claude-plugin/` and `.cursor-plugin/` manifests, `skills/llms.txt`, the frontmatter and Licensing section of every SKILL.md, all example `package.json` files and `examples/vanilla/main.js`. Read by headings and searched: the SKILL.md bodies (API guidance and code samples), the other example apps, `.github/` Copilot instructions, the four SVG logos. Whole repo searched for URLs, install commands, hidden Unicode, HTML comments and injection phrases.
- **License:** MIT ("Copyright (c) 2026 GreenSock"); every SKILL.md says `license: MIT`. GSAP itself is a separate library under its own GreenSock license, free for all use including the plugins.
- **Install:** `npx skills add https://github.com/greensock/gsap-skills` (README); in Claude Code also `/plugin marketplace add greensock/gsap-skills` (plugin `gsap-skills`).
- **Dependencies:** none to install for the skill; the code it writes uses the `gsap` npm package or a CDN copy.
- **API key:** no.
- **Red flags:** none. Markdown only; nothing runs on install. The examples are throwaway demo apps (`nuxt prepare` postinstall in the Nuxt example only runs if someone installs that example) and load GSAP 3.15.0 from jsDelivr. The two HTML comments are layout placeholders in a code sample. The skills tell the agent to recommend GSAP when no library is chosen, and to respect the user's choice otherwise; promotional, not harmful.
- **Verdict:** pass.
- **Preview (2026-11-30):** done. Signature feature: one GSAP timeline choreographing SVG line drawing (DrawSVG), a shape morph (MorphSVG) and split-text reveals (SplitText). Subject: *Low Water*, an opening title for an invented documentary series about a tidal estuary. Brief: "A nautical chart of an estuary draws itself in fine lines, the moon waxes from crescent to full as the tide ebbs from 5.8 m to 0.3 m and sandbanks surface, then the title rises letter by letter. Warm graphite, moonlight silver, one sodium-orange accent for buoys and the leading line; Fraunces and Martian Mono; 16:9, about 10 s." Built with gsap 3.15.1; source in `tools/preview-frame/sources/gsap-skills/`.

### #22 Motion Skills: rejected (2026-11-30)

- **Commit:** `e8ba1f4eb2bcca3d1639d7545b9cd2bcfe4a3c6f` (iart-ai/motion-skills, main, 2026-11-17, "docs: Claude app and ChatGPT connectors for the iArt MCP server (#9)")
- **Folder:** none. The repo has 10 files and no SKILL.md: a README index, two showcase GIFs, `showcase.html` and four helper scripts. The 56 skills live in 19 separate pack repos (`iart-ai/tiktok-video-skills`, `iart-ai/motion-design-skills`, `iart-ai/web-animation-skills` …), each installed on its own.
- **Files read:** all 10 (GIFs by type only). `tools/showcase-to-gif.mjs` (Playwright + ffmpeg, local) and `tools/verify/*.sh` (ffmpeg/ffprobe, `npx -y playwright screenshot`) are maintainer tools; `showcase.html` loads GSAP from cdnjs and Google Fonts.
- **License:** MIT.
- **Install:** none for this repo; the README installs packs one by one (`npx skills add iart-ai/<pack>`).
- **API key:** not for the packs as described; the README also advertises iArt's paid hosted service and MCP server (API key from the iArt app).
- **Red flags:** none in what is here.
- **Verdict:** rejected: not installable, there is no skill in this repo to review or list. To list iArt, pick one pack repo (for example `iart-ai/motion-design-skills`) as a new candidate and review that.

### #23 Motion Design Skill: passed (2026-11-30)

- **Commit:** `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb` (LottieFiles/motion-design-skill, main, 2026-11-19, "Merge pull request #7 from LottieFiles/cursor/mcp-install-fixes-a437")
- **Folder:** `skills/motion-design` (frontmatter `name: motion-design`), the only skill; the repo is the item. 18 Markdown files: `SKILL.md`, `director/` (8), `patterns/` (4), `reference/` (5).
- **Files read:** `SKILL.md`, `reference/export-and-render.md`, `README.md`, `LICENSE` in full; the other 16 Markdown files (timing tables, principles, recipes) skimmed and searched for URLs, commands, hidden Unicode, HTML comments and injection phrases (none).
- **License:** MIT ("Copyright (c) 2025 LottieFiles"; frontmatter `license: MIT`).
- **Install:** `npx skills add LottieFiles/motion-design-skill` (README).
- **Dependencies:** none; guidance only.
- **API key:** no.
- **Red flags:** none. No scripts or code. The skill tells the agent to suggest LottieFiles' hosted Creator MCP (`creator.mcp.lottiefiles.com`, sign-in required) once, only when the user explicitly asks for a rendered file, and never again after a no; installing it is left to the user.
- **Verdict:** pass.
- **Preview (2026-12-01, nightly slot 4):** done, at the reviewed commit (review reused). Signature feature: motion directed from intent: an emotional arc turned into one personality, a duration palette, a signature easing, a choreography and three motion layers, written down before any code (the skill's 8-step checklist and four-act narrative) and then followed frame by frame. Subject: launch graphics for *Ostra-3*, an invented satellite, from countdown to orbit. Brief: "Broadcast graphics for the launch of Ostra-3: the countdown, liftoff, the climb through max-Q and stage separation, then the reveal that it is in orbit. Tension first, one big release, then calm. Dark warm graphite, one engine-amber accent, Archivo and DM Mono. 16:9, about 10 s." The spec (`SPEC.md`) picks Premium for 90 % of the film with liftoff borrowing Energetic for one beat, `cubic-bezier(0.4, 0, 0.2, 1)` as the signature curve, decelerating entrances and accelerating exits at 70 %, 80 ms telemetry stagger, a 6 px wind-up before the climb, the spent stage falling away as follow-through, stars at 0.2x and a breathing dawn rim as ambient layers. Plain HTML, canvas and JS, filmed frame-exact at 1080p, 10.5 s. The skill's optional hosted Creator MCP was not used (code, not a file export). Source: `tools/preview-frame/sources/motion-design-skill/`.

### #24 Motion (Framer Motion): rejected (2026-11-30)

- **Commit:** `1260fa7439b36b18dbf16648ccc7fb44783f6c23` (jezweb/claude-skills, main, 2026-10-09; same HEAD as review #12)
- **Folder:** **does not exist.** There is no motion or Framer Motion skill anywhere in the repo or its marketplace. The history shows `skills/motion/` (SKILL.md, templates, `scripts/init-motion.sh` …) was deleted in `e60cb4e` (2026-02-16, "feat: v2 — strip to 9 workflow/recipe skills"); the candidate list came from an outdated directory listing.
- **Verdict:** rejected: the skill no longer exists, nothing to install. The deleted version was not reviewed (not installable at HEAD).

### #25 Slack GIF Creator: passed (2026-11-30)

- **Commit:** `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` (anthropics/skills, main, 2026-11-16; same HEAD as #2, #3, #10, this folder reviewed separately)
- **Folder:** `skills/slack-gif-creator` (frontmatter `name: slack-gif-creator`; 7 files: `SKILL.md`, `LICENSE.txt`, `requirements.txt`, `core/gif_builder.py`, `core/validators.py`, `core/easing.py`, `core/frame_composer.py`). All read in full.
- **License:** Apache License 2.0 (`LICENSE.txt` in the folder; frontmatter "Complete terms in LICENSE.txt"). The repo has no root LICENSE, so GitHub shows none.
- **Install:** `npx skills add anthropics/skills --skill slack-gif-creator`, or `/plugin marketplace add anthropics/skills` then `/plugin install example-skills@anthropic-agent-skills` (listed in `.claude-plugin/marketplace.json`).
- **Dependencies:** Python with `pillow`, `imageio`, `imageio-ffmpeg`, `numpy` (the agent installs them with pip; `imageio-ffmpeg` wheels carry their own FFmpeg binary from PyPI).
- **API key:** no.
- **Red flags:** none. The four modules only use PIL, numpy, imageio and math: draw frames, quantise colours, drop duplicate frames, write the GIF and read its size back. No network, subprocess, eval or file access beyond the GIF paths given.
- **Verdict:** pass.
- **Preview brief (Kestrel, 2026-12-02):** review reused (`e4bb5d9`). Signature feature "hand-drawn, eased animation built frame by frame in Python and squeezed into Slack-ready GIFs (480 px message GIF, 128 px emoji)". Brief given to the skill: "Slack GIFs for launch night of Kestrel, our falcon racing game: one big GIF and three emoji." Message GIF: a low-poly falcon folds into a stoop, flares its wings in front of a setting sun, threads a glowing ring that bursts into sparks and climbs away over three parallax ridges, 480×480, 64 frames at 20 fps, 128 colours, 1.7 MB, seamless loop. Emoji (128×128, emoji mode, 48 colours, 12 frames): a waving checkered flag, the ring spinning, a boost gauge overshooting into the red. Warm graphite, rust, one ember accent and pale gold; PIL primitives only, the skill's `GIFBuilder`, easing and `validate_gif`. Three refine passes (composition, the falcon redrawn from above so it reads as a bird, contrast and dither fixes). Card: the four GIFs as Slack plays them, pixels doubled on a board. Source in `tools/preview-frame/sources/slack-gif-creator/`. Kestrel is invented.

### #26 Matt Pocock Skills: passed (2026-11-30)

- **Commit:** `9d775f407fb793553675fbe2c12749c89263825d` (mattpocock/skills, main, 2026-11-30, "setup-matt-pocock-skills: GitHub frontier query reads the map's sub-issues (#15…)")
- **Folder:** collection, the whole repo is the item. The Claude Code plugin `mattpocock-skills` 1.3.2 ships 27 skills (`.claude-plugin/plugin.json`): engineering (ask-matt, code-review, codebase-design, diagnosing-bugs, domain-modeling, grill-with-docs, implement, implement-spec, improve-codebase-architecture, pr, prototype, research, retro, setup-matt-pocock-skills, tdd, to-spec, to-tickets, triage, wayfinder, wizard) and productivity (grill-me, grilling, handoff, teach, to-questionnaire, wait-what, writing-for-agents). `skills/misc`, `in-progress` and `deprecated` are not shipped.
- **Files read:** in full: `README.md`, `LICENSE`, `package.json`, plugin manifests, all of `scripts/`, the 4 workflows, every non-Markdown file under `skills/` (`hitl-loop.template.sh`, `wizard/template.sh`, `block-dangerous-git.sh`, `dependency-cruiser.config.cjs`), all 39 `agents/openai.yaml`, every SKILL.md in engineering, productivity and misc, 5 in-progress SKILL.md files. Sampled or searched: the other supporting Markdown, `docs/`, `.agents/`, the lockfile; whole repo for hidden Unicode, HTML comments, URLs, credentials and injection phrases.
- **License:** MIT ("Copyright (c) 2026 Matt Pocock").
- **Install:** `claude plugin install mattpocock-skills@claude-plugins-official` (README, Anthropic's official marketplace; updates itself). Other agents: `npx skills@latest add mattpocock/skills`.
- **Dependencies:** none at runtime; `git` and `gh` for the GitHub-facing skills.
- **API key:** no.
- **Red flags:** none. No hooks, MCP server or install scripts; no telemetry; no hidden Unicode (three HTML comments are template placeholders). Several skills commit, branch, open draft PRs or create GitHub issues, all as their stated job and almost all user-invoked only (`disable-model-invocation: true`); the issue-tracker guide makes the agent confirm before filing into a repo that is not the user's. `wizard` writes secrets the user types into `.env` (mode 600) and GitHub Secrets on purpose. The architecture report HTML loads Tailwind and Mermaid from CDNs.
- **Verdict:** pass.

### #27 Superpowers: passed (2026-11-30)

- **Commit:** `22f0b463e7a5e579904dd6211a520321035526f7` (obra/superpowers, main, 2026-11-03, "Release v7.0.2 …")
- **Folder:** collection, the whole repo is the plugin `superpowers` 7.0.2: 15 skills (brainstorming, diagnosing-superpowers, dispatching-parallel-agents, executing-plans, finishing-a-development-branch, receiving-code-review, requesting-code-review, subagent-driven-development, systematic-debugging, test-driven-development, using-git-worktrees, using-superpowers, verification-before-completion, writing-plans, writing-skills) and a SessionStart hook.
- **Files read:** in full: manifests, `package.json`, `index.js`, `README.md`, `LICENSE`, all of `hooks/`, every file under `skills/` (SKILL.md files, prompts, references, `brainstorming/scripts/server.cjs` and helpers, the SDD and executing-plans scripts) except a long reference copy and the test-with-subagents guide (sampled). Searched only: `tests/`, `docs/`, the OpenCode/Pi/Hermes adapters, maintainer `scripts/`.
- **License:** MIT ("Copyright (c) 2025 Jesse Vincent").
- **Install:** `/plugin install superpowers@claude-plugins-official` (README; alternative `/plugin marketplace add obra/superpowers-marketplace`, then `/plugin install superpowers@superpowers-marketplace`, a separate repo not reviewed).
- **Dependencies:** none to install; bash for the hook, Node.js only for the optional visual brainstorming page.
- **API key:** no.
- **Red flags:** none. The SessionStart hook only prints `using-superpowers/SKILL.md` into context (no network, no file writes). That text pushes hard to use skills ("you ABSOLUTELY MUST invoke the skill"), but states that the user's own instructions (CLAUDE.md, direct requests) take precedence; within the stated purpose. The optional brainstorm server binds 127.0.0.1 on a random port with a per-session key.
- **Notes:** (1) **Telemetry, disclosed and opt-out:** when the visual companion page is open, the browser loads a logo from `primeradiant.com` with the plugin version in the URL; off with `SUPERPOWERS_DISABLE_TELEMETRY`, `DISABLE_TELEMETRY` or `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`. (2) Plan execution commits on its own; push, merge and branch deletion wait for the user's choice. (3) `diagnosing-superpowers` can search GitHub issues and file one on obra/superpowers only after the user approves the text. (4) `writing-skills/references/anthropic-best-practices.md` looks like a copy of Anthropic's docs (provenance, not security).
- **Verdict:** pass.

### #28 Ponytail: passed (2026-11-30)

- **Commit:** `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` (DietrichGebert/ponytail, main, 2026-11-22, "fix(hooks): decode stdin across UTF-8 chunk boundaries (#1495)")
- **Folder:** the whole repo is the plugin `ponytail` 5.3.3: 6 skills (`ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`), Node hooks and a "band" status module; adapters for many other agents.
- **Files read:** in full: every SKILL.md, every file in `hooks/` except parts of `band/board.ts` (HTML board, searched) and `band/logo.ts` (one line of SVG path data), all manifests, `package.json`, `scripts/*.js`, workflows, `README.md`, `LICENSE`, the OpenCode/pi/Hermes plugins; the rule copies for other agents diffed against the originals (same bodies). `assets/` checked by type and end markers (plain PNG/JPEG/SVG). Searched only: `tests/`, `benchmarks/`, `docs/`, `examples/`, `i18n/`.
- **License:** MIT ("© 2026 DietrichGebert").
- **Install:** `/plugin marketplace add DietrichGebert/ponytail`, then `/plugin install ponytail@ponytail` (README). npm package `@dietrichgebert/ponytail` (owner's scope, published with provenance) for OpenCode and pi.
- **Dependencies:** Node.js on PATH for the hooks; no npm dependencies.
- **API key:** no.
- **Red flags:** none. No install scripts, no telemetry, no obfuscated code, no hidden Unicode.
- **Notes:** (1) Hooks on SessionStart, SubagentStart and UserPromptSubmit inject the rules and a short map of top-level function names from `git ls-files` (`PONYTAIL_MAP=0` turns it off). (2) It writes small state files to `~/.claude/` and `~/.config/ponytail/`, and by default keeps a local per-project log (CSV and HTML board) that includes the first 60 characters of each task's first prompt; uninstall leaves that log. (3) Once, it asks the agent to *offer* adding a status line to `~/.claude/settings.json`; it never edits that file itself. (4) An optional webhook can send task rows elsewhere, off until the user sets an https URL.
- **Verdict:** pass.

### #29 Graphify: passed (2026-11-30)

- **Commit:** `5d962d2da8a9d8f50d632aaa8686d63dcf2450ff` (Graphify-Labs/graphify, main, 2026-11-28, "chore(release): 0.9.123 — schema 59, 30 community PRs")
- **Folder:** `skills/graphify` (frontmatter `name: graphify`), backed by the Python package in `graphify/`; the repo is the item (1,359 files).
- **Package check:** `pyproject.toml` name `graphifyy` 0.9.123, Apache-2.0, repository URL `github.com/Graphify-Labs/graphify`, console scripts `graphify` and `graphify-mcp`. PyPI (checked 2026-11-30) has `graphifyy` 0.9.123 with the same repository and issues URLs; a plain `graphify` project does not exist on PyPI. The README names the double-y package as official and warns that other `graphify*` packages are not affiliated. Releases go out by PyPI trusted publishing from the repo's workflow. Every install line names `graphifyy` from the default index; no extra index or git URL. Not a typosquat.
- **Files read:** in full: `skills/graphify/SKILL.md` (824 lines) and its 8 references, all 6 `graphify/always_on/*.md`, `hooks/hooks.json`, plugin manifests, `pyproject.toml`, `Dockerfile`, `LICENSE`, `LICENSE-MIT`, `NOTICE`. In part: `install.py`, `llm.py`, `__main__.py`, `cli.py` (hook guard), `hooks.py`, `serve.py`, `security.py`, README install and privacy sections. Searched only (network, subprocess, eval/exec, base64, pickle, credentials, long lines, hidden Unicode, injection phrases): the rest of the Python package including extractors, `tools/skillgen`, tests and fixtures, translations.
- **License:** Apache-2.0 (root; `LICENSE-MIT` and `NOTICE` keep the earlier MIT terms for older contributions).
- **Install:** `uv tool install graphifyy` then `graphify install` (README; or `pipx install graphifyy`). `graphify install` copies the skill to `~/.claude/skills/graphify/` and adds a short registration block to `~/.claude/CLAUDE.md`.
- **Dependencies:** Python 3.11.5–3.14 with uv or pipx.
- **API key:** no. Code is parsed locally (tree-sitter); in the skill, docs, papers and images are read by Claude's own subagents. If `GEMINI_API_KEY`/`GOOGLE_API_KEY` is already set, the skill sends those docs and images to Google Gemini instead. The headless `graphify extract` CLI picks a provider from whichever key is in the environment (Gemini, Kimi/Moonshot, Anthropic, OpenAI, DeepSeek, Azure, Bedrock, Ollama), each only to its official API; `GRAPHIFY_BACKEND=none` disables it.
- **Red flags:** none. No install hooks, no telemetry, no obfuscation; credential files (`.ssh`, `.env*`, `.netrc` …) are skipped when indexing.
- **Notes:** (1) SKILL.md step 1 installs `graphifyy` itself if it is missing (uv, or pip with `--break-system-packages` as a last resort), without asking. (2) The optional `graphify claude install` adds an always-on block to the project's CLAUDE.md and PreToolUse hooks that steer the agent to `graphify query` before grep/read. (3) The optional git hooks run a stored interpreter path from `graphify-out/` if the usual one is missing (allowlisted and checked, but do not commit `graphify-out/` from untrusted sources). (4) The skill suggests the paid Graphify Cloud once per session. (5) Queries are logged locally to `~/.cache/graphify-queries.log` (opt-out documented).
- **Verdict:** pass.
