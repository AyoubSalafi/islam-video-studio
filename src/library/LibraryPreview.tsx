import React from "react";
import { Series } from "remotion";
import { StoryScene } from "../components/StoryScene";
import type { CharacterRole, HeldItem, SceneCharacter, StoryScene as Scene } from "../types";
import { SETTINGS, type SettingName } from "./backgrounds/settings";
import { PALETTES, type TimeOfDay } from "./backgrounds/palettes";
import { ANIMATED, POSES, type PoseName } from "./people/poses";
import { OUTFITS } from "./people/Person";
import { EFFECTS, type EffectName } from "./effects/Effects";
import { ANIMAL_REFERENCES, EFFECT_REFERENCES, FOOD_REFERENCES, OBJECT_REFERENCES, type AnimalKind, type FoodKind, type ObjectKind } from "./references";
import { ANIMALS } from "./animals/Animal";
import type { MatStyle } from "./props/Props";

/**
 * Library tour: everything in the library, one item at a time, in a single video.
 * Lists are read from the library itself, so new settings, outfits and poses appear automatically.
 * Open "library-preview" in Remotion Studio after adding anything.
 */
const FPS = 30;

/** One tour stop = one scene; the caption names the item. */
const stop = (id: string, heading: string, label: string, seconds: number, extra: Partial<Scene> = {}): Scene => {
  const durationInFrames = Math.round(seconds * FPS);
  return {
    id,
    setting: "courtyard",
    time: "day",
    durationInFrames,
    heading,
    narration: "",
    camera: { to: 1 },
    captions: [{ startFrame: 0, endFrame: durationInFrames, english: label, arabic: "" }],
    ...extra
  };
};

const hero = (extra: Partial<SceneCharacter> = {}): SceneCharacter => ({ role: "man", pose: "stand", x: 360, facing: "right", ...extra });

const poses = [...Object.keys(POSES), ...Object.keys(ANIMATED)] as PoseName[];
const SWORD_POSES: PoseName[] = ["guard", "unsheathe", "strike"];
const roles = Object.keys(OUTFITS) as CharacterRole[];
const items: HeldItem[] = ["sword", "spear", "scroll", "staff", "basket", "bow", "shield", "miswak", "lantern", "waterskin", "hoe", "hammer", "net", "cup", "axe"];
const effects = [...EFFECTS];
const objects = Object.keys(OBJECT_REFERENCES) as ObjectKind[];
/** Where each effect shows best in the tour. */
const EFFECT_STAGE: Partial<Record<EffectName, { setting: SettingName; time: TimeOfDay }>> = {
  dust: { setting: "desert", time: "day" },
  fireflies: { setting: "oasis", time: "night" },
  lightRays: { setting: "courtyard", time: "dawn" },
  rain: { setting: "village", time: "day" },
  storm: { setting: "village", time: "night" },
  sandstorm: { setting: "desert", time: "day" },
  fog: { setting: "mountain", time: "dawn" },
  shootingStars: { setting: "desert", time: "night" },
  embers: { setting: "camp", time: "night" },
  leaves: { setting: "garden", time: "day" },
  nur: { setting: "mosque-interior", time: "dusk" },
  smoke: { setting: "camp", time: "dusk" },
  flood: { setting: "village", time: "day" }
};
/** Big objects need a smaller scale and their natural place. */
const OBJECT_STAGE: Partial<Record<ObjectKind, { setting: SettingName; scale: number; y?: number }>> = {
  ship: { setting: "sea", scale: 1.2, y: 740 },
  tent: { setting: "camp", scale: 1.4 },
  kaaba: { setting: "courtyard", scale: 1.3 },
  well: { setting: "oasis", scale: 1.8 },
  fire: { setting: "camp", scale: 2 },
  mihrab: { setting: "mosque-interior", scale: 1.6 },
  minbar: { setting: "mosque-interior", scale: 1.6 },
  throne: { setting: "palace", scale: 1.6 },
  couch: { setting: "palace", scale: 1.5 },
  mailCoat: { setting: "humble-home", scale: 1.8 },
  anvil: { setting: "humble-home", scale: 1.8 }
};
const settings = Object.keys(SETTINGS) as SettingName[];
const times = Object.keys(PALETTES) as TimeOfDay[];
const animals = Object.keys(ANIMALS) as AnimalKind[];
const foods = Object.keys(FOOD_REFERENCES) as FoodKind[];
const matStyles: MatStyle[] = ["classic", "round", "khumra", "saff"];

