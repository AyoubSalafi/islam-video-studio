import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

/** Fonts load from public/fonts so renders never depend on system fonts. */
export const ARABIC_FONT_FAMILY = "Amiri";
/** Latin letters drawn in an Arabic Ruqaa style; used for English captions, headings and titles. */
export const LATIN_FONT_FAMILY = "Aref Ruqaa";

const FONTS: [family: string, file: string][] = [
  [ARABIC_FONT_FAMILY, "fonts/amiri/Amiri-Regular.ttf"],
  [LATIN_FONT_FAMILY, "fonts/arefruqaa/ArefRuqaa-Regular.ttf"]
];

const handle = delayRender("Loading fonts");

Promise.all(
  FONTS.map(([family, file]) => {
    const font = new FontFace(family, "url('" + staticFile(file) + "') format('truetype')");
    return font.load().then(() => document.fonts.add(font));
  })
)
  .then(() => continueRender(handle))
  // Fail the render rather than silently falling back to a system font.
  .catch((error) => cancelRender(error));
