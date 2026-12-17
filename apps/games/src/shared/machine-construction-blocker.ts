import type { Blueprint, Part } from './machine.ts';
import { planarBlocker } from './machine-planar-placement.ts';
import { partBox } from './machine-terrain-spatial.ts';
import { boxesOverlap } from './spatial/oriented-overlap.ts';

/** Find the stationary body that would block the candidate (or a rigid selection). */
export function constructionBlocker(
  design: Pick<Blueprint, 'space' | 'parts'>,
  moving: readonly Part[],
): Part | undefined {
  if (design.space !== 'spatial') return planarBlocker(moving, design.parts);
  const ids = new Set(moving.map((part) => part.id));
  const still = design.parts.filter((part) => !ids.has(part.id)).map((part) => ({ part, box: partBox(part) }));
  for (const part of moving) {
    const box = partBox(part);
    const hit = still.find((other) => boxesOverlap(box, other.box, 0.5));
    if (hit) return hit.part;
  }
}
