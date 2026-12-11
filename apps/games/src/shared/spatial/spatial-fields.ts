import { recordInteraction } from '../machine-contacts.ts';
import { fieldForce, fieldProfile } from '../machine-field-force.ts';
import { recordPhysicsEvent } from '../machine-physics-events.ts';
import { isPowered } from '../machine-signals.ts';
import { PARTS, STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { rotate } from './spatial-pose.ts';

// A field is symmetric about its axis, so the planar formula runs in the plane of the axis and the
// target: `along` the axis and `aside` from it. The result turns back into world space.
function push(emitter: SpatialEntry, target: SpatialEntry) {
  const profile = fieldProfile(emitter.model.kind)!;
  const origin = emitter.body.translation();
  const axis = rotate(emitter.body.rotation(), { x: 1, y: 0, z: 0 });
  const p = target.body.translation();
  const d = { x: p.x - origin.x, y: p.y - origin.y, z: p.z - origin.z };
  const along = d.x * axis.x + d.y * axis.y + d.z * axis.z;
  const side = { x: d.x - along * axis.x, y: d.y - along * axis.y, z: d.z - along * axis.z };
  const aside = Math.hypot(side.x, side.y, side.z);
  const v = target.body.linvel();
  const mass = target.body.mass();
  const speed = v.x * axis.x + v.y * axis.y + v.z * axis.z;
  const force = fieldForce(profile, target.model.kind, along, aside, 1, 0, { mass, speed });
  if (!force) return 0;
  const k = aside > 0 ? force.y / aside : 0;
  const f = { x: force.x * axis.x + k * side.x, y: force.x * axis.y + k * side.y, z: force.x * axis.z + k * side.z };
  target.body.applyImpulse({ x: f.x * STEP, y: f.y * STEP, z: f.z * STEP }, true);
  return Math.hypot(f.x, f.y, f.z) > mass;
}

/** Fans and magnets push dynamic parts each tick before the solver step, as the planar field updater does. */
export function spatialFieldUpdater(entries: SpatialEntry[], items: Body[]): () => void {
  const emitters = entries.filter(({ model }) => PARTS[model.kind].field && fieldProfile(model.kind));
  if (!emitters.length) return () => {};
  const targets = entries.filter(({ body }) => body.isDynamic());
  return () => {
    for (const emitter of emitters) {
      if (!isPowered(items, emitter.model)) continue;
      for (const target of targets) {
        if (target === emitter || !push(emitter, target)) continue;
        recordPhysicsEvent(items, 'field', emitter.model.id, target.model.id);
        recordInteraction(items, target.model, emitter.model);
      }
    }
  };
}
