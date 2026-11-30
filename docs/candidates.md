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
| 5 | [x] | Claude Code Video Toolkit | digitalsamba/claude-code-video-toolkit | 2.8k | MIT | 2026-11-27 | ? | key? | Script, voiceover, music and render in one flow. Voiceover likely needs a key. |
| 6 | [ ] | video-edit | hoodini/ai-agents-skills `skills/video-edit?` | 303 | none ⚠ | 2026-11-29 | no? | input | Captioned showcase pipeline with word-level Whisper timestamps. ⚠ No license. |
| 7 | [ ] | Claude Video | agricidaniel/claude-video | 41 | MIT | 2026-04-06 ⚠ | no? | input | Captions in several styles, transcode. ⚠ Low stars, no update in ~8 months. |
| 8 | [ ] | Creator Skills | frankxai/creator-skills | 7 ⚠ | MIT | 2026-11-16 | ? | ? | Routes video, music and publishing tasks to tools. ⚠ Very little adoption. |

## Image

| # | Pick | Skill | Repo | Stars | License | Updated | Key | Preview | Why |
|---|---|---|---|---|---|---|---|---|---|
| 9 | [x] | Canvas Design | anthropics/skills `skills/canvas-design` | 202k | none ⚠ | 2026-11-16 | no | auto | Anthropic's skill for posters and visual art as PNG/PDF. ⚠ Check the folder's own LICENSE.txt. |
| 10 | [x] | Algorithmic Art | anthropics/skills `skills/algorithmic-art` | 202k | none ⚠ | 2026-11-16 | no | auto | Generative p5.js art: flow fields, particles, seeded randomness. Great preview material. |
| 11 | [x] | Banana Claude | AgriciDaniel/banana-claude | 1.3k | MIT | 2026-11-27 | yes | key | Gemini image generation with a "creative director" layer. |
| 12 | [x] | image-gen | jezweb/claude-skills `skills/image-gen?` | 1.1k | MIT | 2026-10-09 | yes | key | Generate and edit website images with Gemini. |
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
| 20 | [x] | Hallmark (Open Design) | nexu-io/open-design `skills/hallmark?` | 110k | Apache-2.0 | 2026-11-29 | no? | auto | Anti-"AI slop" page design, audits, redesigns, design extraction from a URL. The standalone skill inside the Open Design app. |
| 21 | [x] | Awesome DESIGN.md | VoltAgent/awesome-design-md | 129.7k | MIT | 2026-10-28 | no | auto | DESIGN.md files describing real brand design systems. ⚠ Reference files rather than a SKILL.md skill. |
| 22 | [x] | Web Design Guidelines | vercel-labs/agent-skills `skills/web-design-guidelines?` | 35k | none ⚠ | 2026-11-20 | no | auto | Vercel's official UI review rules (accessibility, interaction, polish). |
| 23 | [x] | Theme Factory | anthropics/skills `skills/theme-factory` | 202k | none ⚠ | 2026-11-16 | no | auto | Applies one of 10 visual themes to slides, docs or pages. |
| 24 | [ ] | Brand Guidelines | anthropics/skills `skills/brand-guidelines` | 202k | none ⚠ | 2026-11-16 | no | auto | ⚠ Applies Anthropic's own brand; useful mainly as a template. Likely drop. |
| 25 | [ ] | ClaudeKit UI Styling | mrgoonie/claudekit-skills `?` | 2.2k | none ⚠ | 2026-04-03 ⚠ | no | auto | UI styling skills from ClaudeKit. ⚠ No license, ~8 months without updates, folder unconfirmed. |
| 41 | [x] | Taste Skill | Leonxlnx/taste-skill | 122.8k | MIT | 2026-11-26 | no | auto | Added 2026-11-29 (fast-growing list). Rules that keep AI-made UI from looking generic: layout, type, color, spacing, motion. |
| 42 | [x] | Impeccable | pbakaus/impeccable | 118.7k | Apache-2.0 | 2026-11-29 | no | auto | Added 2026-11-29. Builds on Anthropic's frontend-design; commands to shape, critique, audit and polish UI. |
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
