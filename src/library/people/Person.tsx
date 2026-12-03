import React from "react";
import { random } from "remotion";
import type { HeldItem, PersonRole } from "../../types";
import { HIP_Y, groundDrop, legPoints, walkParams, type PoseParams } from "./poses";

/**
 * Generic faceless person in historical Arab dress. No eyes or facial features by design.
 * Drawn in a 200 × 460 box, feet at (100, 460), facing right (flip for left).
 * Rigged: legs (hip, knee, foot) under the robe, torso leaning at the hips, arms with
 * shoulders and elbows, head tilting at the neck. Grounded automatically (see poses.ts). Children reuse it, scaled down.
 * To add a person type: add an outfit to OUTFITS (and the role to PersonRole in types.ts).
 */
type Outfit = {
  body: "male" | "female";
  robe: string;
  cloak?: string;
  trim?: string;
  /** Head cloth, turban, hood, cap or khimar colour. */
  head: string;
  headStyle: "cloth" | "turban" | "hood" | "kufi" | "khimar" | "helmet" | "crown" | "agal";
  beard?: string;
  belt?: string;
};

const SKIN = "#B98A63";
const SKIN_SHADE = "#9C7352";

export const OUTFITS: Record<PersonRole, Outfit> = {
  // The man in the story: plain earth-coloured robe, cream head cloth.
  man: { body: "male", robe: "#6B5340", cloak: "#4A3A2C", head: "#E6D9BF", headStyle: "cloth", beard: "#2B2520", belt: "#2E241B" },
  monk: { body: "male", robe: "#34303A", head: "#34303A", headStyle: "hood", beard: "#8A8580", belt: "#B59A6B" },
  scholar: { body: "male", robe: "#EFE6D2", cloak: "#7E5236", trim: "#D9B45E", head: "#F7F2E6", headStyle: "turban", beard: "#3A332C" },
  townsperson: { body: "male", robe: "#8C7A5E", head: "#5F6B5A", headStyle: "cloth", beard: "#2B2520" },
  merchant: { body: "male", robe: "#7A3B2E", cloak: "#5A4A3A", head: "#EDE4D0", headStyle: "cloth", beard: "#2B2520", belt: "#C9A44C" },
  shepherd: { body: "male", robe: "#7B6648", head: "#B9A27A", headStyle: "cloth", beard: "#3A2E24" },
  elder: { body: "male", robe: "#D8D2C4", cloak: "#6E6A60", head: "#F2EEE4", headStyle: "turban", beard: "#C9C5BC" },
  worshipper: { body: "male", robe: "#F1ECE0", head: "#F7F3EA", headStyle: "cloth", beard: "#3A332C" },
  boy: { body: "male", robe: "#E8E0CC", head: "#FFFFFF", headStyle: "kufi" },
  woman: { body: "female", robe: "#3E3A4A", head: "#7A6A58", headStyle: "khimar" },
  girl: { body: "female", robe: "#9A6B5A", head: "#E6D3B3", headStyle: "khimar" },
  // Soldier: iron helmet, mail-grey tunic over a dark robe.
  soldier: { body: "male", robe: "#3E3A36", cloak: "#6E7378", head: "#8A8F94", headStyle: "helmet", beard: "#2B2520", belt: "#4A3A2C" },
  // Ruler: rich robe, gold-trimmed cloak, jewelled turban.
  king: { body: "male", robe: "#5A2E4A", cloak: "#2E2A5A", trim: "#D9B45E", head: "#F3E7CE", headStyle: "crown", beard: "#2B2520", belt: "#D9B45E" },
  servant: { body: "male", robe: "#A89A80", head: "#D8CDB6", headStyle: "kufi", beard: "#3A2E24", belt: "#6E5A48" },
  farmer: { body: "male", robe: "#7E6A4A", head: "#C9B48A", headStyle: "cloth", beard: "#3A2E24", belt: "#4E3A26" },
  fisherman: { body: "male", robe: "#5E7A8A", head: "#D8CDB6", headStyle: "kufi", beard: "#2B2520", belt: "#3E3A36" },
  // Blacksmith: leather apron over the robe.
  blacksmith: { body: "male", robe: "#4E4038", cloak: "#6E4A2E", head: "#3E3A36", headStyle: "cloth", beard: "#1E1A16", belt: "#2E241B" },
  carpenter: { body: "male", robe: "#8E7458", head: "#EDE4D0", headStyle: "turban", beard: "#3A2E24", belt: "#5A4630" },
  // Bedouin: head cloth held by a dark cord ring.
  bedouin: { body: "male", robe: "#E6DCC4", cloak: "#5A4632", head: "#F3EFE6", headStyle: "agal", beard: "#2B2520" },
  traveler: { body: "male", robe: "#6E6250", cloak: "#4E4436", head: "#4E4436", headStyle: "hood", beard: "#3A2E24", belt: "#2E241B" },
  // Young man, no beard yet.
  youth: { body: "male", robe: "#C9B48A", head: "#F3EFE6", headStyle: "cloth", belt: "#6E5A48" },
  oldWoman: { body: "female", robe: "#4E4A44", head: "#B8B2A8", headStyle: "khimar" }
};

