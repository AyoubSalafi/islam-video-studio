# Arabic fonts

For reliable local rendering, place licensed Arabic font files in this folder and register them in video styles.

Suggested families:
- Noto Naskh Arabic — readable Arabic text with diacritics.
- Amiri — traditional Naskh-inspired Arabic typography.

Download from https://fonts.google.com/

Check each font's license before redistribution. Keep license files with the font. Do not rely on an internet-hosted font during final rendering; local font files make renders more reproducible.

Installed (each with its OFL.txt), from https://github.com/google/fonts/tree/main/ofl:
- amiri/Amiri-Regular.ttf — Arabic captions and titles.
- arefruqaa/ArefRuqaa-Regular.ttf — Ruqaa-style Latin for English captions, headings and titles.

Loaded in src/fonts.ts; a render fails if a font cannot load. To switch fonts, add the files here and change src/fonts.ts.
