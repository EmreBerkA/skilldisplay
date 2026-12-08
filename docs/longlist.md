# Skill longlist (discovery run)

**Date:** 2026-12-03. Research only: nothing was installed or run, and there is no security review yet. Later nightly runs review and add items. `data/items.json` was not touched.

**Sources searched**
- GitHub search API (`search/repositories`, `stars:>=300` in every query, sorted by stars): 209 queries. Topics `claude-skills`, `agent-skills`, `claude-code-skills`, `claude-code-plugin`, `claude-skill`, `agent-skill`, `claude-code-plugins`, `skills-md`; plain `claude skills`, `agent skills`, `SKILL.md`, `claude code skills`, `claude code plugin`; and `claude skill / agent skills / SKILL.md / claude code plugin` + each of 46 topics (video, video editing, ffmpeg, animation, motion graphics, remotion, 3d, threejs, blender, shader, image, photo, svg, illustration, pixel art, generative art, p5js, design, ui, frontend, design system, typography, logo, brand, poster, slides, presentation, charts, data visualization, diagram, maps, audio visualizer, music, game, sprite, pdf, docs, testing, debugging, git, code review, database, devops, security, refactoring, documentation).
- Lists cloned (shallow) and read as data: anthropics/skills, VoltAgent/awesome-agent-skills, travisvn/awesome-claude-skills, ComposioHQ/awesome-claude-skills, hesreallyhim/awesome-claude-code, BehiSecc/awesome-claude-skills. About 1,080 repos linked from them were checked with `repo:` search queries (181 batches).
- Every candidate repo was confirmed with a blobless shallow clone (file list only) and its README and SKILL.md frontmatter read from raw.githubusercontent.com.

**Numbers**
- Repos seen: 2,223. At least 300 stars, pushed after 2026-06-03 and not archived: 1,504. Of those, 1,313 contain at least one SKILL.md.
- Kept in this longlist: 357 entries (some are single skills inside one monorepo, e.g. anthropics/skills). Dropped with a reason: 100.
- The supply above 300 stars did not run out. About 850 repos with SKILL.md were screened by name and description only and left out as low priority: mostly niche development or business sets (marketing, SEO, finance, law, medicine), persona "distill a person" skills, Chinese-only content-ops packs, agent apps where the skills are internal tooling, and near-duplicates. They can be revisited if more are needed.

**Could not reach:** `search/code` was not used (needs auth). The per-repo REST API is blocked here, so stars, license and last push come from search results only. One repo failed to clone and was skipped. Some lists link to officialskills.sh pages, not GitHub, so a few official org repos (e.g. figma, stripe, getsentry, fal-ai) could not be matched to a GitHub repo.

**Columns:** Tier ★★ strong (list soon), ★ good, · fine but low priority. Stars, license and last push are repo level, from the GitHub search API on 2026-12-03 ("none" = no license file found, NOASSERTION = GitHub could not identify it). Path is the skill folder; "(root)" means SKILL.md at the repo root; "whole repo (N skills)" means a plugin or collection. API key "optional" means it works without one. Visual says whether the skill makes something you can see. Flags are notes from reading README and SKILL.md only, not review findings: `curl|sh` install lines, telemetry mentions, missing or unusual licenses, official sources, overlaps. No text aimed at the agent (prompt injection) was found in any kept candidate; the matches the scan found were all defensive or security-topic text.


## Longlist


### Video (50)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | ★★ | Lemo Opuscar | lemomo-ai/lemo-opuscar | whole repo (2 skills) | video | 24.6k | NOASSERTION | 2026-11-26 | no | Node.js (HTML render) | yes | license NOASSERTION | 99 film looks made in code, each a reusable style; add your own. Very visual, many distinct styles. |
| 2 | ★★ | Video Shotcraft | vincentwei1021/video-shotcraft | (root) | video | 24.5k | Apache-2.0 | 2026-12-02 | no | Node.js, Remotion | yes | — | Cinematic product promos in Remotion from 124 shot recipe cards and beat sync. Strong, editable output. |
| 3 | ★★ | Brag | latent-spaces/brag | whole repo (2 skills) | video | 23.3k | MIT | 2026-11-15 | optional (HeyGen avatar) | Node.js, HyperFrames | yes | curl|sh in install path | Turns the project you just built into a short launch video in one command. Fun, shareable result. |
| 4 | ★★ | Claude Video Effects | vibha-ramprakash/claude-video-effects | (root) | video | 1.3k | NOASSERTION | 2026-11-28 | no | ffmpeg, Python (face tracking) | yes | license NOASSERTION | 51 effects for talking-head clips, e.g. orbit, behind-the-head layers, via one command. Clear before/after. |
| 5 | ★ | REA Video | juneyaooo/rea-video | skills/rea-video | video | 15.9k | Apache-2.0 | 2026-12-02 | no | Python, ffmpeg | yes | — | Breaks any video down shot by shot (filmed, AI or coded) and explains how to remake it. |
| 6 | ★ | OpenShorts | mutonby/openshorts | whole repo (2 skills) | video | 10.2k | MIT | 2026-12-03 | no | Docker, ffmpeg | yes | — | Cuts long videos into 9:16 shorts with moment detection and face tracking. Popular use case. |
| 7 | ★ | Stickman Video Director | kaomei/stickman-video-director | skills/directing-stickman-videos | video | 9.7k | MIT | 2026-12-03 | ? | ? | yes | — | Turns a script into an animated stickman video for faceless YouTube. Distinct look. |
| 8 | ★ | Anything2Explainer | vincentwei1021/anything2explainer | (root) | video | 3.8k | NOASSERTION | 2026-12-02 | yes (OpenAI TTS, likely) | Node.js, Remotion | yes | license NOASSERTION | Topic in, narrated black-canvas motion-graphics explainer out. |
| 9 | ★ | Herk Edit Kit | nateherkai/herk-edit-kit | whole repo (30 skills) | video | 3.3k | NOASSERTION | 2026-10-14 | no | HyperFrames, ffmpeg | yes | license NOASSERTION | 15 skills to edit reels and Shorts: cut silences and mistakes, captions, motion overlays. |
| 10 | ★ | Chengfeng Videocut | agentchengfeng/chengfeng-videocut-skills | whole repo (8 skills) | video | 3.3k | Apache-2.0 | 2026-10-10 | ? | ffmpeg, Python | yes | docs in Chinese | Talking-head cutting agent: removes flubs and silences, subtitles, export. |
| 11 | ★ | Video Talkcraft | vincentwei1021/video-talkcraft | (root) | video | 2.7k | NOASSERTION | 2026-12-02 | optional (TTS) | Node.js, Remotion | yes | license NOASSERTION | Voiceover-driven explainer videos with word-level sync. Same author as Shotcraft. |
| 12 | ★ | Video Podcast Maker | agents365-ai/video-podcast-maker | whole repo (3 skills) | video | 1.7k | MIT | 2026-11-29 | optional (Azure TTS; Edge TTS free) | Node.js, Remotion, ffmpeg | yes | — | Topic to narrated 4K video with local TTS option. Three sizes (full, lite, nano). |
| 13 | ★ | Claude Video Vision | jordanrendric/claude-video-vision | skills/video-perception | video | 1.6k | MIT | 2026-10-14 | optional (Gemini/OpenAI; local Whisper) | Node.js, ffmpeg, Whisper | no | — | Lets Claude watch videos: frame extraction plus transcript. Useful input step for other video skills. |
| 14 | ★ | Ghost Editor | kurbaitaev/ghost-editor | (root) | video | 1.1k | MIT | 2026-12-01 | ? | ffmpeg | yes | — | Raw talking-head take in, finished reel out, 19 styles. |
| 15 | ★ | HeyGen Skills | heygen-com/skills | whole repo (4 skills) | video | 584 | MIT | 2026-07-14 | yes (HeyGen) | none | yes | official (HeyGen); curl|sh in install path | Official avatar creation and video production via HeyGen's video agent. |
| 16 | ★ | MapStage | hopechen067/mapstage | mapstage | video | 549 | MIT | 2026-10-25 | no | MapLibre, HyperFrames/Remotion | yes | — | Animated map scenes for history videos in an antique parchment look. Distinct. |
| 17 | ★ | Take One | talsiach/take-one | (root) | video | 525 | MIT | 2026-11-24 | ? | Node.js, ffmpeg | yes | — | Launch videos, ads and music videos from one line: script, visuals, voice, music, edit, review. |
| 18 | ★ | Music Skill | owoevan-dev/music-skill | skills/music-production | video | 313 | MIT | 2026-12-01 | no | Python | yes (audio) | audio, not video | Writes original instrumental music as editable notes, then performs and mixes it. Only music skill found above 300 stars that runs on free tools. |
| 19 | · | OpenMotion | nexu-io/openmotion | whole repo (432 skills) | video | 18.5k | Apache-2.0 | 2026-12-03 | yes (several, BYOK) | Node.js, Python | yes | app-sized; most skills are dev tooling | Reference video to editable motion graphics; an app rather than a skill. |
| 20 | · | Shuohao Short-drama Skills | eternityspring/shuohao-skills | whole repo (7 skills) | video | 7.5k | Apache-2.0 | 2026-11-09 | yes (MiniMax/OpenAI/Qwen) | ? | yes | docs in Chinese | AI short-drama preproduction: characters, outline, sets, script, storyboard. |
| 21 | · | Drama Skills | zenstory-ai/drama-skills | whole repo (13 skills) | video | 5.4k | MIT | 2026-12-01 | ? | Python | yes | docs in Chinese | Novel to short drama or motion comic: script, look, storyboard, prompts, edit. |
| 22 | · | OpenStoryline | fireredteam/firered-openstoryline | whole repo (7 skills) | video | 3.8k | Apache-2.0 | 2026-07-31 | ? | Python | yes | — | Intention-driven video editing agent from FireRed. App-sized. |
| 23 | · | Vox Director | alisa0808/vox-director | (root) | video | 3.4k | MIT | 2026-10-05 | yes (Atlas Cloud) | ffmpeg | yes | — | Topic to Vox-style paper-collage explainer, end to end on a paid model host. |
| 24 | · | Story to Hand-drawn Video | gnipbao/story-to-handdrawn-video | skill-package/story-to-handdrawn-video | video | 2.6k | MIT | 2026-09-22 | ? | Remotion | yes | docs in Chinese | Story text or images to a hand-drawn diary-comic animation (MP4). |
| 25 | · | Digital Human Koubo | andyhuo520/digital-human-koubo | whole repo (2 skills) | video | 2.3k | MIT | 2026-10-31 | yes (Renoise) | Remotion | yes | docs partly Chinese | Talking-head videos from one photo, with five editing styles. |
| 26 | · | BaoCut | jimliu/baocut | whole repo (27 skills) | video | 1.9k | NOASSERTION | 2026-12-03 | ? | ffmpeg | yes | curl|sh in install path; license NOASSERTION | Video agent with an editable timeline: transcribe, subtitle, translate, dub, cut. App-sized. |
| 27 | · | Vibe Knowledge Film | heychengc/vibe-knowledge-film | (root) | video | 1.8k | NOASSERTION | 2026-12-02 | ? | ffmpeg, Playwright | yes | license NOASSERTION; docs in Chinese | Short knowledge films in a copied viral style, with storyboard and sound effects. |
| 28 | · | CapCut CLI | renezander030/capcut-cli | skills/capcut-edit | video | 1.3k | MIT | 2026-11-29 | no | Node.js | no | unofficial CapCut tool | Edits CapCut/JianYing project files: subtitles, timing, speed. Not a renderer. |
| 29 | · | Cinematic Skill | moh4696/cinematic-skill | skills/cinematic-film | video | 1.3k | MIT | 2026-11-09 | no | ? | yes | — | Narrated cinematic films built entirely from code. |
| 30 | · | ReelBench Skills | eternityspring/reelbench-skills | whole repo (3 skills) | video | 1.3k | Apache-2.0 | 2026-11-09 | no | ffmpeg | no | — | Small tools to scrub, split into shots and sync AI video clips. |
| 31 | · | ChatCut | chatcut-inc/agent-plugin | whole repo (135 skills) | video | 1.1k | Apache-2.0 | 2026-12-02 | yes (ChatCut) | MCP server | yes | MCP-centred | AI video editor plugin and MCP server. |
| 32 | · | Guizang Product Video | op7418/guizang-product-video-skill | (root) | video | 995 | AGPL-3.0 | 2026-10-09 | no | ? | yes | AGPL-3.0 | Product videos that reuse real product components and design language. |
| 33 | · | Director | s1dashu/director | (root) | video | 896 | MIT | 2026-08-10 | ? | ? | yes | — | Multi-mode video direction: research, script, shots, media, delivery. |
| 34 | · | AI Music Skills (Suno) | bitwize-music-studio/claude-ai-music-skills | whole repo (63 skills) | video | 732 | CC0-1.0 | 2026-12-03 | yes (Suno) | Python | yes (audio) | audio, not video | Album workflow for Suno: concept, lyrics, art direction, mastering checks. |
| 35 | · | Clipify | louisedesadeleer/clipify | (root) | video | 717 | MIT | 2026-08-24 | no | ffmpeg | yes | — | Long videos to social clips: finds funny moments, cuts, reframes. |
| 36 | · | Claude Shorts | agricidaniel/claude-shorts | (root) | video | 687 | MIT | 2026-07-11 | no | Remotion, Whisper, ffmpeg | yes | — | Long video to shorts with animated captions. Overlaps OpenShorts. |
| 37 | · | Video Recap Skills | zenstory-ai/video-recap-skills | whole repo (2 skills) | video | 669 | MIT | 2026-11-27 | ? | Python, ffmpeg | yes | docs in Chinese | Narrated video recaps with auto shot cuts; exports CapCut drafts. No GPU needed. |
| 38 | · | Watch Skill | oxbshw/watch-skill | whole repo (10 skills) | video | 637 | MIT | 2026-11-30 | ? | ffmpeg | no | — | Lets agents watch video, audio and screen recordings with verifiable results. |
| 39 | · | Code Video Showcase | moessif/code-video-showcase | (root) | video | 606 | MIT | 2026-10-28 | no | Node.js | yes | — | Beat-synced showcase videos drawn frame by frame in code. |
| 40 | · | Video Director | win4r/video-director | video-director | video | 580 | MIT | 2026-12-01 | no | Node.js, ffmpeg | yes | — | Directs, builds and verifies code-rendered videos (HTML/Canvas to MP4). |
| 41 | · | Kinetograph | 0xs4n4tg/kinetograph | whole repo (8 skills) | video | 562 | Apache-2.0 | 2026-12-02 | no | Node.js | yes | — | Programmatic video engine for agents with its own skills. Remotion-like. |
| 42 | · | AI Promo Video Maker | liyupi/ai-promo-video-maker | (root) | video | 520 | MIT | 2026-10-09 | ? | Node.js, Python, Remotion, Playwright | yes | docs in Chinese | Product name or URL in, researched promo video with real 4K screenshots out. |
| 43 | · | Claude Shorts Skills | fahniazz/claude-shorts-skills | whole repo (4 skills) | video | 512 | MIT | 2026-12-03 | no | Remotion, Three.js | yes | curl|sh in install path | 3D cartoon and Minecraft-style story Shorts made locally. |
| 44 | · | Video Editor Skills (Resolve) | appariciojunior/video-editor-skills | whole repo (12 skills) | video | 506 | NOASSERTION | 2026-10-23 | no | DaVinci Resolve | yes | license NOASSERTION | First-pass edits in DaVinci Resolve: transcript cuts, B-roll, music, captions. |
| 45 | · | Video Studio (DevRel) | aaitor/skill-video-studio | whole repo (1 skills) | video | 411 | MIT | 2026-11-27 | no | HyperFrames, Playwright, ffmpeg | yes | — | Product videos from real browser capture with branding and local mastering. |
| 46 | · | Social Account Doctor | juneyaooo/social-account-doctor | (root) | video | 405 | MIT | 2026-09-19 | ? | ? | no | docs in Chinese | Audits short-video accounts and breaks down viral posts. Text output. |
| 47 | · | Make the Film | jamesdimachkie/make-the-film | skills/make-the-film | video | 374 | Apache-2.0 | 2026-11-30 | no | ? | yes | — | Short films and motion pieces with synced picture and sound. |
| 48 | · | Showtime | faviovazquez/showtime | skills/showtime | video | 350 | MIT | 2026-10-17 | no | local models (GPU) | yes | curl|sh in install path | Local video studio: one sentence in, video rendered on your machine. |
| 49 | · | HTML Explainer | onemoh/html-explainer | (root) | video | 335 | MIT | 2026-11-16 | no | Node.js, Python | yes | docs in Chinese | Topic to narrated explainer with subtitles and cover, rendered locally from HTML. |
| 50 | · | Make an Anime | makevoid/claude-make-an-anime | skills/make-an-anime | video | 314 | MIT | 2026-11-08 | yes (image/video models) | ? | yes | — | Story to a finished anime short. |

