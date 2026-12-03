# Skill longlist (discovery run)

**Date:** 2026-12-03. Research only: nothing installed or run; no security review yet. Later nightly runs review and add.

**Status:** work in progress, pushed in steps. The last commit says how many candidates it holds.

**Columns:** Tier ★★ strong (list soon), ★ good, · fine but low priority. Stars, license and last push come from the GitHub search API on 2026-12-03 (repo level; "none" means no license file found, NOASSERTION means GitHub could not read it). Path is the skill folder; "whole repo (N skills)" means a plugin or collection. "Visual" says whether the skill makes something you can see. API key "optional" means it works without one. Flags are notes from reading README and SKILL.md only, not findings.


## Longlist


### Video (37)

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
| 15 | ★ | MapStage | hopechen067/mapstage | mapstage | video | 549 | MIT | 2026-10-25 | no | MapLibre, HyperFrames/Remotion | yes | — | Animated map scenes for history videos in an antique parchment look. Distinct. |
| 16 | ★ | Take One | talsiach/take-one | (root) | video | 525 | MIT | 2026-11-24 | ? | Node.js, ffmpeg | yes | — | Launch videos, ads and music videos from one line: script, visuals, voice, music, edit, review. |
| 17 | · | OpenMotion | nexu-io/openmotion | whole repo (432 skills) | video | 18.5k | Apache-2.0 | 2026-12-03 | yes (several, BYOK) | Node.js, Python | yes | app-sized; most skills are dev tooling | Reference video to editable motion graphics; an app rather than a skill. |
| 18 | · | Shuohao Short-drama Skills | eternityspring/shuohao-skills | whole repo (7 skills) | video | 7.5k | Apache-2.0 | 2026-11-09 | yes (MiniMax/OpenAI/Qwen) | ? | yes | docs in Chinese | AI short-drama preproduction: characters, outline, sets, script, storyboard. |
| 19 | · | Drama Skills | zenstory-ai/drama-skills | whole repo (13 skills) | video | 5.4k | MIT | 2026-12-01 | ? | Python | yes | docs in Chinese | Novel to short drama or motion comic: script, look, storyboard, prompts, edit. |
| 20 | · | OpenStoryline | fireredteam/firered-openstoryline | whole repo (7 skills) | video | 3.8k | Apache-2.0 | 2026-07-31 | ? | Python | yes | — | Intention-driven video editing agent from FireRed. App-sized. |
| 21 | · | Vox Director | alisa0808/vox-director | (root) | video | 3.4k | MIT | 2026-10-05 | yes (Atlas Cloud) | ffmpeg | yes | — | Topic to Vox-style paper-collage explainer, end to end on a paid model host. |
| 22 | · | Story to Hand-drawn Video | gnipbao/story-to-handdrawn-video | skill-package/story-to-handdrawn-video | video | 2.6k | MIT | 2026-09-22 | ? | Remotion | yes | docs in Chinese | Story text or images to a hand-drawn diary-comic animation (MP4). |
| 23 | · | BaoCut | jimliu/baocut | whole repo (27 skills) | video | 1.9k | NOASSERTION | 2026-12-03 | ? | ffmpeg | yes | curl|sh in install path; license NOASSERTION | Video agent with an editable timeline: transcribe, subtitle, translate, dub, cut. App-sized. |
| 24 | · | Vibe Knowledge Film | heychengc/vibe-knowledge-film | (root) | video | 1.8k | NOASSERTION | 2026-12-02 | ? | ffmpeg, Playwright | yes | license NOASSERTION; docs in Chinese | Short knowledge films in a copied viral style, with storyboard and sound effects. |
| 25 | · | CapCut CLI | renezander030/capcut-cli | skills/capcut-edit | video | 1.3k | MIT | 2026-11-29 | no | Node.js | no | unofficial CapCut tool | Edits CapCut/JianYing project files: subtitles, timing, speed. Not a renderer. |
| 26 | · | ReelBench Skills | eternityspring/reelbench-skills | whole repo (3 skills) | video | 1.3k | Apache-2.0 | 2026-11-09 | no | ffmpeg | no | — | Small tools to scrub, split into shots and sync AI video clips. |
| 27 | · | Director | s1dashu/director | (root) | video | 896 | MIT | 2026-08-10 | ? | ? | yes | — | Multi-mode video direction: research, script, shots, media, delivery. |
| 28 | · | Claude Shorts | agricidaniel/claude-shorts | (root) | video | 687 | MIT | 2026-07-11 | no | Remotion, Whisper, ffmpeg | yes | — | Long video to shorts with animated captions. Overlaps OpenShorts. |
| 29 | · | Video Recap Skills | zenstory-ai/video-recap-skills | whole repo (2 skills) | video | 669 | MIT | 2026-11-27 | ? | Python, ffmpeg | yes | docs in Chinese | Narrated video recaps with auto shot cuts; exports CapCut drafts. No GPU needed. |
| 30 | · | Kinetograph | 0xs4n4tg/kinetograph | whole repo (8 skills) | video | 562 | Apache-2.0 | 2026-12-02 | no | Node.js | yes | — | Programmatic video engine for agents with its own skills. Remotion-like. |
| 31 | · | AI Promo Video Maker | liyupi/ai-promo-video-maker | (root) | video | 520 | MIT | 2026-10-09 | ? | Node.js, Python, Remotion, Playwright | yes | docs in Chinese | Product name or URL in, researched promo video with real 4K screenshots out. |
| 32 | · | Claude Shorts Skills | fahniazz/claude-shorts-skills | whole repo (4 skills) | video | 512 | MIT | 2026-12-03 | no | Remotion, Three.js | yes | curl|sh in install path | 3D cartoon and Minecraft-style story Shorts made locally. |
| 33 | · | Video Editor Skills (Resolve) | appariciojunior/video-editor-skills | whole repo (12 skills) | video | 506 | NOASSERTION | 2026-10-23 | no | DaVinci Resolve | yes | license NOASSERTION | First-pass edits in DaVinci Resolve: transcript cuts, B-roll, music, captions. |
| 34 | · | Video Studio (DevRel) | aaitor/skill-video-studio | whole repo (1 skills) | video | 411 | MIT | 2026-11-27 | no | HyperFrames, Playwright, ffmpeg | yes | — | Product videos from real browser capture with branding and local mastering. |
| 35 | · | Social Account Doctor | juneyaooo/social-account-doctor | (root) | video | 405 | MIT | 2026-09-19 | ? | ? | no | docs in Chinese | Audits short-video accounts and breaks down viral posts. Text output. |
| 36 | · | Showtime | faviovazquez/showtime | skills/showtime | video | 350 | MIT | 2026-10-17 | no | local models (GPU) | yes | curl|sh in install path | Local video studio: one sentence in, video rendered on your machine. |
| 37 | · | HTML Explainer | onemoh/html-explainer | (root) | video | 335 | MIT | 2026-11-16 | no | Node.js, Python | yes | docs in Chinese | Topic to narrated explainer with subtitles and cover, rendered locally from HTML. |

