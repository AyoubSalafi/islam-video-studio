import React from "react";
import type { AnimalKind } from "../references";

/**
 * Faceless animals (no eyes or faces by design), each drawn in a 300 × 220 box facing right.
 * Ground animals stand with their feet on y = 210; flyers and swimmers are centred.
 * To add an animal: add it to ANIMAL_REFERENCES (with its source) and draw it in ANIMALS.
 */
type DrawProps = { frame: number; moving: boolean; thirsty?: boolean };
type AnimalSpec = { draw: React.FC<DrawProps>; scale: number; ground: boolean };

const GROUND = 210;

/** Four legs that swing in a walk. Far legs (first two) are darker. */
const Legs: React.FC<{ front: [number, number]; back: [number, number]; top: number; width: number; color: string; shade: string; frame: number; moving: boolean; hoof?: string }> = ({ front, back, top, width, color, shade, frame, moving, hoof }) => {
  const legs = [
    { x: front[0], phase: 0, far: true },
    { x: back[0], phase: Math.PI, far: true },
    { x: front[1], phase: Math.PI, far: false },
    { x: back[1], phase: 0, far: false }
  ];
  return (
    <g>
      {legs.map(({ x, phase, far }, i) => (
        <g key={i} transform={"rotate(" + (moving ? Math.sin(frame / 4 + phase) * 18 : 0) + " " + x + " " + top + ")"}>
          <path d={"M" + x + " " + top + "V" + (GROUND - 2)} stroke={far ? shade : color} strokeWidth={width} strokeLinecap="round" />
          {hoof ? <path d={"M" + (x - width / 2) + " " + (GROUND - 3) + "H" + (x + width / 2)} stroke={hoof} strokeWidth="5" /> : null}
        </g>
      ))}
    </g>
  );
};

const bob = (frame: number, moving: boolean, amount = 2) => (moving ? Math.abs(Math.sin(frame / 4)) * -amount : Math.sin(frame / 25) * 0.8);

const Camel: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[178, 196]} back={[92, 110]} top={112} width={13} color="#C49A6C" shade="#A27C52" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving) + ")"} fill="#C49A6C">
      <path d="M74 96Q60 116 66 140" stroke="#A27C52" strokeWidth="6" fill="none" />
      <ellipse cx="130" cy="74" rx="36" ry="28" />
      <ellipse cx="140" cy="102" rx="70" ry="30" />
      <path d="M192 96Q238 98 242 46" stroke="#C49A6C" strokeWidth="22" strokeLinecap="round" fill="none" />
      <ellipse cx="254" cy="44" rx="22" ry="11" transform="rotate(12 254 44)" />
    </g>
  </g>
);

const Horse: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[180, 196]} back={[88, 104]} top={116} width={12} color="#7A5136" shade="#5C3C27" hoof="#2A1E16" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving) + ")"} fill="#7A5136">
      <path d="M78 102Q56 130 64 168" stroke="#3A2A1E" strokeWidth="11" strokeLinecap="round" fill="none" />
      <ellipse cx="140" cy="108" rx="68" ry="30" />
      <path d="M188 100Q204 62 226 48" stroke="#7A5136" strokeWidth="30" strokeLinecap="round" fill="none" />
      <path d="M182 92Q196 56 220 40" stroke="#3A2A1E" strokeWidth="8" strokeLinecap="round" fill="none" />
      <ellipse cx="240" cy="66" rx="26" ry="12" transform="rotate(62 240 66)" />
    </g>
  </g>
);

const longEarsAnimal = (body: string, shade: string, earLength: number): React.FC<DrawProps> => ({ frame, moving }) => (
  <g>
    <Legs front={[176, 190]} back={[98, 112]} top={134} width={11} color={body} shade={shade} hoof="#2A221B" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving) + ")"} fill={body}>
      <path d="M88 122Q76 140 80 164" stroke={shade} strokeWidth="4" fill="none" />
      <ellipse cx="140" cy="128" rx="56" ry="26" />
      <path d="M180 122Q196 96 210 86" stroke={body} strokeWidth="24" strokeLinecap="round" fill="none" />
      <ellipse cx="222" cy="100" rx="22" ry="11" transform="rotate(60 222 100)" />
      <ellipse cx={206} cy={84 - earLength / 2} rx="5" ry={earLength / 2} transform="rotate(-14 206 84)" fill={shade} />
      <ellipse cx={214} cy={84 - earLength / 2} rx="5" ry={earLength / 2} transform="rotate(10 214 84)" />
    </g>
  </g>
);

