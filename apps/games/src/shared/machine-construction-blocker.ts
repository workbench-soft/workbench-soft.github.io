import type { Blueprint, Part } from './machine.ts';
import { planarBlocker } from './machine-planar-placement.ts';
import { partsOverlap } from './machine-terrain-spatial.ts';

/** Find the stationary body that would block the candidate (or a rigid selection). */
export function constructionBlocker(
  design: Pick<Blueprint, 'space' | 'parts'>,
  moving: readonly Part[],
): Part | undefined {
  if (design.space !== 'spatial') return planarBlocker(moving, design.parts);
  const ids = new Set(moving.map((part) => part.id));
  const still = design.parts.filter((part) => !ids.has(part.id));
  for (const part of moving) {
    const hit = still.find((other) => partsOverlap(part, other));
    if (hit) return hit;
  }
}
