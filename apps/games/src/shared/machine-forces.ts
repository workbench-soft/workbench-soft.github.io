import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { type Entry } from './machine-physics-bodies.ts';
import { recordInteraction } from './machine-contacts.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';

import { isPowered } from './machine-signals.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { fieldForce, fieldProfile } from './machine-field-force.ts';
import { fieldTargets } from './machine-field-targets.ts';
import { worldConditionsOf } from './machine-world-conditions.ts';

export function configureBelts(world: World, entries: Entry[], items: Body[]) {
  if (!entries.some(({ model }) => PARTS[model.kind].belt !== undefined)) return;
  const byBody = new Map(entries.map(({ model, body }) => [body, model]));
  world.on('pre-solve', (contact) => {
    const a = byBody.get(contact.getFixtureA().getBody());
    const b = byBody.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    const belt = PARTS[a.kind].belt !== undefined ? a : PARTS[b.kind].belt !== undefined ? b : undefined;
    if (!belt) return;
    // The surface runs round the loop: forward on top, down the front end, back underneath, up the
    // rear end. Box2D's tangent (normal.y, -normal.x) turns with the contact normal, so that loop is
    // one tangent speed of -belt for either body order, any side and any angle.
    contact.setTangentSpeed(isPowered(items, belt) ? -(shapedSpec(belt).belt ?? 0) : 0);
  });
}

export function fieldUpdater(world: World, entries: Entry[], items: Body[]) {
  const fields = entries.filter(({ model }) => PARTS[model.kind].field);
  if (!fields.length) return () => {};
  const targets = fieldTargets(world, entries);
  // G12: a fan pushes harder in dense air and softer in thin air; a magnet doesn't care.
  const density = worldConditionsOf(items).airDensity;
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
        const field = fieldForce(profile, target.model.kind, point.x - origin.x, point.y - origin.y, ux, uy, {
          mass: target.body.getMass(),
          speed: velocity.x * ux + velocity.y * uy,
        });
        if (!field) continue;
        const k = profile.kind === 'fan' ? density : 1;
        const force = { x: field.x * k, y: field.y * k };
        target.body.applyForceToCenter(force, true);
        if (Math.hypot(force.x, force.y) > target.body.getMass()) {
          recordPhysicsEvent(items, 'field', emitter.model.id, target.model.id);
          recordInteraction(items, target.model, emitter.model);
        }
      }
    }
  };
}