const Cow: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[182, 198]} back={[86, 102]} top={122} width={15} color="#B59C80" shade="#8E775E" hoof="#2A221B" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving, 1.5) + ")"} fill="#B59C80">
      <path d="M70 108Q60 130 64 160" stroke="#8E775E" strokeWidth="4" fill="none" />
      <ellipse cx="140" cy="112" rx="74" ry="36" />
      <ellipse cx="116" cy="102" rx="22" ry="14" fill="#6E5A48" />
      <ellipse cx="166" cy="124" rx="16" ry="10" fill="#6E5A48" />
      <path d="M198 104Q214 100 224 110" stroke="#B59C80" strokeWidth="34" strokeLinecap="round" fill="none" />
      <ellipse cx="236" cy="120" rx="22" ry="15" transform="rotate(40 236 120)" />
      <path d="M226 102Q232 86 246 88M222 104Q214 90 204 92" stroke="#E8DCC4" strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  </g>
);

const Sheep: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[170, 182]} back={[104, 116]} top={150} width={8} color="#3A322C" shade="#2A241F" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving) + ")"}>
      <g fill="#EDE6D6">
        {[[106, 130], [128, 118], [152, 116], [174, 126], [112, 150], [140, 150], [168, 148], [140, 132]].map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={y} r="20" />)}
      </g>
      <ellipse cx="198" cy="128" rx="16" ry="11" transform="rotate(32 198 128)" fill="#3A322C" />
      <ellipse cx="188" cy="118" rx="8" ry="4" transform="rotate(-20 188 118)" fill="#3A322C" />
    </g>
  </g>
);

const Goat: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[174, 186]} back={[104, 116]} top={142} width={8} color="#6E5E4E" shade="#52463A" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving) + ")"} fill="#6E5E4E">
      <path d="M92 128L84 112" stroke="#6E5E4E" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="140" cy="136" rx="52" ry="22" />
      <path d="M178 130Q190 112 196 104" stroke="#6E5E4E" strokeWidth="16" strokeLinecap="round" fill="none" />
      <ellipse cx="206" cy="106" rx="16" ry="9" transform="rotate(50 206 106)" />
      <path d="M200 94Q190 70 174 72" stroke="#3A322C" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M210 116L214 132L204 122Z" fill="#3A322C" />
    </g>
  </g>
);

/**
 * Dog and wolf. Thirsty (Muslim 2244: "panting, eating the wet earth from thirst"): the head dips to lick the
 * damp ground and comes up to pant with the tongue out, flanks heaving, tail low.
 */
const canine = (body: string, shade: string, big: boolean): React.FC<DrawProps> => ({ frame, moving, thirsty }) => {
  const s = thirsty ? 0.5 + 0.5 * Math.sin(frame / 18) : 0;
  const down = s * s * (3 - 2 * s); // 0 = head up, 1 = muzzle at the ground
  const pant = thirsty ? Math.sin(frame / 1.6) : 0;
  const angle = 56 * down + down * Math.sin(frame / 3) * 4;
  return (
    <g transform={big ? "translate(-12 -8) scale(1.08)" : undefined}>
      {thirsty ? <ellipse cx="212" cy="209" rx="26" ry="5" fill="#4A3424" opacity="0.35" /> : null}
      <Legs front={[172, 182]} back={[104, 114]} top={150} width={9} color={body} shade={shade} frame={frame} moving={moving} />
      <g transform={"translate(0 " + bob(frame, moving) + ")"} fill={body}>
        {big ? <path d="M96 146Q72 160 70 180" stroke={body} strokeWidth="14" strokeLinecap="round" fill="none" /> : thirsty ? <path d="M96 146Q80 160 78 176" stroke={body} strokeWidth="7" strokeLinecap="round" fill="none" /> : <path d={"M96 144Q78 " + (128 + Math.sin(frame / 6) * 4) + " 84 112"} stroke={body} strokeWidth="7" strokeLinecap="round" fill="none" />}
        <ellipse cx="140" cy="150" rx="48" ry={18 + pant * 1.4} />
        <path d={"M176 142Q" + (188 + 6 * down) + " " + (128 + 30 * down) + " " + (194 + 2 * down) + " " + (122 + 56 * down)} stroke={body} strokeWidth="16" strokeLinecap="round" fill="none" />
        <g transform={"translate(" + (204 - down) + " " + (124 + 64 * down) + ") rotate(" + angle + ") translate(-204 -124)"}>
          {thirsty ? <path d={"M211 130Q214 " + (142 + pant * 3) + " 219 " + (141 + pant * 3) + "Q223 136 219 130Z"} fill="#C46A6E" /> : null}
          <ellipse cx="204" cy="124" rx="20" ry="10" transform="rotate(14 204 124)" />
          <path d={big ? "M190 116L194 98L200 114Z" : "M188 118Q184 128 192 134Z"} fill={shade} />
        </g>
      </g>
    </g>
  );
};

