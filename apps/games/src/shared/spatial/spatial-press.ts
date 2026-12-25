import type { World } from '@dimforge/rapier3d-deterministic-compat';
import type { Realm, Vec } from '../machine-realm.ts';
import type { Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { touches } from './spatial-touch.ts';

const speed = (v: Vec) => Math.hypot(v.x, v.y, v.z);

/**
 * A landing is a contact that wasn't there a step ago. The solver has stopped the body by the time
 * we look, so its speed one step earlier counts too.
 */
export function spatialPresses(
  world: World,
  entries: readonly SpatialEntry[],
  colliders: Map<number, Body>,
): Realm<SpatialEntry>['presses'] {
  return ({ body }, push) => {
    const before = new Map<number, number>();
    let resting = new Set<number>();
    return () => {
      const now = touches(world, body, colliders).filter(({ body: other }) => other.isDynamic());
      const landed = now.some(
        ({ body: other }) =>
          !resting.has(other.handle) && Math.max(speed(other.linvel()), before.get(other.handle) ?? 0) >= push,
      );
      resting = new Set(now.map(({ body: other }) => other.handle));
      for (const { body: other } of entries) if (other.isDynamic()) before.set(other.handle, speed(other.linvel()));
      return landed;
    };
  };
}
