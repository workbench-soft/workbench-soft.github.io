import type { Part } from '../shared/machine.ts';
import { locked } from '../shared/machine-levels.ts';
import { sceneBounds, type Bounds, type Orbit } from './viewport-fit.ts';

type View = { ox: number; oy: number; scale: number; width: number; height: number; orbit?: Orbit };
export type Point = { x: number; y: number };

export function marqueeBounds(start: Point, end: Point): Bounds {
  return {
    left: Math.min(start.x, end.x),
    right: Math.max(start.x, end.x),
    top: Math.min(start.y, end.y),
    bottom: Math.max(start.y, end.y),
  };
}

export function marqueeSelection(parts: readonly Part[], box: Bounds, view: View): string[] {
  const left = Math.max(0, box.left),
    right = Math.min(view.width, box.right);
  const top = Math.max(0, box.top),
    bottom = Math.min(view.height, box.bottom);
  if (left > right || top > bottom) return [];
  return parts
    .filter((part) => {
      if (locked(part.id)) return false;
      const bounds = sceneBounds([part], [], view.orbit);
      return (
        bounds.left * view.scale + view.ox <= right &&
        bounds.right * view.scale + view.ox >= left &&
        bounds.top * view.scale + view.oy <= bottom &&
        bounds.bottom * view.scale + view.oy >= top
      );
    })
    .map((part) => part.id);
}