### Image (28)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 51 | ★★ | Anatomy | wheresryan22/anatomy | (root) | image | 30.3k | MIT | 2026-10-18 | no | none | yes | — | Detailed interactive isometric illustrations of machines and systems as polished SVG. The "Anatomy" Emre asked about. |
| 52 | ★★ | Baoyu Skills | jimliu/baoyu-skills | whole repo (23 skills) | image | 28.2k | MIT | 2026-11-20 | yes (choice of OpenAI, Gemini, Replicate, others) | Node.js, Python | yes | docs partly Chinese | 23 content-visual skills: article illustrations, comics, covers, infographics, slides, image compression. |
| 53 | ★★ | Agent Sprite Forge | 0x0funky/agent-sprite-forge | whole repo (5 skills) | image | 6.3k | MIT | 2026-12-02 | yes (OpenAI, Gemini or fal) | Python | yes | — | 2D sprite sheets, maps, transparent frames and animated GIFs from prompts. |
| 54 | ★★ | Claude Drawing Skill | cloveric/claude-drawing-skill | (root) | image | 536 | MIT | 2026-11-08 | no | Python | yes | — | Procedural illustration in 83 styles (ink wash, watercolour, ukiyo-e, stained glass) drawn with code. |
| 55 | ★ | Geo Sleuth | oldcircle/geo-sleuth | skills/geo-sleuth | image | 8.1k | MIT | 2026-12-02 | no | Python | yes | — | Finds where a photo was taken from map geometry, skylines and satellite views, and shows the evidence. |
| 56 | ★ | Sprite Gen | aldegad/sprite-gen | (root) | image | 4.5k | Apache-2.0 | 2026-12-01 | yes (image model host) | ? | yes | — | Clean 2D game sprites and animation atlases with alpha cleanup and frame extraction. |
| 57 | ★ | Mono Color | yanliudesign/mono-color-skill | (root) | image | 3.8k | MIT | 2026-09-02 | no | none | yes | — | One-ink editorial print images: warm paper, halftone photos, restrained type. |
| 58 | ★ | Sprite Stacking | danielwh2/sprite-stacking | skills/sprite-stacking | image | 1.4k | MIT | 2026-11-28 | optional (Gemini) | Python, Node.js | yes | — | Four pixel-art views to a fake-3D sprite you can spin. |
| 59 | ★ | Draw Your Font | danilo-znamerovszkij/draw-your-font | skills/draw-your-font | image | 897 | MIT | 2026-08-05 | no | Node.js | yes | — | Photo of your handwriting to a real font (TTF/WOFF), all local. |
| 60 | ★ | Aseprite AI Artist | with-pebbly/aseprite-ai-artist | whole repo (14 skills) | image | 782 | MIT | 2026-12-01 | no | Aseprite, MCP | yes | — | The agent paints pixel art in your open Aseprite window. |
| 61 | ★ | Spritecast | sunghwan0112/spritecast | skills/spritecast | image | 623 | MIT | 2026-12-03 | ? | ? | yes | — | Game sprites at your game's camera angle and art style: props, 8-direction walk cycles. |
| 62 | ★ | Pixel Path | jonwheatley/pixel-path | (root) | image | 350 | NOASSERTION | 2026-10-12 | no | none | yes | license NOASSERTION | Any two places to a pixel-art fly-through of the real road. |
| 63 | ★ | Codixel | mankidev/codixel | (root) | image | 341 | MIT | 2026-11-02 | no | none | yes | — | Pixel art know-how: animated game sprites and effects drawn in code. Pairs with pixelfx. |
| 64 | · | Garden Skills | conardli/garden-skills | whole repo (6 skills) | image | 16.2k | MIT | 2026-11-19 | yes (OpenAI image; optional TTS) | none | yes | docs partly Chinese | Six skills: web design engineer, GPT image, motion showreel, web video presentation, article layout. |
| 65 | · | GPT Image 2 Skill | wuyoscar/gpt-image2-skill | whole repo (2 skills) | image | 6.3k | MIT | 2026-11-08 | yes (OpenAI) | Python | yes | — | Prompt gallery plus skill and CLI for OpenAI image generation and editing. |
| 66 | · | Scenario Skills | scenario-labs/skills | whole repo (192 skills) | image | 4.6k | MIT | 2026-12-02 | yes (Scenario account) | Python | yes | — | Images, video, audio and 3D via the Scenario platform; picks models and prices first. |
| 67 | · | ComfyUI MCP Skills | artokun/comfyui-mcp | whole repo (42 skills) | image | 979 | MIT | 2026-11-30 | optional (Comfy Cloud) | ComfyUI, Python, GPU | yes | curl|sh in install path; MCP-centred | Local control plane for ComfyUI with 40+ skills: LoRA training, color correction, workflows. |
| 68 | · | Pexo Skills | pexoai/pexo-skills | whole repo (20 skills) | image | 842 | MIT | 2026-12-01 | yes (Pexo) | none | yes | — | Content creation skills for images, audio and video via Pexo. |
| 69 | · | Smart Illustrator | axtonliu/smart-illustrator | (root) | image | 578 | MIT | 2026-06-26 | yes (Gemini) | none | yes | — | Article illustrations placed where they help, with cover learning. |
| 70 | · | Guizang Yingzao | op7418/guizang-yingzao-skill | yingzao | image | 543 | none | 2026-09-03 | yes (GPT image) | Node.js | yes | no license | Architecture and travel photos to art-directed editorial posters. |
| 71 | · | Orange Line Illustration | orange2ai/orange-line-illustration | (root) | image | 462 | NOASSERTION | 2026-06-15 | ? | ? | yes | license NOASSERTION | New Yorker-style minimalist editorial illustrations. |
| 72 | · | Nano Banana 2 | kingbootoshi/nano-banana-2-skill | plugins/nano-banana/skills/nano-banana | image | 422 | MIT | 2026-10-31 | yes (Gemini) | Node.js | yes | — | Gemini image generation CLI with green-screen transparency. Overlaps Banana Claude. |
| 73 | · | Creator Generalist | codepawl/creator-generalist | whole repo (22 skills) | image | 407 | MIT | 2026-11-28 | optional (Gemini, ElevenLabs) | Blender, ffmpeg, Three.js | yes | — | 22 skills for 2D and 3D art: painting, stylized backgrounds, video edit. |
| 74 | · | AI Iso | mrbongoc/ai-iso-skill | skills/iso-figure | image | 389 | MIT | 2026-10-04 | no | none | yes | — | Interactive isometric figures in one HTML file. Overlaps Anatomy. |
| 75 | · | Surreal Pop Collage | 2998980-hue/surreal-pop-collage | (root) | image | 365 | MIT | 2026-08-08 | yes (image model) | none | yes | docs partly Chinese | Photo to surreal pop collage with one impossible giant object. |
| 76 | · | Oil Icon | oil-oil/oil-icon | (root) | image | 353 | MIT | 2026-11-16 | no | none | yes | — | Whole icon sets in one consistent style. |
| 77 | · | Anima | garinmckayl/anima | (root) | image | 342 | MIT | 2026-11-29 | no | none | yes | — | Biology idea to an interactive, sourced isometric figure. |
| 78 | · | Xiaohu IP Studio | xiaohuailabs/xiaohu-ip-studio | (root) | image | 306 | MIT | 2026-06-26 | yes (image model) | none | yes | docs in Chinese | Article illustrations starring a fixed character from an IP library. |

