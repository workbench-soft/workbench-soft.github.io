import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { markState } from '../machine-part-state.ts';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { touches } from './spatial-touch.ts';

/** While a glove or hammer moves, each part it touches is marked `hit` for goals. */
export function spatialStrikes(world: World, entries: SpatialEntry[], items: Body[], colliders: Map<number, Body>) {
  const strikers = entries.filter(({ model }) => PARTS[model.kind].strike);
  return () => {
    for (const { body } of strikers) {
      const v = body.linvel();
      const w = body.angvel();
      if (Math.hypot(v.x, v.y, v.z) < 0.5 && Math.hypot(w.x, w.y, w.z) < 0.5) continue;
      for (const { part } of touches(world, body, colliders)) if (part) markState(items, part.id, 'hit');
    }
  };
}
