import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { type Entry } from './machine-physics-bodies.ts';
import { recordInteraction } from './machine-contacts.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';

import { isPowered } from './machine-signals.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { fieldForce, fieldProfile } from './machine-field-force.ts';
import { fieldTargets } from './machine-field-targets.ts';

export function configureBelts(world: World, entries: Entry[], items: Body[]) {
  if (!entries.some(({ model }) => PARTS[model.kind].belt !== undefined)) return;
  const byBody = new Map(entries.map(({ model, body }) => [body, model]));
  world.on('pre-solve', (contact) => {
    const a = byBody.get(contact.getFixtureA().getBody());
    const b = byBody.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    const belt = PARTS[a.kind].belt !== undefined ? a : PARTS[b.kind].belt !== undefined ? b : undefined;
    if (!belt) return;
    const normal = contact.getWorldManifold(null)?.normal;
    if (!normal) return;
    // Box2D tangent is (normal.y, -normal.x); target relative surface velocity is B minus A.
    const speed = isPowered(items, belt) ? (shapedSpec(belt).belt ?? 0) : 0;
    const projection = Math.cos(belt.a) * normal.y - Math.sin(belt.a) * normal.x;
    contact.setTangentSpeed((belt === a ? 1 : -1) * speed * projection);
  });
}

export function fieldUpdater(world: World, entries: Entry[], items: Body[]) {
  const fields = entries.filter(({ model }) => PARTS[model.kind].field);
  if (!fields.length) return () => {};
  const targets = fieldTargets(world, entries);
  return () => {
    for (const emitter of fields) {
      if (!isPowered(items, emitter.model)) continue;
      const profile = fieldProfile(emitter.model.kind);
      if (!profile) continue;
      const origin = emitter.body.getPosition();
      const ux = Math.cos(emitter.model.a);
      const uy = Math.sin(emitter.model.a);
      for (const target of targets(origin, profile.range)) {
        const point = target.body.getPosition();
        const velocity = target.body.getLinearVelocity();
        const force = fieldForce(profile, target.model.kind, point.x - origin.x, point.y - origin.y, ux, uy, {
          mass: target.body.getMass(),
          speed: velocity.x * ux + velocity.y * uy,
        });
        if (!force) continue;
        target.body.applyForceToCenter(force, true);
        if (Math.hypot(force.x, force.y) > target.body.getMass()) {
          recordPhysicsEvent(items, 'field', emitter.model.id, target.model.id);
          recordInteraction(items, target.model, emitter.model);
        }
      }
    }
  };
}