### Design (84)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 79 | ★★ | PPTX | anthropics/skills | skills/pptx | design | 203.9k | none | 2026-12-03 | no | Python, LibreOffice | yes | source-available license in folder (not open source) | Anthropic's skill to create and edit PowerPoint decks. Widely used, visual output. |
| 80 | ★★ | Archify | tt-a1i/archify | whole repo (6 skills) | design | 102.8k | Apache-2.0 | 2026-12-01 | no | none | yes | — | Idea, plan or codebase to an interactive diagram or one-page answer; 10 diagram types, story video. Distinct from Diagram Design (interactive). |
| 81 | ★★ | Frontend Slides | zarazhangrui/frontend-slides | whole repo (2 skills) | design | 33.6k | MIT | 2026-06-23 | no | Node.js (optional) | yes | — | Beautiful web slide decks using the agent's frontend skills. Very popular, clear visual result. |
| 82 | ★★ | Huashu Design | alchaincyf/huashu-design | (root) | design | 31.6k | MIT | 2026-11-23 | no | Node.js | yes | docs partly Chinese | One line to deliverable design: web/app prototypes, store graphics, editable PPTX, animation, infographics. |
| 83 | ★★ | Guizang PPT | op7418/guizang-ppt-skill | (root) | design | 30.8k | AGPL-3.0 | 2026-10-30 | no | none | yes | AGPL-3.0 | Polished HTML slide decks in editorial magazine and Swiss layouts, with social covers and a WebGL option. |
| 84 | ★★ | Kami | tw93/kami | whole repo (2 skills) | design | 12.7k | MIT | 2026-12-01 | no | none | yes | — | Layout rules and templates so agents export good-looking PDF, PNG and editable documents. |
| 85 | ★★ | Visual Explainer | nicobailon/visual-explainer | plugins/visual-explainer | design | 11.4k | MIT | 2026-11-25 | no | none | yes | curl|sh in install path | Rich HTML pages or slides for diagrams, diff reviews, plan audits and data tables. |
| 86 | ★★ | Draw.io Skill | agents365-ai/drawio-skill | skills/drawio-skill | design | 11.1k | MIT | 2026-12-03 | no | draw.io (optional export) | yes | — | Text, code, Terraform/K8s, SQL or OpenAPI to editable, tested draw.io diagrams. |
| 87 | ★★ | Meng To Skills | mengto/skills | whole repo (245 skills) | design | 9.0k | MIT | 2026-12-02 | optional (some use paid media APIs) | varies (Three.js, Blender for 3D ones) | yes | — | 245 skills for designers from the Design+Code founder: UI, 3D materials, motion. List notable ones separately later. |
| 88 | ★★ | App Store Screenshots | parthjadhav/app-store-screenshots | skills/app-store-screenshots | design | 8.1k | MIT | 2026-11-07 | ? | ? | yes | — | End-to-end App Store screenshot creation. Clear visual before/after, wide appeal. |
| 89 | ★★ | Lieflat Charts | larashero3-dotcom/lieflat-charts | (root) | design | 7.1k | NOASSERTION | 2026-11-12 | no | none | yes | license NOASSERTION | Data to polished interactive HTML charts. Fills the charts gap. |
| 90 | ★★ | Design Extract | manavarya09/design-extract | whole repo (25 skills) | design | 5.3k | MIT | 2026-12-02 | no | Node.js | yes | — | Extracts a website's full design system (DTCG tokens) with one command. |
| 91 | ★★ | Nothing Design | dominikmartn/nothing-design-skill | nothing-design | design | 2.9k | MIT | 2026-11-10 | no | none | yes | — | UI in the Nothing design language: monochrome, typographic, industrial. Distinct look. |
| 92 | ★ | Web Artifacts Builder | anthropics/skills | skills/web-artifacts-builder | design | 203.9k | none | 2026-12-03 | no | Node.js | yes | license in folder LICENSE.txt | Builds multi-component HTML artifacts with React, Tailwind and shadcn/ui. |
| 93 | ★ | OfficeCLI | iofficeai/officecli | whole repo (12 skills) | design | 33.8k | Apache-2.0 | 2026-12-01 | no | OfficeCLI binary | yes | curl|sh in install path; ships a native binary | Read, edit and build Word, Excel and PowerPoint files; includes 3D morph slide skills. |
| 94 | ★ | Unslop | heydamir/unslop | skills/unslop | design | 25.6k | CC-BY-4.0 | 2026-11-15 | no | none | yes | CC-BY-4.0 (not a code license) | Turns AI-looking vibecoded UI into a designed interface. Overlaps Taste/Hallmark. |
| 95 | ★ | Stitch Skills | google-labs-code/stitch-skills | whole repo (16 skills) | design | 16.0k | Apache-2.0 | 2026-12-03 | yes (Google Stitch account) | Stitch MCP | yes | official (Google Labs) | Official skills for Google Stitch: design to React, React Native, video. |
| 96 | ★ | MiniMax Skills | minimax-ai/skills | whole repo (23 skills) | design | 13.9k | MIT | 2026-11-10 | optional (MiniMax for music/multimodal) | varies | yes | official (MiniMax) | 23 skills incl. shader-dev, gif-sticker-maker, slide making, color/font, design style, music gen. |
| 97 | ★ | Dashi PPT | chuspeeism/dashi-ppt-skill | skills/dashi-ppt | design | 11.5k | AGPL-3.0 | 2026-11-06 | no | none | yes | AGPL-3.0 | Browser-editable presentations in several themes, export to HTML/PDF/PPTX. |
| 98 | ★ | Guizang Social Card | op7418/guizang-social-card-skill | (root) | design | 8.4k | AGPL-3.0 | 2026-10-30 | no | none | yes | AGPL-3.0 | Xiaohongshu carousels and WeChat cover pairs in editorial/Swiss style. |
| 99 | ★ | Codex PPT (GPT-Image-2) | ningzimu/codex-ppt-skill | skills/codex-ppt | design | 8.4k | MIT | 2026-11-16 | yes (OpenAI images) | none | yes | — | Image-based PowerPoint decks from GPT-Image-2 slides. |
| 100 | ★ | Floorplan | haydenschmitty/floorplan | skills/floorplan | design | 7.5k | MIT | 2026-11-16 | no | none | yes | — | Interactive plain-English map of how your app fits together. |
| 101 | ★ | OpenPencil | zseven-w/openpencil | whole repo (10 skills) | design | 7.4k | MIT | 2026-12-02 | optional (BYOK) | desktop app | yes | curl|sh in install path; app with skills | Open AI-native vector design tool with concurrent agents. |
| 102 | ★ | Answer Me With HTML | qingyuna/answer-me-with-html | skills/answer-me-with-html | design | 6.8k | MIT | 2026-12-03 | no | none | yes | — | Answers hard questions with a one-page HTML explainer. |
| 103 | ★ | IP as Logo | s1dashu/ip-as-logo-skill | (root) | design | 6.8k | MIT | 2026-11-06 | optional (image model) | none | yes | — | Simplified, rounded mascot logos. Complements Logo Design. |
| 104 | ★ | Apple Design | dickwu/apple-design-skill | (root) | design | 5.1k | MIT | 2026-11-27 | no | none | yes | — | UI/UX review against Apple HIG for Flutter, Tauri, Electron, React Native. |
| 105 | ★ | Make Interfaces Feel Better | jakubkrehel/make-interfaces-feel-better | skills/make-interfaces-feel-better | design | 4.5k | MIT | 2026-12-02 | no | none | yes | — | Small, concrete details that make an interface feel better. Same author as Jakub Krehel Skills. |
| 106 | ★ | Effective HTML | plannotator/effective-html | whole repo (8 skills) | design | 4.4k | MIT | 2026-11-24 | no | none | yes | — | Useful HTML artifacts: wireframes, prototypes, plans, diagrams. |
| 107 | ★ | Oil UI | oil-oil/oil-ui | whole repo (2 skills) | design | 4.2k | MIT | 2026-12-03 | no | none | yes | — | Explore distinct UI directions side by side, then refine against screenshots. |
| 108 | ★ | Obsidian Visual Skills | axtonliu/axton-obsidian-visual-skills | whole repo (3 skills) | design | 3.7k | MIT | 2026-06-26 | no | Obsidian (optional) | yes | — | Canvas, Excalidraw and Mermaid diagrams from text. |
| 109 | ★ | Designer Skills | owl-listener/designer-skills | whole repo (111 skills) | design | 3.6k | MIT | 2026-11-30 | no | none | no | — | 111 design-process skills: research, critique, design debt, systems. |
| 110 | ★ | Stack Diagram | caru-ini/stack-diagram | skills/stack-diagram | design | 3.1k | MIT | 2026-11-24 | no | Node.js | yes | — | Describe your stack in a sentence, get an architecture diagram with official logos. |
| 111 | ★ | SciPilot Figure | haojae/scipilot-figure-skill | (root) | design | 3.0k | MIT | 2026-06-15 | no | Python | yes | — | Publication-grade scientific figures. |
| 112 | ★ | MotionSites Web Builder | motionsites-ai/claude-skill | plugins/motionsites-web-builder/skills/motionsites-web-builder | design | 2.8k | NOASSERTION | 2026-11-23 | optional (Runway) | none | yes | license NOASSERTION | Cinematic, award-style landing pages. |
| 113 | ★ | Excalidraw Skill | yctimlin/mcp_excalidraw | skills/excalidraw-skill | design | 2.7k | MIT | 2026-11-28 | no | Node.js, MCP server | yes | MCP-centred | Create, edit and export Excalidraw diagrams with a live canvas. |
| 114 | ★ | Papercraft | xikhar/papercraft | skills/papercraft | design | 2.7k | MIT | 2026-11-28 | no | none | yes | — | Games, scenes, pages and animations in a pop-up papercraft style. |
| 115 | ★ | Design DNA | zanwei/design-dna | (root) | design | 2.2k | MIT | 2026-08-28 | no | none | yes | — | Reference UIs to quantified design DNA JSON, then matching designs. |
| 116 | ★ | Awwwards | juliobsz/skills | whole repo (2 skills) | design | 1.7k | MIT | 2026-11-30 | no | none | yes | — | Award-caliber websites from one line, plus a jury skill that scores them. |
| 117 | ★ | AVA | antvis/ava | skills/ava | design | 1.7k | MIT | 2026-12-03 | no | Node.js | yes | — | Visual analytics from AntV: data to suitable charts for agents. |
| 118 | ★ | Pretty Mermaid | imxv/pretty-mermaid-skills | (root) | design | 1.6k | MIT | 2026-08-22 | no | Node.js | yes | — | Mermaid diagrams rendered as themed SVG (15 themes) or terminal ASCII. |
| 119 | ★ | Dashboard Design | abdiraimov-otabek/dashboard-design-skill | skills/dashboard-design | design | 1.3k | MIT | 2026-12-03 | no | none | yes | — | Clean, honest dashboard UI: KPI tiles, charts, ranked lists, states. |
| 120 | ★ | Superdesign | superdesigndev/superdesign-skill | skills/superdesign | design | 1.1k | MIT | 2026-08-21 | ? | ? | yes | — | Design skill to turn AI-slop UI into shippable UI. |
| 121 | ★ | Hue | dominikmartn/hue | (root) | design | 975 | MIT | 2026-11-10 | no | none | yes | — | Learns any brand and turns it into a full design system. |
| 122 | ★ | Paper2Anything | quzhan51496/paper2anything | whole repo (5 skills) | design | 517 | Apache-2.0 | 2026-07-16 | no | ? | yes | — | Academic paper PDF to slides, poster, web page and more. |
| 123 | ★ | UI Craft | educlopez/ui-craft | whole repo (246 skills) | design | 498 | MIT | 2026-12-01 | no | none | yes | curl|sh in install path | Design engineering system for craft-level UI. |
| 124 | · | Brand Guidelines | anthropics/skills | skills/brand-guidelines | design | 203.9k | none | 2026-12-03 | no | none | yes | applies Anthropic's own brand | Template for applying a company brand; useful as a pattern only. |
| 125 | · | Open Design | nexu-io/open-design | whole repo (562 skills) | design | 110.8k | Apache-2.0 | 2026-12-03 | optional (BYOK) | Node.js | yes | app-sized (562 skills) | Local-first design agent workspace; many design skills inside. Hallmark came from this ecosystem. |
| 126 | · | OpenAI Skills (Codex catalog) | openai/skills | whole repo (44 skills) | design | 29.3k | none | 2026-10-28 | optional (Figma, others) | varies | yes | no license file; made for Codex; imagegen excluded before | Figma design skills, Playwright, deploys. Check Claude compatibility per skill. |
| 127 | · | Anti-Slop | miqdadbadjuber/anti-slop | whole repo (7 skills) | design | 10.7k | MIT | 2026-11-29 | no | none | yes | — | Rules to filter generic AI UI, copy and code. Overlaps Taste/Hallmark. |
| 128 | · | GZH Design | isjiamu/gzh-design-skill | (root) | design | 4.5k | NOASSERTION | 2026-10-21 | no | none | yes | license NOASSERTION; docs in Chinese | Markdown to styled HTML for WeChat articles, 6 themes. |
| 129 | · | Markdown Viewer Visuals | markdown-viewer/skills | documd-visuals | design | 3.4k | CC-BY-4.0 | 2026-10-05 | no | none | yes | CC-BY-4.0 | Diagrams and visualizations directly in Markdown. |
| 130 | · | UX/UI Agent Skills | plugin87/ux-ui-agent-skills | tests/fixtures/bad/bare-paths/.claude/skills/leaky | design | 3.3k | MIT | 2026-11-18 | no | none | yes | — | Design-system skills: DTCG tokens, WCAG audits, brand kits, critique. |
| 131 | · | Unslop Anything | erkamyaman/unslop-anything | skills/unslop-anything | design | 2.5k | MIT | 2026-12-02 | no | none | yes | — | Finds and fixes AI-looking UI. Overlaps Unslop. |
| 132 | · | TypeUI | bergside/typeui | whole repo (4 skills) | design | 2.3k | NOASSERTION | 2026-10-22 | no | none | yes | license NOASSERTION | Design-system fundamentals for better AI UI. |
| 133 | · | Beautify README | oil-oil/beautify-github-readme | skills/beautify-github-readme | design | 2.0k | MIT | 2026-12-03 | no | none | yes | — | Makes GitHub READMEs look good and read well. |
| 134 | · | OPC Skills | resciencelab/opc-skills | whole repo (13 skills) | design | 2.0k | Apache-2.0 | 2026-12-03 | ? | ? | yes | — | Solopreneur skills incl. logo creator, banner creator, domain hunter. |
| 135 | · | Academic PPTX | gabberflast/academic-pptx-skill | (root) | design | 1.8k | MIT | 2026-07-14 | no | Python | yes | — | Academic talks, defenses and grant briefings as PPTX. |
| 136 | · | TerraVision | patrickchugh/terravision | skills/terravision-cloud-diagrams | design | 1.7k | AGPL-3.0 | 2026-11-26 | no | Python, Graphviz | yes | AGPL-3.0 | Cloud architecture diagrams to and from Terraform. |
| 137 | · | Material 3 | hamen/material-3-skill | skills/material-3 | design | 1.6k | MIT | 2026-07-15 | no | none | yes | — | Material Design 3 components, tokens and theming. |
| 138 | · | GPT Image 2 PPT | juneyaooo/gpt-image2-ppt-skills | (root) | design | 1.5k | Apache-2.0 | 2026-11-30 | yes (OpenAI) | none | yes | — | Clone a .pptx layout with gpt-image-2 and fill your content. |
| 139 | · | Unslop UI | felipebasurto/unslop-ui | skills/unslop-ui | design | 1.1k | MIT | 2026-11-25 | no | none | yes | — | Removes AI tells from UI copy, charts and dashboards. |
| 140 | · | SeeCode | aryanutkarsh/seecode | skills/seecode | design | 1.1k | MIT | 2026-11-24 | no | none | yes | — | Animated, explorable diagrams from a short JSON spec. |
| 141 | · | Live Panel | ythx-101/live-panel-skill | (root) | design | 882 | MIT | 2026-11-12 | no | Node.js | yes | — | Animated architecture diagram from one JSON or Excalidraw file. |
| 142 | · | Power Design | itsssssjack/power-design | (root) | design | 825 | NOASSERTION | 2026-08-10 | no | none | yes | license NOASSERTION | Slides that do not look AI-made: brand DNA and codified layouts. |
| 143 | · | Slides Maker | addsumtech/slides_maker | skills/slide-maker | design | 721 | MIT | 2026-12-02 | no | Python | yes | — | Papers, code and docs to natively editable PPTX with real charts. |
| 144 | · | Qiaomu Design | joeseesun/qiaomu-design | (root) | design | 701 | MIT | 2026-10-13 | no | none | yes | docs partly Chinese | Anti-AI-look design advisor with a 58-site design-system library. |
| 145 | · | SVG Diagram | bybit-exchange/svg-diagram | (root) | design | 690 | MIT | 2026-09-03 | no | none | yes | — | Architecture and flow diagrams as hand-placed, linted SVG. |
| 146 | · | Tastemaker | codeswithroh/tastemaker | whole repo (2 skills) | design | 646 | MIT | 2026-10-11 | no | none | yes | — | Grounds AI UI in real reference images and a saved taste profile. |
| 147 | · | Tinte | railly/tinte | whole repo (3 skills) | design | 637 | MIT | 2026-11-17 | no | none | yes | — | Compiles a design identity into a skill plus tokens. |
| 148 | · | Designer Skills (Julian) | julianoczkowski/designer-skills | whole repo (8 skills) | design | 619 | Apache-2.0 | 2026-07-06 | no | none | yes | — | Skills for designers who prototype with AI coding tools. |
| 149 | · | Frontend Slides Editable | archlizheng/frontend-slides-editable | (root) | design | 573 | MIT | 2026-07-01 | no | none | yes | — | Editable HTML decks with drag-resize and reordering. Fork-like of Frontend Slides. |
| 150 | · | Craft | diego3g/craft | whole repo (8 skills) | design | 554 | NOASSERTION | 2026-11-23 | no | none | yes | license NOASSERTION | Design brief, screens with all states, critique. |
| 151 | · | Luobo PPT | zhouwei713/luobo-ppt | (root) | design | 542 | MIT | 2026-10-22 | no | ? | yes | docs in Chinese | Generates and polishes editable native PPT. |
| 152 | · | Sketchy | ddkbs/sketchy | skill | design | 537 | MIT | 2026-11-30 | no | none | yes | — | Layout engine for hand-drawn AI diagrams. |
| 153 | · | PPT Design Skill | sunchaokun/ppt-design-skill | skill | design | 534 | MIT | 2026-09-16 | optional (image gen) | ? | yes | — | Precise PPT design with build mode and many styles. |
| 154 | · | Brand Identity | fatihaydost/brand-identity-skill | whole repo (2 skills) | design | 523 | MIT | 2026-12-03 | no | none | yes | — | Logo, type and palette designed together as one system. |
| 155 | · | System Atlas | inkboard/system-atlas | skills/system-atlas | design | 473 | MIT | 2026-09-01 | no | none | yes | — | Architecture discussion to an explorable isometric atlas. |
| 156 | · | Posterly | chenruishuo/posterly | (root) | design | 449 | AGPL-3.0 | 2026-11-29 | no | Chromium | yes | AGPL-3.0 | Academic conference posters as one HTML file, printed to PDF. |
| 157 | · | Archscribe | lazypay/archscribe | (root) | design | 391 | MIT | 2026-07-15 | no | none | yes | — | Hand-drawn, dark animated architecture diagrams, editable Excalidraw. |
| 158 | · | Refero Design | referodesign/refero_skill | skills/refero-design | design | 381 | MIT | 2026-11-25 | yes (Refero account) | Refero MCP | yes | — | Research-first design from 150K real app screens. |
| 159 | · | PPTX Nova | hustcer/pptx-nova | whole repo (2 skills) | design | 364 | Apache-2.0 | 2026-12-03 | no | ? | yes | — | Create, edit and translate PowerPoint files for agents. |
| 160 | · | Consulting PPT Design | likaku/mck-ppt-design-skill | (root) | design | 360 | Apache-2.0 | 2026-11-03 | no | Python (python-pptx) | yes | — | Consulting-style decks, 70 layout patterns. |
| 161 | · | Tufte | aref-vc/tufte-claude-skill | (root) | design | 354 | MIT | 2026-06-15 | no | none | yes | — | Charts that follow Tufte's rules. |
| 162 | · | Excalidraw CLI | swiftlysingh/excalidraw-cli | skills/excalidraw-cli | design | 322 | MIT | 2026-12-02 | no | Node.js | yes | — | Editable Excalidraw diagrams from text or JSON. |

