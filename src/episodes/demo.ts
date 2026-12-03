import type { Episode } from "../types";

/**
 * Layout demo only. All copy below is placeholder UI text, not an Islamic story.
 * Replace with researched and human-reviewed narration, translation and tashkeel.
 */
export const demoEpisode: Episode = {
  id: "demo",
  title: "YOUR STORY TITLE",
  arabicTitle: "أَدْخِلْ عُنْوَانَ القِصَّةِ",
  width: 720,
  height: 1280,
  fps: 30,
  // Add after generating and reviewing narration:
  // audioSrc: "audio/narration.mp3",
  scenes: [
    {
      id: "opening",
      setting: "courtyard",
      time: "day",
      durationInFrames: 300,
      heading: "A STORY TO REMEMBER",
      narration: "Replace this placeholder with verified narration for your episode.",
      captions: [
        {
          startFrame: 0,
          endFrame: 150,
          english: "Your English subtitle appears here.",
          arabic: "أَدْخِلْ نَصًّا عَرَبِيًّا مُشَكَّلًا هُنَا",
          highlightEnglishWordIndex: 2
        },
        {
          startFrame: 150,
          endFrame: 300,
          english: "Review every word before publishing.",
          arabic: "رَاجِعِ النَّصَّ كَلِمَةً كَلِمَةً قَبْلَ النَّشْرِ",
          highlightEnglishWordIndex: 3
        }
      ]
    },
    {
      id: "closing",
      setting: "courtyard",
      time: "night",
      durationInFrames: 300,
      heading: "LESSON AND REFLECTION",
      narration: "Replace this placeholder with a reviewed lesson or reflection.",
      captions: [
        {
          startFrame: 0,
          endFrame: 300,
          english: "Add a verified lesson or reflection here.",
          arabic: "أَضِفْ هُنَا دَرْسًا أَوْ تَأَمُّلًا مُرَاجَعًا",
          highlightEnglishWordIndex: 3
        }
      ]
    }
  ],
  // Placeholder: no religious claims, so no sources. Real episodes list one record per claim.
  sources: [],
  review: { status: "placeholder" }
};