### Image (22)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 38 | ★★ | Anatomy | wheresryan22/anatomy | (root) | image | 30.3k | MIT | 2026-10-18 | no | none | yes | — | Detailed interactive isometric illustrations of machines and systems as polished SVG. The "Anatomy" Emre asked about. |
| 39 | ★★ | Baoyu Skills | jimliu/baoyu-skills | whole repo (23 skills) | image | 28.2k | MIT | 2026-11-20 | yes (choice of OpenAI, Gemini, Replicate, others) | Node.js, Python | yes | docs partly Chinese | 23 content-visual skills: article illustrations, comics, covers, infographics, slides, image compression. |
| 40 | ★★ | Agent Sprite Forge | 0x0funky/agent-sprite-forge | whole repo (5 skills) | image | 6.3k | MIT | 2026-12-02 | yes (OpenAI, Gemini or fal) | Python | yes | — | 2D sprite sheets, maps, transparent frames and animated GIFs from prompts. |
| 41 | ★★ | Claude Drawing Skill | cloveric/claude-drawing-skill | (root) | image | 536 | MIT | 2026-11-08 | no | Python | yes | — | Procedural illustration in 83 styles (ink wash, watercolour, ukiyo-e, stained glass) drawn with code. |
| 42 | ★ | Geo Sleuth | oldcircle/geo-sleuth | skills/geo-sleuth | image | 8.1k | MIT | 2026-12-02 | no | Python | yes | — | Finds where a photo was taken from map geometry, skylines and satellite views, and shows the evidence. |
| 43 | ★ | Sprite Gen | aldegad/sprite-gen | (root) | image | 4.5k | Apache-2.0 | 2026-12-01 | yes (image model host) | ? | yes | — | Clean 2D game sprites and animation atlases with alpha cleanup and frame extraction. |
| 44 | ★ | Mono Color | yanliudesign/mono-color-skill | (root) | image | 3.8k | MIT | 2026-09-02 | no | none | yes | — | One-ink editorial print images: warm paper, halftone photos, restrained type. |
| 45 | ★ | Sprite Stacking | danielwh2/sprite-stacking | skills/sprite-stacking | image | 1.4k | MIT | 2026-11-28 | optional (Gemini) | Python, Node.js | yes | — | Four pixel-art views to a fake-3D sprite you can spin. |
| 46 | ★ | Draw Your Font | danilo-znamerovszkij/draw-your-font | skills/draw-your-font | image | 897 | MIT | 2026-08-05 | no | Node.js | yes | — | Photo of your handwriting to a real font (TTF/WOFF), all local. |
| 47 | ★ | Spritecast | sunghwan0112/spritecast | skills/spritecast | image | 623 | MIT | 2026-12-03 | ? | ? | yes | — | Game sprites at your game's camera angle and art style: props, 8-direction walk cycles. |
| 48 | ★ | Pixel Path | jonwheatley/pixel-path | (root) | image | 350 | NOASSERTION | 2026-10-12 | no | none | yes | license NOASSERTION | Any two places to a pixel-art fly-through of the real road. |
| 49 | ★ | Codixel | mankidev/codixel | (root) | image | 341 | MIT | 2026-11-02 | no | none | yes | — | Pixel art know-how: animated game sprites and effects drawn in code. Pairs with pixelfx. |
| 50 | · | Garden Skills | conardli/garden-skills | whole repo (6 skills) | image | 16.2k | MIT | 2026-11-19 | yes (OpenAI image; optional TTS) | none | yes | docs partly Chinese | Six skills: web design engineer, GPT image, motion showreel, web video presentation, article layout. |
| 51 | · | GPT Image 2 Skill | wuyoscar/gpt-image2-skill | whole repo (2 skills) | image | 6.3k | MIT | 2026-11-08 | yes (OpenAI) | Python | yes | — | Prompt gallery plus skill and CLI for OpenAI image generation and editing. |
| 52 | · | Scenario Skills | scenario-labs/skills | whole repo (192 skills) | image | 4.6k | MIT | 2026-12-02 | yes (Scenario account) | Python | yes | — | Images, video, audio and 3D via the Scenario platform; picks models and prices first. |
| 53 | · | ComfyUI MCP Skills | artokun/comfyui-mcp | whole repo (42 skills) | image | 979 | MIT | 2026-11-30 | optional (Comfy Cloud) | ComfyUI, Python, GPU | yes | curl|sh in install path; MCP-centred | Local control plane for ComfyUI with 40+ skills: LoRA training, color correction, workflows. |
| 54 | · | Smart Illustrator | axtonliu/smart-illustrator | (root) | image | 578 | MIT | 2026-06-26 | yes (Gemini) | none | yes | — | Article illustrations placed where they help, with cover learning. |
| 55 | · | Guizang Yingzao | op7418/guizang-yingzao-skill | yingzao | image | 543 | none | 2026-09-03 | yes (GPT image) | Node.js | yes | no license | Architecture and travel photos to art-directed editorial posters. |
| 56 | · | Creator Generalist | codepawl/creator-generalist | whole repo (22 skills) | image | 407 | MIT | 2026-11-28 | optional (Gemini, ElevenLabs) | Blender, ffmpeg, Three.js | yes | — | 22 skills for 2D and 3D art: painting, stylized backgrounds, video edit. |
| 57 | · | Surreal Pop Collage | 2998980-hue/surreal-pop-collage | (root) | image | 365 | MIT | 2026-08-08 | yes (image model) | none | yes | docs partly Chinese | Photo to surreal pop collage with one impossible giant object. |
| 58 | · | Oil Icon | oil-oil/oil-icon | (root) | image | 353 | MIT | 2026-11-16 | no | none | yes | — | Whole icon sets in one consistent style. |
| 59 | · | Xiaohu IP Studio | xiaohuailabs/xiaohu-ip-studio | (root) | image | 306 | MIT | 2026-06-26 | yes (image model) | none | yes | docs in Chinese | Article illustrations starring a fixed character from an IP library. |