### Motion (39)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 163 | ★★ | Emil Kowalski Skills | emilkowalski/skills | whole repo (21 skills) | motion | 62.4k | MIT | 2026-12-02 | no | none | yes | — | UI animation craft from a well-known design engineer: animate, animation vocabulary, performance, Apple-style design. |
| 164 | ★★ | Transitions.dev | jakubantalik/transitions.dev | whole repo (5 skills) | motion | 6.7k | NOASSERTION | 2026-12-03 | no | Node.js | yes | license NOASSERTION | 43+ crafted UI transitions plus skills to apply and polish them in your app. |
| 165 | ★★ | OneTake | feitangyuan/onetake | (root) | motion | 4.7k | NOASSERTION | 2026-12-03 | no | HyperFrames or Remotion | yes | license NOASSERTION | Motion films with one continuous camera, no slide cuts; each beat grows out of the last. Distinct look. |
| 166 | ★★ | Huashu Motion | alchaincyf/huashu-motion | skills/huashu-motion | motion | 3.4k | MIT | 2026-11-23 | no | Node.js | yes | docs partly Chinese | Product launch films from code, with music; point at a frame to change it. |
| 167 | ★★ | Anidoodle | alexgreensh/anidoodle | whole repo (2 skills) | motion | 2.6k | Apache-2.0 | 2026-11-05 | no | none | yes | — | Art and animation as code: illustrations, loops, web art and scored films in dozens of styles. |
| 168 | ★ | Jakub Krehel Skills | jakubkrehel/skills | whole repo (16 skills) | motion | 13.4k | MIT | 2026-11-19 | no | none | yes | — | Interface polish skills: better motion, layout, colors, accessibility. Small and focused. |
| 169 | ★ | Huashu Art Motion | alchaincyf/huashu-art-motion | (root) | motion | 8.2k | MIT | 2026-11-28 | optional (OpenAI images) | Node.js | yes | docs in Chinese | Animates paintings in 35 art styles with 9 narration patterns. |
| 170 | ★ | Scroll Craft | nateherkai/scroll-craft | plugins/nateherk-design/skills/scroll-craft | motion | 5.7k | MIT | 2026-09-30 | no | none | yes | — | Premium, immersive scroll-driven websites. |
| 171 | ★ | Bang Motion | bangtutorial/bang-motion | (root) | motion | 3.5k | MIT | 2026-09-15 | optional (Gemini) | Three.js | yes | — | Browser motion graphics: openers, promos, bumpers, kinetic type, five explainer styles. |
| 172 | ★ | Oil Motion | oil-oil/oil-motion | (root) | motion | 3.2k | MIT | 2026-11-29 | no | Node.js | yes | — | Scroll- and cursor-driven web animation. |
| 173 | ★ | Reanimate | niazmorshed2007/reanimate | skills/reanimate | motion | 3.1k | MIT | 2026-10-31 | no | none | yes | — | Reverse-engineers any animation frame by frame, then checks the copy moves the same. |
| 174 | ★ | Pixel2Motion | nolangz/pixel2motion | (root) | motion | 2.8k | MIT | 2026-08-21 | no | none | yes | — | Raster logo to smooth SVG animation, HTML demo and GIF/video preview. |
| 175 | ★ | Animate | cth9191/animate | plugins/animate/skills/animate | motion | 2.7k | MIT | 2026-10-05 | no | ffmpeg | yes | — | Procedural animation in 7 styles as single-file canvas videos, with storyboard check-ins. |
| 176 | ★ | PaperMorph | dozentwelve/papermorph | whole repo (1 skills) | motion | 2.6k | MIT | 2026-12-01 | no | none | yes | — | Turns a book into an animated, narrated, interactive web experience. |
| 177 | ★ | Motionmaxxing | tejashmakwana/motionmaxxing | (root) | motion | 2.0k | Apache-2.0 | 2026-10-06 | no | none | yes | — | Rules that make AI-made motion graphics look like a motion designer made them. |
| 178 | ★ | Kubai Icons | kubai087/kubai-icons | whole repo (3 skills) | motion | 1.7k | NOASSERTION | 2026-12-03 | no | none | yes | license NOASSERTION | Animated icons in one consistent style (line, duotone). |
| 179 | ★ | Cinetic | leonxlnx/cinetic | skills/cinetic | motion | 1.7k | MIT | 2026-11-29 | no | Node.js, Remotion | yes | — | Cinematic launch films and motion design from code. From the Taste Skill author. |
| 180 | ★ | Line Art Animation | jdhruv14/line-art-animation | whole repo (2 skills) | motion | 1.5k | MIT | 2026-11-28 | no | TypeScript | yes | — | Animated line-art SVG figures that walk and react; skill plus library. |
| 181 | ★ | Rossark Motion | rossark0/rossark-motion-skill | (root) | motion | 1.0k | MIT | 2026-10-22 | no | Node.js | yes | — | Any SVG to a polished 60 fps animation. |
| 182 | ★ | Genjutsu | athevon/genjutsu | whole repo (20 skills) | motion | 932 | NOASSERTION | 2026-11-16 | no | Three.js | yes | license NOASSERTION | Creative coding skills: motion, micro-interactions, design systems across web and native. |
| 183 | ★ | Motion Graphics Skills | charlie947/motion-graphics-skills | whole repo (15 skills) | motion | 891 | MIT | 2026-10-11 | no | Three.js | yes | — | 13 skills for launch-grade motion graphics: animated charts, launch films, loop covers. |
| 184 | ★ | Lemo Wake | lemomo-ai/lemo-wake | whole repo (3 skills) | motion | 428 | NOASSERTION | 2026-10-17 | ? | ? | yes | license NOASSERTION | One still image to a seamless ~5 s loop (MP4, GIF, WebP, Live Photo). |
| 185 | ★ | Motion2Code | lovisdotio/motion2code | skills/motion2code | motion | 373 | MIT | 2026-10-20 | optional (Gemini) | none | yes | — | Rebuilds a motion design video as looping SVG + GSAP code, checked frame by frame. |
| 186 | · | Collage B-roll | pyang5166/gbro-collage-broll | (root) | motion | 2.1k | MIT | 2026-07-15 | yes (Gemini) | Python, HyperFrames, ffmpeg | yes | — | Halftone paper-collage B-roll with approval gates. |
| 187 | · | Claude Animation Skills | artemnovitckii/claude-animation-skills | whole repo (11 skills) | motion | 1.9k | NOASSERTION | 2026-11-17 | no | Three.js | yes | license NOASSERTION | 11 reel styles with no footage: low-poly, voxel, Kurzgesagt-like, map routes. |
| 188 | · | Barty Motion Graphics | barty-bart/motion-graphics | whole repo (6 skills) | motion | 1.7k | NOASSERTION | 2026-10-13 | no | HyperFrames/Remotion | yes | license NOASSERTION | Explainer presets (default, engaging, high energy), B-roll, sound effects. |
| 189 | · | Motion Video Kit | echris6/motion-video-kit | business-motion-film | motion | 1.5k | MIT | 2026-10-14 | no | Three.js | yes | — | Business motion films with an independent critic loop. |
| 190 | · | Claude Motion Design | howseen-ai/claude-motion-design | skill/motion-design | motion | 922 | MIT | 2026-10-04 | optional (Gemini) | Python, Playwright, ffmpeg | yes | — | Motion design videos in pure code (HTML + Playwright + ffmpeg). |
| 191 | · | Spine Animation AI | genielabsopensource/spine-animation-ai | whole repo (2 skills) | motion | 868 | NOASSERTION | 2026-08-26 | ? | Spine | yes | license NOASSERTION | Spine 2D skeletal animation: auto-rig and animate. |
| 192 | · | MotLab | staryone/motlab | whole repo (3 skills) | motion | 675 | Apache-2.0 | 2026-12-02 | no | Chromium (WebCodecs) | yes | — | Video as code: canvas scenes rendered in headless Chrome, with a review viewer. |
| 193 | · | Opus Video Skills | tuzhechen2005/opus-video-skills | whole repo (2 skills) | motion | 609 | NOASSERTION | 2026-11-16 | no | ffmpeg, Three.js | yes | license NOASSERTION | Kinetic reels and painted animation, every frame and note in code. |
| 194 | · | Product Launch Motion | abubakrchan/product-launch-motion | whole repo (2 skills) | motion | 574 | MIT | 2026-10-21 | no | HyperFrames, Playwright, ffmpeg | yes | — | Dribbble-style product launch videos: one continuous shape, springs, a driving cursor. |
| 195 | · | Scrolltide AI Studio | scrolltide/ai-studio-skill | skills/scrolltide-ai-studio | motion | 464 | NOASSERTION | 2026-12-03 | no | none | yes | license NOASSERTION | Scroll films, layered parallax and self-drawing paths for websites. |
| 196 | · | Dashi Animation Style | chuspeeism/dashi-animationstyle | (root) | motion | 463 | NOASSERTION | 2026-10-13 | no | ffmpeg, Whisper | yes | license NOASSERTION; docs in Chinese | Spoken explainer to animation in 7 drawn styles, all code, no image model. |
| 197 | · | Blueprint Animation | moguzbulbul/blueprint-animation | (root) | motion | 449 | NOASSERTION | 2026-09-27 | no | none | yes | license NOASSERTION | Animated before/after UX redesign, explained step by step. |
| 198 | · | What If Animation | kelano86/what-if-animation | (root) | motion | 449 | MIT | 2026-10-30 | no | ? | yes | — | One topic line to a finished "what if" animation on a free model. |
| 199 | · | Lemo Animi | lemomo-ai/lemo-animi | plugin/skills/lemo-animi | motion | 369 | NOASSERTION | 2026-11-23 | yes (image model) | ? | yes | license NOASSERTION | Stop-motion shorts in eight material styles from one line. |
| 200 | · | Riso Window Seat | sevenevesai/riso-windowseat | whole repo (3 skills) | motion | 328 | MIT | 2026-10-28 | no | none | yes | — | Procedural risograph films in single HTML files. |
| 201 | · | Animation Styles | deenukhan/animation-styles | (root) | motion | 320 | MIT | 2026-11-10 | no | Node.js, Remotion | yes | — | 39 animation styles in Remotion, each shown on the same 5 s film. |

