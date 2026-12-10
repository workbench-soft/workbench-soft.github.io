import { PARTS } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { balloonForce, validBuoyancy } from './machine-balloon-profile.ts';

// Buoyancy and drag both scale with the mission's air density (G12).
export function balloonUpdater(entries: Entry[], airDensity = 1): () => void {
  const balloons = entries.flatMap(({ model, body }) => {
    const profile = PARTS[model.kind].buoyancy;
    if (!profile) return [];
    if (!validBuoyancy(profile) || !body.isDynamic()) throw new Error('Invalid balloon buoyancy');
    return [{ body, profile }];
  });
  return () => {
    for (const { body, profile } of balloons) {
      const velocity = body.getLinearVelocity();
      const force = balloonForce(profile, velocity.x, velocity.y);
      body.applyForceToCenter(airDensity === 1 ? force : { x: force.x * airDensity, y: force.y * airDensity }, true);
    }
  };
}
