import type { PoseAction, PoseName } from "./library/people/poses";
import type { SettingName } from "./library/backgrounds/settings";
import type { TimeOfDay } from "./library/backgrounds/palettes";
import type { EffectName } from "./library/effects/Effects";
import type { AnimalKind, FoodKind, ObjectKind } from "./library/references";
import type { MatColor, MatStyle } from "./library/props/Props";

export type CaptionCue = {
  startFrame: number;
  endFrame: number;
  english: string;
  /** Arabic text must be supplied with reviewed tashkeel. */
  arabic: string;
  /** Zero-based English word index to highlight. */
  highlightEnglishWordIndex?: number;
  /** Who says this line (a key of Episode.voices). Default: "narrator". */
  speaker?: string;
  /** false = shown but not spoken (e.g. source references). Must come after the voiced captions of its scene. */
  voiced?: boolean;
  /** What the voice says instead of the English caption, when they differ. ﷺ is always said aloud. */
  spoken?: string;
  /** Set from the voice timings: this line's clip (path relative to public/) and the scene frame it starts on. */
  audio?: { src: string; from: number; frames?: number };
};

/** Generic faceless people. Never use these for Prophets or angels. */
export type PersonRole =
  | "man" | "monk" | "scholar" | "townsperson" | "merchant" | "shepherd" | "elder" | "worshipper" | "boy" | "woman" | "girl"
  | "soldier" | "king" | "servant" | "farmer" | "fisherman" | "blacksmith" | "carpenter" | "bedouin" | "traveler" | "youth" | "oldWoman";
/**
 * angel: abstract winged light (needs tone). prophetLight: glow with the name in a circle (needs name).
 * Both are non-figurative: no body, face or silhouette.
 */
export type CharacterRole = PersonRole | "angel" | "prophetLight" | AnimalKind;
export type HeldItem = "sword" | "spear" | "scroll" | "staff" | "basket" | "bow" | "shield" | "miswak" | "lantern" | "waterskin" | "hoe" | "hammer" | "net" | "cup" | "axe" | "shoe" | "jar";

export type SceneCharacter = {
  role: CharacterRole;
  /** People: starting pose (lights ignore it). */
  pose?: PoseName;
  /** People: pose changes at caption starts, e.g. { atCue: 1, pose: "dying" }. */
  actions?: PoseAction[];
  /** Horizontal centre in px (0-720). */
  x: number;
  /** Moves from x to toX over its visible time (use with pose "walk"). */
  toX?: number;
  facing?: "left" | "right";
  /** Visible from this caption index (default: scene start) until before this caption index (default: scene end). */
  fromCue?: number;
  untilCue?: number;
  /** People: a sword is worn sheathed at the waist; other items are held in the hand. */
  holds?: HeldItem;
  /** Caption indexes during which this person gestures as if speaking. */
  speaksAtCues?: number[];
  /** Gestures as if speaking whenever the active caption's speaker matches this. */
  speaker?: string;
  /** far: small background figure near the horizon. */
  depth?: "near" | "far";
  /** Soft light around the figure from this caption index. */
  glowFromCue?: number;
  /** Animals (dog, wolf): panting with the tongue out, head dipping to lick the damp ground. */
  thirsty?: boolean;
  /** Lights, flying and swimming animals: vertical centre in px. */
  y?: number;
  /** Size multiplier (default 1). */
  scale?: number;
  tone?: "mercy" | "punishment";
  name?: string;
};

/** Slow camera push across the scene. Default: 1 → 1.06 toward the frame centre. */
/** An object on the floor: a prayer mat or a food. Drawn behind the people. */
export type SceneProp = {
  prop: "mat" | FoodKind | ObjectKind;
  matStyle?: MatStyle;
  matColor?: MatColor;
  /** Mats: degrees; 0 = arch to the right, 90 = away from the viewer, 270 = toward the viewer. */
  direction?: number;
  x: number;
  /** Floor position (default: just behind the feet line). */
  y?: number;
  scale?: number;
  fromCue?: number;
  untilCue?: number;
  /** Grows up out of the ground when it appears (e.g. a tree raised up, Muslim 187). */
  rise?: boolean;
};

export type SceneCamera = {
  from?: number;
  to?: number;
  focusX?: number;
  focusY?: number;
  /** Caption indexes that get a quick push-in (with a soft impact sound) for the length of the line. */
  punchAtCues?: number[];
  /** Raise the world by this many px so figures clear long (two-line Arabic) captions. Use with to ≥ 1.08 so the floor still fills the frame. */
  liftY?: number;
  /** A riser that swells into the start of this caption index. */
  riseToCue?: number;
};

/** The two lands of the measuring: the land he left (left) and the land he set out for (right). */
export type TwoLands = {
  /** Caption index from which a measuring line runs from the man to both lands. */
  measureFromCue?: number;
  /** Caption index from which the land he set out for draws nearer and the other moves away (al-Bukhari). */
  approachFromCue?: number;
  /** Where the man lies, for the measuring line (px). */
  fromX?: number;
};

