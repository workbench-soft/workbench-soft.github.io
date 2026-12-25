import { unionRegion, type DirtyRegion } from './dirty-region.js';

export type RetouchPoint = { x: number; y: number };
export type RetouchSession = {
  initialRegion?: DirtyRegion | null;
  move(point: RetouchPoint): DirtyRegion | null;
  finish(): DirtyRegion | null;
};
// The share is below 1 only for the last dab of an even stroke.
export type RetouchApply = (point: RetouchPoint, share: number) => DirtyRegion | null;

const tools = new Set(['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn']);
export function isRetouchKind(kind: string) {
  return tools.has(kind);
}

// Distance-based dabs retain path spacing across coalesced and sparse events.
// A tool whose dabs add up asks for an even end: a full dab there would double the last one.
export function createRetouchStroke(
  start: RetouchPoint,
  size: number,
  apply: RetouchApply,
  evenEnd = false,
): RetouchSession {
  const spacing = Math.max(1, Math.min(200, Number.isFinite(size) ? size : 16) / 4);
  let last = { ...start };
  let lastDab = { ...start };
  let remaining = spacing;
  let closed = false;
  const initialRegion = apply(start, 1);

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
      const region = apply(lastDab, 1);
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
    if (lastDab.x === last.x && lastDab.y === last.y) return null;
    if (!evenEnd) return apply(last, 1);
    // Each dab stands for half a step on both sides, so only the path past that half is missing.
    const share = 0.5 - remaining / spacing;
    return share > 0 ? apply(last, share) : null;
  }

  return { initialRegion, move, finish };
}
