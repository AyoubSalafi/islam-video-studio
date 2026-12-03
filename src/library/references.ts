/**
 * Where each library animal, food, object and effect is mentioned. Checked 2026-11-27 (objects, effects, rooster, citron: 2026-11-29):
 * Quran via the quran.com API (Saheeh International); hadith on sunnah.com (grading shown where the site lists one).
 * These are library labels, not narration: an episode that uses one still needs its own source record.
 */
export const ANIMAL_REFERENCES = {
  camel: "Quran 88:17 (camels); 91:13 (she-camel)",
  horse: "Quran 16:8 (horses, mules and donkeys)",
  donkey: "Quran 16:8",
  mule: "Quran 16:8",
  cow: "Quran 2:67",
  sheep: "Quran 6:143",
  goat: "Quran 6:143",
  dog: "Quran 18:18; Sahih al-Bukhari 2363",
  cat: "Sahih al-Bukhari 3318",
  lion: "Quran 74:51",
  wolf: "Quran 12:13",
  elephant: "Quran 105:1",
  hoopoe: "Quran 27:20",
  crow: "Quran 5:31",
  bird: "Quran 105:3 (birds in flocks)",
  quail: "Quran 2:57",
  fish: "Quran 37:142",
  snake: "Quran 20:20",
  ant: "Quran 27:18",
  bee: "Quran 16:68",
  spider: "Quran 29:41",
  fly: "Quran 22:73",
  mosquito: "Quran 2:26",
  locust: "Quran 7:133",
  frog: "Quran 7:133",
  moth: "Quran 101:4",
  rooster: "Sahih al-Bukhari 3303"
} as const;

export const FOOD_REFERENCES = {
  dates: "Quran 16:67; Sahih al-Bukhari 5440 (fresh dates with snake cucumber)",
  grapes: "Quran 16:67; 6:99",
  pomegranate: "Quran 6:99",
  olives: "Quran 6:99; 95:1",
  figs: "Quran 95:1",
  milk: "Quran 16:66",
  honey: "Quran 16:69",
  bread: "Quran 12:36",
  fowl: "Quran 56:21 (meat of fowl)",
  cucumber: "Quran 2:61; Sahih al-Bukhari 5440",
  lentils: "Quran 2:61",
  onion: "Quran 2:61",
  garlic: "Quran 2:61",
  ginger: "Quran 76:17",
  gourd: "Sahih al-Bukhari 5379",
  tharid: "Sahih al-Bukhari 3411",
  melon: "Sunan Abi Dawud 3836 (hasan, al-Albani)",
  grain: "Quran 6:99 (grains arranged in layers)",
  apple: "No source found; included on request",
  citron: "Sahih al-Bukhari 5427"
} as const;

export const OBJECT_REFERENCES = {
  ship: "Quran 11:37; 2:164",
  tent: "Quran 16:80 (tents from the hides of animals)",
  well: "Quran 12:10",
  fire: "Quran 21:69",
  lamp: "Quran 24:35 (a niche with a lamp in glass)",
  kettle: "Quran 34:13 (stationary kettles)",
  pitcher: "Quran 56:18 (vessels, pitchers and a cup)",
  cup: "Quran 76:15; 56:18",
  scale: "Quran 55:9 (the balance)",
  pen: "Quran 68:1 (the pen)",
  tablets: "Quran 7:145",
  throne: "Quran 27:23 (a great throne)",
  cradle: "Quran 19:29",
  mihrab: "Quran 3:37 (the prayer chamber)",
  spindle: "Quran 16:92 (spun thread)",
  coins: "Quran 3:75 (a coin); 12:20 (a few dirhams)",
  mailCoat: "Quran 34:11 (coats of mail)",
  anvil: "Quran 34:10 (iron made pliable)",
  cushions: "Quran 88:15 (cushions lined up)",
  couch: "Quran 18:31 (adorned couches)",
  shirt: "Quran 12:93",
  kaaba: "Quran 5:97",
  minbar: "Sahih Muslim 1917 (a sermon from the pulpit)",
  log: "Sahih al-Bukhari 2291 (a piece of wood, hollowed and sealed, carried by the sea)",
  logOpen: "Sahih al-Bukhari 2291 (the wood sawn open: the money and the letter inside)",
  book: "Quran 52:2-3 (a Book inscribed in parchment spread open)",
  shadeTree: "Sahih Muslim 187 (a tree raised up for him: shelter in its shade, drink of its water)",
  fairTree: "Sahih Muslim 187 (a tree more beautiful than the first)",
  gateTree: "Sahih Muslim 187 (a tree at the gate of the Paradise, more beautiful than the first two)",
  goldJar: "Sahih al-Bukhari 3472, Sahih Muslim 1721 (an earthenware jar with gold in it, found in land that was bought)"
} as const;

/** Effects whose subject the Quran mentions (labels only). */
export const EFFECT_REFERENCES: Record<string, string> = {
  rain: "Quran 30:48",
  storm: "Quran 2:19 (darkness, thunder and lightning); 13:12",
  clouds: "Quran 2:57; 24:43",
  smoke: "Quran 44:10",
  quake: "Quran 99:1",
  flood: "Quran 11:40",
  nur: "Quran 24:35 (light)",
  sandstorm: "Quran 30:48 (the winds)"
};

export type AnimalKind = keyof typeof ANIMAL_REFERENCES;
export type FoodKind = keyof typeof FOOD_REFERENCES;
export type ObjectKind = keyof typeof OBJECT_REFERENCES;
