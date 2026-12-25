import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { PARTS, STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { subtract } from './spatial-pose.ts';
import { touches } from './spatial-touch.ts';

/** Pulls whatever runs on top of a drum back over its middle, so its wheels turn the drum by friction. */
export function spatialTreadmills(world: World, entries: SpatialEntry[], colliders: Map<number, Body>): () => void {
  const drums = entries.flatMap(({ model, body }) => {
    const { runner } = PARTS[model.kind];
    return runner?.mode === 'treadmill' ? [{ body, grip: runner.grip }] : [];
  });
  if (!drums.length) return () => {};
  return () => {
    for (const { body, grip } of drums) {
      const centre = body.translation();
      for (const { body: other } of touches(world, body, colliders)) {
        const d = subtract(other.worldCom(), centre);
        if (!other.isDynamic() || -d.y < 0.6 * Math.hypot(d.x, d.y, d.z)) continue;
        const v = other.linvel();
        const k = -grip * other.mass() * STEP;
        other.applyImpulse({ x: k * (d.x + 0.3 * v.x), y: 0, z: k * (d.z + 0.3 * v.z) }, true);
      }
    }
  };
}
