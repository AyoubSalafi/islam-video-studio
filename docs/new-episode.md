# New episode checklist

Each episode is one file in `src/episodes/<id>.ts`, listed in `src/episodes/index.ts`.
The file holds the scenes, captions, **source sheet** (`sources`) and **review record** (`review`).
`npm test`, Remotion Studio and render all reject an episode whose data is inconsistent.
Previews have no watermark; `npm run render:final` refuses an episode until `review.status` is `"approved"`.

## 1. Create the files
    npm run new-episode -- <id>
The id uses lowercase letters, digits and dashes, for example `patience-of-ayyub`. The command creates:
- `src/episodes/<id>.ts`: a placeholder episode at 60 fps, with the narrator voice from `ELEVENLABS_VOICE_ID` and one scene per story beat (hook, setup, conflict, turn, lesson).
- `docs/scripts/<id>.md`: the script table, with a source per line.

It also lists the episode in `src/episodes/index.ts`, so it shows up in Remotion Studio at once. It never overwrites an existing file.
Write the script first with `docs/storytelling.md`. Then fill in the episode and set `review: { status: "draft" }`. `voice:generate` refuses a placeholder.

## 2. Source sheet — one record per religious claim
```ts
sources: [
  {
    id: "q-baqarah-153",
    kind: "quran",                       // quran | hadith | historical-report | scholarly | other
    reference: "Al-Baqarah 2:153",       // Quran: must contain surah:ayah
    reliability: "quran",                // quran | authentic | weak | disputed | unverified
    claim: "What the narration says this source supports"
  },
  {
    id: "h-bukhari-xxxx",
    kind: "hadith",
    reference: "Sahih al-Bukhari <number>",
    reliability: "authentic",
    grading: "Sahih (graded by …)",      // required for hadith
    claim: "…"
  }
]
```
Link each scene to its sources with `sourceIds: ["q-baqarah-153"]`.
Weak or disputed reports may be used only if the narration says so. Never upgrade them.
Never invent verses, hadith, quotations, dialogue, dates or details.

## 3. Narration and captions
- Write narration per scene (`narration`). Keep captions short: two English lines at most, so they stay inside the safe area.
- Arabic: write or check the translation and tashkeel with a competent Arabic reader. Do not trust automatic diacritization.
- Captions are the narration: the voice-over reads every caption line in order. Hand-set frames are only for previews; episodes render at 60 FPS (fps: 60), and voice timings set the real frames.
- Give each caption a `speaker` (default narrator) and the episode a `voices` map; mark source lines `voiced: false`. After approval, `npm run voice:generate -- <id>` and set `timingsSrc`. Frames then follow the real voices.
- Publish only from `npm run render:final -- <id>`, which refuses an unapproved episode.

## 4. Human review checkpoint (before publishing)
- [ ] Every claim in the narration has a source record; Quran text checked against the exact ayah.
- [ ] Hadith gradings recorded with who graded them; weak/disputed reports labelled in the narration.
- [ ] No Prophet depicted; figures generic and faceless.
- [ ] Arabic translation and tashkeel checked by a competent reader.
- [ ] Captions match audio; spelling checked; audio levels checked.
- [ ] Full video watched in Remotion Studio, with the safe-area guide.

Then set:
```ts
review: { status: "approved", factsReviewedBy: "<name>", arabicReviewedBy: "<name>", approvedOn: "YYYY-MM-DD" }
```
Approval is refused while any source is still `unverified`.

## 5. Render
    npx remotion render src/index.ts <id> out/<id>.mp4