### 3D (34)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 202 | ★★ | Claude Code Game Studios | donchitos/claude-code-game-studios | whole repo (78 skills) | 3d | 41.9k | MIT | 2026-11-09 | optional (Stability for art) | game engine of choice | yes | telemetry mention | A full game-dev studio: 49 agents and 75 workflow skills, from concept to release. |
| 203 | ★★ | Godogen | htdt/godogen | whole repo (2 skills) | 3d | 7.5k | MIT | 2026-11-21 | optional (asset generation) | Godot | yes | — | Skills to build whole games in Godot, including asset generation and an engine guide. |
| 204 | ★★ | Blender Skills (el4cteo) | el4cteo/blender-skills | whole repo (28 skills) | 3d | 4.6k | MIT | 2026-12-01 | optional (Gemini) | Blender 5.3, Python | yes | GPU helpful | Professional Blender workflows: modeling, animation, rigging, asset QA. Fills the Blender gap. |
| 205 | ★★ | Three.js Game Skills | majidmanzarpour/threejs-game-skills | whole repo (10 skills) | 3d | 3.4k | MIT | 2026-11-27 | optional (Gemini, ElevenLabs for assets) | Three.js, Playwright | yes | — | Playable, polished Three.js browser games: gameplay, graphics, UI and QA skills. |
| 206 | ★★ | Dream Loop | achimala/dream-loop | (root) | 3d | 2.6k | MIT | 2026-12-02 | yes (Gemini images) | Blender, Node.js | yes | — | Impressive 3D visuals with Blender plus image gen and a critic sub-agent loop. |
| 207 | ★★ | Shader Skills | gokayfem/shader-skills | skills/shader-art-coding | 3d | 721 | MIT | 2026-11-28 | optional (Gemini) | Node.js | yes | — | Procedural GLSL library (197 functions, 21 modules) for agents. Fills the shader gap; very visual. |
| 208 | ★ | Gamedev Agent Skills | gamedev-skills/awesome-gamedev-agent-skills | whole repo (80 skills) | 3d | 13.0k | Apache-2.0 | 2026-11-30 | optional (Replicate) | engine of choice | yes | name says awesome, but it holds 80 real skills | 79 game-dev skills with a router for Godot, Unity, Unreal, Roblox, Three.js. |
| 209 | ★ | Animated Story Shorts | mromidev/claude-animated-shorts | (root) | 3d | 6.0k | MIT | 2026-11-01 | no | Three.js, Remotion | yes | — | Animated story shorts with 2D characters in a 3D world. |
| 210 | ★ | Blender Skills (arjun988) | arjun988/blender-skills | whole repo (188 skills) | 3d | 5.8k | MIT | 2026-11-06 | optional (OpenAI) | Blender, MCP | yes | — | 94 Blender specialist skills, blockout to engine export. Overlaps el4cteo. |
| 211 | ★ | Unreal Engine Skills | epicgames/unreal-engine-skills-for-claude-code-plugin | whole repo (3 skills) | 3d | 2.1k | MIT | 2026-10-27 | no | Unreal Engine | yes | official (Epic Games) | Official Epic plugin: Unreal MCP and skills. |
| 212 | ★ | 3DViz Pro Max | viettranx/3dviz-pro-max | skills/3dviz-pro-max | 3d | 1.6k | MIT | 2026-09-11 | no | Three.js or Blender | yes | — | Idea to a Three.js/Blender scene from 223 recipes. |
| 213 | ★ | Three.js Awesome Graphics | scottstts/threejs-awesome-graphics-agent-skills | whole repo (28 skills) | 3d | 1.1k | MIT | 2026-11-27 | no | Node.js, Three.js | yes | GPU helpful | 28 Three.js skills for great-looking scenes and games. Overlaps listed Three.js Skills; check depth. |
| 214 | ★ | Diorama | sloemo01/diorama | (root) | 3d | 803 | MIT | 2026-11-16 | no | Node.js, Three.js | yes | — | Detailed Three.js dioramas in pixel-art or toon looks. Very visual. |
| 215 | ★ | 3D Icon | samyost1/3dicon | skills/3dicon | 3d | 689 | MIT | 2026-11-07 | yes (image and video models) | Python, ffmpeg | yes | — | One prompt to a looping animated 3D icon with real transparency. |
| 216 | ★ | Open 3D Skills | moh4696/open-3d-skills | whole repo (9 skills) | 3d | 621 | MIT | 2026-11-30 | optional (Gemini) | Three.js | yes | curl|sh in install path | Eight skills for 3D and animated websites: scenes, scroll films, transitions. |
| 217 | ★ | Guizang Game Skill | op7418/guizang-game-skill | (root) | 3d | 549 | AGPL-3.0 | 2026-11-11 | optional (Suno music) | Three.js | yes | AGPL-3.0 | Builds a playable browser 3D action game from scratch; includes a demo. |
| 218 | ★ | Cutaway | nyxera0x/cutaway | (root) | 3d | 537 | MIT | 2026-11-06 | no | Node.js, Three.js, Playwright, ffmpeg | yes | near Teardown in idea | One picture to a 3D object that takes itself apart. |
| 219 | ★ | Image to Sculpt | gokayfem/image-to-sculpt | skills/image-to-sculpt | 3d | 490 | MIT | 2026-11-08 | optional (Gemini) | Blender | yes | — | One image to a 3D sculpt checked against that image from several views. |
| 220 | · | Pascal Editor | pascalorg/editor | whole repo (5 skills) | 3d | 26.0k | MIT | 2026-12-03 | no | Node.js | yes | app with skills | Open 3D architecture editor; skills for architect and furniture fit. |
| 221 | · | melonJS Skills | melonjs/melonjs | whole repo (27 skills) | 3d | 6.5k | MIT | 2026-12-02 | no | melonJS | yes | engine repo with skills | Skills for the melonJS 2D/3D HTML5 game engine. |
| 222 | · | SolidWorks Automation | wzyn20051216/solidworks-automation-skill | whole repo (6 skills) | 3d | 3.0k | MIT | 2026-12-03 | no | SolidWorks/AutoCAD (Windows) | yes | — | Desktop CAD automation: drawings, fillets, threads. |
| 223 | · | Vork | voyager-so/vork | skills/vork | 3d | 2.2k | NOASSERTION | 2026-12-02 | no | GPU (Vulkan/Metal), Node.js | yes | license NOASSERTION; native engine | 3D, VFX and motion graphics engine in Rust for agents. |
| 224 | · | Unity Skills | besty0728/unity-skills | whole repo (10 skills) | 3d | 2.0k | MIT | 2026-12-03 | no | Unity | yes | — | Automation skills for Unity. |
| 225 | · | Game Dev Agentic Skills | thedivergentai/game-dev-agentic-skills | whole repo (184 skills) | 3d | 1.0k | LGPL-3.0 | 2026-10-16 | no | Godot/Unity | yes | LGPL-3.0 | Godot 4 and Unity skills with genre blueprints. |
| 226 | · | GodotPrompter | jame581/godotprompter | whole repo (70 skills) | 3d | 1.0k | MIT | 2026-12-01 | no | Godot 4 | yes | — | Domain skills for Godot 4 development. |
| 227 | · | House Plan Designer | zwd11/house-plan-designer | (root) | 3d | 924 | MIT | 2026-11-13 | ? | ? | yes | docs in Chinese | Floor plan image to an editable 2D/3D interior design. |
| 228 | · | Inkworks | moh4696/inkworks-skill | skills/inkworks | 3d | 826 | MIT | 2026-11-25 | optional (Gemini) | Three.js | yes | curl|sh in install path | Interactive 3D how-it-works pages drawn like an engineering sheet. |
| 229 | · | Three.js Architecture Effects | lhlgithub/threejs-architecture-effects | (root) | 3d | 786 | MIT | 2026-09-22 | no | Three.js | yes | — | Self-assembling interactive 3D architecture. |
| 230 | · | Machine | airsuphq/machine-skill | (root) | 3d | 781 | MIT | 2026-10-13 | no | Node.js, Three.js | yes | near-duplicate of Teardown | Photoreal physics simulation of any machine in one HTML file, plus a film. |
| 231 | · | CAD Skill | flowful-ai/cad-skill | (root) | 3d | 766 | NOASSERTION | 2026-11-09 | no | Python, CadQuery | yes | license NOASSERTION | Parametric 3D-printable models with CadQuery. |
| 232 | · | Ruic Holo Card | hruiccc/ruic-card-skill | (root) | 3d | 717 | NOASSERTION | 2026-11-01 | no | Three.js, Blender (optional) | yes | license NOASSERTION; docs in Chinese | Draggable holographic 3D trading-card web pages from one line. |
| 233 | · | Unreal Engine C++ Skills | quodsoler/unreal-engine-skills | whole repo (31 skills) | 3d | 492 | MIT | 2026-09-28 | no | Unreal Engine | yes | — | 27 Unreal C++ skills: gameplay, rendering, networking. |
| 234 | · | Blueprint (3D house) | nyxera0x/blueprint | (root) | 3d | 373 | MIT | 2026-11-24 | ? | Three.js | yes | — | Sketch, floor plan or references to a 3D house that builds itself. |
| 235 | · | Bambu Studio AI | heyixuan2/bambu-studio-ai | (root) | 3d | 302 | MIT | 2026-11-30 | ? | Bambu Studio | yes | — | 3D printing on Bambu Lab printers: finds and prepares models. |

