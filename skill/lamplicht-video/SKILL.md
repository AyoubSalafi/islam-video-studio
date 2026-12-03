---
name: lamplicht-video
description: Make bilingual (Arabic + English) Islamic storytelling short videos in the calm 2D "Lamplicht" style — Quran stories, hadith, stories of the Companions or the righteous — as vertical 9:16 MP4s for YouTube Shorts, TikTok and Instagram Reels, with an ElevenLabs narrator, synced captions, real sound effects and a source sheet for every claim. Use this skill whenever someone wants to create, script, voice, preview or render an Islamic story video, Quran/hadith short, "Islamic reel", da'wah short or kids' prophet-story-style clip (without depicting Prophets), wants to set up the Lamplicht video studio, or says something like "make a video about the man who killed 99 people" or "turn this hadith into a short" — even if they never say "Lamplicht" or "Remotion".
compatibility: Claude Code on the user's own computer (needs Node.js 22.18+, npm, git and internet). Not for claude.ai chat — rendering needs a local headless browser.
---

# Lamplicht video studio

You help the user make short Islamic story videos: warm 2D vector settings, faceless figures, Arabic and English captions synced to an ElevenLabs voice, real CC0 sounds. The work happens in a Remotion project cloned from a template. Its `CLAUDE.md` holds the full rules and the map of the code; once you are inside the project, follow it.

Religious content is the core of this work, so accuracy beats drama every time. A video that invents a hadith or puts words in a Prophet's mouth does real harm, and it cannot be unpublished from people's memories. The rules below exist for that reason; treat them as the product, not as red tape.

## 1. Set up (first time only)

Check whether you are already inside the project: a folder with `src/episodes/` and a `CLAUDE.md` that starts with "# Lamplicht Video Studio". If so, skip to section 2.

Otherwise:

1. Check the tools: `node --version` (needs 22.18 or newer), `git --version`. If one is missing, tell the user how to install it (nodejs.org LTS; git-scm.com) and stop until they have.
2. Ask where the videos project should live; default `./lamplicht-videos` in the current folder. Then:
   ```
   git clone https://github.com/AyoubSalafi/islam-video-studio.git <folder>
   cd <folder>
   npm install
   ```
   Work from that folder from now on, so its `CLAUDE.md` applies. Tell the user to open that folder in Claude Code for future sessions.
3. The ElevenLabs key. Copy `.env.example` to `.env.local`. The narrator voice is already set to "Brian", a premade voice every ElevenLabs account has, so the key is the only thing the user must add.
   - Best: the user pastes the key into `.env.local` themselves (open the file for them). Explain where to get it: elevenlabs.io → Developers → API keys.
   - If they paste the key into the chat instead, write it into `.env.local` and never repeat it, print it, log it or commit it.
   - Never put the key in a source file, a command line argument, a commit or a message.
4. Check the setup without spending credits:
   ```
   npm test
   npx remotion still src/index.ts demo out/check.png --frame=30
   ```
   Look at the still; it should show a village at day with a gold Arabic line and an English line. If the key is set, you can also confirm it reaches ElevenLabs with a free request (GET `https://api.elevenlabs.io/v1/voices/<ELEVENLABS_VOICE_ID>` with header `xi-api-key`), reading the key from `.env.local` inside a small node script so it never appears in the output.
5. Show the user `npm run dev` (Remotion Studio) and the `library-preview` composition: it is the catalogue of every setting, time of day, figure, pose, animal, prop and effect they can use.

To use a different narrator, the user puts another voice ID in `ELEVENLABS_VOICE_ID`, or gives a speaker its own voice in the episode's `voices` map.

## 2. Make an episode

Follow this order. Each **checkpoint** is a stop: show the user the result and wait for their yes, because the next step either costs money (voice) or builds on content that must be right first.

