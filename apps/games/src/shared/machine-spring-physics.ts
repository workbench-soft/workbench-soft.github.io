import { DistanceJoint, type World } from 'planck';
import type { Link } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';

// Spring links retain their existing untyped link representation. Their
// physical connection hook runs before ropes, hoists and transmissions.
export function connectSprings(world: World, entries: Entry[], links: Link[]) {
  const byId = new Map(entries.map(({ model, body }) => [model.id, body]));
  for (const link of links) {
    if (link.type) continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || a === b || (!a.isDynamic() && !b.isDynamic())) continue;
    const joint = new DistanceJoint(
      { frequencyHz: 3, dampingRatio: 0.55, collideConnected: true },
      a,
      b,
      a.getWorldCenter(),
      b.getWorldCenter(),
    );
    joint.setLength(Math.max(12, link.length) / PPM);
    world.createJoint(joint);
  }
}
