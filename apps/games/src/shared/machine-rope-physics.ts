import { RopeJoint, type World } from 'planck';
import type { Link } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { ropeEndpoints, validRopePose } from './machine-rope-rules.ts';

export function connectRopes(world: World, entries: Entry[], links: Link[]) {
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const used = new Set<string>();
  for (const link of links) {
    if (link.type !== 'rope') continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || !validRopePose(a.model, b.model, link.length)) continue;
    const endpoints = ropeEndpoints(a.model, b.model)!;
    if (used.has(endpoints[0].id)) continue;
    world.createJoint(
      new RopeJoint({
        bodyA: a.body,
        bodyB: b.body,
        localAnchorA: { x: 0, y: 0 },
        localAnchorB: { x: 0, y: 0 },
        maxLength: link.length / PPM,
        collideConnected: true,
      }),
    );
    used.add(endpoints[0].id);
  }
}