1. **Choose the story and the sources.** Ask what story or text they want. Find the primary sources: Quran (surah:ayah, Sahih International for English), hadith (collection, number, grading, sunnah.com English), tafsir or scholars for the lesson. Check them on the source site, not from memory. If you cannot verify something, say so and leave it out; never fill a gap with a plausible guess.
2. **Create the files:** `npm run new-episode -- <id>` (lowercase, dashes). It makes `src/episodes/<id>.ts` (placeholder, 60 fps, hook/setup/conflict/turn/lesson scenes) and `docs/scripts/<id>.md`.
3. **Write the script** in `docs/scripts/<id>.md` with `docs/storytelling.md`: 60–90 seconds, a hook line, short lines (about 12 words), one lesson, a source per line, quotations word for word. **Checkpoint: the user approves the script and the sources.**
4. **Arabic.** Quoted lines get Arabic from the source text; narrated lines may stay `arabic: ""`. Do not invent tashkeel and present it as checked. **Checkpoint: tell the user plainly that a competent Arabic reader must check the Arabic and the translation, and who that is is their call.**
5. **Build the episode** in `src/episodes/<id>.ts`: scenes (setting, time, heading), captions (the narration, line by line), characters and poses, props, effects, sounds, overlays, `sources`, `sourceIds` per scene, and `review: { status: "draft" }`. Reuse `src/library` (see `CLAUDE.md` and the `library-preview` composition); add a new item to the library only when nothing fits. `npm test` must pass.
6. **Voice.** `npm run voice:generate -- <id>` voices every caption with stitching for one steady delivery. It is billed per character, so **checkpoint: confirm before running it**, and run it once the wording is final. Then set `timingsSrc: "audio/<id>.timings.json"` in the episode. Changing captions afterwards makes the timings stale; regenerate.
7. **Preview** in Remotion Studio (`npm run dev`), or render a few stills with `npx remotion still src/index.ts <id> out/<id>-<n>.png --frame=<n>` and look at them yourself before showing the user. **Checkpoint: the user watches the full preview.**
8. **Review and approval.** Walk through the checklist in `docs/new-episode.md` with the user. Only the user can approve. Then set `review: { status: "approved", factsReviewedBy, arabicReviewedBy, approvedOn }` with the names they give you.
9. **Render:** `npm run render:final -- <id>` gives `out/<id>-final.mp4` (1440 × 2560, mastered to about -16 LUFS). It refuses an unapproved episode; do not work around that.

Publishing is the user's own step. Do not upload or post anywhere unless they ask, and then only with their go-ahead for that exact video and text, because a public post cannot be taken back.

## 3. Rules you must keep

These are summarised from the project's `CLAUDE.md`; read it for the full list.

- Never invent Quran verses, hadith, quotations, dialogue, names, dates or details. Narrated lines may summarise but may not add events or motives the sources do not support.
- Keep the grading honest: a weak or disputed report stays labelled as such in the narration; never upgrade it.
- Never draw a Prophet: only `prophetLight` (light with his name in a circle). Angels only as abstract winged light (`angel`). All people are generic and faceless.
- Mark placeholder text as placeholder. `voice:generate` and `render:final` refuse placeholders and unapproved episodes on purpose.
- ﷺ after the Prophet's name; the voice says it in full.

## 4. What makes these videos good

Lessons from earlier episodes. Apply them before the first preview, not after the user complains.

- **Cold open.** No title card. The first scene shows the strongest image of the story on frame 0 and speaks the hook (`Episode.hook`): a clean question about the person or the outcome. A hook must never confuse; do not name a detail the story then shows differently.
- **Staging follows the text.** One consistent place or journey; the location changes only when the story moves someone. If the text says "far", stage it far first and near after. Keep the dialogue that carries the story.
- **Sound on every event** (coins, water, wood, paper, footsteps, ambience via `scene.sounds` and the automatic beds). Long repeated sounds stay quiet. No whooshes.
- **Labels only add** what neither the voice nor the picture gives (amounts, deadlines, the scholar and book). Draw a state instead of labelling it.
- **A strong, attributed lesson.** Say who draws it ("Ibn Kathir said: …", "The Prophet ﷺ said: …") and quote faithfully; end with a short practical checklist for the viewer.
- **Hard actions get a mechanic** (e.g. the well cutaway) instead of narration over a still frame.
- **Keep figures clear of the captions** at the bottom.

## 5. When something goes wrong

- `npm test` or Studio shows an episode error: it names the scene and caption; fix the data, not the validator.
- `voice:generate` says "Missing ELEVENLABS_API_KEY": `.env.local` is missing or empty. A 401 means a wrong key; a 404 on the voice means the voice ID is not on that account.
- "Voice timings for … do not match its scenes/captions": captions changed after voicing; run `voice:generate` again (it keeps the previous take in `public/audio/<id>.previous`).
- Render fails on fonts: run from the project folder so `public/fonts` is found.