const Cat: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[172, 178]} back={[130, 136]} top={182} width={6} color="#8A7A6A" shade="#6E6052" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving, 1) + ")"} fill="#8A7A6A">
      <path d={"M122 180Q100 " + (160 + Math.sin(frame / 8) * 6) + " 110 138"} stroke="#8A7A6A" strokeWidth="5" strokeLinecap="round" fill="none" />
      <ellipse cx="152" cy="182" rx="32" ry="12" />
      <circle cx="188" cy="170" r="12" />
      <path d="M180 162L182 148L190 160Z M190 160L196 148L198 164Z" />
    </g>
  </g>
);

const Lion: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[178, 192]} back={[92, 106]} top={134} width={13} color="#C99A4E" shade="#A67C38" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving) + ")"}>
      <path d="M80 122Q60 142 70 170" stroke="#C99A4E" strokeWidth="6" fill="none" />
      <circle cx="70" cy="172" r="7" fill="#8A5A2A" />
      <ellipse cx="140" cy="130" rx="64" ry="26" fill="#C99A4E" />
      <circle cx="206" cy="110" r="36" fill="#8A5A2A" />
      <ellipse cx="216" cy="112" rx="21" ry="17" fill="#C99A4E" />
    </g>
  </g>
);

const Elephant: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <Legs front={[170, 194]} back={[82, 106]} top={120} width={26} color="#8E8E92" shade="#727276" frame={frame} moving={moving} />
    <g transform={"translate(0 " + bob(frame, moving, 1.5) + ")"} fill="#8E8E92">
      <path d="M54 92Q44 110 48 130" stroke="#727276" strokeWidth="4" fill="none" />
      <ellipse cx="134" cy="98" rx="84" ry="52" />
      <circle cx="222" cy="86" r="36" />
      <path d={"M246 96Q" + (264 + Math.sin(frame / 10) * 6) + " 140 250 184"} stroke="#8E8E92" strokeWidth="16" strokeLinecap="round" fill="none" />
      <ellipse cx="204" cy="92" rx="22" ry="32" fill="#727276" />
    </g>
  </g>
);

/** Small birds: standing on the ground, or flying when moving. */
const birdDraw = (body: string, wing: string, extras?: (frame: number) => React.ReactNode): React.FC<DrawProps> => ({ frame, moving }) => {
  const flap = Math.sin(frame / 3) * 28;
  if (moving) {
    return (
      <g transform="translate(0 -60)">
        <path d={"M130 150Q110 " + (130 - flap) + " 86 " + (124 - flap)} stroke={wing} strokeWidth="14" strokeLinecap="round" fill="none" />
        <ellipse cx="150" cy="152" rx="34" ry="14" fill={body} />
        <path d={"M150 150Q170 " + (130 - flap) + " 196 " + (124 - flap)} stroke={wing} strokeWidth="14" strokeLinecap="round" fill="none" />
        <circle cx="186" cy="146" r="10" fill={body} />
        <path d="M195 146L210 149L195 152Z" fill="#3A2E22" />
        <path d="M118 152L100 144L102 160Z" fill={body} />
        {extras?.(frame)}
      </g>
    );
  }
  return (
    <g>
      <path d="M148 186V208M160 186V208" stroke="#5A4630" strokeWidth="3" />
      <path d="M120 176L100 170L104 186Z" fill={body} />
      <ellipse cx="150" cy="176" rx="34" ry="18" fill={body} />
      <ellipse cx="142" cy="172" rx="22" ry="10" fill={wing} />
      <circle cx="182" cy="158" r="11" fill={body} />
      <path d="M192 158L208 161L192 164Z" fill="#3A2E22" />
      {extras?.(frame)}
    </g>
  );
};