/** Item drawn in the near hand (moves with the arm). */
const HandItem: React.FC<{ item: HeldItem }> = ({ item }) => {
  switch (item) {
    case "scroll":
      return (
        <g>
          <rect x="128" y="262" width="44" height="14" rx="7" fill="#EAD9B0" />
          <circle cx="128" cy="269" r="7" fill="#B89868" />
          <circle cx="172" cy="269" r="7" fill="#B89868" />
          <path d="M136 266H164" stroke="#B89868" strokeWidth="1.5" />
        </g>
      );
    case "spear":
      return (
        <g>
          <path d="M147 40V452" stroke="#6B4F33" strokeWidth="5" strokeLinecap="round" />
          <path d="M141 46L147 12L153 46Z" fill="#B9B6AE" />
        </g>
      );
    case "staff":
      return <path d="M150 150L158 452" stroke="#5C4632" strokeWidth="7" strokeLinecap="round" />;
    case "basket":
      return (
        <g>
          <path d="M126 276Q147 316 168 276Z" fill="#A8844F" />
          <path d="M128 280H166M132 290H162" stroke="#7E6136" strokeWidth="2" />
          <path d="M130 276Q147 250 164 276" stroke="#7E6136" strokeWidth="3" fill="none" />
        </g>
      );
    case "bow":
      // Archery (Sahih Muslim 1917). Bow held upright with its string toward the body.
      return (
        <g>
          <path d="M150 170Q196 270 150 370" stroke="#6B4F33" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M150 170V370" stroke="#E6DCC4" strokeWidth="1.5" />
        </g>
      );
    case "shield":
      return (
        <g>
          <circle cx="160" cy="262" r="42" fill="#6E4A2E" stroke="#C9A44C" strokeWidth="5" />
          <circle cx="160" cy="262" r="10" fill="#C9A44C" />
        </g>
      );
    case "miswak":
      // Tooth-cleaning stick (Sahih al-Bukhari 887).
      return <path d="M142 262L172 246" stroke="#A8844F" strokeWidth="5" strokeLinecap="round" />;
    case "lantern":
      return (
        <g>
          <path d="M147 270V286" stroke="#6E5A3A" strokeWidth="2" />
          <circle cx="147" cy="306" r="22" fill="#F6D98A" opacity="0.35" />
          <path d="M135 286H159L163 312L147 326L131 312Z" fill="#B08A3A" />
          <circle cx="147" cy="306" r="6" fill="#FFE6A0" />
        </g>
      );
    case "jar":
      // The earthenware jar with gold in it, carried by its neck (Sahih al-Bukhari 3472).
      return (
        <g>
          <path d="M136 272Q114 304 130 330H164Q180 304 158 272Z" fill="#A86A40" />
          <path d="M138 266H156V274H138Z" fill="#7E4426" />
          {[[142, 264], [150, 262], [146, 259]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="2.5" fill="#D9B45E" />)}
        </g>
      );
    case "waterskin":
      return (
        <g>
          <path d="M140 270Q118 300 132 330Q150 346 168 330Q180 300 156 270Z" fill="#8A5A36" />
          <path d="M146 270H152V262H146Z" fill="#5A3E2B" />
        </g>
      );
    case "hoe":
      return (
        <g>
          <path d="M147 150V452" stroke="#6B4F33" strokeWidth="6" strokeLinecap="round" />
          <path d="M147 440L178 452L147 456Z" fill="#8A8F94" />
        </g>
      );
    case "hammer":
      return (
        <g>
          <path d="M147 270L147 220" stroke="#6B4F33" strokeWidth="6" strokeLinecap="round" />
          <rect x="130" y="206" width="34" height="16" rx="3" fill="#5E6266" />
        </g>
      );
    case "net":
      return (
        <g stroke="#C9B48A" strokeWidth="2" fill="none">
          <path d="M140 272Q120 330 150 380Q180 330 160 272" />
          <path d="M132 300H168M128 330H172M136 360H164M150 272V380" />
        </g>
      );
    case "cup":
      return <path d="M138 252H158L155 272H141Z" fill="#C9C2B4" />;
    case "shoe":
      // A leather khuff (a soft ankle boot) held upright, full of water (Sahih al-Bukhari 2363).
      return (
        <g>
          {/* shaft and foot in one piece of leather */}
          <path d="M134 228Q147 223 160 228L158 268Q172 268 181 277Q185 284 177 287H139Q133 287 133 279Z" fill="#7A4A2A" stroke="#3E2414" strokeWidth="1.6" strokeLinejoin="round" />
          {/* light on the leather */}
          <path d="M139 233Q140 255 138 276" stroke="#A4703F" strokeWidth="4" strokeLinecap="round" opacity="0.7" fill="none" />
          {/* stitched seam and the welt above the sole */}
          <path d="M152 231L151 268Q164 270 172 278" stroke="#D9B27A" strokeWidth="1.3" strokeDasharray="2.5 2.5" fill="none" />
          <path d="M133 283H182" stroke="#3E2414" strokeWidth="4" strokeLinecap="round" />
          {/* folded cuff at the top */}
          <path d="M133 229Q147 236 161 229L161 235Q147 241 133 235Z" fill="#5E3820" />
          {/* water filling it to the brim, a drop running down */}
          <ellipse cx="147" cy="228" rx="12" ry="4" fill="#3E2414" />
          <ellipse cx="147" cy="228.5" rx="10" ry="3" fill="#7EC0DE" />
          <ellipse cx="144" cy="227.5" rx="3.5" ry="1" fill="#E6F6FC" opacity="0.9" />
          <path d="M136 233Q134 240 136 245" stroke="#7EC0DE" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      );
    case "axe":
      return (
        <g>
          <path d="M147 270L147 200" stroke="#6B4F33" strokeWidth="6" strokeLinecap="round" />
          <path d="M147 204Q172 196 176 220Q164 216 147 222Z" fill="#8A8F94" />
        </g>
      );
    default:
      return null;
  }
};

