import type { Entry } from './machine-physics-bodies.ts';

/**
 * Air drag on every body follows the mission's air density (G12). The
 * default density keeps each body's damping exactly as built, so missions
 * without conditions replay bit for bit.
 */
export function applyAirDensity(entries: readonly Entry[], airDensity: number) {
  if (airDensity === 1) return;
  for (const { body } of entries) {
    if (body.isStatic()) continue;
    body.setLinearDamping(body.getLinearDamping() * airDensity);
  }
}