### Development (122)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 236 | ★★ | Skill Creator | anthropics/skills | skills/skill-creator | development | 203.9k | none | 2026-12-03 | no | Python | no | license in folder LICENSE.txt | Anthropic's skill for creating, testing and improving skills. Core tool for the ecosystem. |
| 237 | ★★ | gstack | garrytan/gstack | whole repo (72 skills) | development | 143.3k | MIT | 2026-12-03 | optional (OpenAI/Gemini second opinion) | Node.js, browser | no | curl|sh in install path; telemetry mention | Garry Tan's skill set: review, QA in a real browser, destructive-command guard, PRs with evidence. |
| 238 | ★★ | Caveman | juliusbrussee/caveman | whole repo (28 skills) | development | 124.6k | Apache-2.0 | 2026-12-01 | no | local proxy (optional) | no | curl|sh in install path; runs a local proxy | Cuts tokens by making the agent answer tersely; with compress and stats tools. Very popular. |
| 239 | ★★ | Addy Osmani Agent Skills | addyosmani/agent-skills | whole repo (26 skills) | development | 122.3k | MIT | 2026-12-03 | no | none | no | — | Production engineering skills: accessibility, API design, browser testing, CI/CD, code review, debugging. |
| 240 | ★★ | Security Audit (Cloudflare) | cloudflare/security-audit-skill | skills/security-audit | development | 81.9k | MIT | 2026-09-14 | no | none | no | official (Cloudflare) | Multi-phase security audits with independently verified findings. Likely the "Security Audit" Emre could not identify. |
| 241 | ★★ | Last 30 Days | mvanhorn/last30days-skill | skills/last30days | development | 80.0k | MIT | 2026-12-03 | optional (some sources need keys) | Python | no | — | Researches a topic across Reddit, X, YouTube, HN and more for the last 30 days. |
| 242 | ★★ | Humanizer | blader/humanizer | (root) | development | 76.5k | MIT | 2026-11-19 | no | none | no | — | Removes signs of AI writing from text. Very popular, simple. |
| 243 | ★★ | Marketing Skills | coreyhaines31/marketingskills | whole repo (53 skills) | development | 64.1k | MIT | 2026-12-03 | optional (some skills) | none | no | — | CRO, copywriting, SEO, analytics and growth skills. The most popular marketing set. |
| 244 | ★★ | Scientific Agent Skills | k-dense-ai/scientific-agent-skills | whole repo (177 skills) | development | 59.4k | MIT | 2026-11-30 | optional (some skills) | Python | yes | curl|sh in install path | 177 science skills (biology, chemistry, data analysis, plots). Large, well used. |
| 245 | ★★ | Obsidian Skills | obsidianmd/obsidian-skills | whole repo (7 skills) | development | 56.0k | MIT | 2026-11-26 | no | Obsidian | no | official (Obsidian) | Official skills for Obsidian Markdown, Bases, JSON Canvas and the CLI. |
| 246 | ★★ | Planning with Files | othmanadi/planning-with-files | whole repo (18 skills) | development | 28.3k | MIT | 2026-11-28 | no | none | no | — | Persistent file-based plans for long agent tasks; survives crashes and context resets. |
| 247 | ★★ | Compound Engineering | everyinc/compound-engineering-plugin | whole repo (46 skills) | development | 26.3k | MIT | 2026-12-03 | no | none | no | official (Every) | Every's plugin: plan, build, review, compound learnings. Widely used workflow. |
| 248 | ★★ | Trail of Bits Skills | trailofbits/skills | whole repo (99 skills) | development | 8.6k | CC-BY-SA-4.0 | 2026-12-02 | no | varies (Semgrep, CodeQL) | no | CC-BY-SA-4.0; security tooling | Security research and audit skills from Trail of Bits. |
| 249 | ★ | ECC | affaan-m/ecc | whole repo (1089 skills) | development | 315.6k | MIT | 2026-12-01 | optional (media skills) | Node.js, Python | no | curl|sh in install path; very large (1,000+ skills) | Agent harness: skills, instincts, memory, security, research-first workflow. |
| 250 | ★ | PDF | anthropics/skills | skills/pdf | development | 203.9k | none | 2026-12-03 | no | Python | no | source-available license in folder | Read, fill, merge, split and create PDFs. |
| 251 | ★ | DOCX | anthropics/skills | skills/docx | development | 203.9k | none | 2026-12-03 | no | Python, LibreOffice | no | source-available license in folder | Create and edit Word documents with tracked changes. |
| 252 | ★ | XLSX | anthropics/skills | skills/xlsx | development | 203.9k | none | 2026-12-03 | no | Python, LibreOffice | no | source-available license in folder | Spreadsheets with formulas, formatting and charts. |
| 253 | ★ | MCP Builder | anthropics/skills | skills/mcp-builder | development | 203.9k | none | 2026-12-03 | no | Python or Node.js | no | license in folder LICENSE.txt | Guide for building good MCP servers. |
| 254 | ★ | Webapp Testing | anthropics/skills | skills/webapp-testing | development | 203.9k | none | 2026-12-03 | no | Python, Playwright | no | license in folder LICENSE.txt | Tests local web apps with Playwright and screenshots. |
| 255 | ★ | Claude Mem | thedotmack/claude-mem | whole repo (47 skills) | development | 121.5k | Apache-2.0 | 2026-12-02 | no | Node.js, local worker | no | curl|sh in install path; telemetry mention; runs a background service | Persistent memory across sessions; captures and compresses what the agent did. |
| 256 | ★ | Agent Reach | panniantong/agent-reach | agent_reach/skill | development | 116.9k | MIT | 2026-11-24 | optional (some platforms) | Python | no | — | Lets the agent read and search Twitter, Reddit, YouTube, GitHub and more. |
| 257 | ★ | Understand Anything | egonex-ai/understand-anything | whole repo (9 skills) | development | 95.3k | MIT | 2026-11-25 | no | Node.js | yes | overlaps Graphify | Turns code into an interactive knowledge graph you can explore. |
| 258 | ★ | Career Ops | career-ops-hq/career-ops | whole repo (11 skills) | development | 86.3k | MIT | 2026-12-03 | no | Node.js, Playwright | no | — | Job search agent: scans boards, scores roles, tailors CVs. |
| 259 | ★ | I Have ADHD | ayghri/i-have-adhd | whole repo (2 skills) | development | 63.8k | MIT | 2026-12-01 | no | none | no | — | Makes the agent lead with the answer; ADHD-friendly output. |
| 260 | ★ | Academic Research Skills | imbad0202/academic-research-skills | whole repo (5 skills) | development | 59.5k | NOASSERTION | 2026-12-02 | no | none | no | license NOASSERTION | Research, write, review and revise academic papers. |
| 261 | ★ | Open Code Review | alibaba/open-code-review | whole repo (4 skills) | development | 58.0k | Apache-2.0 | 2026-12-03 | no | ? | no | telemetry mention | Code review skills from Alibaba with a hybrid local/LLM design. |
| 262 | ★ | wshobson Agents | wshobson/agents | whole repo (185 skills) | development | 43.2k | MIT | 2026-12-02 | no | none | no | — | Big plugin marketplace: 185 skills plus agents and commands. |
| 263 | ★ | Oh My ClaudeCode | yeachan-heo/oh-my-claudecode | whole repo (85 skills) | development | 41.2k | MIT | 2026-12-03 | no | Node.js | no | — | Teams-first multi-agent orchestration for Claude Code. |
| 264 | ★ | Nuwa | alchaincyf/nuwa-skill | whole repo (16 skills) | development | 39.7k | MIT | 2026-11-21 | no | none | no | docs in Chinese | Distills a person's thinking (mental models, heuristics) into a skill. |
| 265 | ★ | Book to Skill | virgiliojr94/book-to-skill | (root) | development | 39.6k | MIT | 2026-12-03 | no | Python | no | — | Turns a technical book PDF into a skill to study and use. |
| 266 | ★ | Cybersecurity Skills (mukul975) | mukul975/anthropic-cybersecurity-skills | whole repo (818 skills) | development | 37.1k | Apache-2.0 | 2026-08-31 | no | Python | no | name suggests Anthropic but it is not from Anthropic; offensive techniques included | 817 security skills mapped to MITRE ATT&CK and NIST. |
| 267 | ★ | Context Mode | mksglu/context-mode | whole repo (13 skills) | development | 34.7k | NOASSERTION | 2026-12-03 | no | Node.js | no | license NOASSERTION | Keeps bulky tool output out of the context window. |
| 268 | ★ | Claude SEO | agricidaniel/claude-seo | whole repo (40 skills) | development | 34.4k | MIT | 2026-12-01 | optional (Ahrefs, DataForSEO) | Python | no | telemetry mention | 29 SEO sub-skills: technical, schema, GEO/AEO. |
| 269 | ★ | Google Workspace CLI | googleworkspace/cli | whole repo (95 skills) | development | 32.6k | Apache-2.0 | 2026-11-24 | yes (Google account) | gws CLI | no | community CLI under the googleworkspace org | 95 skills for Gmail, Calendar, Drive, Docs, Sheets via the CLI. |
| 270 | ★ | Claude Skills (alirezarezvani) | alirezarezvani/claude-skills | whole repo (502 skills) | development | 30.9k | MIT | 2026-12-03 | no | Python | no | — | 400+ skills across engineering, product, marketing, compliance. |
| 271 | ★ | PM Skills | phuryn/pm-skills | whole repo (72 skills) | development | 28.5k | MIT | 2026-11-08 | no | none | no | — | 100+ product management skills, discovery to growth. |
| 272 | ★ | Google Skills | google/skills | whole repo (229 skills) | development | 25.5k | Apache-2.0 | 2026-12-03 | optional (Google Cloud) | gcloud | no | official (Google) | 229 skills for Google products and Google Cloud. |
| 273 | ★ | ARIS | wanshuiyin/auto-claude-code-research-in-sleep | whole repo (197 skills) | development | 20.4k | MIT | 2026-12-02 | optional (second model) | none | no | — | Markdown-only skills for autonomous ML research with cross-model review. |
| 274 | ★ | Context Engineering Skills | muratcankoylan/agent-skills-for-context-engineering | whole repo (26 skills) | development | 18.5k | MIT | 2026-11-27 | no | none | no | — | Context engineering and multi-agent architecture skills. |
| 275 | ★ | Skill Seekers | yusufkaraaslan/skill_seekers | whole repo (26 skills) | development | 15.4k | MIT | 2026-11-27 | no | Python | no | — | Converts docs sites, repos and PDFs into skills. |
| 276 | ★ | AI Research Skills | orchestra-research/ai-research-skills | whole repo (98 skills) | development | 15.0k | MIT | 2026-10-11 | no | Python | no | — | 98 AI research and engineering skills (training, inference, evals). |
| 277 | ★ | Socratic Tutor (Jane Street) | janestreet/agent_skills | socratic-tutor | development | 14.9k | MIT | 2026-11-30 | no | none | no | official (Jane Street) | Socratic tutoring skill from Jane Street. |
| 278 | ★ | Rust Anything | erkamyaman/rust-anything | whole repo (3 skills) | development | 13.4k | Apache-2.0 | 2026-12-02 | no | Rust toolchain | no | — | Rewrites an app in Rust piece by piece, checked against the original. |
| 279 | ★ | Hugging Face Skills | huggingface/skills | whole repo (19 skills) | development | 11.5k | Apache-2.0 | 2026-12-02 | optional (HF token) | Python | no | official (Hugging Face) | Hugging Face Hub, datasets, training and cloud skills. |
| 280 | ★ | CCPM | automazeio/ccpm | skill/ccpm | development | 8.5k | MIT | 2026-11-04 | no | GitHub CLI | no | — | Project management with GitHub Issues and worktrees. |
| 281 | ★ | Waza | tw93/waza | whole repo (16 skills) | development | 7.7k | MIT | 2026-11-18 | no | none | no | telemetry mention | Everyday engineering habits as skills: check, hunt, think, read. |
| 282 | ★ | Autoresearch | uditgoenka/autoresearch | whole repo (7 skills) | development | 6.9k | MIT | 2026-12-01 | no | none | no | — | Autonomous goal-directed iteration loops. |
| 283 | ★ | Dev Browser | sawyerhood/dev-browser | skills/dev-browser | development | 6.8k | MIT | 2026-11-03 | no | Node.js, Chromium | no | — | Gives the agent a web browser it can drive. |
| 284 | ★ | n8n Skills | czlonkowski/n8n-skills | whole repo (15 skills) | development | 6.8k | MIT | 2026-11-18 | no | n8n | no | — | Build correct n8n workflows. |
| 285 | ★ | SwiftUI Pro | twostraws/swiftui-agent-skill | swiftui-pro | development | 6.7k | MIT | 2026-10-26 | no | Xcode | no | — | SwiftUI guidance from Paul Hudson (Hacking with Swift). |
| 286 | ★ | Anthony Fu Skills | antfu/skills | whole repo (15 skills) | development | 6.1k | MIT | 2026-11-27 | no | none | no | — | Curated skills from Anthony Fu: PRs, triage, dependency upgrades. |
| 287 | ★ | tstack | t3dotgg/tstack | whole repo (9 skills) | development | 4.5k | MIT | 2026-11-11 | no | GitHub CLI | no | — | Theo's daily skills: babysit PRs, council, full send. |
| 288 | ★ | Expo Skills | expo/skills | whole repo (25 skills) | development | 4.3k | MIT | 2026-12-03 | optional (EAS account) | Node.js | no | official (Expo) | Expo and EAS: app stores, hosting, upgrades. |
| 289 | ★ | Agent Toolkit for AWS | aws/agent-toolkit-for-aws | whole repo (233 skills) | development | 3.8k | Apache-2.0 | 2026-12-03 | yes (AWS account) | AWS CLI | no | official (AWS) | Official AWS skills, plugins and MCP servers. |
| 290 | ★ | DeepMind Science Skills | google-deepmind/science-skills | whole repo (40 skills) | development | 3.7k | Apache-2.0 | 2026-11-10 | no | Python | no | official (Google DeepMind) | AlphaFold, AlphaGenome and other science workflows. |
| 291 | ★ | Cloudflare Skills | cloudflare/skills | whole repo (24 skills) | development | 3.6k | Apache-2.0 | 2026-12-02 | yes (Cloudflare account) | Wrangler | no | official (Cloudflare) | Build on Cloudflare: Workers, Agents SDK, storage. |
| 292 | ★ | Playwright Skill | lackeyjb/playwright-skill | skills/playwright-skill | development | 3.3k | MIT | 2026-12-01 | no | Playwright | no | — | General-purpose Playwright browser automation. |
| 293 | ★ | Supabase Skills | supabase/agent-skills | whole repo (2 skills) | development | 3.2k | MIT | 2026-12-02 | no | none | no | official (Supabase) | Supabase and Postgres best practices. |
| 294 | ★ | Web Quality Skills | addyosmani/web-quality-skills | whole repo (6 skills) | development | 3.2k | MIT | 2026-08-24 | no | Lighthouse | no | — | Web quality via Lighthouse and Core Web Vitals. |
| 295 | ★ | CC Safety Net | kenryu42/cc-safety-net | skills/cc-safety-net | development | 2.2k | MIT | 2026-12-03 | no | Node.js | no | — | Blocks destructive git and file commands before they run. |
| 296 | · | REA | morluto/rea | .cursor-plugin/skills/reverse-engineer-anything | development | 488.1k | MIT | 2026-12-03 | no | varies | no | reverse engineering down to binaries | Reverse-engineer apps and binaries with agents. |
| 297 | · | Doc Co-authoring | anthropics/skills | skills/doc-coauthoring | development | 203.9k | none | 2026-12-03 | no | none | no | license in folder LICENSE.txt | Structured workflow for writing docs together. |
| 298 | · | Skills CLI (find-skills) | vercel-labs/skills | whole repo (5 skills) | development | 42.1k | MIT | 2026-12-03 | no | Node.js | no | telemetry mention | The npx skills tool; includes a find-skills skill. |
| 299 | · | Codex Plugin for Claude Code | openai/codex-plugin-cc | whole repo (3 skills) | development | 35.7k | Apache-2.0 | 2026-07-08 | yes (OpenAI/Codex) | Codex CLI | no | official (OpenAI) | Use Codex from Claude Code to review code or delegate tasks. |
| 300 | · | Vercel Agent Skills (rest) | vercel-labs/agent-skills | whole repo (9 skills) | development | 35.4k | none | 2026-11-20 | no | none | no | no license file | React best practices, composition patterns, deploy. Web Design Guidelines from it is already listed. |
| 301 | · | Claude Bughunter | elementalsouls/claude-bughunter | whole repo (85 skills) | development | 33.9k | MIT | 2026-12-03 | no | security tools | no | offensive security | 85 bug-bounty and red-team skills. |
| 302 | · | Claude HUD | jarrodwatts/claude-hud | skills/hud | development | 29.4k | MIT | 2026-12-01 | no | Node.js | no | — | Shows context usage, tools and agents as you work. |
| 303 | · | Elephant Goldfish Model | google/elephant-goldfish-model | whole repo (8 skills) | development | 24.7k | Apache-2.0 | 2026-12-03 | no | none | no | from Google | Design and review software with agents. |
| 304 | · | Humanizer (Chinese) | op7418/humanizer-zh | (root) | development | 24.3k | MIT | 2026-09-23 | no | none | no | docs in Chinese | Chinese version of Humanizer. |
| 305 | · | SuperClaude | superclaude-org/superclaude_framework | whole repo (9 skills) | development | 24.0k | MIT | 2026-11-27 | no | Python | no | — | Config framework: commands, personas and modes for Claude Code. |
| 306 | · | Khazix Skills | kkkkhazix/khazix-skills | whole repo (6 skills) | development | 22.8k | MIT | 2026-11-18 | no | none | no | docs in Chinese | Small set: goal setting and personal workflows. |
| 307 | · | NotebookLM (unofficial) | teng-lin/notebooklm-py | (root) | development | 20.5k | MIT | 2026-12-03 | no (Google login) | Python | no | unofficial API; uses your Google login; curl|sh in install path | Programmatic access to NotebookLM. |
| 308 | · | SkillOpt | microsoft/skillopt | whole repo (5 skills) | development | 19.5k | MIT | 2026-12-02 | no | Python | no | — | Optimizes natural-language skills from traces. |
| 309 | · | Prompt Master | nidhinjs/prompt-master | (root) | development | 16.5k | MIT | 2026-10-22 | no | none | no | — | Writes accurate prompts for any AI tool. |
| 310 | · | Plannotator | backnotprop/plannotator | whole repo (24 skills) | development | 16.3k | Apache-2.0 | 2026-12-03 | no | Node.js | no | curl|sh in install path | Annotate and review agent plans and code. |
| 311 | · | Cangjie | kangarooking/cangjie-skill | whole repo (36 skills) | development | 13.5k | MIT | 2026-10-02 | no | none | no | docs in Chinese | Distills books, long videos and podcasts into skills. |
| 312 | · | Full-Stack Skills (jeffallan) | jeffallan/claude-skills | whole repo (72 skills) | development | 12.6k | MIT | 2026-12-01 | no | none | no | — | 71 full-stack specialist skills. |
| 313 | · | GEO SEO | zubair-trabzada/geo-seo-claude | whole repo (16 skills) | development | 12.1k | MIT | 2026-12-03 | no | Python | no | curl|sh in install path | AI-search (GEO) optimization audits. Overlaps Claude SEO. |
| 314 | · | Claude Ads | agricidaniel/claude-ads | whole repo (34 skills) | development | 11.5k | MIT | 2026-12-02 | optional (ad platforms) | none | no | — | Paid-media audits across 12 ad platforms. |
| 315 | · | App Store Compliance | mjmirza/app-store-compliance | whole repo (5 skills) | development | 10.8k | NOASSERTION | 2026-12-03 | no | none | no | license NOASSERTION | Pre-submission checks to avoid App Store and Play rejections. |
| 316 | · | Harness | revfactory/harness | whole repo (2 skills) | development | 9.4k | Apache-2.0 | 2026-09-28 | no | none | no | — | Meta-skill that designs agent teams and their skills. |
| 317 | · | Android Reverse Engineering | simoneavogadro/android-reverse-engineering-skill | plugins/android-reverse-engineering/skills/android-reverse-engineering | development | 8.8k | Apache-2.0 | 2026-10-12 | no | jadx, apktool | no | — | Android app reverse engineering. |
| 318 | · | Social Media Research | scrapecreators/social-media-research-skills | whole repo (13 skills) | development | 8.7k | MIT | 2026-08-26 | yes (ScrapeCreators) | none | no | — | Outlier posts, comment mining, competitor research. |
| 319 | · | Product Manager Skills | deanpeters/product-manager-skills | whole repo (215 skills) | development | 8.2k | NOASSERTION | 2026-11-13 | no | none | no | license NOASSERTION | PM framework skills. Overlaps PM Skills. |
| 320 | · | GEPA Optimize Anything | gepa-ai/gepa | whole repo (1 skills) | development | 7.7k | MIT | 2026-11-30 | optional (LLM) | Python | no | — | Reflective optimization of prompts and code. |
| 321 | · | jscpd Skills | kucherenko/jscpd | whole repo (5 skills) | development | 6.7k | MIT | 2026-11-29 | no | jscpd | no | tool repo with skills | Copy/paste detection and refactoring skills. |
| 322 | · | Avoid AI Writing | conorbronsdon/avoid-ai-writing | whole repo (10 skills) | development | 6.5k | MIT | 2026-12-02 | no | none | no | — | Audits and rewrites AI writing patterns. Overlaps Humanizer. |
| 323 | · | .NET Skills | dotnet/skills | whole repo (117 skills) | development | 6.4k | MIT | 2026-12-03 | no | .NET SDK | no | official (.NET team) | Skills for .NET and C#. |
| 324 | · | LinkedIn Skills | sergebulaev/linkedin-skills | whole repo (26 skills) | development | 6.4k | MIT | 2026-12-01 | no | none | no | — | 12 LinkedIn writing and growth skills. |
| 325 | · | Fast Anything | el4cteo/fast-anything | skills/fast-anything | development | 5.7k | Apache-2.0 | 2026-12-01 | no | profiler of choice | no | — | Profiles an app and ports only the slow 5% to a faster language. |
| 326 | · | Gemini API Skills | google-gemini/gemini-skills | whole repo (4 skills) | development | 5.0k | Apache-2.0 | 2026-12-03 | yes (Gemini) | none | no | official (Google) | Skills for the Gemini API, SDK and Live API. |
| 327 | · | Council of High Intelligence | 0xnyk/council-of-high-intelligence | whole repo (2 skills) | development | 4.9k | MIT | 2026-12-03 | no | none | no | — | Structured multi-perspective deliberation for hard decisions. |
| 328 | · | Builder.io Skills | builderio/skills | whole repo (28 skills) | development | 4.7k | MIT | 2026-12-03 | no | none | no | — | Skills from Builder.io. |
| 329 | · | NVIDIA Skills | nvidia/skills | whole repo (702 skills) | development | 4.3k | Apache-2.0 | 2026-12-03 | optional (NVIDIA NIM) | varies | no | official (NVIDIA) | 700 skills for NVIDIA products. |
| 330 | · | Golang Skills | samber/cc-skills-golang | whole repo (46 skills) | development | 4.0k | MIT | 2026-12-01 | no | Go | no | — | 46 Go skills. |
| 331 | · | Continuous Claude | parcadei/continuous-claude-v3 | whole repo (160 skills) | development | 4.0k | MIT | 2026-11-16 | no | hooks | no | — | Context management with ledgers and handoffs. |
| 332 | · | SwiftUI Expert | avdlee/swiftui-agent-skill | skills/swiftui-expert-skill | development | 4.0k | MIT | 2026-11-06 | no | Xcode | no | — | SwiftUI best practices; overlaps SwiftUI Pro. |
| 333 | · | CTF Skills | ljagiello/ctf-skills | whole repo (12 skills) | development | 3.8k | MIT | 2026-12-03 | no | security tools | no | — | Solves CTF challenges: web, pwn, crypto, forensics. |
| 334 | · | cc-sdd | gotalab/cc-sdd | whole repo (154 skills) | development | 3.8k | MIT | 2026-10-22 | no | none | no | — | Spec-driven development harness. |
| 335 | · | Browserbase Skills | browserbase/skills | whole repo (19 skills) | development | 3.8k | none | 2026-11-17 | yes (Browserbase) | none | no | no license file | Official web-access skills for Browserbase. |
| 336 | · | Vue Skills | vuejs-ai/skills | whole repo (8 skills) | development | 3.4k | MIT | 2026-10-23 | no | none | no | — | Vue 3 best practices and composables. |
| 337 | · | Microsoft Skills | microsoft/skills | whole repo (215 skills) | development | 3.3k | MIT | 2026-12-03 | optional (Azure) | varies | no | official (Microsoft) | Skills for Microsoft SDKs and Azure. |
| 338 | · | Delegate Skills | amelnagdy/delegate-skills | whole repo (20 skills) | development | 2.7k | MIT | 2026-12-02 | no | other agent CLIs | no | telemetry mention | Delegates a task to another coding agent CLI, reviews the diff. |
| 339 | · | Deep Research Skills | weizhena/deep-research-skills | whole repo (20 skills) | development | 2.6k | MIT | 2026-08-23 | no | none | no | — | Structured deep research with human checkpoints. |
| 340 | · | Scientific Writer | k-dense-ai/claude-scientific-writer | whole repo (80 skills) | development | 2.6k | MIT | 2026-11-11 | optional | Python | no | — | Scientific writing with citations and reports. |
| 341 | · | Apify Skills | apify/agent-skills | whole repo (7 skills) | development | 2.5k | none | 2026-11-23 | yes (Apify) | none | no | no license file; curl|sh in install path | Apify actor development and web data skills. |
| 342 | · | Terraform Skill | antonbabenko/terraform-skill | skills/terraform-skill | development | 2.5k | NOASSERTION | 2026-11-19 | no | Terraform | no | license NOASSERTION | Terraform/OpenTofu testing, modules, CI/CD. |
| 343 | · | WordPress Skills | wordpress/agent-skills | whole repo (20 skills) | development | 2.4k | NOASSERTION | 2026-11-30 | no | WordPress | no | license NOASSERTION | Blocks, themes, plugins, Playground blueprints. |
| 344 | · | Code Review Skill | awesome-skills/code-review-skill | (root) | development | 2.4k | MIT | 2026-09-08 | no | none | no | — | Code review guidance across React, Vue, Rust, TypeScript and more. |
| 345 | · | KiCad Happy | aklofas/kicad-happy | whole repo (11 skills) | development | 1.8k | MIT | 2026-11-24 | optional (part suppliers) | KiCad | yes | — | Electronics design in KiCad: schematics, BOM, EMC. |
| 346 | · | Brooks Lint | hyhmrright/brooks-lint | whole repo (13 skills) | development | 1.6k | MIT | 2026-12-02 | no | none | no | — | Code quality reviews based on classic engineering books. |
| 347 | · | Launch Your Agent | anthropics/launch-your-agent | whole repo (2 skills) | development | 1.6k | Apache-2.0 | 2026-09-23 | yes (Anthropic API) | none | no | official (Anthropic) | Takes a founder from idea to a live Claude Managed Agent. |
| 348 | · | dzhng Skills | dzhng/skills | whole repo (38 skills) | development | 1.5k | MIT | 2026-11-13 | no | none | no | — | Specs, unattended builds, plus cinematic-shot and launch-video skills. |
| 349 | · | Skill Codex | skills-directory/skill-codex | plugins/skill-codex/skills/codex | development | 1.5k | MIT | 2026-10-21 | yes (OpenAI Codex) | Codex CLI | no | — | Delegates prompts to Codex. |
| 350 | · | WebPerf Snippets | nucliweb/webperf-snippets | whole repo (18 skills) | development | 1.5k | MIT | 2026-12-03 | no | browser | no | — | Tested JS snippets to measure and debug web performance. |
| 351 | · | VibeSec | behisecc/vibesec-skill | (root) | development | 1.4k | Apache-2.0 | 2026-11-26 | no | none | no | — | Helps write secure code and avoid common vulnerabilities. |
| 352 | · | SAST Skills | utkusen/sast-skills | whole repo (32 skills) | development | 1.4k | MIT | 2026-10-23 | no | none | no | — | Finds vulnerabilities in web and mobile code. |
| 353 | · | iOS Simulator Skill | conorluddy/ios-simulator-skill | ios-simulator-skill/skills/ios-simulator-skill | development | 1.3k | MIT | 2026-11-08 | no | Xcode | no | — | Xcode CLI and Simulator control with compact output. |
| 354 | · | Axiom | charleswiltgen/axiom | whole repo (125 skills) | development | 1.3k | MIT | 2026-12-02 | no | Xcode | no | — | 125 skills for iOS and Apple platforms. |
| 355 | · | HashiCorp Skills | hashicorp/agent-skills | whole repo (20 skills) | development | 949 | MPL-2.0 | 2026-11-04 | no | Terraform, Vault | no | official (HashiCorp); MPL-2.0 | Skills for HashiCorp products. |
| 356 | · | Docker Skills | docker/skills | whole repo (11 skills) | development | 663 | Apache-2.0 | 2026-12-02 | no | Docker | no | official (Docker) | Build, run and debug containers. |
| 357 | · | DevOps Skills | akin-ozer/cc-devops-skills | whole repo (31 skills) | development | 347 | Apache-2.0 | 2026-07-26 | no | varies | no | — | 31 DevOps skills. |