/** Sheath at the waist; with the sword in it unless drawn. */
const SheathedSword: React.FC<{ drawn: boolean }> = ({ drawn }) => (
  <g transform="rotate(-22 118 246)">
    <rect x="113" y="238" width="10" height="130" rx="3" fill="#3A2A1E" />
    {drawn ? null : (
      <>
        <rect x="106" y="232" width="24" height="6" rx="2" fill="#C9A44C" />
        <rect x="115" y="212" width="6" height="21" fill="#5A3E2B" />
        <circle cx="118" cy="210" r="4" fill="#C9A44C" />
      </>
    )}
  </g>
);

/** Drawn sword gripped at the hand, blade continuing past the fist along the forearm. No blood, ever. */
const DrawnSword: React.FC<{ hand: { x: number; y: number }; angle: number }> = ({ hand, angle }) => (
  <g transform={"translate(" + hand.x + " " + hand.y + ") rotate(" + -angle + ")"}>
    {/* Local frame: +y runs along the forearm, out of the fist. */}
    <rect x="-14" y="2" width="28" height="6" rx="2" fill="#C9A44C" />
    <path d="M-5 8L-6 128Q0 146 7 128L5 8Z" fill="#D8DCE0" />
    <path d="M0 10V124" stroke="#9AA2AA" strokeWidth="1.5" />
    <rect x="-3.5" y="-18" width="7" height="20" fill="#5A3E2B" />
    <circle cx="0" cy="-20" r="4.5" fill="#C9A44C" />
  </g>
);

