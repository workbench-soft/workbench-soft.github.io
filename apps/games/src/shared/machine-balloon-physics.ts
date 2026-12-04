import { PARTS } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { balloonForce, validBuoyancy } from './machine-balloon-profile.ts';

export function balloonUpdater(entries: Entry[]): () => void {
  const balloons = entries.flatMap(({ model, body }) => {
    const profile = PARTS[model.kind].buoyancy;
    if (!profile) return [];
    if (!validBuoyancy(profile) || !body.isDynamic()) throw new Error('Invalid balloon buoyancy');
    return [{ body, profile }];
  });
  return () => {
    for (const { body, profile } of balloons) {
      const velocity = body.getLinearVelocity();
      body.applyForceToCenter(balloonForce(profile, velocity.x, velocity.y), true);
    }
  };
}