## Dropped

Looked at and dropped, so they are not looked at again.

| Repo | Reason |
|---|---|
| digitalsamba/agent-video-toolkit | Renamed claude-code-video-toolkit; rejected in review #9 (public file-host fallback). Re-check only if that fallback is gone. |
| pbakaus/impeccable | Rejected in review #19 (hooks download and run a native binary). |
| iart-ai/motion-skills | Rejected in review #22 (no installable skill in the repo). |
| wiltodelta/remove-ai-watermarks | Removes AI watermarks and provenance data; reputational risk for the gallery. |
| guillaumemeyer/watermarks-remover | Same: strips AI watermarks. |
| arekejoker/qwen21-nsfw-pose-skill | NSFW image generation. |
| tanweai/pua | Pressure-prompt gimmick, no license. |
| sickn33/agentic-awesome-skills | Aggregator of 3,000+ skills copied from other repos (unclear ownership). |
| davila7/claude-code-templates | Registry/CLI of copied components, not one skill. |
| aiskillstore/marketplace | Marketplace mirror of 7,000+ skills, no license. |
| jeremylongshore/tons-of-skills-marketplace | Marketplace of 5,000+ skills, aggregator. |
| leoyeai/agent-master-skills | Aggregated 2,700+ skills. |
| majiayu000/claude-skill-registry | Catalog of 300,000 skills, aggregator. |
| microck/ordinary-claude-skills | Aggregated collection, license NOASSERTION. |
| anbeime/skill | Skill store re-publishing others' skills. |
| composiohq/awesome-claude-skills | Awesome list (holds copies of skills), no license. |
| travisvn/awesome-claude-skills | Awesome list. |
| voltagent/awesome-agent-skills | Awesome list. |
| hesreallyhim/awesome-claude-code | Awesome list. |
| behisecc/awesome-claude-skills | Awesome list. |
| prat011/awesome-llm-skills | Awesome list with copies, no license. |
| composio-community/awesome-claude-plugins | Awesome list, no license. |
| ccplugins/awesome-claude-code-plugins | Awesome list. |
| bergside/awesome-design-skills | List of DESIGN.md files; overlaps listed Awesome DESIGN.md. |
| underleveledbuilder/awesome-short-drama-skills | Awesome list. |
| anthropics/claude-plugins-official | Directory of plugins, not one skill; pick plugins from it individually. |
| anthropics/claude-plugins-community | Read-only community mirror, directory. |
| github/awesome-copilot | Copilot-focused collection of instructions and skills; directory. |
| brycewang-stanford/auto-empirical-research-skills | Aggregated 23,000 skills. |
| brycewang-stanford/awesome-journal-skills | Aggregated journal skill packs. |
| a5c-ai/babysitter | 2,000+ generated skills; orchestration framework. |
| mohitagw15856/pm-claude-skills | 1,300 generated skills; very broad. |
| klotzkette/claude-fuer-deutsches-recht | 3,000+ German-law skills; out of scope. |
| youmind-openlab/nano-banana-pro-prompts-recommend-skill | Prompt library for a paid image model, no license. |
| threerocks/hand-drawn-styles | Outputs prompts only. |
| learnprompt/awesome-seedance | Prompt library. |
| rediumvex/ai-video-generator-claude | Writes prompts for a paid video model only. |
| cclank/lanshu-awesome-ai-video-kit | Prompt kit for paid video models. |
| jnmetacode/ai-shortfilm-prompts | Prompt writer only. |
| liangdabiao/seedance2-storyboard-generator | Prompt writer only, no license. |
| masonmosen/muse-video-prompt-skill | Prompt writer for one product. |
| smixs/visual-skills | Prompt syntax for paid video models; CC-BY. |
| leeguooooo/image-use | Uses a ChatGPT subscription session instead of the API (terms risk); curl|sh install. |
| jcodesmore/ai-website-cloner-template | Clones other people's websites (copyright risk). |
| rubenhassid1/remake | Pixel-for-pixel website copies (copyright risk). |
| boyang-hu/website-rebuild-skill | Website cloning from minified code. |
| jakeschincariol/replica-skill | Clones apps. |
| jakeschincariol/console-skill | Ports console games you own; legal grey area. |
| rehan-remade/universal-modder | Game modding and decompiling; legal grey area. |
| dreammis/social-auto-upload | Uploader that logs into social accounts with cookies; not a creative skill. |
| jakeschincariol/day-trader-skill | Trading. |
| jakeschincariol/trader-skill | Trading. |
| tradermonty/claude-trading-skills | Trading. |
| galleonlabs/hypergrok-trading-desk | Crypto trading. |
| internet-court/internet-court-skill | Crypto (ERC-7710) commerce. |
| nirholas/cryptocurrency.cv | Crypto news API. |
| krillinai/opencreator | App; skills are internal templates. |
| yikart/aitoearn | App; skills are copied dev skills. |
| paperclipai/paperclip | App; skills are internal dev tooling. |
| langgenius/dify | App; skills are internal dev tooling. |
| lobehub/lobehub | App; internal dev skills. |
| cherryhq/cherry-studio | App; internal dev skills. |
| bytedance/deer-flow | Agent harness; skills are internal. |
| agentscope-ai/qwenpaw | Assistant app. |
| zhayujie/cowagent | Assistant app. |
| alibaba/nacos | Service platform; skill incidental. |
| wasp-lang/open-saas | Boilerplate; skills incidental. |
| reactive-resume/reactive-resume | App; internal dev skills. |
| eclipse-theia/theia | IDE; internal skills. |
| jetbrains/thinkrail | IDE; internal skills. |
| nexu-io/opengame | App-sized game agent; skills mostly internal dev tooling. |
| sharpai/deepcamera | Surveillance camera platform; out of scope. |
| zhaoxuya520/reverse-skill | Offensive security router; curl|sh install; out of scope for a showcase. |
| snailsploit/claude-red | Offensive security library. |
| yaklang/hack-skills | Offensive security; curl|sh install. |
| shanraisshan/claude-code-best-practice | Guide repo; skills are examples. |
| ykdojo/claude-code-tips | Tips repo; license NOASSERTION. |
| zebbern/claude-code-guide | Guide repo with copied skills. |
| florianbruniaux/claude-code-ultimate-guide | Guide repo. |
| wesammustafa/claude-code-quest | Course repo. |
| jnmetacode/superpowers-zh | Chinese translation of Superpowers (listed). |
| vinvcn/mattpocock-skills-zh-cn | Chinese translation of Matt Pocock Skills (listed). |
| haidrrrry/claude-remotion-skill | Near-duplicate of the listed official Remotion skills. |
| nvidia/skillspector | Security scanner for skills, not a skill to showcase (useful for reviews). |
| cisco-ai-defense/skill-scanner | Skill security scanner; useful for reviews, not a showcase item. |
| asgeirtj/system_prompts_leaks | Leaked system prompts, not skills. |
| yang0/handraw-style | Prompt gallery. |
| lunarxuan/image-prompt-reverse | Prompt reverse-engineering only. |
| dacnay816y62-hub/cinema-dna-21x9x3 | Prompt writer, no license. |
| ruvnet/ruflo | Swarm harness with 400 skills; app-sized, not a showcase skill. |
| shareai-lab/learn-claude-code | Tutorial repo. |
| luongnv89/claude-howto | Guide repo. |
| anthropics/claude-cookbooks | Notebooks, not skills. |
| anthropics/claude-quickstarts | Starter projects. |
| metabase/metabase | App; internal dev skills. |
| tw93/mole | Mac cleaner app. |
| ccusage/ccusage | Usage tool; internal skills. |
| screenpipe/screenpipe | Screen recorder app. |
| librechat-ai/librechat | App; internal dev skills. |
| langfuse/langfuse | App; internal dev skills. |