/** Faint arc left behind by a fast swing. */
const SwingTrail: React.FC<{ from: number; to: number; strength: number }> = ({ from, to, strength }) => {
  const r = 150;
  const pt = (deg: number) => (126 + r * Math.sin((deg * Math.PI) / 180)).toFixed(1) + " " + (128 + r * Math.cos((deg * Math.PI) / 180)).toFixed(1);
  return <path d={"M" + pt(from) + "A" + r + " " + r + " 0 0 1 " + pt(to)} stroke="#F7F3EA" strokeOpacity={0.45 * strength} strokeWidth="26" strokeLinecap="round" fill="none" />;
};

const Head: React.FC<{ o: Outfit }> = ({ o }) => (
  <g>
    <ellipse cx="100" cy="62" rx="23" ry="27" fill={SKIN} />
    {o.beard ? <path d="M78 66Q80 96 100 100Q120 96 122 66Q116 84 100 86Q84 84 78 66Z" fill={o.beard} /> : null}
    {o.headStyle === "hood" ? (
      <path d="M68 74Q62 30 100 12Q138 30 132 74L140 126Q100 112 60 126Z M80 58Q80 102 100 106Q120 102 120 58Q120 40 100 38Q80 40 80 58Z" fill={o.head} fillRule="evenodd" />
    ) : o.headStyle === "turban" ? (
      <g fill={o.head}>
        <ellipse cx="100" cy="42" rx="30" ry="20" />
        <path d="M72 44Q100 54 128 44Q126 30 100 26Q74 30 72 44Z" fill="black" fillOpacity="0.08" />
        <path d="M74 50Q62 80 70 118L80 116Q74 84 84 56Z" />
      </g>
    ) : o.headStyle === "helmet" ? (
      // Plain iron cap with a mail curtain over the neck; no face guard, the face oval stays plain.
      <g>
        <path d="M70 120Q66 70 76 50L124 50Q134 70 130 120Q120 104 120 76H80Q80 104 70 120Z" fill="#6E7378" />
        <path d="M76 54Q76 18 100 16Q124 18 124 54Z" fill={o.head} />
        <path d="M100 16V8" stroke={o.head} strokeWidth="4" strokeLinecap="round" />
      </g>
    ) : o.headStyle === "crown" ? (
      <g>
        <ellipse cx="100" cy="42" rx="31" ry="21" fill={o.head} />
        <path d="M70 46Q100 58 130 46" stroke="#D9B45E" strokeWidth="6" fill="none" />
        <circle cx="100" cy="36" r="6" fill="#8E2E3A" stroke="#D9B45E" strokeWidth="2" />
      </g>
    ) : o.headStyle === "agal" ? (
      <g>
        <path d="M72 60Q70 30 100 28Q130 30 128 60L136 128Q118 112 116 82Q118 50 100 46Q82 50 84 82Q82 112 64 128Z" fill={o.head} />
        <path d="M72 40Q100 30 128 40" stroke="#1E1A16" strokeWidth="5" fill="none" />
        <path d="M73 47Q100 37 127 47" stroke="#1E1A16" strokeWidth="5" fill="none" />
      </g>
    ) : o.headStyle === "kufi" ? (
      <path d="M78 50Q78 30 100 30Q122 30 122 50Q100 44 78 50Z" fill={o.head} />
    ) : o.headStyle === "khimar" ? (
      // Khimar: covers head, neck and shoulders and falls to the waist; only the plain face oval shows.
      <path d="M72 66Q70 26 100 22Q130 26 128 66L154 252Q100 272 46 252Z M81 62Q81 92 100 96Q119 92 119 62Q119 42 100 40Q81 42 81 62Z" fill={o.head} fillRule="evenodd" />
    ) : (
      <path d="M72 60Q70 30 100 28Q130 30 128 60L134 120Q118 110 116 82Q118 50 100 46Q82 50 84 82Q82 110 66 120Z" fill={o.head} />
    )}
  </g>
);