### Design (74)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 | ★★ | PPTX | anthropics/skills | skills/pptx | design | 203.9k | none | 2026-12-03 | no | Python, LibreOffice | yes | source-available license in folder (not open source) | Anthropic's skill to create and edit PowerPoint decks. Widely used, visual output. |
| 61 | ★★ | Archify | tt-a1i/archify | whole repo (6 skills) | design | 102.8k | Apache-2.0 | 2026-12-01 | no | none | yes | — | Idea, plan or codebase to an interactive diagram or one-page answer; 10 diagram types, story video. Distinct from Diagram Design (interactive). |
| 62 | ★★ | Frontend Slides | zarazhangrui/frontend-slides | whole repo (2 skills) | design | 33.6k | MIT | 2026-06-23 | no | Node.js (optional) | yes | — | Beautiful web slide decks using the agent's frontend skills. Very popular, clear visual result. |
| 63 | ★★ | Huashu Design | alchaincyf/huashu-design | (root) | design | 31.6k | MIT | 2026-11-23 | no | Node.js | yes | docs partly Chinese | One line to deliverable design: web/app prototypes, store graphics, editable PPTX, animation, infographics. |
| 64 | ★★ | Guizang PPT | op7418/guizang-ppt-skill | (root) | design | 30.8k | AGPL-3.0 | 2026-10-30 | no | none | yes | AGPL-3.0 | Polished HTML slide decks in editorial magazine and Swiss layouts, with social covers and a WebGL option. |
| 65 | ★★ | Kami | tw93/kami | whole repo (2 skills) | design | 12.7k | MIT | 2026-12-01 | no | none | yes | — | Layout rules and templates so agents export good-looking PDF, PNG and editable documents. |
| 66 | ★★ | Visual Explainer | nicobailon/visual-explainer | plugins/visual-explainer | design | 11.4k | MIT | 2026-11-25 | no | none | yes | curl|sh in install path | Rich HTML pages or slides for diagrams, diff reviews, plan audits and data tables. |
| 67 | ★★ | Draw.io Skill | agents365-ai/drawio-skill | skills/drawio-skill | design | 11.1k | MIT | 2026-12-03 | no | draw.io (optional export) | yes | — | Text, code, Terraform/K8s, SQL or OpenAPI to editable, tested draw.io diagrams. |
| 68 | ★★ | Meng To Skills | mengto/skills | whole repo (245 skills) | design | 9.0k | MIT | 2026-12-02 | optional (some use paid media APIs) | varies (Three.js, Blender for 3D ones) | yes | — | 245 skills for designers from the Design+Code founder: UI, 3D materials, motion. List notable ones separately later. |
| 69 | ★★ | App Store Screenshots | parthjadhav/app-store-screenshots | skills/app-store-screenshots | design | 8.1k | MIT | 2026-11-07 | ? | ? | yes | — | End-to-end App Store screenshot creation. Clear visual before/after, wide appeal. |
| 70 | ★★ | Lieflat Charts | larashero3-dotcom/lieflat-charts | (root) | design | 7.1k | NOASSERTION | 2026-11-12 | no | none | yes | license NOASSERTION | Data to polished interactive HTML charts. Fills the charts gap. |
| 71 | ★★ | Design Extract | manavarya09/design-extract | whole repo (25 skills) | design | 5.3k | MIT | 2026-12-02 | no | Node.js | yes | — | Extracts a website's full design system (DTCG tokens) with one command. |
| 72 | ★★ | Nothing Design | dominikmartn/nothing-design-skill | nothing-design | design | 2.9k | MIT | 2026-11-10 | no | none | yes | — | UI in the Nothing design language: monochrome, typographic, industrial. Distinct look. |
| 73 | ★ | Web Artifacts Builder | anthropics/skills | skills/web-artifacts-builder | design | 203.9k | none | 2026-12-03 | no | Node.js | yes | license in folder LICENSE.txt | Builds multi-component HTML artifacts with React, Tailwind and shadcn/ui. |
| 74 | ★ | OfficeCLI | iofficeai/officecli | whole repo (12 skills) | design | 33.8k | Apache-2.0 | 2026-12-01 | no | OfficeCLI binary | yes | curl|sh in install path; ships a native binary | Read, edit and build Word, Excel and PowerPoint files; includes 3D morph slide skills. |
| 75 | ★ | Unslop | heydamir/unslop | skills/unslop | design | 25.6k | CC-BY-4.0 | 2026-11-15 | no | none | yes | CC-BY-4.0 (not a code license) | Turns AI-looking vibecoded UI into a designed interface. Overlaps Taste/Hallmark. |
| 76 | ★ | Stitch Skills | google-labs-code/stitch-skills | whole repo (16 skills) | design | 16.0k | Apache-2.0 | 2026-12-03 | yes (Google Stitch account) | Stitch MCP | yes | official (Google Labs) | Official skills for Google Stitch: design to React, React Native, video. |
| 77 | ★ | Dashi PPT | chuspeeism/dashi-ppt-skill | skills/dashi-ppt | design | 11.5k | AGPL-3.0 | 2026-11-06 | no | none | yes | AGPL-3.0 | Browser-editable presentations in several themes, export to HTML/PDF/PPTX. |
| 78 | ★ | Guizang Social Card | op7418/guizang-social-card-skill | (root) | design | 8.4k | AGPL-3.0 | 2026-10-30 | no | none | yes | AGPL-3.0 | Xiaohongshu carousels and WeChat cover pairs in editorial/Swiss style. |
| 79 | ★ | Codex PPT (GPT-Image-2) | ningzimu/codex-ppt-skill | skills/codex-ppt | design | 8.4k | MIT | 2026-11-16 | yes (OpenAI images) | none | yes | — | Image-based PowerPoint decks from GPT-Image-2 slides. |
| 80 | ★ | Floorplan | haydenschmitty/floorplan | skills/floorplan | design | 7.5k | MIT | 2026-11-16 | no | none | yes | — | Interactive plain-English map of how your app fits together. |
| 81 | ★ | Answer Me With HTML | qingyuna/answer-me-with-html | skills/answer-me-with-html | design | 6.8k | MIT | 2026-12-03 | no | none | yes | — | Answers hard questions with a one-page HTML explainer. |
| 82 | ★ | IP as Logo | s1dashu/ip-as-logo-skill | (root) | design | 6.8k | MIT | 2026-11-06 | optional (image model) | none | yes | — | Simplified, rounded mascot logos. Complements Logo Design. |
| 83 | ★ | Apple Design | dickwu/apple-design-skill | (root) | design | 5.1k | MIT | 2026-11-27 | no | none | yes | — | UI/UX review against Apple HIG for Flutter, Tauri, Electron, React Native. |
| 84 | ★ | Make Interfaces Feel Better | jakubkrehel/make-interfaces-feel-better | skills/make-interfaces-feel-better | design | 4.5k | MIT | 2026-12-02 | no | none | yes | — | Small, concrete details that make an interface feel better. Same author as Jakub Krehel Skills. |
| 85 | ★ | Effective HTML | plannotator/effective-html | whole repo (8 skills) | design | 4.4k | MIT | 2026-11-24 | no | none | yes | — | Useful HTML artifacts: wireframes, prototypes, plans, diagrams. |
| 86 | ★ | Oil UI | oil-oil/oil-ui | whole repo (2 skills) | design | 4.2k | MIT | 2026-12-03 | no | none | yes | — | Explore distinct UI directions side by side, then refine against screenshots. |
| 87 | ★ | Obsidian Visual Skills | axtonliu/axton-obsidian-visual-skills | whole repo (3 skills) | design | 3.7k | MIT | 2026-06-26 | no | Obsidian (optional) | yes | — | Canvas, Excalidraw and Mermaid diagrams from text. |
| 88 | ★ | Designer Skills | owl-listener/designer-skills | whole repo (111 skills) | design | 3.6k | MIT | 2026-11-30 | no | none | no | — | 111 design-process skills: research, critique, design debt, systems. |
| 89 | ★ | Stack Diagram | caru-ini/stack-diagram | skills/stack-diagram | design | 3.1k | MIT | 2026-11-24 | no | Node.js | yes | — | Describe your stack in a sentence, get an architecture diagram with official logos. |
| 90 | ★ | SciPilot Figure | haojae/scipilot-figure-skill | (root) | design | 3.0k | MIT | 2026-06-15 | no | Python | yes | — | Publication-grade scientific figures. |
| 91 | ★ | MotionSites Web Builder | motionsites-ai/claude-skill | plugins/motionsites-web-builder/skills/motionsites-web-builder | design | 2.8k | NOASSERTION | 2026-11-23 | optional (Runway) | none | yes | license NOASSERTION | Cinematic, award-style landing pages. |
| 92 | ★ | Excalidraw Skill | yctimlin/mcp_excalidraw | skills/excalidraw-skill | design | 2.7k | MIT | 2026-11-28 | no | Node.js, MCP server | yes | MCP-centred | Create, edit and export Excalidraw diagrams with a live canvas. |
| 93 | ★ | Papercraft | xikhar/papercraft | skills/papercraft | design | 2.7k | MIT | 2026-11-28 | no | none | yes | — | Games, scenes, pages and animations in a pop-up papercraft style. |
| 94 | ★ | Design DNA | zanwei/design-dna | (root) | design | 2.2k | MIT | 2026-08-28 | no | none | yes | — | Reference UIs to quantified design DNA JSON, then matching designs. |
| 95 | ★ | Awwwards | juliobsz/skills | whole repo (2 skills) | design | 1.7k | MIT | 2026-11-30 | no | none | yes | — | Award-caliber websites from one line, plus a jury skill that scores them. |
| 96 | ★ | AVA | antvis/ava | skills/ava | design | 1.7k | MIT | 2026-12-03 | no | Node.js | yes | — | Visual analytics from AntV: data to suitable charts for agents. |
| 97 | ★ | Pretty Mermaid | imxv/pretty-mermaid-skills | (root) | design | 1.6k | MIT | 2026-08-22 | no | Node.js | yes | — | Mermaid diagrams rendered as themed SVG (15 themes) or terminal ASCII. |
| 98 | ★ | Dashboard Design | abdiraimov-otabek/dashboard-design-skill | skills/dashboard-design | design | 1.3k | MIT | 2026-12-03 | no | none | yes | — | Clean, honest dashboard UI: KPI tiles, charts, ranked lists, states. |
| 99 | ★ | Superdesign | superdesigndev/superdesign-skill | skills/superdesign | design | 1.1k | MIT | 2026-08-21 | ? | ? | yes | — | Design skill to turn AI-slop UI into shippable UI. |
| 100 | ★ | Hue | dominikmartn/hue | (root) | design | 975 | MIT | 2026-11-10 | no | none | yes | — | Learns any brand and turns it into a full design system. |
| 101 | · | Brand Guidelines | anthropics/skills | skills/brand-guidelines | design | 203.9k | none | 2026-12-03 | no | none | yes | applies Anthropic's own brand | Template for applying a company brand; useful as a pattern only. |
| 102 | · | Open Design | nexu-io/open-design | whole repo (562 skills) | design | 110.8k | Apache-2.0 | 2026-12-03 | optional (BYOK) | Node.js | yes | app-sized (562 skills) | Local-first design agent workspace; many design skills inside. Hallmark came from this ecosystem. |
| 103 | · | Anti-Slop | miqdadbadjuber/anti-slop | whole repo (7 skills) | design | 10.7k | MIT | 2026-11-29 | no | none | yes | — | Rules to filter generic AI UI, copy and code. Overlaps Taste/Hallmark. |
| 104 | · | GZH Design | isjiamu/gzh-design-skill | (root) | design | 4.5k | NOASSERTION | 2026-10-21 | no | none | yes | license NOASSERTION; docs in Chinese | Markdown to styled HTML for WeChat articles, 6 themes. |
| 105 | · | Markdown Viewer Visuals | markdown-viewer/skills | documd-visuals | design | 3.4k | CC-BY-4.0 | 2026-10-05 | no | none | yes | CC-BY-4.0 | Diagrams and visualizations directly in Markdown. |
| 106 | · | UX/UI Agent Skills | plugin87/ux-ui-agent-skills | tests/fixtures/bad/bare-paths/.claude/skills/leaky | design | 3.3k | MIT | 2026-11-18 | no | none | yes | — | Design-system skills: DTCG tokens, WCAG audits, brand kits, critique. |
| 107 | · | Unslop Anything | erkamyaman/unslop-anything | skills/unslop-anything | design | 2.5k | MIT | 2026-12-02 | no | none | yes | — | Finds and fixes AI-looking UI. Overlaps Unslop. |
| 108 | · | TypeUI | bergside/typeui | whole repo (4 skills) | design | 2.3k | NOASSERTION | 2026-10-22 | no | none | yes | license NOASSERTION | Design-system fundamentals for better AI UI. |
| 109 | · | Beautify README | oil-oil/beautify-github-readme | skills/beautify-github-readme | design | 2.0k | MIT | 2026-12-03 | no | none | yes | — | Makes GitHub READMEs look good and read well. |
| 110 | · | OPC Skills | resciencelab/opc-skills | whole repo (13 skills) | design | 2.0k | Apache-2.0 | 2026-12-03 | ? | ? | yes | — | Solopreneur skills incl. logo creator, banner creator, domain hunter. |
| 111 | · | Academic PPTX | gabberflast/academic-pptx-skill | (root) | design | 1.8k | MIT | 2026-07-14 | no | Python | yes | — | Academic talks, defenses and grant briefings as PPTX. |
| 112 | · | TerraVision | patrickchugh/terravision | skills/terravision-cloud-diagrams | design | 1.7k | AGPL-3.0 | 2026-11-26 | no | Python, Graphviz | yes | AGPL-3.0 | Cloud architecture diagrams to and from Terraform. |
| 113 | · | Material 3 | hamen/material-3-skill | skills/material-3 | design | 1.6k | MIT | 2026-07-15 | no | none | yes | — | Material Design 3 components, tokens and theming. |
| 114 | · | GPT Image 2 PPT | juneyaooo/gpt-image2-ppt-skills | (root) | design | 1.5k | Apache-2.0 | 2026-11-30 | yes (OpenAI) | none | yes | — | Clone a .pptx layout with gpt-image-2 and fill your content. |
| 115 | · | Unslop UI | felipebasurto/unslop-ui | skills/unslop-ui | design | 1.1k | MIT | 2026-11-25 | no | none | yes | — | Removes AI tells from UI copy, charts and dashboards. |
| 116 | · | SeeCode | aryanutkarsh/seecode | skills/seecode | design | 1.1k | MIT | 2026-11-24 | no | none | yes | — | Animated, explorable diagrams from a short JSON spec. |
| 117 | · | Live Panel | ythx-101/live-panel-skill | (root) | design | 882 | MIT | 2026-11-12 | no | Node.js | yes | — | Animated architecture diagram from one JSON or Excalidraw file. |
| 118 | · | Slides Maker | addsumtech/slides_maker | skills/slide-maker | design | 721 | MIT | 2026-12-02 | no | Python | yes | — | Papers, code and docs to natively editable PPTX with real charts. |
| 119 | · | Qiaomu Design | joeseesun/qiaomu-design | (root) | design | 701 | MIT | 2026-10-13 | no | none | yes | docs partly Chinese | Anti-AI-look design advisor with a 58-site design-system library. |
| 120 | · | SVG Diagram | bybit-exchange/svg-diagram | (root) | design | 690 | MIT | 2026-09-03 | no | none | yes | — | Architecture and flow diagrams as hand-placed, linted SVG. |
| 121 | · | Tastemaker | codeswithroh/tastemaker | whole repo (2 skills) | design | 646 | MIT | 2026-10-11 | no | none | yes | — | Grounds AI UI in real reference images and a saved taste profile. |
| 122 | · | Tinte | railly/tinte | whole repo (3 skills) | design | 637 | MIT | 2026-11-17 | no | none | yes | — | Compiles a design identity into a skill plus tokens. |
| 123 | · | Frontend Slides Editable | archlizheng/frontend-slides-editable | (root) | design | 573 | MIT | 2026-07-01 | no | none | yes | — | Editable HTML decks with drag-resize and reordering. Fork-like of Frontend Slides. |
| 124 | · | Craft | diego3g/craft | whole repo (8 skills) | design | 554 | NOASSERTION | 2026-11-23 | no | none | yes | license NOASSERTION | Design brief, screens with all states, critique. |
| 125 | · | Sketchy | ddkbs/sketchy | skill | design | 537 | MIT | 2026-11-30 | no | none | yes | — | Layout engine for hand-drawn AI diagrams. |
| 126 | · | PPT Design Skill | sunchaokun/ppt-design-skill | skill | design | 534 | MIT | 2026-09-16 | optional (image gen) | ? | yes | — | Precise PPT design with build mode and many styles. |
| 127 | · | Brand Identity | fatihaydost/brand-identity-skill | whole repo (2 skills) | design | 523 | MIT | 2026-12-03 | no | none | yes | — | Logo, type and palette designed together as one system. |
| 128 | · | System Atlas | inkboard/system-atlas | skills/system-atlas | design | 473 | MIT | 2026-09-01 | no | none | yes | — | Architecture discussion to an explorable isometric atlas. |
| 129 | · | Posterly | chenruishuo/posterly | (root) | design | 449 | AGPL-3.0 | 2026-11-29 | no | Chromium | yes | AGPL-3.0 | Academic conference posters as one HTML file, printed to PDF. |
| 130 | · | Refero Design | referodesign/refero_skill | skills/refero-design | design | 381 | MIT | 2026-11-25 | yes (Refero account) | Refero MCP | yes | — | Research-first design from 150K real app screens. |
| 131 | · | Consulting PPT Design | likaku/mck-ppt-design-skill | (root) | design | 360 | Apache-2.0 | 2026-11-03 | no | Python (python-pptx) | yes | — | Consulting-style decks, 70 layout patterns. |
| 132 | · | Tufte | aref-vc/tufte-claude-skill | (root) | design | 354 | MIT | 2026-06-15 | no | none | yes | — | Charts that follow Tufte's rules. |
| 133 | · | Excalidraw CLI | swiftlysingh/excalidraw-cli | skills/excalidraw-cli | design | 322 | MIT | 2026-12-02 | no | Node.js | yes | — | Editable Excalidraw diagrams from text or JSON. |