## Category supply

| Category | ★★ | ★ | · | Total |
|---|---|---|---|---|
| Video | 4 | 14 | 32 | 50 |
| Image | 4 | 9 | 15 | 28 |
| Design | 13 | 32 | 39 | 84 |
| Motion | 5 | 18 | 16 | 39 |
| 3D | 6 | 12 | 16 | 34 |
| Development | 13 | 47 | 62 | 122 |
| **All** | 45 | 132 | 180 | 357 |

Where supply is thin:
- **Image:** fewest strong picks. Many image repos are prompt libraries for paid models (dropped) or need a paid image API. Free, local ones are mostly pixel art and code-drawn illustration.
- **3D:** good on Three.js, Blender and game dev; only one real shader skill (Shader Skills). Several 3D items need Blender or a GPU.
- **Video:** large supply, but many items are Chinese short-drama or talking-head packs, prompt writers for paid models, or app-sized editors. Few need no key and no GPU.
- **Audio/music:** no category for it; only two music skills found above 300 stars (placed under Video).
- **Charts and maps:** few dedicated skills (Lieflat Charts, AVA, Tufte; MapStage for maps).
- **Design and development:** plenty. Development was capped to the best-known and official sets.

Rank notes: ★★ items are distinct from what is already listed, widely used, and either make a visible result or are a staple. Several ★ items overlap a listed skill and are marked as such.