/** Scene sound effects (public/sounds, all CC0), placed on a caption line. */
export type SceneSoundName = "coins" | "splash" | "wood-thud" | "parchment" | "tick" | "body-fall";
export type SceneSound = {
  sound: SceneSoundName;
  atCue: number;
  /** Base frames (30 fps) after the line starts. */
  delay?: number;
  volume?: number;
};

/**
 * On-screen devices drawn over the world (src/library/overlays): a checklist whose items tick on their line,
 * or a small label for an amount, a deadline or a thing. Every word must be faithful to the source.
 */
export type ChecklistItem = { text: string; atCue: number; /** Base frames after the line starts. */ delay?: number };
export type SceneOverlay =
  | { kind: "checklist"; title?: string; items: ChecklistItem[]; fromCue?: number; untilCue?: number }
  | { kind: "label"; text: string; icon?: "coins" | "hourglass" | "letter" | "book" | "drop"; x: number; y: number; fromCue?: number; untilCue?: number; delay?: number };

/**
 * A mechanic (src/library/mechanics) that shows an action the normal view cannot, as a cross-section:
 * "well" shows the figure climbing down a well shaft to the water and back up. Lamplicht only for now.
 */
export type CutawayMove = { atCue: number; /** Base frames after the line starts. */ delay?: number; to: "top" | "bottom"; /** Base frames the climb takes (default 50). */ frames?: number };
export type Cutaway = {
  kind: "well";
  /** Shown from this line until untilCue (plus untilDelay base frames); fades in and out over the normal view. */
  fromCue: number;
  untilCue?: number;
  untilDelay?: number;
  role: PersonRole;
  start: "top" | "bottom";
  moves: CutawayMove[];
  /** The figure holds this item from a moment on (e.g. the shoe once filled). */
  holds?: { item: HeldItem; atCue: number; delay?: number };
  /** An animal waiting at the rim. */
  waiting?: AnimalKind;
  /** The waiting animal pants and licks the ground (see SceneCharacter.thirsty). */
  waitingThirsty?: boolean;
};

export type StoryScene = {
  id: string;
  /** Back scenery; any setting works at any time of day. */
  setting: SettingName;
  time: TimeOfDay;
  effects?: EffectName[];
  camera?: SceneCamera;
  durationInFrames: number;
  heading: string;
  narration: string;
  /** Ids from Episode.sources backing every religious claim in this scene. */
  sourceIds?: string[];
  /** People, animals and light forms; a scene without them shows only its setting and props. */
  characters?: SceneCharacter[];
  twoLands?: TwoLands;
  props?: SceneProp[];
  overlays?: SceneOverlay[];
  sounds?: SceneSound[];
  cutaway?: Cutaway;
  captions: CaptionCue[];
};

export type SourceKind = "quran" | "hadith" | "historical-report" | "scholarly" | "other";

/** How the claim may be presented. Never upgrade a weak or disputed report. */
export type SourceReliability = "quran" | "authentic" | "weak" | "disputed" | "unverified";

export type SourceRecord = {
  id: string;
  kind: SourceKind;
  /** Quran: "Surah name S:A" or "S:A-B". Hadith: collection and number. Others: book, volume, page. */
  reference: string;
  reliability: SourceReliability;
  /** Required for hadith: grading and who graded it, e.g. "Sahih (al-Albani)". */
  grading?: string;
  /** The claim this source supports, as it is used in the narration. */
  claim: string;
  notes?: string;
};

/** placeholder = demo text; draft = real content awaiting review; approved = facts and Arabic signed off. */
export type ReviewStatus = "placeholder" | "draft" | "approved";

export type EpisodeReview = {
  status: ReviewStatus;
  /** Name of the person who checked facts and sources. Required when approved. */
  factsReviewedBy?: string;
  /** Name of the competent Arabic reader who checked translation and tashkeel. Required when approved. */
  arabicReviewedBy?: string;
  /** ISO date, e.g. 2026-11-27. Required when approved. */
  approvedOn?: string;
};

export type Episode = {
  /** Composition id and output name: lowercase letters, digits and dashes. */
  id: string;
  title: string;
  /**
   * The hook: the first spoken line of the first scene. Editorial, not a quotation: a question or tension the story
   * answers. Every video opens cold: no title card, the first scene fully shown on
   * frame 0 with the strongest image and this line, voice at once.
   */
  hook?: string;
  /** Optional Arabic title (kept with the episode; the video opens cold, so it is not shown); needs tashkeel review. */
  arabicTitle?: string;
  width: number;
  height: number;
  fps: number;
  /** Speaker name → ElevenLabs voice ID (IDs are not secret). "narrator" falls back to ELEVENLABS_VOICE_ID. */
  voices?: Record<string, string>;
  /** Path relative to public/, e.g. audio/my-episode.timings.json. When set, scene and caption frames come from the audio. */
  timingsSrc?: string;
  scenes: StoryScene[];
  sources: SourceRecord[];
  review: EpisodeReview;
};
