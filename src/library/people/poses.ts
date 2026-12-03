/**
 * Pose rig for people. A pose is a set of joint angles; Person.tsx draws them.
 * New poses are new presets here. Changes between poses blend smoothly.
 * Pure module (type-only imports) so it is unit-tested directly by Node.
 *
 * Angles in degrees. Arms (torso frame): 0 = hanging, 90 = straight forward, 180 = straight up;
 * the elbow adds to it. Legs: thigh 0 = straight down, positive = forward; knee = bend (shin swings back).
 * The body is grounded automatically: the lowest knee or ankle always touches the floor.
 */
export type PoseName =
  | "stand" | "walk" | "point" | "pray" | "bow" | "sit" | "kneel" | "lament" | "climb"
  | "qiyam" | "ruku" | "sujood" | "jalsa"
  | "guard" | "unsheathe" | "strike"
  | "fallen" | "dying";

export type PoseParams = {
  /** 0 upright … 1 lying on the ground. */
  lying: number;
  /** Upper body lean at the hips (positive = forward). */
  lean: number;
  /** Head tilt at the neck (positive = bowed). */
  head: number;
  nearArm: number;
  nearElbow: number;
  farArm: number;
  farElbow: number;
  nearThigh: number;
  nearKnee: number;
  farThigh: number;
  farKnee: number;
  /** 0 sword in its sheath … 1 sword in the hand (people holding "sword"). */
  sword: number;
};

/** A pose change at the start of a caption (index), so it follows audio retiming. */
/** A pose change on a caption line; delay = base frames (30 fps) after the line starts, for a change mid-line. */
export type PoseAction = { atCue: number; pose: PoseName; delay?: number };

const ZERO: PoseParams = { lying: 0, lean: 0, head: 0, nearArm: 0, nearElbow: 0, farArm: 0, farElbow: 0, nearThigh: 0, nearKnee: 0, farThigh: 0, farKnee: 0, sword: 0 };
const STAND: PoseParams = { ...ZERO, nearArm: 6, farArm: -4 };
/** Sitting back with the knees forward on the floor (side view). */
const SEATED_LEGS = { nearThigh: 72, nearKnee: 162, farThigh: 68, farKnee: 158 };

/** Sword drawn and raised high, ready to strike. */
const RAISED: PoseParams = { ...STAND, nearArm: 160, nearElbow: -25, sword: 1, lean: -4, farThigh: -10, nearThigh: 8 };
/** End of a strike: arm swept down and forward, body leaning in. */
const STRUCK: PoseParams = { ...STAND, nearArm: 40, nearElbow: 10, sword: 1, lean: 14, head: 8, nearThigh: 16, farThigh: -14 };
/** Hand on the hilt at the waist, about to draw. */
const REACH: PoseParams = { ...STAND, nearArm: -8, nearElbow: -40, head: 10 };

type AnimatedPose = Exclude<PoseName, keyof typeof POSES>;

