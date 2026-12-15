import { PARTS, type Part } from './machine.ts';
import { sensorFixture } from './machine-body-contract.ts';
import { collisionOverlap } from './machine-collision-overlap.ts';
import { transmissionType, validSpacing } from './machine-transmission-rules.ts';

/** A rigid selection may keep its internal contacts; only stationary bodies block it. */
export function planarBlocker(moving: readonly Part[], scene: readonly Part[]): Part | undefined {
  const ids = new Set(moving.map((part) => part.id));
  for (const part of moving) {
    if (sensorFixture(PARTS[part.kind])) continue;
    for (const other of scene) {
      if (ids.has(other.id) || sensorFixture(PARTS[other.kind])) continue;
      // Teeth and racks need their designed engagement before a link can be made.
      const transmission = transmissionType(part, other);
      if ((transmission === 'gear' || transmission === 'rack') && validSpacing(part, other)) continue;
      if (collisionOverlap(part, other)) return other;
    }
  }
  return undefined;
}
