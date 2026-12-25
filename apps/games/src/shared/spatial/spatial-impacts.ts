import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { markState } from '../machine-part-state.ts';
import { scatterUnit } from '../machine-prop-impact.ts';
import { PARTS, type Body } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { rotate } from './spatial-pose.ts';
import { touches } from './spatial-touch.ts';

// A broken part turns to falling shards: its walls stop colliding.
export function shatter({ model, body }: SpatialEntry, items: Body[]) {
  markState(items, model.id, 'broken');
  for (let i = 0; i < body.numColliders(); i++) body.collider(i).setSensor(true);
  if (body.isFixed()) body.setBodyType(rapier().RigidBodyType.Dynamic, true);
}

// A bumper turns the rebound about its own axle, the planar rotation in any orientation.
function turn(bumper: RigidBody, other: RigidBody, angle: number) {
  const axis = rotate(bumper.rotation(), { x: 0, y: 0, z: Math.sin(angle / 2) });
  other.setLinvel(rotate({ ...axis, w: Math.cos(angle / 2) }, other.linvel()), true);
}

function boost(body: RigidBody, gain: number, top: number) {
  const v = body.linvel();
  const k = Math.min(gain, top / Math.max(Math.hypot(v.x, v.y, v.z), 1e-6));
  if (k > 1) body.setLinvel({ x: v.x * k, y: v.y * k, z: v.z * k }, true);
}

/** Fragile targets, scatter bumpers and super balls react to the impulses of the last step. */
export function spatialImpacts(world: World, entries: SpatialEntry[], items: Body[], colliders: Map<number, Body>) {
  const hits = new Map<string, number>();
  const props = entries.flatMap((entry) => {
    const { prop } = PARTS[entry.model.kind];
    const active = prop?.mode === 'fragile' || prop?.mode === 'scatter' || (prop?.mode === 'ball' && prop.boost);
    return prop && active ? [{ entry, prop }] : [];
  });
  return () => {
    for (const { entry, prop } of props) {
      const { model, body } = entry;
      if (prop.mode === 'fragile' && hits.has(model.id)) continue;
      for (const { body: other, impulse } of touches(world, body, colliders)) {
        const count = (hits.get(model.id) ?? 0) + 1;
        if (prop.mode === 'fragile' && impulse >= prop.impulse) {
          hits.set(model.id, count);
          shatter(entry, items);
          break;
        }
        if (prop.mode === 'scatter' && other.isDynamic() && impulse > other.mass()) {
          hits.set(model.id, count);
          turn(body, other, scatterUnit(model.id, count) * prop.spread);
        }
        if (prop.mode === 'ball' && prop.boost && impulse > body.mass()) boost(body, prop.boost, prop.top ?? Infinity);
      }
    }
  };
}
