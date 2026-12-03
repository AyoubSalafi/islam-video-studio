import React from "react";
import { interpolate, spring } from "remotion";
import type { ChecklistItem, SceneOverlay, StoryScene } from "../../types";
import { LATIN_FONT_FAMILY } from "../../fonts";
import { BASE_FPS } from "../time";

/**
 * On-screen devices that keep a story moving (user direction, 2026-12-01: "less boring"), from scene.overlays:
 * - checklist: a parchment card whose items appear and tick on the line that says them;
 * - label: a small chip for an amount, a deadline or a thing (coins, hourglass, letter, book).
 * Screen-space, over the world and under the captions. Sounds for them are placed by SoundLayer.
 * Scene and frame in 30-fps base frames.
 */
const INK = "#3A2A1E";
const GOLD = "#B8902E";
const PAPER = "#F6ECD4";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Base frames from an item appearing to its tick (SoundLayer plays the tick then). */
export const TICK_DELAY = 10;

const cueStart = (scene: StoryScene, i: number) => scene.captions[i]?.startFrame ?? scene.durationInFrames;
/** Base frame at which an overlay appears and disappears. */
export const overlaySpan = (scene: StoryScene, o: SceneOverlay) => ({
  from: (o.fromCue === undefined ? 0 : cueStart(scene, o.fromCue)) + (o.kind === "label" ? o.delay ?? 0 : 0),
  to: o.untilCue === undefined ? scene.durationInFrames : cueStart(scene, o.untilCue)
});
/** Base frame at which a checklist item appears. */
export const itemStart = (scene: StoryScene, item: ChecklistItem) => cueStart(scene, item.atCue) + (item.delay ?? 0);

const pop = (frame: number, from: number) => spring({ frame: frame - from, fps: BASE_FPS, config: { damping: 14, stiffness: 140 } });

const Icon: React.FC<{ icon: NonNullable<Extract<SceneOverlay, { kind: "label" }>["icon"]> }> = ({ icon }) => (
  <svg width="34" height="34" viewBox="-17 -17 34 34" style={{ display: "block" }}>
    {icon === "coins" ? (
      <g stroke="#8A6A2A" strokeWidth="1.5">
        {[[-5, 7], [4, 3], [-2, -2], [6, -6]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="9" ry="4" fill="#D9B45E" />)}
      </g>
    ) : icon === "hourglass" ? (
      <g>
        <path d="M-9 -14H9M-9 14H9" stroke={INK} strokeWidth="3" />
        <path d="M-7 -13Q-7 -3 0 0Q7 -3 7 -13ZM-7 13Q-7 3 0 0Q7 3 7 13Z" fill="none" stroke={INK} strokeWidth="2" />
        <path d="M-4 12Q0 5 4 12Z" fill="#D9B45E" />
      </g>
    ) : icon === "drop" ? (
      <path d="M0 -14Q11 2 9 7A9 9 0 0 1 -9 7Q-11 2 0 -14Z" fill="#6FB3D2" stroke="#3E7E9C" strokeWidth="1.5" />
    ) : icon === "letter" ? (
      <g>
        <rect x="-13" y="-6" width="26" height="12" rx="6" fill="#EDE3CC" stroke="#8A7458" strokeWidth="1.5" />
        <path d="M-6 0H6" stroke="#8A7458" strokeWidth="1.5" />
      </g>
    ) : (
      <g>
        <path d="M0 -8Q-8 -12 -15 -9V11Q-8 8 0 12Q8 8 15 11V-9Q8 -12 0 -8Z" fill="#EDE3CC" stroke="#7A5136" strokeWidth="1.5" />
        <path d="M0 -8V12" stroke="#7A5136" strokeWidth="1.5" />
      </g>
    )}
  </svg>
);

const Checklist: React.FC<{ o: Extract<SceneOverlay, { kind: "checklist" }>; scene: StoryScene; frame: number; top: number }> = ({ o, scene, frame, top }) => {
  const { from, to } = overlaySpan(scene, o);
  const t = pop(frame, from);
  const out = interpolate(frame, [to - 8, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, t * 1.5) * out }}>
      <div style={{ background: PAPER, borderRadius: 14, padding: "14px 26px 12px", minWidth: 380, maxWidth: 560, boxShadow: "0 10px 24px rgba(30,18,8,0.35)", border: "2px solid " + GOLD, transform: "scale(" + (0.9 + 0.1 * t) + ")", fontFamily: '"' + LATIN_FONT_FAMILY + '", serif', color: INK }}>
        {o.title ? <div style={{ fontSize: 22, letterSpacing: 1.5, color: GOLD, textAlign: "center", marginBottom: 6 }}>{o.title}</div> : null}
        {o.items.map((item, i) => {
          const at = itemStart(scene, item);
          const show = interpolate(frame, [at, at + 6], [0, 1], clamp);
          const tick = interpolate(frame, [at + TICK_DELAY, at + TICK_DELAY + 6], [0, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, lineHeight: 1.45, opacity: 0.25 + 0.75 * show, transform: "translateX(" + (1 - show) * 12 + "px)" }}>
              <svg width="30" height="30" viewBox="0 0 30 30" style={{ flex: "none" }}>
                <rect x="3" y="3" width="24" height="24" rx="5" fill="none" stroke={INK} strokeWidth="2.5" />
                <path d="M8 15L13 21L23 8" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
              </svg>
              <span>{item.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Label: React.FC<{ o: Extract<SceneOverlay, { kind: "label" }>; scene: StoryScene; frame: number }> = ({ o, scene, frame }) => {
  const { from, to } = overlaySpan(scene, o);
  if (frame < from) return null;
  const t = pop(frame, from);
  const out = interpolate(frame, [to - 8, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: o.x, top: o.y, transform: "translate(-50%, -50%) scale(" + t + ")", opacity: out, display: "flex", alignItems: "center", gap: 8, background: PAPER, border: "2px solid " + GOLD, borderRadius: 999, padding: "6px 18px 6px 10px", boxShadow: "0 6px 14px rgba(30,18,8,0.3)", fontFamily: '"' + LATIN_FONT_FAMILY + '", serif', fontSize: 26, color: INK, whiteSpace: "nowrap" }}>
      {o.icon ? <Icon icon={o.icon} /> : null}
      <span>{o.text}</span>
    </div>
  );
};

/** top: where checklists sit (Lamplicht: under the heading). */
export const Overlays: React.FC<{ scene: StoryScene; frame: number; top?: number }> = ({ scene, frame, top = 215 }) => (
  <>
    {(scene.overlays ?? []).map((o, i) => {
      const { from, to } = overlaySpan(scene, o);
      if (frame < from || frame >= to) return null;
      return o.kind === "checklist" ? <Checklist key={i} o={o} scene={scene} frame={frame} top={top} /> : <Label key={i} o={o} scene={scene} frame={frame} />;
    })}
  </>
);