const Hoopoe = birdDraw("#C98A4E", "#2A241F", () => (
  <g>
    <path d="M176 150L168 128M182 148L182 124M188 150L196 128" stroke="#C98A4E" strokeWidth="6" strokeLinecap="round" />
    <path d="M168 128L166 122M182 124V118M196 128L198 122" stroke="#2A241F" strokeWidth="6" strokeLinecap="round" />
    <path d="M128 168H156M126 176H154" stroke="#F1ECE0" strokeWidth="3" />
    <path d="M192 160Q214 166 222 176" stroke="#3A2E22" strokeWidth="3" fill="none" />
  </g>
));

const Fish: React.FC<DrawProps> = ({ frame }) => {
  const sway = Math.sin(frame / 8) * 10;
  return (
    <g transform={"translate(0 " + Math.sin(frame / 20) * 4 + ")"} fill="#5E7A8A">
      <path d={"M46 110L" + (14 + sway) + " 72L" + (14 + sway) + " 148Z"} />
      <ellipse cx="150" cy="110" rx="112" ry="40" />
      <path d="M120 72Q150 44 176 72Z" />
      <ellipse cx="150" cy="122" rx="90" ry="20" fill="#7E98A6" />
    </g>
  );
};

const Snake: React.FC<DrawProps> = ({ frame }) => {
  const points = Array.from({ length: 9 }, (_, i) => {
    const x = 40 + i * 26;
    return [x, 196 + Math.sin(frame / 6 - i * 0.9) * 10] as const;
  });
  const d = "M" + points.map(([x, y]) => x + " " + y.toFixed(1)).join("L");
  const [hx, hy] = points[points.length - 1];
  return (
    <g>
      <path d={d} stroke="#6B7A3A" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={hx + 10} cy={hy - 2} rx="14" ry="9" fill="#6B7A3A" />
      <path d={"M" + (hx + 22) + " " + (hy - 2) + "l10 -3m-10 3l10 3"} stroke="#8E2E2E" strokeWidth="2" />
    </g>
  );
};

/** Six legs along a body, for crawling insects. */
const insectLegs = (cx: number, cy: number, span: number, frame: number, moving: boolean, color: string) =>
  [-1, 0, 1].flatMap((k) =>
    [-1, 1].map((side) => {
      const w = moving ? Math.sin(frame / 2 + k + side) * 6 : 0;
      return <path key={k + "" + side} d={"M" + (cx + k * span) + " " + cy + "Q" + (cx + k * span + w) + " " + (cy + side * 22) + " " + (cx + k * span * 1.4 + w) + " " + (cy + side * 34)} stroke={color} strokeWidth="4" fill="none" />;
    })
  );

const Ant: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    {insectLegs(150, 186, 16, frame, moving, "#2A1E16").filter((_, i) => i % 2 === 1)}
    <g fill="#2A1E16">
      <ellipse cx="112" cy="178" rx="26" ry="16" />
      <ellipse cx="150" cy="180" rx="16" ry="10" />
      <circle cx="180" cy="174" r="13" />
    </g>
    <path d="M186 164Q198 146 208 144M180 162Q186 144 194 138" stroke="#2A1E16" strokeWidth="3" fill="none" />
  </g>
);

const Bee: React.FC<DrawProps> = ({ frame }) => {
  const flap = Math.sin(frame * 1.4) * 14;
  return (
    <g transform={"translate(0 " + (Math.sin(frame / 8) * 6 - 50) + ")"}>
      <ellipse cx="140" cy={128 - flap / 2} rx="28" ry={14 + flap / 3} fill="#EAF2F6" opacity="0.7" />
      <ellipse cx="150" cy="150" rx="40" ry="22" fill="#E2B33C" />
      <path d="M132 130V170M150 128V172M168 130V170" stroke="#2A221B" strokeWidth="8" />
      <circle cx="194" cy="148" r="13" fill="#2A221B" />
      <path d="M110 150L96 150" stroke="#2A221B" strokeWidth="4" />
    </g>
  );
};

