import { PARTS } from '../shared/machine.ts';
import { heatsFrom } from '../shared/machine-air-profile.ts';
import type { EditorState } from './state.ts';
import { burningFor, runMark } from './run-marks.ts';

const TICK_MS = 1000 / 60;

/** Milliseconds the longest burning flame under the part has burned, or -1 with none. */
function heatedFor(s: EditorState, id: string, reach: number, now: number): number {
  const part = s.current.get(id)!;
  const half = PARTS[part.kind].w / 2;
  let best = -1;
  for (const flame of s.current.values()) {
    if (flame.id === id || runMark(s, flame.id) !== 'burning') continue;
    if (heatsFrom(part.x, part.y, half, flame.x, flame.y, reach)) best = Math.max(best, burningFor(s, flame.id, now));
  }
  return best;
}

/**
 * G09 steam from a whistling kettle and a glow in a warm balloon, from the
 * same signal and flame rule the physics uses. Reduced motion keeps the wisps still.
 */
export function paintAirOverlay(s: EditorState, now = performance.now()) {
  if (s.phase === 'edit') return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g = s.g;
  for (const part of s.current.values()) {
    const air = PARTS[part.kind].air;
    if (!air || air.mode === 'bellows') continue;
    const heated = air.mode === 'hot' ? heatedFor(s, part.id, air.reach, now) : 0;
    if (heated < 0 || (air.mode === 'steam' && !s.signals.has(part.id))) continue;
    const spec = PARTS[part.kind];
    g.save();
    g.translate(part.x, part.y);
    g.rotate(part.a);
    if (air.mode === 'hot') {
      g.globalAlpha = Math.min(1, heated / (air.warmTicks * TICK_MS)) * 0.5;
      g.fillStyle = '#ffd36b';
      g.beginPath();
      g.arc(0, 0, spec.w * 0.35, 0, Math.PI * 2);
      g.fill();
    } else {
      const drift = still ? 0 : (now / 400) % 1;
      g.fillStyle = 'rgba(236, 242, 248, 0.7)';
      for (let i = 0; i < 4; i++) {
        const t = (i + drift) / 4;
        g.beginPath();
        g.arc(spec.w / 2 + t * air.range * 30, -t * 6, 4 + t * 10, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }
}
