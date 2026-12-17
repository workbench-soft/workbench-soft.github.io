// Generated from src/paint/engine/pointer-input.ts. Do not edit directly.
import { sourceTool } from './gesture-start-routing.js';
import { measurePinch } from './viewport-geometry.js';
export function createTouchTracker() {
  const points = new Map();
  return {
    get size() {
      return points.size;
    },
    has: (id) => points.has(id),
    set: (id, point) => points.set(id, point),
    delete: (id) => points.delete(id),
    keys: () => points.keys(),
    clear: () => points.clear(),
    update(id, point) {
      const previous = points.get(id);
      if (previous) points.set(id, point);
      return previous;
    },
    metrics() {
      const [a, b] = points.values();
      return a && b ? measurePinch(a, b) : null;
    },
  };
}
export function shouldDeferPointerAction(inStage, onHandle, space, tool, sampling) {
  return (
    inStage &&
    !onHandle &&
    !space &&
    (['text', 'wand', 'smart', 'fill', 'eyedropper'].includes(tool) || (sourceTool(tool) && sampling))
  );
}
export function exceedsTouchSlop(origin, current) {
  return Math.hypot(current.x - origin.x, current.y - origin.y) > 8;
}
