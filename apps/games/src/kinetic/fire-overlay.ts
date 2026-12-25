import { PARTS, type Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { flicker, paintBurn, paintPuff, PUFF_MS } from './fire-paint.ts';
import { burningFor, livePuffs, runMark } from './run-marks.ts';

const TICK_MS = 1000 / 60;

/** Where the flame sits on a part, in its own frame. A fuse flame runs along the cord. */
export function flamePoint(p: Part, elapsed: number): [number, number, number] {
  const spec = PARTS[p.kind];
  const fire = spec.fire;
  if (p.kind === 'candle') return [0, -spec.h / 2 - 9, 1];
  if (p.kind === 'match') return [spec.w / 2 - 2, 0, 0.8];
  if (p.kind === 'dynamite') return [spec.w / 2 + 7, -6, 0.6];
  if (p.kind === 'rocket') return [0, spec.h / 2 + 10, -1.2];
  if (fire?.role === 'fuse') {
    const share = Math.min(1, elapsed / (fire.burnTicks * TICK_MS));
    return [-spec.w / 2 + share * spec.w, -4, 0.7];
  }
  return [0, -spec.h / 2 - 5, 0.6];
}

/** Cartoon flames, soot and blast puffs. Reduced motion keeps them still and drops the flash. */
export function paintFireOverlay(s: EditorState, now = performance.now()) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g = s.g;
  for (const p of s.current.values()) {
    const mark = runMark(s, p.id);
    if (mark !== 'burning' && mark !== 'spent') continue;
    const [x, y, size] = flamePoint(p, burningFor(s, p.id, now));
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    g.translate(x, y);
    paintBurn(g, mark, size, still ? 1 : flicker(now, p));
    g.restore();
  }
  const puffs = livePuffs(s, now, PUFF_MS);
  for (const puff of puffs) paintPuff(g, puff, (now - puff.at) / PUFF_MS, still);
  if (puffs.length) s.invalidate();
}
