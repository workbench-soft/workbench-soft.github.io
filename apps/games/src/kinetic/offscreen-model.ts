import { projectPoint, type Orbit } from './viewport-fit.ts';

type Point = { x: number; y: number };
type View = { width: number; height: number; scale: number; ox: number; oy: number };
export type Offscreen = { left: number; right: number; top: number; bottom: number; total: number };

export const noOffscreen: Offscreen = { left: 0, right: 0, top: 0, bottom: 0, total: 0 };

// Count scene points whose projected centre lies outside the visible canvas, per edge.
export function offscreenCounts(points: Iterable<Point>, view: View, orbit?: Orbit): Offscreen {
  if (!(view.width > 0 && view.height > 0)) return noOffscreen;
  const counts = { left: 0, right: 0, top: 0, bottom: 0, total: 0 };
  for (const point of points) {
    const p = projectPoint(point, orbit);
    const x = p.x * view.scale + view.ox;
    const y = p.y * view.scale + view.oy;
    const left = x < 0;
    const right = x > view.width;
    const top = y < 0;
    const bottom = y > view.height;
    if (!(left || right || top || bottom)) continue;
    counts.total++;
    if (left) counts.left++;
    if (right) counts.right++;
    if (top) counts.top++;
    if (bottom) counts.bottom++;
  }
  return counts;
}

export function sameOffscreen(a: Offscreen, b: Offscreen) {
  return a.left === b.left && a.right === b.right && a.top === b.top && a.bottom === b.bottom && a.total === b.total;
}