export const POSES: Record<Exclude<PoseName, "dying" | "unsheathe" | "strike">, PoseParams> = {
  stand: STAND,
  walk: STAND,
  point: { ...STAND, nearArm: 85 },
  // Climbing a wall or a well shaft: arms reaching up, one knee raised (mechanics/WellCutaway alternates the sides).
  climb: { ...ZERO, nearArm: 165, nearElbow: 15, farArm: 140, farElbow: 45, nearThigh: 55, nearKnee: 75, farThigh: 5, farKnee: 20, head: -10 },
  // Hands raised beside the face in supplication (du'a).
  pray: { ...STAND, nearArm: 10, nearElbow: 150, farArm: -10, farElbow: -150, head: -6 },
  // Head and shoulders lowered: grief, regret, humility.
  bow: { ...STAND, lean: 10, head: 24 },
  sit: { ...ZERO, ...SEATED_LEGS, nearArm: 40, nearElbow: 25, farArm: 30, farElbow: 20, head: 4 },
  // Upright on the knees.
  kneel: { ...ZERO, nearThigh: 0, nearKnee: 90, farThigh: -4, farKnee: 88, lean: 4, head: 10, nearArm: 10, farArm: -6 },
  /** Kneeling in regret, head bowed, both hands turned up before him (Quran 18:42). */
  lament: { ...ZERO, nearThigh: 0, nearKnee: 90, farThigh: -4, farKnee: 88, lean: 12, head: 26, nearArm: 55, nearElbow: 70, farArm: 45, farElbow: 75 },
  // Salah: standing with hands folded on the chest.
  qiyam: { ...ZERO, nearArm: 10, nearElbow: -110, farArm: -10, farElbow: 110, head: 8 },
  // Salah: bowing, back flat, hands on the knees.
  ruku: { ...ZERO, lean: 88, nearArm: 93, farArm: 90, head: 4 },
  // Salah: prostration, knees, hands and forehead on the floor.
  sujood: { ...ZERO, nearThigh: 25, nearKnee: 115, farThigh: 22, farKnee: 112, lean: 118, head: 8, nearArm: 178, nearElbow: 30, farArm: 176, farElbow: 30 },
  // Salah: sitting between the prostrations / tashahhud, hands on the thighs.
  jalsa: { ...ZERO, ...SEATED_LEGS, nearArm: 55, nearElbow: 20, farArm: 50, farElbow: 20, head: 6 },
  // Sword held forward, ready.
  guard: { ...STAND, nearArm: 70, nearElbow: 25, sword: 1, lean: 4, nearThigh: 10, farThigh: -8 },
  fallen: { ...ZERO, lying: 1 }
};

export const TRANSITION_FRAMES = 14;

/**
 * Walk cycle: legs step and arms swing in opposition. A foot lands at phase π/2 + kπ (see WALK_FRAMES_PER_RADIAN).
 * Shared by the 2D and 3D person so footstep sounds land on the feet in both styles.
 */
export const walkParams = (pose: PoseParams, frame: number): PoseParams => {
  const phase = frame / WALK_FRAMES_PER_RADIAN;
  return {
    ...pose,
    nearThigh: pose.nearThigh + 24 * Math.sin(phase),
    farThigh: pose.farThigh - 24 * Math.sin(phase),
    nearKnee: pose.nearKnee + 38 * Math.max(0, Math.sin(phase + 1.3)),
    farKnee: pose.farKnee + 38 * Math.max(0, -Math.sin(phase + 1.3)),
    nearArm: pose.nearArm - 16 * Math.sin(phase),
    farArm: pose.farArm + 16 * Math.sin(phase)
  };
};
/** Walk cycle speed: phase = frame / this. A foot lands when the phase is π/2 + kπ. */
export const WALK_FRAMES_PER_RADIAN = 5;

/** Frames (since the person appeared) at which a foot lands while walking. */
export const footfallFrames = (from: number, to: number) => {
  const out: number[] = [];
  for (let k = 0; ; k++) {
    const f = Math.round(WALK_FRAMES_PER_RADIAN * (Math.PI / 2 + k * Math.PI));
    if (f >= to) return out;
    if (f >= from) out.push(f);
  }
};
/** Length of the dying animation: sink to the knees, then fall. */
export const DYING_FRAMES = 50;
/** Point in the dying animation where the body reaches the ground. */
export const DYING_IMPACT = 0.82;

const STAGGER: PoseParams = { ...ZERO, lean: 18, head: 28, nearThigh: 6, nearKnee: 70, farThigh: 2, farKnee: 60, nearArm: 30, farArm: -12 };

export const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

export const mix = (a: PoseParams, b: PoseParams, t: number): PoseParams => {
  const out = { ...a };
  for (const key of Object.keys(a) as (keyof PoseParams)[]) out[key] = a[key] + (b[key] - a[key]) * t;
  return out;
};

