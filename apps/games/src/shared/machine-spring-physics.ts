import { DistanceJoint, type World } from 'planck';
import type { Link } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { springProfile, springRestLength, validSpringEndpoints } from './machine-spring-rules.ts';

export function connectSprings(world: World, entries: Entry[], links: Link[]) {
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  for (const link of links) {
    if (link.type) continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || a === b || (!a.body.isDynamic() && !b.body.isDynamic())) continue;
    if (!validSpringEndpoints(a.model, b.model)) continue;
    const profile = springProfile(a.model, b.model);
    const joint = new DistanceJoint(
      { frequencyHz: profile.frequency, dampingRatio: profile.damping, collideConnected: true },
      a.body,
      b.body,
      a.body.getWorldCenter(),
      b.body.getWorldCenter(),
    );
    joint.setLength(springRestLength(a.model, b.model, link.length) / PPM);
    world.createJoint(joint);
  }
}
