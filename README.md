# Lamplicht Video Studio

Bilingual (Arabic / English) Islamic storytelling shorts in a calm 2D style ("Lamplicht"): warm vector settings, faceless figures, captions synced to an ElevenLabs voice, real CC0 sound. Vertical 720 × 1280 at 60 FPS, built with [Remotion](https://www.remotion.dev).

Made to be driven by Claude Code with the `lamplicht-video` skill, but every step also works by hand.

## Requirements
- Node.js 22.18 or newer, npm, git
- An ElevenLabs account and API key (narration is paid per character)

## Setup
    git clone https://github.com/AyoubSalafi/islam-video-studio.git my-videos
    cd my-videos
    npm install
    cp .env.example .env.local     # then fill in ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID
    npm run dev                    # Remotion Studio

## Make an episode
    npm run new-episode -- <id>          # placeholder episode + script file
    # write docs/scripts/<id>.md with docs/storytelling.md, fill src/episodes/<id>.ts, set review.status "draft"
    npm run voice:generate -- <id>       # one voice clip per caption; then set timingsSrc
    npm run dev                          # preview
    # human review: sources, Arabic, wording -> review.status "approved"
    npm run render:final -- <id>         # out/<id>-final.mp4

Read `docs/new-episode.md` (source sheet and review checklist) and `docs/storytelling.md` (script method) first.

## Accuracy
Episodes are religious content. Never invent verses, hadith, quotations or details; keep a source for every claim; have a competent reader check the Arabic. `render:final` refuses an episode whose review is not approved. See the rules in `CLAUDE.md`.

## Licences
- Fonts: Amiri and Aref Ruqaa, SIL Open Font License (`public/fonts`).
- Sounds: CC0 recordings from Freesound (`public/sounds/LICENSES.md`, `CREDITS.txt`).
- Never commit `.env.local` or API keys.
