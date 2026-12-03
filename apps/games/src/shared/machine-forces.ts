import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { type Entry } from './machine-physics-bodies.ts';
import { recordInteraction } from './machine-contacts.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';

import { isPowered } from './machine-signals.ts';
import { fieldTargets } from './machine-field-targets.ts';

const RANGE = 5.5;
const STEEL = new Set(['steel', 'weight']);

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
    const speed = isPowered(items, belt) ? (PARTS[belt.kind].belt ?? 0) : 0;
    const projection = Math.cos(belt.a) * normal.y - Math.sin(belt.a) * normal.x;
    contact.setTangentSpeed((belt === a ? 1 : -1) * speed * projection);
  });
}

export function fieldUpdater(world: World, entries: Entry[], items: Body[]) {
  const fields = entries.filter(({ model }) => PARTS[model.kind].field);
  if (!fields.length) return () => {};
  const targets = fieldTargets(world, entries, RANGE);
  return () => {
    for (const emitter of fields) {
      if (!isPowered(items, emitter.model)) continue;
      const kind = PARTS[emitter.model.kind].field;
      const origin = emitter.body.getPosition();
      const ux = Math.cos(emitter.model.a);
      const uy = Math.sin(emitter.model.a);
      for (const target of targets(origin)) {
        if (kind === 'magnet' && !STEEL.has(target.model.kind)) continue;
        const point = target.body.getPosition();
        const dx = point.x - origin.x;
        const dy = point.y - origin.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.2 || d >= RANGE) continue;
        if (kind === 'fan' && (dx * ux + dy * uy) / d < 0.65) continue;
        const acceleration = (kind === 'magnet' ? 48 : 35) * (1 - d / RANGE);
        const scale = target.body.getMass() * acceleration;
        target.body.applyForceToCenter(
          {
            x: scale * (kind === 'magnet' ? -dx / d : ux),
            y: scale * (kind === 'magnet' ? -dy / d : uy),
          },
          true,
        );
        if (acceleration > 1) {
          recordPhysicsEvent(items, 'field', emitter.model.id, target.model.id);
          recordInteraction(items, target.model, emitter.model);
        }
      }
    }
  };
}