### Motion (32)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 134 | ★★ | Emil Kowalski Skills | emilkowalski/skills | whole repo (21 skills) | motion | 62.4k | MIT | 2026-12-02 | no | none | yes | — | UI animation craft from a well-known design engineer: animate, animation vocabulary, performance, Apple-style design. |
| 135 | ★★ | Transitions.dev | jakubantalik/transitions.dev | whole repo (5 skills) | motion | 6.7k | NOASSERTION | 2026-12-03 | no | Node.js | yes | license NOASSERTION | 43+ crafted UI transitions plus skills to apply and polish them in your app. |
| 136 | ★★ | OneTake | feitangyuan/onetake | (root) | motion | 4.7k | NOASSERTION | 2026-12-03 | no | HyperFrames or Remotion | yes | license NOASSERTION | Motion films with one continuous camera, no slide cuts; each beat grows out of the last. Distinct look. |
| 137 | ★★ | Huashu Motion | alchaincyf/huashu-motion | skills/huashu-motion | motion | 3.4k | MIT | 2026-11-23 | no | Node.js | yes | docs partly Chinese | Product launch films from code, with music; point at a frame to change it. |
| 138 | ★★ | Anidoodle | alexgreensh/anidoodle | whole repo (2 skills) | motion | 2.6k | Apache-2.0 | 2026-11-05 | no | none | yes | — | Art and animation as code: illustrations, loops, web art and scored films in dozens of styles. |
| 139 | ★ | Jakub Krehel Skills | jakubkrehel/skills | whole repo (16 skills) | motion | 13.4k | MIT | 2026-11-19 | no | none | yes | — | Interface polish skills: better motion, layout, colors, accessibility. Small and focused. |
| 140 | ★ | Huashu Art Motion | alchaincyf/huashu-art-motion | (root) | motion | 8.2k | MIT | 2026-11-28 | optional (OpenAI images) | Node.js | yes | docs in Chinese | Animates paintings in 35 art styles with 9 narration patterns. |
| 141 | ★ | Scroll Craft | nateherkai/scroll-craft | plugins/nateherk-design/skills/scroll-craft | motion | 5.7k | MIT | 2026-09-30 | no | none | yes | — | Premium, immersive scroll-driven websites. |
| 142 | ★ | Bang Motion | bangtutorial/bang-motion | (root) | motion | 3.5k | MIT | 2026-09-15 | optional (Gemini) | Three.js | yes | — | Browser motion graphics: openers, promos, bumpers, kinetic type, five explainer styles. |
| 143 | ★ | Oil Motion | oil-oil/oil-motion | (root) | motion | 3.2k | MIT | 2026-11-29 | no | Node.js | yes | — | Scroll- and cursor-driven web animation. |
| 144 | ★ | Reanimate | niazmorshed2007/reanimate | skills/reanimate | motion | 3.1k | MIT | 2026-10-31 | no | none | yes | — | Reverse-engineers any animation frame by frame, then checks the copy moves the same. |
| 145 | ★ | Pixel2Motion | nolangz/pixel2motion | (root) | motion | 2.8k | MIT | 2026-08-21 | no | none | yes | — | Raster logo to smooth SVG animation, HTML demo and GIF/video preview. |
| 146 | ★ | Animate | cth9191/animate | plugins/animate/skills/animate | motion | 2.7k | MIT | 2026-10-05 | no | ffmpeg | yes | — | Procedural animation in 7 styles as single-file canvas videos, with storyboard check-ins. |
| 147 | ★ | PaperMorph | dozentwelve/papermorph | whole repo (1 skills) | motion | 2.6k | MIT | 2026-12-01 | no | none | yes | — | Turns a book into an animated, narrated, interactive web experience. |
| 148 | ★ | Motionmaxxing | tejashmakwana/motionmaxxing | (root) | motion | 2.0k | Apache-2.0 | 2026-10-06 | no | none | yes | — | Rules that make AI-made motion graphics look like a motion designer made them. |
| 149 | ★ | Kubai Icons | kubai087/kubai-icons | whole repo (3 skills) | motion | 1.7k | NOASSERTION | 2026-12-03 | no | none | yes | license NOASSERTION | Animated icons in one consistent style (line, duotone). |
| 150 | ★ | Cinetic | leonxlnx/cinetic | skills/cinetic | motion | 1.7k | MIT | 2026-11-29 | no | Node.js, Remotion | yes | — | Cinematic launch films and motion design from code. From the Taste Skill author. |
| 151 | ★ | Line Art Animation | jdhruv14/line-art-animation | whole repo (2 skills) | motion | 1.5k | MIT | 2026-11-28 | no | TypeScript | yes | — | Animated line-art SVG figures that walk and react; skill plus library. |
| 152 | ★ | Motion Graphics Skills | charlie947/motion-graphics-skills | whole repo (15 skills) | motion | 891 | MIT | 2026-10-11 | no | Three.js | yes | — | 13 skills for launch-grade motion graphics: animated charts, launch films, loop covers. |
| 153 | ★ | Lemo Wake | lemomo-ai/lemo-wake | whole repo (3 skills) | motion | 428 | NOASSERTION | 2026-10-17 | ? | ? | yes | license NOASSERTION | One still image to a seamless ~5 s loop (MP4, GIF, WebP, Live Photo). |
| 154 | · | Collage B-roll | pyang5166/gbro-collage-broll | (root) | motion | 2.1k | MIT | 2026-07-15 | yes (Gemini) | Python, HyperFrames, ffmpeg | yes | — | Halftone paper-collage B-roll with approval gates. |
| 155 | · | Claude Animation Skills | artemnovitckii/claude-animation-skills | whole repo (11 skills) | motion | 1.9k | NOASSERTION | 2026-11-17 | no | Three.js | yes | license NOASSERTION | 11 reel styles with no footage: low-poly, voxel, Kurzgesagt-like, map routes. |
| 156 | · | Barty Motion Graphics | barty-bart/motion-graphics | whole repo (6 skills) | motion | 1.7k | NOASSERTION | 2026-10-13 | no | HyperFrames/Remotion | yes | license NOASSERTION | Explainer presets (default, engaging, high energy), B-roll, sound effects. |
| 157 | · | Motion Video Kit | echris6/motion-video-kit | business-motion-film | motion | 1.5k | MIT | 2026-10-14 | no | Three.js | yes | — | Business motion films with an independent critic loop. |
| 158 | · | Claude Motion Design | howseen-ai/claude-motion-design | skill/motion-design | motion | 922 | MIT | 2026-10-04 | optional (Gemini) | Python, Playwright, ffmpeg | yes | — | Motion design videos in pure code (HTML + Playwright + ffmpeg). |
| 159 | · | Opus Video Skills | tuzhechen2005/opus-video-skills | whole repo (2 skills) | motion | 609 | NOASSERTION | 2026-11-16 | no | ffmpeg, Three.js | yes | license NOASSERTION | Kinetic reels and painted animation, every frame and note in code. |
| 160 | · | Product Launch Motion | abubakrchan/product-launch-motion | whole repo (2 skills) | motion | 574 | MIT | 2026-10-21 | no | HyperFrames, Playwright, ffmpeg | yes | — | Dribbble-style product launch videos: one continuous shape, springs, a driving cursor. |
| 161 | · | Scrolltide AI Studio | scrolltide/ai-studio-skill | skills/scrolltide-ai-studio | motion | 464 | NOASSERTION | 2026-12-03 | no | none | yes | license NOASSERTION | Scroll films, layered parallax and self-drawing paths for websites. |
| 162 | · | Dashi Animation Style | chuspeeism/dashi-animationstyle | (root) | motion | 463 | NOASSERTION | 2026-10-13 | no | ffmpeg, Whisper | yes | license NOASSERTION; docs in Chinese | Spoken explainer to animation in 7 drawn styles, all code, no image model. |
| 163 | · | Lemo Animi | lemomo-ai/lemo-animi | plugin/skills/lemo-animi | motion | 369 | NOASSERTION | 2026-11-23 | yes (image model) | ? | yes | license NOASSERTION | Stop-motion shorts in eight material styles from one line. |
| 164 | · | Riso Window Seat | sevenevesai/riso-windowseat | whole repo (3 skills) | motion | 328 | MIT | 2026-10-28 | no | none | yes | — | Procedural risograph films in single HTML files. |
| 165 | · | Animation Styles | deenukhan/animation-styles | (root) | motion | 320 | MIT | 2026-11-10 | no | Node.js, Remotion | yes | — | 39 animation styles in Remotion, each shown on the same 5 s film. |

