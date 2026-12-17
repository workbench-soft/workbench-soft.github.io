import { sourceTool } from './gesture-start-routing.js';
import { measurePinch } from './viewport-geometry.js';

type Point = { x: number; y: number };

export function createTouchTracker() {
  const points = new Map<number, Point>();
  return {
    get size() {
      return points.size;
    },
    has: (id: number) => points.has(id),
    set: (id: number, point: Point) => points.set(id, point),
    delete: (id: number) => points.delete(id),
    keys: () => points.keys(),
    clear: () => points.clear(),
    update(id: number, point: Point) {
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

export function shouldDeferPointerAction(
  inStage: boolean,
  onHandle: boolean,
  space: boolean,
  tool: string,
  sampling: boolean,
) {
  return (
    inStage &&
    !onHandle &&
    !space &&
    (['text', 'wand', 'smart', 'fill', 'eyedropper'].includes(tool) || (sourceTool(tool) && sampling))
  );
}

export function exceedsTouchSlop(origin: Point, current: Point) {
  return Math.hypot(current.x - origin.x, current.y - origin.y) > 8;
}
