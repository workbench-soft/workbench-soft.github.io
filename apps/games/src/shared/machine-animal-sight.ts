import type { Vec2Value, World } from 'planck';
import { PPM, type Entry } from './machine-physics-bodies.ts';

/** Whether a straight line from `from` to `to` crosses no fixed solid part; an open curtain is a sensor. */
export function inSight(world: World, from: Entry, to: Entry): boolean {
  const a = from.body.getPosition();
  const b = to.body.getPosition();
  if (a.x === b.x && a.y === b.y) return true;
  let blocked = false;
  world.rayCast(a, b, (fixture) => {
    const body = fixture.getBody();
    if (body === from.body || body === to.body || !body.isStatic() || fixture.isSensor()) return -1;
    blocked = true;
    return 0;
  });
  return !blocked;
}

export const pixels = (p: Vec2Value) => ({ x: p.x * PPM, y: p.y * PPM });
export const distance = (a: Entry, b: Entry) =>
  Math.hypot(a.body.getPosition().x - b.body.getPosition().x, a.body.getPosition().y - b.body.getPosition().y) * PPM;

/** The nearest of `targets` within `range` px that `self` sees, in entry order on ties. */
export function nearestSeen(world: World, self: Entry, targets: Entry[], range: number): Entry | undefined {
  let best: Entry | undefined;
  let bestDistance = range;
  for (const target of targets) {
    if (target === self) continue;
    const d = distance(self, target);
    if ((best ? d < bestDistance : d <= range) && inSight(world, self, target)) {
      best = target;
      bestDistance = d;
    }
  }
  return best;
}