### 3D (19)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 166 | ★★ | Godogen | htdt/godogen | whole repo (2 skills) | 3d | 7.5k | MIT | 2026-11-21 | optional (asset generation) | Godot | yes | — | Skills to build whole games in Godot, including asset generation and an engine guide. |
| 167 | ★★ | Blender Skills (el4cteo) | el4cteo/blender-skills | whole repo (28 skills) | 3d | 4.6k | MIT | 2026-12-01 | optional (Gemini) | Blender 5.3, Python | yes | GPU helpful | Professional Blender workflows: modeling, animation, rigging, asset QA. Fills the Blender gap. |
| 168 | ★★ | Three.js Game Skills | majidmanzarpour/threejs-game-skills | whole repo (10 skills) | 3d | 3.4k | MIT | 2026-11-27 | optional (Gemini, ElevenLabs for assets) | Three.js, Playwright | yes | — | Playable, polished Three.js browser games: gameplay, graphics, UI and QA skills. |
| 169 | ★★ | Dream Loop | achimala/dream-loop | (root) | 3d | 2.6k | MIT | 2026-12-02 | yes (Gemini images) | Blender, Node.js | yes | — | Impressive 3D visuals with Blender plus image gen and a critic sub-agent loop. |
| 170 | ★ | Gamedev Agent Skills | gamedev-skills/awesome-gamedev-agent-skills | whole repo (80 skills) | 3d | 13.0k | Apache-2.0 | 2026-11-30 | optional (Replicate) | engine of choice | yes | name says awesome, but it holds 80 real skills | 79 game-dev skills with a router for Godot, Unity, Unreal, Roblox, Three.js. |
| 171 | ★ | Animated Story Shorts | mromidev/claude-animated-shorts | (root) | 3d | 6.0k | MIT | 2026-11-01 | no | Three.js, Remotion | yes | — | Animated story shorts with 2D characters in a 3D world. |
| 172 | ★ | Blender Skills (arjun988) | arjun988/blender-skills | whole repo (188 skills) | 3d | 5.8k | MIT | 2026-11-06 | optional (OpenAI) | Blender, MCP | yes | — | 94 Blender specialist skills, blockout to engine export. Overlaps el4cteo. |
| 173 | ★ | Unreal Engine Skills | epicgames/unreal-engine-skills-for-claude-code-plugin | whole repo (3 skills) | 3d | 2.1k | MIT | 2026-10-27 | no | Unreal Engine | yes | official (Epic Games) | Official Epic plugin: Unreal MCP and skills. |
| 174 | ★ | 3DViz Pro Max | viettranx/3dviz-pro-max | skills/3dviz-pro-max | 3d | 1.6k | MIT | 2026-09-11 | no | Three.js or Blender | yes | — | Idea to a Three.js/Blender scene from 223 recipes. |
| 175 | ★ | Diorama | sloemo01/diorama | (root) | 3d | 803 | MIT | 2026-11-16 | no | Node.js, Three.js | yes | — | Detailed Three.js dioramas in pixel-art or toon looks. Very visual. |
| 176 | ★ | Guizang Game Skill | op7418/guizang-game-skill | (root) | 3d | 549 | AGPL-3.0 | 2026-11-11 | optional (Suno music) | Three.js | yes | AGPL-3.0 | Builds a playable browser 3D action game from scratch; includes a demo. |
| 177 | · | Pascal Editor | pascalorg/editor | whole repo (5 skills) | 3d | 26.0k | MIT | 2026-12-03 | no | Node.js | yes | app with skills | Open 3D architecture editor; skills for architect and furniture fit. |
| 178 | · | melonJS Skills | melonjs/melonjs | whole repo (27 skills) | 3d | 6.5k | MIT | 2026-12-02 | no | melonJS | yes | engine repo with skills | Skills for the melonJS 2D/3D HTML5 game engine. |
| 179 | · | SolidWorks Automation | wzyn20051216/solidworks-automation-skill | whole repo (6 skills) | 3d | 3.0k | MIT | 2026-12-03 | no | SolidWorks/AutoCAD (Windows) | yes | — | Desktop CAD automation: drawings, fillets, threads. |
| 180 | · | Vork | voyager-so/vork | skills/vork | 3d | 2.2k | NOASSERTION | 2026-12-02 | no | GPU (Vulkan/Metal), Node.js | yes | license NOASSERTION; native engine | 3D, VFX and motion graphics engine in Rust for agents. |
| 181 | · | Unity Skills | besty0728/unity-skills | whole repo (10 skills) | 3d | 2.0k | MIT | 2026-12-03 | no | Unity | yes | — | Automation skills for Unity. |
| 182 | · | Machine | airsuphq/machine-skill | (root) | 3d | 781 | MIT | 2026-10-13 | no | Node.js, Three.js | yes | near-duplicate of Teardown | Photoreal physics simulation of any machine in one HTML file, plus a film. |
| 183 | · | Ruic Holo Card | hruiccc/ruic-card-skill | (root) | 3d | 717 | NOASSERTION | 2026-11-01 | no | Three.js, Blender (optional) | yes | license NOASSERTION; docs in Chinese | Draggable holographic 3D trading-card web pages from one line. |
| 184 | · | Bambu Studio AI | heyixuan2/bambu-studio-ai | (root) | 3d | 302 | MIT | 2026-11-30 | ? | Bambu Studio | yes | — | 3D printing on Bambu Lab printers: finds and prepares models. |

