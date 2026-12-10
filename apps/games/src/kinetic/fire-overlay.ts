import { PARTS, type Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { burningFor, livePuffs, runMark } from './run-marks.ts';

const PUFF_MS = 700;
const TICK_MS = 1000 / 60;

/** Where the flame sits on a part, in its own frame. A fuse flame runs along the cord. */
function flamePoint(p: Part, elapsed: number): [number, number, number] {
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

function flame(g: CanvasRenderingContext2D, size: number, flicker: number) {
  const h = 16 * size * flicker;
  for (const [color, scale] of [
    ['#f08a2e', 1],
    ['#ffe27a', 0.55],
  ] as const) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, -h * scale);
    g.quadraticCurveTo(7 * Math.abs(size) * scale, 0, 0, 5 * scale);
    g.quadraticCurveTo(-7 * Math.abs(size) * scale, 0, 0, -h * scale);
    g.fill();
  }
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
    if (mark === 'spent') {
      g.fillStyle = 'rgba(40, 32, 30, 0.55)';
      g.beginPath();
      g.arc(0, 0, 4, 0, Math.PI * 2);
      g.fill();
    } else flame(g, size, still ? 1 : 1 + 0.18 * Math.sin(now / 70 + p.x));
    g.restore();
  }
  const puffs = livePuffs(s, now, PUFF_MS);
  for (const puff of puffs) {
    const age = (now - puff.at) / PUFF_MS;
    g.save();
    g.globalAlpha = 1 - age;
    if (!still) {
      g.fillStyle = '#ffd25a';
      g.beginPath();
      g.arc(puff.x, puff.y, puff.r * (0.4 + age), 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#9aa0a8';
    for (let i = 0; i < 5; i++) {
      const turn = (i / 5) * Math.PI * 2;
      const spread = puff.r * (still ? 0.5 : 0.3 + age * 0.5);
      g.beginPath();
      g.arc(puff.x + Math.cos(turn) * spread, puff.y + Math.sin(turn) * spread, puff.r * 0.3, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  if (puffs.length) s.invalidate();
}
