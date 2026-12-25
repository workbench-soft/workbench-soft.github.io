import type { Link, Part } from '../shared/machine.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';

/** One ring that grows and fades around a part the person just placed or connected. */
export type Pulse = { x: number; y: number; z: number; r: number; at: number };
export type PulseProjection = (
  pulse: Pick<Pulse, 'x' | 'y' | 'z'>,
  radius: number,
) => { x: number; y: number; r: number } | null;
type Memory = { level: number; parts: Set<string>; links: Set<string>; pulses: Pulse[] };

export const PULSE_MS = 180;
export const MAX_PULSES = 8;
/** More new parts than this in one frame is a load, paste of a build or a level change: no pulses. */
export const BULK_CHANGE = 8;

export type PulseView = {
  level: number;
  phase: string;
  running: boolean;
  scale: number;
  current: ReadonlyMap<string, Part>;
  design: { links: readonly Link[] };
};

const memory = new WeakMap<PulseView, Memory>();

function pulseAt(part: Part | undefined, now: number): Pulse[] {
  if (!part) return [];
  const { w, h } = shapedSpec(part);
  return [{ x: part.x, y: part.y, z: part.z ?? 0, r: Math.hypot(w, h) / 2, at: now }];
}

/** Compares this frame's parts and links with the last frame and queues a pulse for each new one. */
export function notePulses(s: PulseView, now: number, reducedMotion: boolean) {
  const parts = new Set(s.current.keys());
  const links = new Set(s.design.links.map((link) => link.id));
  const last = memory.get(s);
  if (!last || last.level !== s.level) {
    memory.set(s, { level: s.level, parts, links, pulses: [] });
    return;
  }
  const editing = s.phase === 'edit' && !s.running && !reducedMotion;
  if (editing) {
    const added = [...parts].filter((id) => !last.parts.has(id));
    const linked = s.design.links.filter((link) => !last.links.has(link.id));
    if (added.length + linked.length <= BULK_CHANGE) {
      for (const id of added) last.pulses.push(...pulseAt(s.current.get(id), now));
      for (const link of linked) last.pulses.push(...pulseAt(s.current.get(link.to), now));
    }
    last.pulses = last.pulses.filter((pulse) => now - pulse.at < PULSE_MS).slice(-MAX_PULSES);
  } else last.pulses.length = 0;
  last.parts = parts;
  last.links = links;
}

/** Paints live pulses in world space or through a screen projection. */
export function paintPulses(g: CanvasRenderingContext2D, s: PulseView, now: number, project?: PulseProjection) {
  const pulses = memory.get(s)?.pulses;
  if (!pulses?.length) return false;
  let live = false;
  g.save();
  g.strokeStyle = '#a9f3ba';
  g.lineWidth = project ? 2 : 2 / s.scale;
  for (const pulse of pulses) {
    const t = (now - pulse.at) / PULSE_MS;
    if (t < 0 || t >= 1) continue;
    const eased = 1 - (1 - t) ** 3;
    const radius = pulse.r + 4 + 10 * eased;
    const ring = project ? project(pulse, radius) : { x: pulse.x, y: pulse.y, r: radius };
    if (!ring) continue;
    live = true;
    g.globalAlpha = 1 - t;
    g.beginPath();
    g.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  return live;
}

export function livePulses(s: PulseView) {
  return memory.get(s)?.pulses.length ?? 0;
}