const Spider: React.FC<DrawProps> = ({ frame, moving }) => (
  <g>
    <g stroke="#C9C2B4" strokeWidth="1.2" opacity="0.6" fill="none">
      {[0, 30, 60, 90, 120, 150].map((a) => <path key={a} d="M150 120L150 0" transform={"rotate(" + a + " 150 120)"} />)}
      {[30, 55, 80].map((r) => <circle key={r} cx="150" cy="120" r={r} />)}
    </g>
    {[-3, -1, 1, 3].flatMap((k) =>
      [-1, 1].map((side) => {
        const w = moving ? Math.sin(frame / 2 + k) * 5 : 0;
        return <path key={k + "" + side} d={"M150 " + (176 + k * 3) + "Q" + (150 + side * 36) + " " + (150 + k * 8 + w) + " " + (150 + side * 60) + " " + (186 + k * 6)} stroke="#2A221B" strokeWidth="4" fill="none" />;
      })
    )}
    <ellipse cx="150" cy="188" rx="22" ry="18" fill="#2A221B" />
    <circle cx="150" cy="166" r="11" fill="#2A221B" />
  </g>
);

const flyer = (body: string, wings: string, long: boolean): React.FC<DrawProps> => ({ frame }) => {
  const flap = Math.sin(frame * 1.5) * 16;
  return (
    <g transform={"translate(0 " + (Math.sin(frame / 7) * 5 - 50) + ")"}>
      <ellipse cx="140" cy={134 - flap / 2} rx="26" ry={10 + flap / 4} fill={wings} opacity="0.7" transform="rotate(-20 140 134)" />
      <ellipse cx="160" cy={134 - flap / 2} rx="26" ry={10 + flap / 4} fill={wings} opacity="0.7" transform="rotate(20 160 134)" />
      <ellipse cx="150" cy="150" rx={long ? 30 : 22} ry={long ? 6 : 12} fill={body} />
      <circle cx={long ? 184 : 176} cy="148" r={long ? 6 : 9} fill={body} />
      {long ? <path d="M190 150L210 156M140 154L124 184M156 154L160 186M170 152L186 182" stroke={body} strokeWidth="2" /> : null}
    </g>
  );
};

const Locust: React.FC<DrawProps> = ({ frame, moving }) => (
  <g transform={"translate(0 " + (moving ? -Math.abs(Math.sin(frame / 6)) * 30 : 0) + ")"}>
    <ellipse cx="140" cy="176" rx="50" ry="13" fill="#7C8A3A" />
    <ellipse cx="132" cy="168" rx="40" ry="8" fill="#9AA65A" />
    <circle cx="192" cy="172" r="11" fill="#7C8A3A" />
    <path d="M150 182L120 150L96 206" stroke="#5E6A2A" strokeWidth="6" fill="none" strokeLinejoin="round" />
    <path d="M172 184L180 206M160 184L158 206" stroke="#5E6A2A" strokeWidth="3" />
    <path d="M198 164Q212 140 224 134" stroke="#5E6A2A" strokeWidth="2" fill="none" />
  </g>
);