export const previewScenes: Scene[] = [
  // 1. Poses, one figure.
  ...poses.map((pose, i) =>
    stop("pose-" + pose, "POSES " + (i + 1) + "/" + poses.length, pose, pose in ANIMATED ? 3 : 2, {
      characters: [hero({ pose, ...(pose === "walk" ? { x: 200, toX: 520 } : {}), ...(SWORD_POSES.includes(pose) ? { holds: "sword" as const, x: 300 } : {}) })]
    })
  ),
  stop("pose-speaking", "GESTURES", "speaking", 2.5, { characters: [hero({ speaksAtCues: [0] })] }),
  stop("pose-blend", "GESTURES", "stand → bow → kneel → pray → stand (smooth blending)", 5, {
    captions: [0, 1, 2, 3, 4].map((i) => ({ startFrame: i * 30, endFrame: (i + 1) * 30, english: ["stand", "bow", "kneel", "pray", "stand"][i], arabic: "" })),
    characters: [hero({ actions: [{ atCue: 1, pose: "bow" }, { atCue: 2, pose: "kneel" }, { atCue: 3, pose: "pray" }, { atCue: 4, pose: "stand" }] })]
  }),
  stop("pose-glow", "GESTURES", "glow", 2, { time: "night", characters: [hero({ glowFromCue: 0 })] }),
  stop("pose-left", "GESTURES", "facing left", 1.5, { characters: [hero({ facing: "left" })] }),

  // 2. People.
  ...roles.map((role, i) => stop("person-" + role, "PEOPLE " + (i + 1) + "/" + roles.length, role, 1.6, { characters: [hero({ role })] })),
  stop("person-far", "PEOPLE", "far (background) figures", 2, {
    characters: [
      { role: "merchant", pose: "stand", x: 160, depth: "far", holds: "basket" },
      { role: "woman", pose: "stand", x: 300, depth: "far", facing: "left" },
      { role: "shepherd", pose: "walk", x: 420, toX: 560, depth: "far", holds: "staff" },
      hero({ x: 600, facing: "left" })
    ]
  }),

  // 3. Held items.
  ...items.map((holds, i) => stop("item-" + holds, "ITEMS " + (i + 1) + "/" + items.length, holds + (holds === "sword" ? " (sheathed)" : ""), 1.6, { characters: [hero({ holds })] })),

  // 4. Lights (non-figurative; see CLAUDE.md rule 7).
  stop("light-mercy", "LIGHTS 1/3", "angel — mercy", 2.5, { time: "night", characters: [{ role: "angel", tone: "mercy", x: 360, y: 470 }] }),
  stop("light-punishment", "LIGHTS 2/3", "angel — punishment", 2.5, { time: "night", characters: [{ role: "angel", tone: "punishment", x: 360, y: 470 }] }),
  stop("light-prophet", "LIGHTS 3/3", "Prophet ﷺ — name in light", 2.5, { time: "night", characters: [{ role: "prophetLight", name: "مُحَمَّد ﷺ", x: 360, y: 470 }] }),

  // 5. Effects.
  ...effects.map((effect, i) =>
    stop("effect-" + effect, "EFFECTS " + (i + 1) + "/" + effects.length, effect + (EFFECT_REFERENCES[effect] ? " — " + EFFECT_REFERENCES[effect] : ""), 3, {
      setting: EFFECT_STAGE[effect]?.setting ?? "courtyard",
      time: EFFECT_STAGE[effect]?.time ?? "day",
      effects: [effect],
      characters: [hero()]
    })
  ),
  stop("effect-camera", "EFFECTS", "camera push", 3, { camera: { from: 1, to: 1.25, focusX: 360, focusY: 600 }, characters: [hero()] }),

  // 6. Story layer: the two lands.
  stop("story-two-lands", "STORY LAYERS", "two lands", 6, {
    setting: "desert",
    time: "night",
    twoLands: { measureFromCue: 1, approachFromCue: 2, fromX: 360 },
    captions: [0, 1, 2].map((i) => ({ startFrame: i * 60, endFrame: (i + 1) * 60, english: ["two lands", "measuring lines", "the land draws nearer"][i], arabic: "" })),
    characters: [hero({ pose: "fallen" })]
  }),

  // 6a. Salah: one figure through the positions, then a family praying together on mats.
  stop("salah-sequence", "SALAH", "qiyam → ruku → qiyam → sujood → jalsa → sujood", 9, {
    setting: "home",
    captions: ["qiyam", "ruku", "qiyam", "sujood", "jalsa", "sujood"].map((label, i) => ({ startFrame: i * 45, endFrame: (i + 1) * 45, english: label, arabic: "" })),
    props: [{ prop: "mat", matStyle: "classic", matColor: "green", direction: 0, x: 380 }],
    characters: [hero({ pose: "qiyam", x: 330, actions: [{ atCue: 1, pose: "ruku" }, { atCue: 2, pose: "qiyam" }, { atCue: 3, pose: "sujood" }, { atCue: 4, pose: "jalsa" }, { atCue: 5, pose: "sujood" }] })]
  }),
  stop("salah-together", "SALAH", "every figure can pray: qiyam, ruku, sujood", 6, {
    setting: "rich-home",
    captions: ["qiyam", "ruku", "sujood"].map((label, i) => ({ startFrame: i * 60, endFrame: (i + 1) * 60, english: label, arabic: "" })),
    props: [150, 360, 570].map((x, i) => ({ prop: "mat" as const, matStyle: "classic" as const, matColor: (["red", "navy", "brown"] as const)[i], direction: 0, x: x + 40 })),
    characters: (["boy", "woman", "girl"] as const).map((role, i) => ({ role, pose: "qiyam" as const, scale: 0.75, x: 150 + i * 210, facing: "right" as const, actions: [{ atCue: 1, pose: "ruku" as const }, { atCue: 2, pose: "sujood" as const }] }))
  }),

  // 6b. Animals mentioned in the Quran and hadith (faceless). Quadrupeds walk; birds also fly.
  ...animals.map((kind, i) =>
    stop("animal-" + kind, "ANIMALS " + (i + 1) + "/" + animals.length, kind + " — " + ANIMAL_REFERENCES[kind], 2.2, {
      setting: kind === "fish" ? "sea" : "oasis",
      characters: [{ role: kind, pose: "walk" as const, x: 300, toX: 420, facing: "right" as const, scale: ANIMALS[kind].scale < 0.5 ? 2.4 : 1, y: kind === "fish" ? 820 : ANIMALS[kind].ground ? undefined : 470 }]
    })
  ),
  stop("animal-flock", "ANIMALS", "birds in flocks", 2.5, {
    setting: "desert",
    characters: [0, 1, 2, 3, 4].map((i) => ({ role: "bird" as const, pose: "walk" as const, x: 80 + i * 40, toX: 560 + i * 40, y: 300 + (i % 2) * 50, facing: "right" as const }))
  }),

  // 6c. Prayer mats: styles, colours, directions.
  ...matStyles.map((matStyle, i) =>
    stop("mat-" + matStyle, "PRAYER MATS " + (i + 1) + "/" + matStyles.length, matStyle, 1.8, { setting: "home", characters: [], props: [{ prop: "mat", matStyle, matColor: (["red", "green", "brown", "navy"] as const)[i], direction: matStyle === "saff" ? 90 : 0, x: 360, scale: matStyle === "saff" ? 1.2 : 1.8 }] })
  ),
  stop("mat-colours", "PRAYER MATS", "colours: red · green · navy · brown", 2, { setting: "home", characters: [], props: (["red", "green", "navy", "brown"] as const).map((matColor, i) => ({ prop: "mat" as const, matColor, x: 120 + i * 160, y: 740 + (i % 2) * 40 })) }),
  stop("mat-directions", "PRAYER MATS", "directions: right · away · left · toward the viewer", 2.5, { setting: "home", characters: [], props: [0, 90, 180, 270].map((direction, i) => ({ prop: "mat" as const, matColor: "navy" as const, direction, x: 120 + i * 160, y: 760 })) }),

  // 6c-2. Objects mentioned in the Quran and Sunnah.
  ...objects.map((kind, i) =>
    stop("object-" + kind, "OBJECTS " + (i + 1) + "/" + objects.length, kind + " — " + OBJECT_REFERENCES[kind], 2, {
      setting: OBJECT_STAGE[kind]?.setting ?? "rich-home",
      characters: [],
      props: [{ prop: kind, x: 360, y: OBJECT_STAGE[kind]?.y ?? 780, scale: OBJECT_STAGE[kind]?.scale ?? 2.2 }]
    })
  ),

  // 6d. Food mentioned in the Quran and Sunnah.
  ...foods.map((food, i) =>
    stop("food-" + food, "FOOD " + (i + 1) + "/" + foods.length, food + " — " + FOOD_REFERENCES[food], 1.8, { setting: "rich-home", characters: [], props: [{ prop: food, x: 360, y: 760, scale: 2.4 }] })
  ),

  // 7. Settings (outdoor and indoor) × times of day, empty so the scenery shows.
  ...settings.flatMap((setting, s) =>
    times.map((time) => stop("bg-" + setting + "-" + time, "BACKGROUNDS " + (s + 1) + "/" + settings.length, setting + " · " + time, 1.5, { setting, time, characters: [] }))
  )
];

export const LibraryPreview: React.FC = () => (
  <Series>
    {previewScenes.map((scene) => (
      <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
        <StoryScene scene={scene} />
      </Series.Sequence>
    ))}
  </Series>
);

export const libraryPreviewFrames = previewScenes.reduce((total, scene) => total + scene.durationInFrames, 0);