/** Dying animation at progress t (0…1): sink to the knees, then fall to the ground. */
export const dyingAt = (t: number): PoseParams =>
  t < 0.45 ? mix(STAND, STAGGER, ease(t / 0.45)) : mix(STAGGER, POSES.fallen, ease((t - 0.45) / (DYING_IMPACT - 0.45)));

/** Draw the sword: hand to the hilt, then pull it up high. */
export const unsheatheAt = (t: number): PoseParams =>
  t < 0.35 ? mix(STAND, REACH, ease(t / 0.35)) : mix({ ...REACH, sword: 1 }, RAISED, ease((t - 0.35) / 0.65));

/** Strike: wind up high, then a fast downward swing. */
export const strikeAt = (t: number): PoseParams =>
  t < 0.35 ? mix({ ...STAND, sword: 1 }, RAISED, ease(t / 0.35)) : mix(RAISED, STRUCK, ease((t - 0.35) / 0.3));

/** Poses that play out over time instead of holding still. */
export const ANIMATED: Record<AnimatedPose, { frames: number; at: (t: number) => PoseParams; end: PoseParams }> = {
  dying: { frames: 50, at: (t) => dyingAt(t), end: POSES.fallen },
  unsheathe: { frames: 32, at: unsheatheAt, end: RAISED },
  strike: { frames: 30, at: strikeAt, end: STRUCK }
};

/** The fast part of a strike, for the swing trail. */
export const STRIKE_SWING = [0.35, 0.65] as const;

const isAnimated = (pose: PoseName): pose is AnimatedPose => pose in ANIMATED;
const settled = (pose: PoseName) => (isAnimated(pose) ? ANIMATED[pose].end : POSES[pose]);

/**
 * The pose at a frame. cueStarts[i] is the start frame of caption i in the scene.
 * startFrame is when the person appears (the initial pose begins there).
 * Returns the blended params, the active pose name and frames since it began.
 */
export const poseAt = (initial: PoseName, actions: PoseAction[] | undefined, cueStarts: number[], frame: number, startFrame = 0) => {
  const steps = (actions ?? []).map((a) => ({ start: (cueStarts[a.atCue] ?? Infinity) + (a.delay ?? 0), pose: a.pose }));
  const timeline = [{ start: startFrame, pose: initial }, ...steps.sort((a, b) => a.start - b.start)];
  let index = 0;
  timeline.forEach((step, i) => {
    if (step.start <= frame) index = i;
  });
  const current = timeline[index];
  const local = frame - current.start;

  if (isAnimated(current.pose)) {
    const anim = ANIMATED[current.pose];
    return { params: anim.at(Math.min(1, local / anim.frames)), pose: current.pose, local };
  }
  const target = POSES[current.pose];
  if (index === 0) return { params: target, pose: current.pose, local };
  return { params: mix(settled(timeline[index - 1].pose), target, ease(local / TRANSITION_FRAMES)), pose: current.pose, local };
};

// ---- Leg kinematics (shared by drawing and tests) ----

export const HIP_Y = 245;
export const FLOOR_Y = 455;
export const THIGH = 105;
export const SHIN = 105;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Knee and ankle for a leg whose hip joint is at (x, y). */
export const legPoints = (x: number, y: number, thigh: number, knee: number) => {
  const kx = x + THIGH * Math.sin(rad(thigh));
  const ky = y + THIGH * Math.cos(rad(thigh));
  const shin = thigh - knee;
  return { knee: { x: kx, y: ky }, ankle: { x: kx + SHIN * Math.sin(rad(shin)), y: ky + SHIN * Math.cos(rad(shin)) } };
};

/** How far the hips drop so the lowest knee or ankle rests on the floor. */
export const groundDrop = (p: PoseParams) => {
  const near = legPoints(100, HIP_Y, p.nearThigh, p.nearKnee);
  const far = legPoints(100, HIP_Y, p.farThigh, p.farKnee);
  return FLOOR_Y - Math.max(near.knee.y, near.ankle.y, far.knee.y, far.ankle.y);
};
