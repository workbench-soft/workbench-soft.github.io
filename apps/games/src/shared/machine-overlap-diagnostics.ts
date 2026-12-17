import type { Blueprint } from './machine.ts';
import { nonSolidPlacement } from './machine-planar-placement.ts';
import { collisionOverlap } from './machine-collision-overlap.ts';
import { joinedRampEnds } from './machine-ramp-joint.ts';
import { isTransmission, transmissionType, validSpacing } from './machine-transmission-rules.ts';

export const OVERLAP_DIAGNOSTIC_VERSION = 1;
const pairKey = (a: string, b: string) => (a < b ? a + ':' + b : b + ':' + a);

export function overlappingParts(design: Blueprint): string[] {
  const parts = design.parts.filter((part) => !nonSolidPlacement(part));
  const byId = new Map(parts.map((part) => [part.id, part]));
  const intentional = new Set<string>();
  for (const link of design.links) {
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (a && b && isTransmission(link) && transmissionType(a, b) === link.type && validSpacing(a, b, design.space))
      intentional.add(pairKey(a.id, b.id));
  }
  const ids = new Set<string>();
  for (const [index, a] of parts.entries()) {
    for (let j = index + 1; j < parts.length; j++) {
      const b = parts[j];
      if (intentional.has(pairKey(a.id, b.id)) || joinedRampEnds(a, b) || !collisionOverlap(a, b)) continue;
      ids.add(a.id);
      ids.add(b.id);
    }
  }
  return parts.filter((part) => ids.has(part.id)).map((part) => part.id);
}
