import { PARTS, type Part } from './machine.ts';
import { sensorFixture } from './machine-body-contract.ts';
import { collisionOverlap } from './machine-collision-overlap.ts';
import { joinedRampEnds } from './machine-ramp-joint.ts';
import { transmissionType, validSpacing } from './machine-transmission-rules.ts';

/** Nails become sensors in nailUpdater and intentionally occupy their pivoted part. */
export function nonSolidPlacement(part: Part): boolean {
  const spec = PARTS[part.kind];
  return !!spec.nail || sensorFixture(spec);
}

/** A rigid selection may keep its internal contacts; only stationary bodies block it. */
export function planarBlocker(moving: readonly Part[], scene: readonly Part[]): Part | undefined {
  const ids = new Set(moving.map((part) => part.id));
  for (const part of moving) {
    if (nonSolidPlacement(part)) continue;
    for (const other of scene) {
      if (ids.has(other.id) || nonSolidPlacement(other)) continue;
      // Teeth and racks need their designed engagement before a link can be made.
      const transmission = transmissionType(part, other);
      if ((transmission === 'gear' || transmission === 'rack') && validSpacing(part, other)) continue;
      if (collisionOverlap(part, other) && !joinedRampEnds(part, other)) return other;
    }
  }
  return undefined;
}
