import { RevoluteJoint, type Body as PhysicsBody, type Vec2Value, type World } from 'planck';
import { PARTS } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';

function covers(body: PhysicsBody, point: Vec2Value) {
  for (let fixture = body.getFixtureList(); fixture; fixture = fixture.getNext()) {
    if (fixture.testPoint(point)) return true;
  }
  return false;
}

// G05: each nail pins the first loose part whose shape covers its centre.
// The part then turns freely; pegs and walls are its stops.
export function nailUpdater(world: World, entries: Entry[]) {
  const held = new Set<Entry>();
  for (const nail of entries) {
    if (!PARTS[nail.model.kind].nail) continue;
    for (let fixture = nail.body.getFixtureList(); fixture; fixture = fixture.getNext()) fixture.setSensor(true);
    const at = nail.body.getPosition();
    const target = entries.find(
      (entry) =>
        entry !== nail &&
        !held.has(entry) &&
        entry.body.isDynamic() &&
        !PARTS[entry.model.kind].nail &&
        covers(entry.body, at),
    );
    if (!target) continue;
    held.add(target);
    world.createJoint(new RevoluteJoint({ collideConnected: false }, nail.body, target.body, at));
  }
  return () => {};
}
