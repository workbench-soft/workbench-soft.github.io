import { PARTS, type Part } from '../shared/machine.ts';
import { heatsFrom, type AirProfile } from '../shared/machine-air-profile.ts';
import type { EditorState } from './state.ts';
import { burningFor, runBlowing, runMark } from './run-marks.ts';
import { PPM } from '../shared/machine-physics-scale.ts';

const TICK_MS = 1000 / 60;
/** A soft disc in the part's own frame. */
export type Wisp = { x: number; y: number; r: number };
export type Breath = { color: string; alpha: number; wisps: Wisp[] };

/** Milliseconds the longest burning flame under the part has burned, or -1 with none. */
function heatedFor(s: EditorState, part: Part, reach: number, now: number): number {
  const half = PARTS[part.kind].w / 2;
  let best = -1;
  for (const flame of s.current.values()) {
    if (flame.id === part.id || runMark(s, flame.id) !== 'burning') continue;
    const aside = Math.hypot(flame.x - part.x, (flame.z ?? 0) - (part.z ?? 0));
    if (heatsFrom(0, part.y, half, aside, flame.y, reach)) best = Math.max(best, burningFor(s, flame.id, now));
  }
  return best;
}

function jet(air: Exclude<AirProfile, { mode: 'hot' }>, w: number, drift: number): Breath {
  const steam = air.mode === 'steam';
  // Steam rises as it goes; a bellows puff fans out straight along its cone.
  const rise = steam ? 6 : 0;
  const spread = steam ? 10 : Math.sqrt(1 - air.cone ** 2) * air.range * PPM * 0.25;
  const reach = air.range * (steam ? 30 : PPM);
  const wisps = [0, 1, 2, 3].map((i) => {
    const t = (i + drift) / 4;
    return { x: w / 2 + t * reach, y: -t * rise, r: 4 + t * spread };
  });
  return { color: steam ? 'rgba(236, 242, 248, 0.7)' : 'rgba(214, 232, 246, 0.55)', alpha: 1, wisps };
}

/**
 * G09 steam from a whistling kettle, the puff of a pressed bellows and a glow
 * in a warm balloon, from the same signal, frame and flame rule the physics
 * uses. Reduced motion keeps the wisps still.
 */
export function breathOf(s: EditorState, part: Part, now: number, still: boolean): Breath | undefined {
  const { air, w } = PARTS[part.kind];
  if (!air || s.phase === 'edit') return undefined;
  if (air.mode === 'hot') {
    const heated = heatedFor(s, part, air.reach, now);
    if (heated < 0) return undefined;
    const alpha = Math.min(1, heated / (air.warmTicks * TICK_MS)) * 0.5;
    return { color: '#ffd36b', alpha, wisps: [{ x: 0, y: 0, r: w * 0.35 }] };
  }
  if (air.mode === 'steam' ? !s.signals.has(part.id) : !runBlowing(s, part.id)) return undefined;
  return jet(air, w, still ? 0 : (now / 400) % 1);
}

export function paintAirOverlay(s: EditorState, now = performance.now()) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g = s.g;
  for (const part of s.current.values()) {
    const breath = breathOf(s, part, now, still);
    if (!breath) continue;
    g.save();
    g.translate(part.x, part.y);
    g.rotate(part.a);
    g.globalAlpha = breath.alpha;
    g.fillStyle = breath.color;
    for (const { x, y, r } of breath.wisps) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
}
