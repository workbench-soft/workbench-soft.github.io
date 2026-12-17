import { unionRegion, type DirtyRegion } from './dirty-region.js';

export type RetouchPoint = { x: number; y: number };
export type RetouchSession = {
  initialRegion?: DirtyRegion | null;
  move(point: RetouchPoint): DirtyRegion | null;
  finish(): DirtyRegion | null;
};
export type RetouchApply = (point: RetouchPoint) => DirtyRegion | null;

const tools = new Set(['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn']);
export function isRetouchKind(kind: string) {
  return tools.has(kind);
}

// Distance-based dabs retain path spacing across coalesced and sparse events.
export function createRetouchStroke(start: RetouchPoint, size: number, apply: RetouchApply): RetouchSession {
  const spacing = Math.max(1, Math.min(200, Number.isFinite(size) ? size : 16) / 4);
  let last = { ...start };
  let lastDab = { ...start };
  let remaining = spacing;
  let closed = false;
  const initialRegion = apply(start);

  function move(point: RetouchPoint): DirtyRegion | null {
    if (closed || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
    const dx = point.x - last.x;
    const dy = point.y - last.y;
    const length = Math.hypot(dx, dy);
    if (!length) return null;
    let walked = 0;
    let dirty: DirtyRegion | null = null;
    while (length - walked + 1e-9 >= remaining) {
      walked = Math.min(length, walked + remaining);
      lastDab = { x: last.x + (dx * walked) / length, y: last.y + (dy * walked) / length };
      const region = apply(lastDab);
      if (region) dirty = unionRegion(dirty, region);
      remaining = spacing;
    }
    remaining -= length - walked;
    last = { ...point };
    return dirty;
  }

  function finish() {
    if (closed) return null;
    closed = true;
    return lastDab.x === last.x && lastDab.y === last.y ? null : apply(last);
  }

  return { initialRegion, move, finish };
}
