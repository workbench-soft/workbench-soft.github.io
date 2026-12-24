import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { markState } from '../machine-part-state.ts';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';

/** Parts in contact with a body after the last solver step. */
export function touchedParts(world: World, body: RigidBody, colliders: Map<number, Body>): Set<Body> {
  const touched = new Set<Body>();
  for (let i = 0; i < body.numColliders(); i++) {
    const own = body.collider(i);
    world.contactPairsWith(own, (other) => {
      const part = colliders.get(other.handle);
      if (!part || other.parent()?.handle === body.handle) return;
      world.contactPair(own, other, (manifold) => {
        if (manifold.numContacts() > 0) touched.add(part);
      });
    });
  }
  return touched;
}

/** While a glove or hammer moves, each part it touches is marked `hit` for goals. */
export function spatialStrikes(world: World, entries: SpatialEntry[], items: Body[], colliders: Map<number, Body>) {
  const strikers = entries.filter(({ model }) => PARTS[model.kind].strike);
  return () => {
    for (const { body } of strikers) {
      const v = body.linvel();
      const w = body.angvel();
      if (Math.hypot(v.x, v.y, v.z) < 0.5 && Math.hypot(w.x, w.y, w.z) < 0.5) continue;
      for (const part of touchedParts(world, body, colliders)) markState(items, part.id, 'hit');
    }
  };
}