### Development (102)

| # | Tier | Title | Repo | Path | Category | Stars | License | Last push | API key | Dependencies | Visual | Flags | What it does / why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 185 | ★★ | Skill Creator | anthropics/skills | skills/skill-creator | development | 203.9k | none | 2026-12-03 | no | Python | no | license in folder LICENSE.txt | Anthropic's skill for creating, testing and improving skills. Core tool for the ecosystem. |
| 186 | ★★ | gstack | garrytan/gstack | whole repo (72 skills) | development | 143.3k | MIT | 2026-12-03 | optional (OpenAI/Gemini second opinion) | Node.js, browser | no | curl|sh in install path; telemetry mention | Garry Tan's skill set: review, QA in a real browser, destructive-command guard, PRs with evidence. |
| 187 | ★★ | Caveman | juliusbrussee/caveman | whole repo (28 skills) | development | 124.6k | Apache-2.0 | 2026-12-01 | no | local proxy (optional) | no | curl|sh in install path; runs a local proxy | Cuts tokens by making the agent answer tersely; with compress and stats tools. Very popular. |
| 188 | ★★ | Addy Osmani Agent Skills | addyosmani/agent-skills | whole repo (26 skills) | development | 122.3k | MIT | 2026-12-03 | no | none | no | — | Production engineering skills: accessibility, API design, browser testing, CI/CD, code review, debugging. |
| 189 | ★★ | Security Audit (Cloudflare) | cloudflare/security-audit-skill | skills/security-audit | development | 81.9k | MIT | 2026-09-14 | no | none | no | official (Cloudflare) | Multi-phase security audits with independently verified findings. Likely the "Security Audit" Emre could not identify. |
| 190 | ★★ | Last 30 Days | mvanhorn/last30days-skill | skills/last30days | development | 80.0k | MIT | 2026-12-03 | optional (some sources need keys) | Python | no | — | Researches a topic across Reddit, X, YouTube, HN and more for the last 30 days. |
| 191 | ★★ | Humanizer | blader/humanizer | (root) | development | 76.5k | MIT | 2026-11-19 | no | none | no | — | Removes signs of AI writing from text. Very popular, simple. |
| 192 | ★★ | Marketing Skills | coreyhaines31/marketingskills | whole repo (53 skills) | development | 64.1k | MIT | 2026-12-03 | optional (some skills) | none | no | — | CRO, copywriting, SEO, analytics and growth skills. The most popular marketing set. |
| 193 | ★★ | Scientific Agent Skills | k-dense-ai/scientific-agent-skills | whole repo (177 skills) | development | 59.4k | MIT | 2026-11-30 | optional (some skills) | Python | yes | curl|sh in install path | 177 science skills (biology, chemistry, data analysis, plots). Large, well used. |
| 194 | ★★ | Obsidian Skills | obsidianmd/obsidian-skills | whole repo (7 skills) | development | 56.0k | MIT | 2026-11-26 | no | Obsidian | no | official (Obsidian) | Official skills for Obsidian Markdown, Bases, JSON Canvas and the CLI. |
| 195 | ★★ | Planning with Files | othmanadi/planning-with-files | whole repo (18 skills) | development | 28.3k | MIT | 2026-11-28 | no | none | no | — | Persistent file-based plans for long agent tasks; survives crashes and context resets. |
| 196 | ★★ | Trail of Bits Skills | trailofbits/skills | whole repo (99 skills) | development | 8.6k | CC-BY-SA-4.0 | 2026-12-02 | no | varies (Semgrep, CodeQL) | no | CC-BY-SA-4.0; security tooling | Security research and audit skills from Trail of Bits. |
| 197 | ★ | ECC | affaan-m/ecc | whole repo (1089 skills) | development | 315.6k | MIT | 2026-12-01 | optional (media skills) | Node.js, Python | no | curl|sh in install path; very large (1,000+ skills) | Agent harness: skills, instincts, memory, security, research-first workflow. |
| 198 | ★ | PDF | anthropics/skills | skills/pdf | development | 203.9k | none | 2026-12-03 | no | Python | no | source-available license in folder | Read, fill, merge, split and create PDFs. |
| 199 | ★ | DOCX | anthropics/skills | skills/docx | development | 203.9k | none | 2026-12-03 | no | Python, LibreOffice | no | source-available license in folder | Create and edit Word documents with tracked changes. |
| 200 | ★ | XLSX | anthropics/skills | skills/xlsx | development | 203.9k | none | 2026-12-03 | no | Python, LibreOffice | no | source-available license in folder | Spreadsheets with formulas, formatting and charts. |
| 201 | ★ | MCP Builder | anthropics/skills | skills/mcp-builder | development | 203.9k | none | 2026-12-03 | no | Python or Node.js | no | license in folder LICENSE.txt | Guide for building good MCP servers. |
| 202 | ★ | Webapp Testing | anthropics/skills | skills/webapp-testing | development | 203.9k | none | 2026-12-03 | no | Python, Playwright | no | license in folder LICENSE.txt | Tests local web apps with Playwright and screenshots. |
| 203 | ★ | Claude Mem | thedotmack/claude-mem | whole repo (47 skills) | development | 121.5k | Apache-2.0 | 2026-12-02 | no | Node.js, local worker | no | curl|sh in install path; telemetry mention; runs a background service | Persistent memory across sessions; captures and compresses what the agent did. |
| 204 | ★ | Understand Anything | egonex-ai/understand-anything | whole repo (9 skills) | development | 95.3k | MIT | 2026-11-25 | no | Node.js | yes | overlaps Graphify | Turns code into an interactive knowledge graph you can explore. |
| 205 | ★ | Career Ops | career-ops-hq/career-ops | whole repo (11 skills) | development | 86.3k | MIT | 2026-12-03 | no | Node.js, Playwright | no | — | Job search agent: scans boards, scores roles, tailors CVs. |
| 206 | ★ | I Have ADHD | ayghri/i-have-adhd | whole repo (2 skills) | development | 63.8k | MIT | 2026-12-01 | no | none | no | — | Makes the agent lead with the answer; ADHD-friendly output. |
| 207 | ★ | Academic Research Skills | imbad0202/academic-research-skills | whole repo (5 skills) | development | 59.5k | NOASSERTION | 2026-12-02 | no | none | no | license NOASSERTION | Research, write, review and revise academic papers. |
| 208 | ★ | Open Code Review | alibaba/open-code-review | whole repo (4 skills) | development | 58.0k | Apache-2.0 | 2026-12-03 | no | ? | no | telemetry mention | Code review skills from Alibaba with a hybrid local/LLM design. |
| 209 | ★ | wshobson Agents | wshobson/agents | whole repo (185 skills) | development | 43.2k | MIT | 2026-12-02 | no | none | no | — | Big plugin marketplace: 185 skills plus agents and commands. |
| 210 | ★ | Nuwa | alchaincyf/nuwa-skill | whole repo (16 skills) | development | 39.7k | MIT | 2026-11-21 | no | none | no | docs in Chinese | Distills a person's thinking (mental models, heuristics) into a skill. |
| 211 | ★ | Book to Skill | virgiliojr94/book-to-skill | (root) | development | 39.6k | MIT | 2026-12-03 | no | Python | no | — | Turns a technical book PDF into a skill to study and use. |
| 212 | ★ | Cybersecurity Skills (mukul975) | mukul975/anthropic-cybersecurity-skills | whole repo (818 skills) | development | 37.1k | Apache-2.0 | 2026-08-31 | no | Python | no | name suggests Anthropic but it is not from Anthropic; offensive techniques included | 817 security skills mapped to MITRE ATT&CK and NIST. |
| 213 | ★ | Context Mode | mksglu/context-mode | whole repo (13 skills) | development | 34.7k | NOASSERTION | 2026-12-03 | no | Node.js | no | license NOASSERTION | Keeps bulky tool output out of the context window. |
| 214 | ★ | Claude SEO | agricidaniel/claude-seo | whole repo (40 skills) | development | 34.4k | MIT | 2026-12-01 | optional (Ahrefs, DataForSEO) | Python | no | telemetry mention | 29 SEO sub-skills: technical, schema, GEO/AEO. |
| 215 | ★ | Claude Skills (alirezarezvani) | alirezarezvani/claude-skills | whole repo (502 skills) | development | 30.9k | MIT | 2026-12-03 | no | Python | no | — | 400+ skills across engineering, product, marketing, compliance. |
| 216 | ★ | PM Skills | phuryn/pm-skills | whole repo (72 skills) | development | 28.5k | MIT | 2026-11-08 | no | none | no | — | 100+ product management skills, discovery to growth. |
| 217 | ★ | ARIS | wanshuiyin/auto-claude-code-research-in-sleep | whole repo (197 skills) | development | 20.4k | MIT | 2026-12-02 | optional (second model) | none | no | — | Markdown-only skills for autonomous ML research with cross-model review. |
| 218 | ★ | Context Engineering Skills | muratcankoylan/agent-skills-for-context-engineering | whole repo (26 skills) | development | 18.5k | MIT | 2026-11-27 | no | none | no | — | Context engineering and multi-agent architecture skills. |
| 219 | ★ | Skill Seekers | yusufkaraaslan/skill_seekers | whole repo (26 skills) | development | 15.4k | MIT | 2026-11-27 | no | Python | no | — | Converts docs sites, repos and PDFs into skills. |
| 220 | ★ | AI Research Skills | orchestra-research/ai-research-skills | whole repo (98 skills) | development | 15.0k | MIT | 2026-10-11 | no | Python | no | — | 98 AI research and engineering skills (training, inference, evals). |
| 221 | ★ | Socratic Tutor (Jane Street) | janestreet/agent_skills | socratic-tutor | development | 14.9k | MIT | 2026-11-30 | no | none | no | official (Jane Street) | Socratic tutoring skill from Jane Street. |
| 222 | ★ | Rust Anything | erkamyaman/rust-anything | whole repo (3 skills) | development | 13.4k | Apache-2.0 | 2026-12-02 | no | Rust toolchain | no | — | Rewrites an app in Rust piece by piece, checked against the original. |
| 223 | ★ | Hugging Face Skills | huggingface/skills | whole repo (19 skills) | development | 11.5k | Apache-2.0 | 2026-12-02 | optional (HF token) | Python | no | official (Hugging Face) | Hugging Face Hub, datasets, training and cloud skills. |
| 224 | ★ | CCPM | automazeio/ccpm | skill/ccpm | development | 8.5k | MIT | 2026-11-04 | no | GitHub CLI | no | — | Project management with GitHub Issues and worktrees. |
| 225 | ★ | Waza | tw93/waza | whole repo (16 skills) | development | 7.7k | MIT | 2026-11-18 | no | none | no | telemetry mention | Everyday engineering habits as skills: check, hunt, think, read. |
| 226 | ★ | Autoresearch | uditgoenka/autoresearch | whole repo (7 skills) | development | 6.9k | MIT | 2026-12-01 | no | none | no | — | Autonomous goal-directed iteration loops. |
| 227 | ★ | Dev Browser | sawyerhood/dev-browser | skills/dev-browser | development | 6.8k | MIT | 2026-11-03 | no | Node.js, Chromium | no | — | Gives the agent a web browser it can drive. |
| 228 | ★ | n8n Skills | czlonkowski/n8n-skills | whole repo (15 skills) | development | 6.8k | MIT | 2026-11-18 | no | n8n | no | — | Build correct n8n workflows. |
| 229 | ★ | SwiftUI Pro | twostraws/swiftui-agent-skill | swiftui-pro | development | 6.7k | MIT | 2026-10-26 | no | Xcode | no | — | SwiftUI guidance from Paul Hudson (Hacking with Swift). |
| 230 | ★ | Anthony Fu Skills | antfu/skills | whole repo (15 skills) | development | 6.1k | MIT | 2026-11-27 | no | none | no | — | Curated skills from Anthony Fu: PRs, triage, dependency upgrades. |
| 231 | ★ | tstack | t3dotgg/tstack | whole repo (9 skills) | development | 4.5k | MIT | 2026-11-11 | no | GitHub CLI | no | — | Theo's daily skills: babysit PRs, council, full send. |
| 232 | ★ | Expo Skills | expo/skills | whole repo (25 skills) | development | 4.3k | MIT | 2026-12-03 | optional (EAS account) | Node.js | no | official (Expo) | Expo and EAS: app stores, hosting, upgrades. |
| 233 | ★ | Agent Toolkit for AWS | aws/agent-toolkit-for-aws | whole repo (233 skills) | development | 3.8k | Apache-2.0 | 2026-12-03 | yes (AWS account) | AWS CLI | no | official (AWS) | Official AWS skills, plugins and MCP servers. |
| 234 | ★ | DeepMind Science Skills | google-deepmind/science-skills | whole repo (40 skills) | development | 3.7k | Apache-2.0 | 2026-11-10 | no | Python | no | official (Google DeepMind) | AlphaFold, AlphaGenome and other science workflows. |
| 235 | ★ | Cloudflare Skills | cloudflare/skills | whole repo (24 skills) | development | 3.6k | Apache-2.0 | 2026-12-02 | yes (Cloudflare account) | Wrangler | no | official (Cloudflare) | Build on Cloudflare: Workers, Agents SDK, storage. |
| 236 | ★ | Playwright Skill | lackeyjb/playwright-skill | skills/playwright-skill | development | 3.3k | MIT | 2026-12-01 | no | Playwright | no | — | General-purpose Playwright browser automation. |
| 237 | ★ | Supabase Skills | supabase/agent-skills | whole repo (2 skills) | development | 3.2k | MIT | 2026-12-02 | no | none | no | official (Supabase) | Supabase and Postgres best practices. |
| 238 | ★ | Web Quality Skills | addyosmani/web-quality-skills | whole repo (6 skills) | development | 3.2k | MIT | 2026-08-24 | no | Lighthouse | no | — | Web quality via Lighthouse and Core Web Vitals. |
| 239 | ★ | CC Safety Net | kenryu42/cc-safety-net | skills/cc-safety-net | development | 2.2k | MIT | 2026-12-03 | no | Node.js | no | — | Blocks destructive git and file commands before they run. |
| 240 | · | Doc Co-authoring | anthropics/skills | skills/doc-coauthoring | development | 203.9k | none | 2026-12-03 | no | none | no | license in folder LICENSE.txt | Structured workflow for writing docs together. |
| 241 | · | Skills CLI (find-skills) | vercel-labs/skills | whole repo (5 skills) | development | 42.1k | MIT | 2026-12-03 | no | Node.js | no | telemetry mention | The npx skills tool; includes a find-skills skill. |
| 242 | · | Vercel Agent Skills (rest) | vercel-labs/agent-skills | whole repo (9 skills) | development | 35.4k | none | 2026-11-20 | no | none | no | no license file | React best practices, composition patterns, deploy. Web Design Guidelines from it is already listed. |
| 243 | · | Claude Bughunter | elementalsouls/claude-bughunter | whole repo (85 skills) | development | 33.9k | MIT | 2026-12-03 | no | security tools | no | offensive security | 85 bug-bounty and red-team skills. |
| 244 | · | Elephant Goldfish Model | google/elephant-goldfish-model | whole repo (8 skills) | development | 24.7k | Apache-2.0 | 2026-12-03 | no | none | no | from Google | Design and review software with agents. |
| 245 | · | Humanizer (Chinese) | op7418/humanizer-zh | (root) | development | 24.3k | MIT | 2026-09-23 | no | none | no | docs in Chinese | Chinese version of Humanizer. |
| 246 | · | Khazix Skills | kkkkhazix/khazix-skills | whole repo (6 skills) | development | 22.8k | MIT | 2026-11-18 | no | none | no | docs in Chinese | Small set: goal setting and personal workflows. |
| 247 | · | NotebookLM (unofficial) | teng-lin/notebooklm-py | (root) | development | 20.5k | MIT | 2026-12-03 | no (Google login) | Python | no | unofficial API; uses your Google login; curl|sh in install path | Programmatic access to NotebookLM. |
| 248 | · | SkillOpt | microsoft/skillopt | whole repo (5 skills) | development | 19.5k | MIT | 2026-12-02 | no | Python | no | — | Optimizes natural-language skills from traces. |
| 249 | · | Prompt Master | nidhinjs/prompt-master | (root) | development | 16.5k | MIT | 2026-10-22 | no | none | no | — | Writes accurate prompts for any AI tool. |
| 250 | · | Full-Stack Skills (jeffallan) | jeffallan/claude-skills | whole repo (72 skills) | development | 12.6k | MIT | 2026-12-01 | no | none | no | — | 71 full-stack specialist skills. |
| 251 | · | GEO SEO | zubair-trabzada/geo-seo-claude | whole repo (16 skills) | development | 12.1k | MIT | 2026-12-03 | no | Python | no | curl|sh in install path | AI-search (GEO) optimization audits. Overlaps Claude SEO. |
| 252 | · | Claude Ads | agricidaniel/claude-ads | whole repo (34 skills) | development | 11.5k | MIT | 2026-12-02 | optional (ad platforms) | none | no | — | Paid-media audits across 12 ad platforms. |
| 253 | · | App Store Compliance | mjmirza/app-store-compliance | whole repo (5 skills) | development | 10.8k | NOASSERTION | 2026-12-03 | no | none | no | license NOASSERTION | Pre-submission checks to avoid App Store and Play rejections. |
| 254 | · | Harness | revfactory/harness | whole repo (2 skills) | development | 9.4k | Apache-2.0 | 2026-09-28 | no | none | no | — | Meta-skill that designs agent teams and their skills. |
| 255 | · | Android Reverse Engineering | simoneavogadro/android-reverse-engineering-skill | plugins/android-reverse-engineering/skills/android-reverse-engineering | development | 8.8k | Apache-2.0 | 2026-10-12 | no | jadx, apktool | no | — | Android app reverse engineering. |
| 256 | · | Product Manager Skills | deanpeters/product-manager-skills | whole repo (215 skills) | development | 8.2k | NOASSERTION | 2026-11-13 | no | none | no | license NOASSERTION | PM framework skills. Overlaps PM Skills. |
| 257 | · | GEPA Optimize Anything | gepa-ai/gepa | whole repo (1 skills) | development | 7.7k | MIT | 2026-11-30 | optional (LLM) | Python | no | — | Reflective optimization of prompts and code. |
| 258 | · | jscpd Skills | kucherenko/jscpd | whole repo (5 skills) | development | 6.7k | MIT | 2026-11-29 | no | jscpd | no | tool repo with skills | Copy/paste detection and refactoring skills. |
| 259 | · | Avoid AI Writing | conorbronsdon/avoid-ai-writing | whole repo (10 skills) | development | 6.5k | MIT | 2026-12-02 | no | none | no | — | Audits and rewrites AI writing patterns. Overlaps Humanizer. |
| 260 | · | LinkedIn Skills | sergebulaev/linkedin-skills | whole repo (26 skills) | development | 6.4k | MIT | 2026-12-01 | no | none | no | — | 12 LinkedIn writing and growth skills. |
| 261 | · | Fast Anything | el4cteo/fast-anything | skills/fast-anything | development | 5.7k | Apache-2.0 | 2026-12-01 | no | profiler of choice | no | — | Profiles an app and ports only the slow 5% to a faster language. |
| 262 | · | Gemini API Skills | google-gemini/gemini-skills | whole repo (4 skills) | development | 5.0k | Apache-2.0 | 2026-12-03 | yes (Gemini) | none | no | official (Google) | Skills for the Gemini API, SDK and Live API. |
| 263 | · | Council of High Intelligence | 0xnyk/council-of-high-intelligence | whole repo (2 skills) | development | 4.9k | MIT | 2026-12-03 | no | none | no | — | Structured multi-perspective deliberation for hard decisions. |
| 264 | · | Builder.io Skills | builderio/skills | whole repo (28 skills) | development | 4.7k | MIT | 2026-12-03 | no | none | no | — | Skills from Builder.io. |
| 265 | · | Continuous Claude | parcadei/continuous-claude-v3 | whole repo (160 skills) | development | 4.0k | MIT | 2026-11-16 | no | hooks | no | — | Context management with ledgers and handoffs. |
| 266 | · | SwiftUI Expert | avdlee/swiftui-agent-skill | skills/swiftui-expert-skill | development | 4.0k | MIT | 2026-11-06 | no | Xcode | no | — | SwiftUI best practices; overlaps SwiftUI Pro. |
| 267 | · | CTF Skills | ljagiello/ctf-skills | whole repo (12 skills) | development | 3.8k | MIT | 2026-12-03 | no | security tools | no | — | Solves CTF challenges: web, pwn, crypto, forensics. |
| 268 | · | cc-sdd | gotalab/cc-sdd | whole repo (154 skills) | development | 3.8k | MIT | 2026-10-22 | no | none | no | — | Spec-driven development harness. |
| 269 | · | Browserbase Skills | browserbase/skills | whole repo (19 skills) | development | 3.8k | none | 2026-11-17 | yes (Browserbase) | none | no | no license file | Official web-access skills for Browserbase. |
| 270 | · | Vue Skills | vuejs-ai/skills | whole repo (8 skills) | development | 3.4k | MIT | 2026-10-23 | no | none | no | — | Vue 3 best practices and composables. |
| 271 | · | Microsoft Skills | microsoft/skills | whole repo (215 skills) | development | 3.3k | MIT | 2026-12-03 | optional (Azure) | varies | no | official (Microsoft) | Skills for Microsoft SDKs and Azure. |
| 272 | · | Delegate Skills | amelnagdy/delegate-skills | whole repo (20 skills) | development | 2.7k | MIT | 2026-12-02 | no | other agent CLIs | no | telemetry mention | Delegates a task to another coding agent CLI, reviews the diff. |
| 273 | · | Deep Research Skills | weizhena/deep-research-skills | whole repo (20 skills) | development | 2.6k | MIT | 2026-08-23 | no | none | no | — | Structured deep research with human checkpoints. |
| 274 | · | Apify Skills | apify/agent-skills | whole repo (7 skills) | development | 2.5k | none | 2026-11-23 | yes (Apify) | none | no | no license file; curl|sh in install path | Apify actor development and web data skills. |
| 275 | · | Terraform Skill | antonbabenko/terraform-skill | skills/terraform-skill | development | 2.5k | NOASSERTION | 2026-11-19 | no | Terraform | no | license NOASSERTION | Terraform/OpenTofu testing, modules, CI/CD. |
| 276 | · | WordPress Skills | wordpress/agent-skills | whole repo (20 skills) | development | 2.4k | NOASSERTION | 2026-11-30 | no | WordPress | no | license NOASSERTION | Blocks, themes, plugins, Playground blueprints. |
| 277 | · | Code Review Skill | awesome-skills/code-review-skill | (root) | development | 2.4k | MIT | 2026-09-08 | no | none | no | — | Code review guidance across React, Vue, Rust, TypeScript and more. |
| 278 | · | Brooks Lint | hyhmrright/brooks-lint | whole repo (13 skills) | development | 1.6k | MIT | 2026-12-02 | no | none | no | — | Code quality reviews based on classic engineering books. |
| 279 | · | Launch Your Agent | anthropics/launch-your-agent | whole repo (2 skills) | development | 1.6k | Apache-2.0 | 2026-09-23 | yes (Anthropic API) | none | no | official (Anthropic) | Takes a founder from idea to a live Claude Managed Agent. |
| 280 | · | Skill Codex | skills-directory/skill-codex | plugins/skill-codex/skills/codex | development | 1.5k | MIT | 2026-10-21 | yes (OpenAI Codex) | Codex CLI | no | — | Delegates prompts to Codex. |
| 281 | · | WebPerf Snippets | nucliweb/webperf-snippets | whole repo (18 skills) | development | 1.5k | MIT | 2026-12-03 | no | browser | no | — | Tested JS snippets to measure and debug web performance. |
| 282 | · | VibeSec | behisecc/vibesec-skill | (root) | development | 1.4k | Apache-2.0 | 2026-11-26 | no | none | no | — | Helps write secure code and avoid common vulnerabilities. |
| 283 | · | SAST Skills | utkusen/sast-skills | whole repo (32 skills) | development | 1.4k | MIT | 2026-10-23 | no | none | no | — | Finds vulnerabilities in web and mobile code. |
| 284 | · | iOS Simulator Skill | conorluddy/ios-simulator-skill | ios-simulator-skill/skills/ios-simulator-skill | development | 1.3k | MIT | 2026-11-08 | no | Xcode | no | — | Xcode CLI and Simulator control with compact output. |
| 285 | · | Docker Skills | docker/skills | whole repo (11 skills) | development | 663 | Apache-2.0 | 2026-12-02 | no | Docker | no | official (Docker) | Build, run and debug containers. |
| 286 | · | DevOps Skills | akin-ozer/cc-devops-skills | whole repo (31 skills) | development | 347 | Apache-2.0 | 2026-07-26 | no | varies | no | — | 31 DevOps skills. |

## Dropped

Looked at and dropped, so they are not looked at again.

| Repo | Reason |
|---|---|

## Category supply

| Category | ★★ | ★ | · | Total |
|---|---|---|---|---|
| Video | 4 | 12 | 21 | 37 |
| Image | 4 | 8 | 10 | 22 |
| Design | 13 | 28 | 33 | 74 |
| Motion | 5 | 15 | 12 | 32 |
| 3D | 4 | 7 | 8 | 19 |
| Development | 12 | 43 | 47 | 102 |
| **All** | 42 | 113 | 131 | 286 |

