import type { Part } from '../shared/machine.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';

/** Expand the finger hit test, not the physics body; half the 44 CSS px target. */
const TOUCH_RADIUS = 22;

export function pickPartAt(parts: Iterable<Part>, x: number, y: number, scale: number, touch = false) {
  const tolerance = touch ? 0 : 5 / scale;
  let nearest: Part | undefined;
  let bestDistance = TOUCH_RADIUS / scale;
  for (const part of [...parts].toReversed()) {
    const { w, h, round } = shapedSpec(part);
    const dx = x - part.x;
    const dy = y - part.y;
    const c = Math.cos(part.a);
    const sine = Math.sin(part.a);
    const localX = Math.abs(dx * c + dy * sine);
    const localY = Math.abs(-dx * sine + dy * c);
    const radius = Math.hypot(dx, dy);
    const exact = round
      ? radius < w / 2 + tolerance
      : localX < w / 2 + tolerance && localY < h / 2 + tolerance;
    if (exact) return part;
    if (!touch) continue;
    const distance = round
      ? Math.max(0, radius - w / 2)
      : Math.hypot(Math.max(0, localX - w / 2), Math.max(0, localY - h / 2));
    if (distance < bestDistance) {
      nearest = part;
      bestDistance = distance;
    }
  }
  return nearest;
}
