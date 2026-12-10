import type { Body as PhysicsBody } from 'planck';
import { PARTS } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';

// A toy touches the drum with its wheels; the pull goes to the toy's body and counts its wheels.
function carrier(body: PhysicsBody) {
  let best = body;
  for (let edge = body.getJointList(); edge; edge = edge.next) {
    const other = edge.other;
    if (other?.isDynamic() && other.getMass() > best.getMass()) best = other;
  }
  let mass = best.getMass();
  for (let edge = best.getJointList(); edge; edge = edge.next) {
    if (edge.other?.isDynamic()) mass += edge.other.getMass();
  }
  return { body: best, mass };
}

// Whatever runs on top of the drum is pulled back over its crest, so a
// driven toy keeps running in place and its wheels turn the drum by friction.
export function treadmillUpdater(entries: Entry[]) {
  const drums = entries.filter(({ model }) => PARTS[model.kind].runner?.mode === 'treadmill');
  if (!drums.length) return () => {};
  return () => {
    for (const { model, body } of drums) {
      const runner = PARTS[model.kind].runner;
      if (runner?.mode !== 'treadmill') continue;
      const centre = body.getPosition();
      const pulled = new Set<PhysicsBody>();
      for (let edge = body.getContactList(); edge; edge = edge.next) {
        const other = edge.other;
        if (!other || !edge.contact.isTouching() || !other.isDynamic()) continue;
        const point = other.getWorldCenter();
        if (centre.y - point.y < 0.6 * Math.hypot(point.x - centre.x, point.y - centre.y)) continue;
        const target = carrier(other);
        if (pulled.has(target.body)) continue;
        pulled.add(target.body);
        const at = target.body.getWorldCenter();
        const pull = at.x - centre.x + 0.3 * target.body.getLinearVelocity().x;
        target.body.applyForceToCenter({ x: -runner.grip * target.mass * pull, y: 0 }, true);
      }
    }
  };
}
