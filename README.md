# Islam Video Studio

Make short Islamic story videos (Quran stories, hadith, stories of the righteous) for YouTube Shorts, TikTok and Instagram Reels, in a calm, hand-drawn-looking 2D style called **Lamplicht**.

Each video has:
- warm 2D settings (villages, deserts, gardens, the sea, homes, mosques…) at four times of day,
- faceless figures that walk, pray, kneel, point and act on the line they belong to,
- **Arabic and English captions** synced to a narrator voice from **ElevenLabs**, with the spoken word lit up,
- real sound effects and ambience (CC0 recordings, no music),
- a **source sheet** for every religious claim and a **review gate** before the final render.

Output: vertical 9:16 MP4, 60 FPS, 1440 × 2560 for upload, loudness mastered for social platforms.

<p>
  <img src="docs/images/captions.png" width="180" alt="Arabic and English captions over a village at day" />
  <img src="docs/images/people.png" width="180" alt="Faceless figures near and far in a village" />
  <img src="docs/images/animals.png" width="180" alt="A cow at an oasis with palms and a well" />
  <img src="docs/images/effects.png" width="180" alt="A figure in fog at the mountains" />
</p>

The videos are built in code with [Remotion](https://www.remotion.dev) (React). You do not need to know React: the easiest way is to let **Claude Code** do the work with the included skill, while you choose the story, check the sources and approve.

---

## Contents
1. [What you need](#1-what-you-need)
2. [Quick start with Claude Code (recommended)](#2-quick-start-with-claude-code-recommended)
3. [Manual setup](#3-manual-setup)
4. [Your ElevenLabs key and voice](#4-your-elevenlabs-key-and-voice)
5. [Making an episode, step by step](#5-making-an-episode-step-by-step)
6. [What an episode file looks like](#6-what-an-episode-file-looks-like)
7. [What you can put on screen](#7-what-you-can-put-on-screen)
8. [Commands](#8-commands)
9. [Religious accuracy and the review gate](#9-religious-accuracy-and-the-review-gate)
10. [Troubleshooting](#10-troubleshooting)
11. [Project structure](#11-project-structure)
12. [Licences and privacy](#12-licences-and-privacy)

---

## 1. What you need

| | Why | Where |
|---|---|---|
| **Node.js 22.18 or newer** | runs the studio, the tests and the render | [nodejs.org](https://nodejs.org) (LTS) |
| **git** | to download this project | [git-scm.com](https://git-scm.com) |
| **An ElevenLabs account + API key** | the narrator voice (ElevenLabs bills per character) | [elevenlabs.io](https://elevenlabs.io) |
| **Claude Code** *(optional, recommended)* | does the setup and the episode work with you | [claude.com/claude-code](https://claude.com/claude-code) |

Windows, macOS and Linux all work. The first render downloads a headless browser for Remotion once.

Check your versions:

```
node --version
git --version
```

---

## 2. Quick start with Claude Code (recommended)

The `lamplicht-video` skill teaches Claude Code the whole workflow: setup, script, sources, voice, preview and render, with a stop for your approval at every important step.

**Step 1: install the skill** (once). It is a single file that goes into your Claude Code skills folder.

Windows (PowerShell):

```powershell
New-Item -ItemType Directory -Force "$HOME\.claude\skills\lamplicht-video"
Invoke-WebRequest https://raw.githubusercontent.com/AyoubSalafi/islam-video-studio/main/skill/lamplicht-video/SKILL.md -OutFile "$HOME\.claude\skills\lamplicht-video\SKILL.md"
```

macOS / Linux:

```bash
mkdir -p ~/.claude/skills/lamplicht-video
curl -fsSL https://raw.githubusercontent.com/AyoubSalafi/islam-video-studio/main/skill/lamplicht-video/SKILL.md -o ~/.claude/skills/lamplicht-video/SKILL.md
```

**Step 2: start Claude Code** in an empty folder (`claude` in a terminal, or the Code tab of the Claude desktop app) and ask for a video, for example:

> Set up the Lamplicht video studio and make a short about the man who gave water to a thirsty dog.

Claude clones this project, installs it, asks you to put your ElevenLabs key in `.env.local`, checks that everything works, and then starts on the episode.

**Step 3: work through the checkpoints.** Claude stops and waits for you when:
1. the script and its sources are ready (you approve the wording),
2. the Arabic needs checking by a competent Arabic reader (you decide who),
3. the voice is about to be generated (this costs ElevenLabs credits),
4. the preview is ready to watch,
5. the episode needs your approval before the final render.

Next time, open Claude Code in the project folder itself and ask for the next video.

---

## 3. Manual setup

```
git clone https://github.com/AyoubSalafi/islam-video-studio.git my-videos
cd my-videos
npm install
```

Create your settings file from the example:

- Windows (PowerShell): `Copy-Item .env.example .env.local`
- macOS / Linux: `cp .env.example .env.local`

Open `.env.local` and paste your ElevenLabs key after `ELEVENLABS_API_KEY=` (see the next section).

Check that everything works (no credits used):

```
npm test
npx remotion still src/index.ts demo out/check.png --frame=30
```

`out/check.png` should show a village with an Arabic and an English caption, like the first picture above.

Open the studio:

```
npm run dev
```

A browser tab opens with **Remotion Studio**. On the left are the compositions: `demo` (a layout demo) and `library-preview` (a tour of every setting, figure, pose, animal, prop and effect you can use).

---

## 4. Your ElevenLabs key and voice

1. Sign in at [elevenlabs.io](https://elevenlabs.io), go to **Developers → API keys** and create a key.
2. Put it in `.env.local`:

   ```
   ELEVENLABS_API_KEY=your-key-here
   ELEVENLABS_VOICE_ID=nPczCjzI2devNBz1zQrb
   ```

That is all you need. `ELEVENLABS_VOICE_ID` is already set to **Brian**, a calm, deep premade voice that every ElevenLabs account has.

- **Another narrator:** copy a voice ID from your ElevenLabs voice library into `ELEVENLABS_VOICE_ID`.
- **Several speakers:** give captions a `speaker` and the episode a `voices` map, e.g. `voices: { king: "<voice id>" }`. The narrator always uses `ELEVENLABS_VOICE_ID`.
- **Costs:** ElevenLabs bills per character; a 60–90 second episode is about 150–250 words. Generate the voice only once the wording is approved.
- `.env.local` is ignored by git, so your key is never committed. Never paste it into code or share it.

---

## 5. Making an episode, step by step

Read [`docs/storytelling.md`](docs/storytelling.md) (how to write the script) and [`docs/new-episode.md`](docs/new-episode.md) (source sheet and review checklist) once before your first episode.

**1. Create the files**

```
npm run new-episode -- thirsty-dog
```

The id uses lowercase letters, digits and dashes. This creates:
- `src/episodes/thirsty-dog.ts`: the episode (placeholder text, 60 FPS, five scenes: hook, setup, conflict, turn, lesson), already listed in `src/episodes/index.ts`;
- `docs/scripts/thirsty-dog.md`: the script table, one source per line.

**2. Write the script** in `docs/scripts/<id>.md`:
- 60–90 seconds, about 150–200 spoken words, lines of about 12 words;
- a **hook** first: a clear question about the person or the outcome;
- quotations **word for word** (Quran: Sahih International; hadith: the sunnah.com English), every line with its source;
- one lesson, attributed ("The Prophet ﷺ said: …", "Ibn Kathir said: …").

Get the script and the sources approved before anything else.

**3. Fill in the episode** in `src/episodes/<id>.ts`: scenes, captions (the narration, line by line), figures, props, effects, sounds, the `sources`, and `review: { status: "draft" }`. See [section 6](#6-what-an-episode-file-looks-like). Run `npm test`: it tells you exactly which scene or caption is wrong.

**4. Arabic.** Quoted lines show the Arabic of the source. Have a competent Arabic reader check the Arabic, the tashkeel and the English translation.

**5. Generate the voice**

```
npm run voice:generate -- thirsty-dog
```

This makes one audio clip per caption line, in story order, so the voice stays steady. Then add this line to the episode:

```ts
timingsSrc: "audio/thirsty-dog.timings.json",
```

From now on the captions, the actions and the scene lengths follow the real voice. If you change a caption later, run `voice:generate` again (the previous take is kept in `public/audio/<id>.previous`).

**6. Preview** with `npm run dev`. Choose your episode on the left and press play. The dashed rectangle is the platform safe area: keep important things inside it. It only shows in the studio, never in a render.

**7. Review and approve.** Go through the checklist in `docs/new-episode.md`. Then set:

```ts
review: { status: "approved", factsReviewedBy: "<name>", arabicReviewedBy: "<name>", approvedOn: "YYYY-MM-DD" }
```

**8. Render the final video**

```
npm run render:final -- thirsty-dog
```

The result is `out/thirsty-dog-final.mp4` (1440 × 2560, 60 FPS, about -16 LUFS). Other sizes: `--scale=1.5` (1080 × 1920) or `--scale=3` (4K). The render refuses an episode that is not approved.

Publishing is up to you: upload the MP4 to your channels yourself.

---

## 6. What an episode file looks like

A trimmed example. A real file has more scenes; every field is explained in [`src/types.ts`](src/types.ts).

```ts
export const thirstyDog: Episode = {
  id: "thirsty-dog",
  title: "THE THIRSTY DOG",
  hook: "<a clear question the story answers>",   // editorial, spoken first
  width: 720, height: 1280, fps: 60,
  timingsSrc: "audio/thirsty-dog.timings.json",    // add after voice:generate
  scenes: [
    {
      id: "hook",
      setting: "desert",            // where (see section 7)
      time: "day",                  // day | dusk | night | dawn
      effects: ["dust"],
      heading: "THE THIRSTY DOG",
      narration: "…",
      durationInFrames: 240,        // replaced by the voice timings
      sourceIds: ["h-main"],
      characters: [
        { role: "traveler", pose: "walk", x: 200, toX: 420, facing: "right" },
        { role: "dog", x: 560, thirsty: true, fromCue: 1 }
      ],
      props: [{ prop: "well", x: 600 }],
      sounds: [{ sound: "splash", atCue: 1 }],
      captions: [
        { startFrame: 0, endFrame: 120, english: "<the hook line>", arabic: "" },
        { startFrame: 120, endFrame: 240, english: "<a quoted line, word for word>", arabic: "<Arabic of the source>" }
      ]
    }
  ],
  sources: [
    {
      id: "h-main",
      kind: "hadith",
      reference: "Sahih al-Bukhari <number>",
      reliability: "authentic",
      grading: "Sahih (al-Bukhari)",
      claim: "What the narration says this hadith supports"
    }
  ],
  review: { status: "draft" }
};
```

Good to know:
- **Captions are the narration.** The voice reads every caption in order. A line with `arabic: ""` shows English only; a source line with `voiced: false` is shown but not spoken.
- **Things happen on a line.** `fromCue`, `untilCue`, `actions: [{ atCue: 2, pose: "kneel" }]` and `sounds: [{ sound: "coins", atCue: 3 }]` count caption lines from 0 within the scene.
- **Cold open.** The first scene is fully visible on the very first frame and speaks the hook. There is no title card and no end card.

---

## 7. What you can put on screen

Open the `library-preview` composition in the studio to see all of these.

| | Names |
|---|---|
| **Settings** | courtyard, village, desert, market, oasis, cave, sea, shore, mountain, garden, camp, farm, vineyard, vineyard-ruin, mosque, mosque-interior, palace, rich-home, home, humble-home, fire-edge, paradise-gate (the last two kept abstract) |
| **Times of day** | day, dusk, night, dawn |
| **People** (`role`) | man, woman, boy, girl, youth, oldWoman, elder, scholar, worshipper, townsperson, merchant, shepherd, farmer, fisherman, blacksmith, carpenter, bedouin, traveler, servant, soldier, king, monk |
| **Poses** | stand, walk, point, pray, bow, sit, kneel, lament, climb, qiyam, ruku, sujood, jalsa, guard, unsheathe, strike, fallen, dying |
| **Held items** (`holds`) | sword, spear, scroll, staff, basket, bow, shield, miswak, lantern, waterskin, hoe, hammer, net, cup, axe, shoe, jar |
| **Animals** | camel, horse, donkey, mule, cow, sheep, goat, dog, cat, lion, wolf, elephant, hoopoe, crow, bird, quail, fish, snake, ant, bee, spider, fly, mosquito, locust, frog, moth, rooster |
| **Objects** | ship, tent, well, fire, lamp, kettle, pitcher, cup, scale, pen, tablets, throne, cradle, mihrab, spindle, coins, mailCoat, anvil, cushions, couch, shirt, kaaba, minbar, log, logOpen, book, shadeTree, fairTree, gateTree, goldJar |
| **Foods** | dates, grapes, pomegranate, olives, figs, milk, honey, bread, fowl, cucumber, lentils, onion, garlic, ginger, gourd, tharid, melon, grain, apple, citron |
| **Prayer mats** | `prop: "mat"` with style classic, round, khumra or saff and colour red, green, navy or brown |
| **Effects** | dust, fireflies, lightRays, vignette, rain, storm, sandstorm, fog, clouds, shootingStars, embers, leaves, nur, smoke, flood, quake |
| **Sounds** (`sounds`) | coins, splash, wood-thud, parchment, tick, body-fall, plus automatic footsteps and ambience per setting, time and effect |
| **On-screen extras** | `overlays`: a checklist (e.g. the lesson's practical steps) or a small label (an amount, a deadline, a book). `cutaway: { kind: "well" }`: a cross-section of someone climbing down a well |
| **Camera** | a slow push by default; `camera.punchAtCues` for a quick push-in on key lines; `camera.riseToCue` for a swell into a reveal |
| **Light forms** | `angel` (abstract winged light) and `prophetLight` (light with the name in a circle); see the rules below |

Every animal, food, object and effect has a checked Quran or hadith mention in [`src/library/references.ts`](src/library/references.ts). Your episode still needs its own sources.

---

## 8. Commands

| Command | What it does | Costs |
|---|---|---|
| `npm install` | installs everything (once) | free |
| `npm run dev` | opens Remotion Studio for previewing | free |
| `npm test` | checks episode data, timings and poses | free |
| `npm run new-episode -- <id>` | creates a placeholder episode and script file | free |
| `npm run voice:generate -- <id>` | creates the narration with ElevenLabs | ElevenLabs credits |
| `npm run render:final -- <id> [--scale=1.5\|2\|3]` | renders and masters the final MP4 (approved episodes only) | free |
| `npx remotion still src/index.ts <id> out/x.png --frame=<n>` | renders one frame as a picture | free |
| `npm run sounds:build` | rebuilds the sound files from Freesound (not needed: they are included) | free |

---

## 9. Religious accuracy and the review gate

This is religious content, so accuracy comes before drama. The full rules are in [`CLAUDE.md`](CLAUDE.md). In short:

- **Never invent** Quran verses, hadith, quotations, dialogue, names, dates or details.
- **Every claim has a source** in the episode's `sources`: Quran with surah and ayah; hadith with collection, number and grading.
- **Be honest about strength.** A weak or disputed report is labelled as such in the narration and never presented as established.
- **No depiction of Prophets.** A Prophet appears only as `prophetLight` (light with his name in a circle). Angels appear only as abstract winged light. All people are generic and faceless.
- **Arabic is checked by a competent reader.** Automatic tashkeel is never treated as correct.
- **Placeholders are marked.** The voice generator refuses placeholder text, and `render:final` refuses any episode whose `review.status` is not `"approved"` with the names of who checked the facts and the Arabic.

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `Missing ELEVENLABS_API_KEY in .env.local` | create `.env.local` from `.env.example` and paste your key |
| ElevenLabs answers **401** | the key is wrong or revoked; make a new one |
| ElevenLabs answers **404** for the voice | that voice ID is not in your account; use another one or the default |
| `Voice timings for "<id>" do not match its scenes/captions` | you changed captions after voicing; run `npm run voice:generate -- <id>` again |
| `Final render refused: "<id>" is not approved` | finish the review and set `review.status` to `"approved"` with the names and date |
| `npm test` reports an episode error | it names the scene and caption; fix the episode data |
| Fonts or sounds missing in a render | run commands from the project folder (where `package.json` is) |
| `node` is too old | install the current LTS from nodejs.org (22.18 or newer) |
| `npm warn allow-scripts … esbuild` during install | harmless; rendering works without it |

---

## 11. Project structure

```
src/
  episodes/          one file per episode + index.ts (the list shown in the studio)
  library/           reusable settings, people, poses, animals, props, effects, sound, overlays
  components/        scene, captions, safe-area guide
  types.ts           every field an episode can use, with comments
  validateEpisode.ts the checks behind npm test and the studio
  timings.ts         lays the voice clips out into frames
scripts/             voice generation, new episode, final render, audio mastering, tests
docs/
  storytelling.md    how to write a script that holds attention
  new-episode.md     source sheet format and review checklist
  scripts/           your episode scripts
  images/            the pictures in this README
public/
  fonts/             Amiri (Arabic) and Aref Ruqaa (English)
  sounds/            CC0 sound effects and ambience
  audio/             generated narration (not committed)
skill/lamplicht-video/SKILL.md   the Claude Code skill
CLAUDE.md            rules and project map for Claude Code
```

---

## 12. Licences and privacy

- **Fonts:** Amiri and Aref Ruqaa, SIL Open Font License (`public/fonts`).
- **Sounds:** CC0 recordings from Freesound (`public/sounds/LICENSES.md`, credits in `CREDITS.txt`).
- **Your key** stays in `.env.local`, which git ignores. Generated narration (`public/audio`) and renders (`out/`) are not committed either.
