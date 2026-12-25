import type { Vector } from '@dimforge/rapier3d-deterministic-compat';
import { recordInteraction } from '../machine-contacts.ts';
import { fieldForce, fieldProfile } from '../machine-field-force.ts';
import { recordPhysicsEvent } from '../machine-physics-events.ts';
import { isPowered } from '../machine-signals.ts';
import { PARTS, STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { rotate } from './spatial-pose.ts';

/** Which way a part faces: its local x axis in the world. */
export const forwardOf = ({ body }: SpatialEntry) => rotate(body.rotation(), { x: 1, y: 0, z: 0 });

// A field is symmetric about its axis, so the planar formula runs in the plane of the axis and the
// target: `along` the axis and `aside` from it. The result turns back into world space.
export function flowFrom(
  profile: NonNullable<ReturnType<typeof fieldProfile>>,
  origin: Vector,
  axis: Vector,
  { model, body }: SpatialEntry,
  mass = body.mass(),
  speed?: number,
): Vector | undefined {
  const p = body.translation();
  const d = { x: p.x - origin.x, y: p.y - origin.y, z: p.z - origin.z };
  const along = d.x * axis.x + d.y * axis.y + d.z * axis.z;
  const side = { x: d.x - along * axis.x, y: d.y - along * axis.y, z: d.z - along * axis.z };
  const aside = Math.hypot(side.x, side.y, side.z);
  const v = body.linvel();
  const now = speed ?? v.x * axis.x + v.y * axis.y + v.z * axis.z;
  const force = fieldForce(profile, model.kind, along, aside, 1, 0, { mass, speed: now });
  if (!force) return undefined;
  const k = aside > 0 ? force.y / aside : 0;
  return { x: force.x * axis.x + k * side.x, y: force.x * axis.y + k * side.y, z: force.x * axis.z + k * side.z };
}

export const flowOn = (
  profile: NonNullable<ReturnType<typeof fieldProfile>>,
  emitter: SpatialEntry,
  axis: Vector,
  target: SpatialEntry,
  mass = target.body.mass(),
) => flowFrom(profile, emitter.body.translation(), axis, target, mass);

function push(emitter: SpatialEntry, target: SpatialEntry) {
  const f = flowOn(fieldProfile(emitter.model.kind)!, emitter, forwardOf(emitter), target);
  if (!f) return false;
  target.body.applyImpulse({ x: f.x * STEP, y: f.y * STEP, z: f.z * STEP }, true);
  return Math.hypot(f.x, f.y, f.z) > target.body.mass();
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