type Props = {
  role: PersonRole;
  pose: PoseParams;
  walking: boolean;
  speaking: boolean;
  frame: number;
  holds?: HeldItem;
  /** Unique per drawn person (clip path ids). */
  uid: string;
  /** Frames since the body hit the ground while dying; shows a dust puff. */
  impactFrame?: number;
  /** 0…1 strength of the swing trail during a strike. */
  swingTrail?: number;
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const SHOULDER_NEAR = { x: 126, y: 128 };
const SHOULDER_FAR = { x: 74, y: 128 };
const UPPER_ARM = 70;
const FOREARM = 66;
/** Where the hand rests in the original hanging-arm drawing; held items are drawn relative to it. */
const HAND_REST = { x: 147, y: 270 };

type Point = { x: number; y: number };
type Leg = { knee: Point; ankle: Point };

const armPoints = (shoulder: Point, angle: number, elbow: number) => {
  const e = { x: shoulder.x + UPPER_ARM * Math.sin(rad(angle)), y: shoulder.y + UPPER_ARM * Math.cos(rad(angle)) };
  const h = { x: e.x + FOREARM * Math.sin(rad(angle + elbow)), y: e.y + FOREARM * Math.cos(rad(angle + elbow)) };
  return { elbow: e, hand: h };
};

const line = (...pts: Point[]) => pts.map((pt, i) => (i ? "L" : "M") + pt.x.toFixed(1) + " " + pt.y.toFixed(1)).join("");

export const Person: React.FC<Props> = ({ role, pose, walking, speaking, frame, holds, uid, impactFrame, swingTrail }) => {
  const o = OUTFITS[role];
  const female = o.body === "female";

  // Walk cycle: a foot lands at phase π/2 + kπ.
  const p: PoseParams = walking ? walkParams(pose, frame) : pose;
  // Speaking lifts a resting near arm forward, with a gentle beat.
  const resting = p.nearArm < 45;
  const nearArm = speaking && resting ? 55 + Math.sin(frame / 7) * 9 : p.nearArm + (speaking ? Math.sin(frame / 7) * 6 : Math.sin(frame / 30) * 2);
  const nearElbow = speaking && resting ? 30 : p.nearElbow;

  // Grounding: hips drop so the lowest knee or ankle touches the floor.
  const hipY = HIP_Y + groundDrop(p) + (walking || p.lying > 0 ? 0 : Math.sin(frame / 22) * 1.2);
  const near = legPoints(112, hipY, p.nearThigh, p.nearKnee);
  const far = legPoints(88, hipY, p.farThigh, p.farKnee);
  const hemFraction = female ? 0.95 : 0.72;
  const hemOf = (leg: Leg) => ({ x: leg.knee.x + (leg.ankle.x - leg.knee.x) * hemFraction, y: leg.knee.y + (leg.ankle.y - leg.knee.y) * hemFraction });
  const nearHem = hemOf(near);
  const farHem = hemOf(far);
  const skirt = o.cloak ?? o.robe;
  const robeWidth = female ? 66 : 58;
  const hip = { x: 100, y: hipY };
  const hemY = Math.max(nearHem.y, farHem.y);

  const torso = "translate(100 " + hipY + ") rotate(" + p.lean + ") translate(-100 -" + HIP_Y + ")";
  const nearArmPts = armPoints(SHOULDER_NEAR, nearArm, nearElbow);
  const farArmPts = armPoints(SHOULDER_FAR, p.farArm, p.farElbow);
  const sleeve = o.cloak ?? o.robe;

  const xs = [near.ankle.x, far.ankle.x, near.knee.x, far.knee.x];
  const spreadMin = Math.min(...xs);
  const spreadMax = Math.max(...xs);
  const shadowRx = Math.max(60, (spreadMax - spreadMin) / 2 + 34) + 190 * p.lying;

  const drawLeg = (l: Leg, hem: Point, shade: number) => (
    <g>
      {/* visible shin below the hem, and the foot */}
      <path d={line(hem, l.ankle)} stroke="#3A2E25" strokeWidth="13" strokeLinecap="round" />
      <ellipse cx={l.ankle.x + 8} cy={l.ankle.y - 2} rx="16" ry="7" fill="#2A221B" />
      {/* robe over the thigh and upper shin */}
      <path d={line(hip, l.knee, hem)} stroke={skirt} strokeWidth={robeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {shade ? <path d={line(hip, l.knee, hem)} stroke="black" strokeOpacity={shade} strokeWidth={robeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
    </g>
  );

  const handOffset = "translate(" + (nearArmPts.hand.x - HAND_REST.x) + " " + (nearArmPts.hand.y - HAND_REST.y) + ")";

  return (
    <g>
      <defs>
        <clipPath id={uid + "-upper"}>
          <rect x="-100" y="-100" width="400" height={HIP_Y + 110} />
        </clipPath>
      </defs>
      {/* Contact shadow: keeps the person on the floor. */}
      <ellipse cx={(spreadMin + spreadMax) / 2 + 4} cy="458" rx={shadowRx} ry={9 + 4 * p.lying} fill="black" opacity={0.28} />
      {impactFrame !== undefined && impactFrame >= 0 && impactFrame < 36 ? <DustPuff t={impactFrame / 36} uid={uid} /> : null}
      {/* Lying: rotate about the feet and re-centre so the body lies along the floor. */}
      <g transform={"translate(" + -203 * p.lying + " " + -56 * p.lying + ") rotate(" + 90 * p.lying + " 100 460)"}>
        {/* far arm behind the body */}
        <g transform={torso}>
          <path d={line(SHOULDER_FAR, farArmPts.elbow, farArmPts.hand)} stroke={sleeve} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={line(SHOULDER_FAR, farArmPts.elbow, farArmPts.hand)} stroke="black" strokeOpacity="0.25" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx={farArmPts.hand.x} cy={farArmPts.hand.y} r="9" fill={SKIN_SHADE} />
        </g>
        {/* legs and skirt (world frame) */}
        {drawLeg(far, farHem, 0.22)}
        <path d={line({ x: 62, y: hipY }, { x: 138, y: hipY }, { x: Math.max(nearHem.x, farHem.x) + robeWidth / 2, y: hemY }, { x: Math.min(nearHem.x, farHem.x) - robeWidth / 2, y: hemY }) + "Z"} fill={skirt} />
        {drawLeg(near, nearHem, 0)}
        {o.cloak ? <path d={line({ x: 92, y: hipY }, { x: 108, y: hipY }, { x: (nearHem.x + farHem.x) / 2 + 12, y: hemY - 6 }, { x: (nearHem.x + farHem.x) / 2 - 12, y: hemY - 6 }) + "Z"} fill={o.robe} /> : null}
        {/* upper body (torso frame) */}
        <g transform={torso}>
          <g clipPath={"url(#" + uid + "-upper)"}>
            <path d="M62 118Q100 104 138 118L142 246Q100 266 58 246Z" fill={o.robe} />
            {o.cloak ? (
              <g fill={o.cloak}>
                <path d="M60 120Q72 112 90 118L88 258Q70 254 56 246Z" />
                <path d="M140 120Q128 112 110 118L112 258Q130 254 144 246Z" />
              </g>
            ) : null}
            {o.trim ? (
              <g stroke={o.trim} strokeWidth="3" fill="none">
                <path d="M90 118L88 258" />
                <path d="M110 118L112 258" />
              </g>
            ) : null}
          </g>
          {o.belt ? <path d="M64 238Q100 248 136 238" stroke={o.belt} strokeWidth="6" fill="none" /> : null}
          {holds === "sword" ? <SheathedSword drawn={p.sword > 0.5} /> : null}
          {holds === "sword" && swingTrail ? <SwingTrail from={160} to={nearArm + nearElbow} strength={swingTrail} /> : null}
          <path d={line(SHOULDER_NEAR, nearArmPts.elbow, nearArmPts.hand)} stroke={sleeve} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {holds === "sword" && p.sword > 0.5 ? <DrawnSword hand={nearArmPts.hand} angle={nearArm + nearElbow} /> : null}
          <circle cx={nearArmPts.hand.x} cy={nearArmPts.hand.y} r="10" fill={SKIN} />
          {holds && holds !== "sword" ? (
            <g transform={handOffset}>
              <HandItem item={holds} />
            </g>
          ) : walking ? (
            <g transform={handOffset}>
              <HandItem item="staff" />
            </g>
          ) : null}
          <g transform={"rotate(" + p.head + " 100 96)"}>
            <Head o={o} />
          </g>
        </g>
      </g>
    </g>
  );
};

/** Dust kicked up where a body meets the ground. */
const DustPuff: React.FC<{ t: number; uid: string }> = ({ t, uid }) => (
  <g fill="#CDB892">
    {Array.from({ length: 14 }, (_, i) => {
      const dir = random(uid + "-dx" + i) * 2 - 1;
      const rise = random(uid + "-dy" + i);
      return (
        <circle
          key={i}
          cx={100 + dir * (60 + 220 * t)}
          cy={455 - rise * 60 * t}
          r={6 + 14 * t * (0.5 + rise)}
          opacity={0.5 * (1 - t)}
        />
      );
    })}
  </g>
);