const Frog: React.FC<DrawProps> = ({ frame, moving }) => {
  const hop = moving ? -Math.abs(Math.sin(frame / 7)) * 40 : 0;
  return (
    <g transform={"translate(0 " + hop + ")"} fill="#5E8A4A">
      <path d="M112 196Q96 170 120 160L132 196Z" fill="#4A7038" />
      <ellipse cx="150" cy="180" rx="40" ry="24" />
      <circle cx="184" cy="166" r="16" />
      <path d="M170 200L176 208M186 196L196 208" stroke="#4A7038" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
};

const Moth: React.FC<DrawProps> = ({ frame }) => {
  const flap = 0.6 + 0.4 * Math.abs(Math.sin(frame / 3));
  return (
    <g transform={"translate(0 " + (Math.sin(frame / 9) * 8 - 50) + ")"}>
      <g fill="#E6DCC8" opacity="0.9">
        <path d={"M150 150Q" + (150 - 70 * flap) + " 100 " + (150 - 60 * flap) + " 170Z"} />
        <path d={"M150 150Q" + (150 + 70 * flap) + " 100 " + (150 + 60 * flap) + " 170Z"} />
      </g>
      <ellipse cx="150" cy="152" rx="6" ry="22" fill="#8A7A62" />
    </g>
  );
};

export const ANIMALS: Record<AnimalKind, AnimalSpec> = {
  camel: { draw: Camel, scale: 1.15, ground: true },
  horse: { draw: Horse, scale: 1.05, ground: true },
  donkey: { draw: longEarsAnimal("#8E8A84", "#6E6A64", 44), scale: 0.85, ground: true },
  mule: { draw: longEarsAnimal("#6E5A48", "#52423A", 34), scale: 0.95, ground: true },
  cow: { draw: Cow, scale: 1.05, ground: true },
  sheep: { draw: Sheep, scale: 0.75, ground: true },
  goat: { draw: Goat, scale: 0.75, ground: true },
  dog: { draw: canine("#A88A62", "#7E6646", false), scale: 0.7, ground: true },
  cat: { draw: Cat, scale: 0.6, ground: true },
  lion: { draw: Lion, scale: 1, ground: true },
  wolf: { draw: canine("#7E7E80", "#5E5E62", true), scale: 0.85, ground: true },
  elephant: { draw: Elephant, scale: 1.5, ground: true },
  hoopoe: { draw: Hoopoe, scale: 0.45, ground: true },
  crow: { draw: birdDraw("#24221F", "#3A3732"), scale: 0.45, ground: true },
  bird: { draw: birdDraw("#7A6A58", "#5A4C3E"), scale: 0.4, ground: true },
  quail: { draw: birdDraw("#9A7A52", "#6E5636", () => <path d="M134 172h4M148 180h4M160 172h4" stroke="#F1ECE0" strokeWidth="3" />), scale: 0.4, ground: true },
  fish: { draw: Fish, scale: 1.4, ground: false },
  snake: { draw: Snake, scale: 0.8, ground: true },
  ant: { draw: Ant, scale: 0.3, ground: true },
  bee: { draw: Bee, scale: 0.3, ground: false },
  spider: { draw: Spider, scale: 0.4, ground: true },
  fly: { draw: flyer("#2A2622", "#D8E2E8", false), scale: 0.25, ground: false },
  mosquito: { draw: flyer("#3A332C", "#D8E2E8", true), scale: 0.25, ground: false },
  locust: { draw: Locust, scale: 0.35, ground: true },
  frog: { draw: Frog, scale: 0.35, ground: true },
  moth: { draw: Moth, scale: 0.3, ground: false },
  // Rooster: red comb and arched tail (Sahih al-Bukhari 3303).
  rooster: {
    draw: birdDraw("#B4703A", "#6E3A22", () => (
      <g>
        <path d="M176 146Q180 134 186 144Q190 132 194 146Z" fill="#B8322E" />
        <path d="M186 168Q190 176 184 180" stroke="#B8322E" strokeWidth="4" fill="none" />
        <path d="M118 168Q96 132 112 112Q118 140 128 160Z" fill="#2E3A2E" />
      </g>
    )),
    scale: 0.45,
    ground: true
  }
};

export const isAnimal = (role: string): role is AnimalKind => role in ANIMALS;

/** Draws one animal inside its 300 × 220 box. */
export const Animal: React.FC<{ kind: AnimalKind; frame: number; moving: boolean; thirsty?: boolean }> = ({ kind, frame, moving, thirsty }) => {
  const { draw: Draw, ground } = ANIMALS[kind];
  return (
    <g>
      {ground && !(moving && ["hoopoe", "crow", "bird", "quail", "rooster"].includes(kind)) ? <ellipse cx="150" cy={GROUND + 2} rx="80" ry="7" fill="black" opacity="0.22" /> : null}
      <Draw frame={frame} moving={moving} thirsty={thirsty} />
    </g>
  );
};
