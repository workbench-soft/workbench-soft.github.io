// Generated from src/paint/engine/retouch-stroke.ts. Do not edit directly.
import { unionRegion } from './dirty-region.js';
const tools = new Set(['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn']);
export function isRetouchKind(kind) {
  return tools.has(kind);
}
export function createRetouchStroke(start, size, apply, evenEnd = false) {
  const spacing = Math.max(1, Math.min(200, Number.isFinite(size) ? size : 16) / 4);
  let last = { ...start };
  let lastDab = { ...start };
  let remaining = spacing;
  let closed = false;
  const initialRegion = apply(start, 1);
  function move(point) {
    if (closed || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
    const dx = point.x - last.x;
    const dy = point.y - last.y;
    const length = Math.hypot(dx, dy);
    if (!length) return null;
    let walked = 0;
    let dirty = null;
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
    const share = 0.5 - remaining / spacing;
    return share > 0 ? apply(last, share) : null;
  }
  return { initialRegion, move, finish };
}
