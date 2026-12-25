import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import type { Body } from '../machine.ts';

/** One body in contact after the last solver step. Walls have no part. */
export type Touch = { body: RigidBody; part?: Body; impulse: number; points: number };

/** What a body touches, with the normal impulse of the last step in N s. */
export function touches(world: World, body: RigidBody, colliders: Map<number, Body>): Touch[] {
  const found = new Map<number, Touch>();
  for (let i = 0; i < body.numColliders(); i++) {
    const own = body.collider(i);
    world.contactPairsWith(own, (other) => {
      const parent = other.parent();
      if (!parent || parent.handle === body.handle) return;
      world.contactPair(own, other, (manifold) => {
        if (!manifold.numContacts()) return;
        const touch = found.get(parent.handle) ?? {
          body: parent,
          part: colliders.get(other.handle),
          impulse: 0,
          points: 0,
        };
        touch.points += manifold.numContacts();
        for (let c = 0; c < manifold.numContacts(); c++) touch.impulse += manifold.contactImpulse(c);
        found.set(parent.handle, touch);
      });
    });
  }
  return [...found.values()];
}
