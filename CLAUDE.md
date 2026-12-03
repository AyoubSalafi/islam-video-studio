# Lamplicht Video Studio — Claude Code Instructions

## Goal
Create repeatable Islamic storytelling shorts in the **Lamplicht** style:
- Vertical 9:16, 720 × 1280 at 60 FPS (set fps: 60 in every episode).
- Minimalist 2D vector environments: warm beige, sand, muted brown, dark navy and gold.
- Generic faceless silhouette characters; no realistic facial details.
- Arabic captions with tashkeel and English captions, synchronized with narration.
- Calm educational pacing, readable captions, restrained movement.
- Reusable backgrounds, props and character assets.

## Religious accuracy rules
1. Accuracy is more important than dramatic storytelling.
2. Never invent Quran verses, hadith, quotations, dialogue, dates or historical details.
3. Keep a source record for every religious claim. Quran quotations require exact surah and ayah. Hadith require collection/reference and grading where available.
4. Distinguish Quran and authentic hadith from historical reports, weak narrations, disputed accounts and fiction.
5. Never silently upgrade a weak or disputed report into an established fact.
6. Never add words to a Prophet, Companion or scholar unless a source supports the attribution.
7. Do not depict Prophets as figures. A Prophet may appear only as non-figurative light with his name in a circle (prophetLight) — never a body, face or silhouette. Angels may appear only as abstract winged light (angel), never with a body or face; an angel described in a source as taking human form is narrated, not drawn. Keep human figures generic and faceless.
8. Arabic must be checked by a competent reader. Do not auto-insert tashkeel and treat it as authoritative.
9. Mark all placeholder text as placeholder. Never ship placeholder narration as factual Islamic content.
10. Include an episode source sheet and a human review checkpoint before publication. Previews have no watermark; the gate is npm run render:final, which refuses unapproved episodes.

## Technical rules
- Use Remotion for timeline, animation, subtitles and composition. Keep all Remotion packages on the same exact version (4.0.547); upgrade together.
- React and TypeScript. Keep episode data separate from reusable components.
- Use frame-based timings, not guessed millisecond offsets. Library motion is designed in 30-fps base frames (src/library/time.ts), so it keeps its speed at any rate.
- Keep Arabic in RTL containers (dir=rtl, unicode-bidi=plaintext) and use Arabic-capable fonts.
- All visuals are SVG/CSS drawn in code (src/library). No downloaded models or AI video generation unless the user asks.
- Voice: ElevenLabs POST /v1/text-to-speech/:voice_id (model eleven_v4), one clip per voiced caption, generated in story order with request stitching (previous_request_ids + next_text) so the voice stays steady. Clip lengths are measured from the MP3 frames; captions, actions and scenes are laid out from them (src/timings.ts). Captions with voiced: false (sources) are shown, not spoken. ﷺ is spoken as "sallallahu alayhi wa sallam". The narrator uses ELEVENLABS_VOICE_ID; other speakers come from Episode.voices.
- Keep secrets in .env.local; never write secrets to source files, commits, logs or prompts.
- Do not commit generated narration, rendered videos or large outputs unless the user asks.

## Workflow for each episode
1. Research sources and prepare the source sheet.
2. Draft the narration as a short story script with docs/storytelling.md in docs/scripts/<id>.md, a source per line.
3. Human approves factual content and wording.
4. Prepare Arabic translation and tashkeel; a human checks both.
5. Split narration into scenes and caption cues (npm run new-episode -- <id> creates the files).
6. Generate the voice-over (npm run voice:generate -- <id>), then set timingsSrc.
7. Build or reuse scene assets from src/library.
8. Preview the full video in Remotion Studio (npm run dev).
9. Check spelling, source fidelity, timing, audio levels, subtitle safe area and visual consistency.
10. Human approval (review.status "approved"), then npm run render:final -- <id>.

## Commands
    npm install
    npm run dev
    npm test
    npm run new-episode -- <episode-id>
    npm run voice:generate -- <episode-id>
    npm run sounds:build
    npm run render:final -- <episode-id> [--scale=1.5|2|3]   (default --scale=2 --crf=16: 1440 × 2560; 1.5 = 1080p, 3 = 4K)

## Project map
- src/index.ts, src/Root.tsx — Remotion entry and compositions (one per episode, plus "library-preview").
- src/types.ts — Episode, StoryScene, CaptionCue types. src/validateEpisode.ts — frame-timing and source checks (npm test).
- src/episodes/<id>.ts — one file per episode: scenes, captions, source sheet and review record; listed in src/episodes/index.ts. src/episodes/demo.ts is a layout demo (placeholder only).
- src/IslamicStoryVideo.tsx — scene sequencing. Cold open: no title card; the first scene ("hook") is fully shown on frame 0 with the strongest image and speaks Episode.hook (editorial, not a quotation). People, props and lights present from a scene start never fade in. No end card.
- src/components/StoryScene.tsx — one scene: camera-moved world under a fixed heading and captions; dips to dark at scene edges. BilingualCaptions.tsx — Arabic (gold) / English (cream) with a star divider; the spoken English word turns gold. SafeAreaGuide.tsx — dashed platform safe area, Studio only. DraftWatermark.tsx — optional.
- src/fonts.ts — local Amiri (Arabic) and Aref Ruqaa (English) fonts.
- src/timings.ts — lays voice clips out into caption frames and scene lengths.
- src/library/ — reusable building blocks (preview all in "library-preview"):
  - stage.ts — shared horizon, floor and ground lines; backgrounds and people use it so figures stand on the floor.
  - backgrounds/ — settings × times of day (day, dusk, night, dawn): courtyard, village, desert, market, oasis, cave, sea, shore, mosque, mountain, garden, camp, farm, vineyard, vineyard-ruin, fire-edge and paradise-gate (abstract only; never show inside Paradise), palace, rich-home, home, humble-home, mosque-interior. Add a setting in settings.tsx, a time in palettes.ts.
  - people/ — Person.tsx (faceless rigged person with many outfits and held items), poses.ts (joint-angle rig, presets, animated poses, delays), CharacterLayer.tsx (staging by caption index).
  - animals/Animal.tsx — faceless animals from the Quran and hadith (walk, fly, swim; thirsty state).
  - props/ — prayer mats, foods, objects (Objects.tsx); rise: true grows a prop out of the ground.
  - references.ts — verified source for every library animal, food, object and effect (episodes still need their own source records).
  - effects/Effects.tsx — dust, fireflies, lightRays, vignette, rain, storm, sandstorm, fog, clouds, shootingStars, embers, leaves, nur, smoke, flood, quake. Cinematic.tsx — warm grade, vignette, film grain.
  - sound/SoundLayer.tsx — automatic CC0 sound (no music): footsteps, beds by setting/time/effects that dip under the voice, scene.sounds accents. Files in public/sounds (credits in LICENSES.md / CREDITS.txt).
  - lights.tsx — AngelLight and ProphetLight (see rule 7).
  - mechanics/ — reusable ways to show hard actions (WellCutaway).
  - overlays/Overlays.tsx — checklist card and labels; every word faithful to the source.
  - story/TwoLands.tsx — story layer for the "two lands" of the hadith of the man who killed one hundred.
- Scenes choose setting + time, optional effects and camera (slow push; punchAtCues; riseToCue).
- scripts/ — generate-voice.mjs, new-episode.mjs, render-final.mjs, master-audio.mjs (about -16 LUFS, true peak below -4 dBFS), build-sounds.mjs, tests.

When changing code, preserve the simple style. Explain any new paid service or API dependency before adding it.
