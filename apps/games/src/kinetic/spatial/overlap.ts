import { solidsOverlap } from '../../shared/spatial/drawn-overlap.ts';
import { bounds, orientedBox, overlapSolid, type Solid } from './solid.ts';
import type { Vec3 } from './types.ts';

export type Space = { min: Vec3; max: Vec3 };
export type Refusal = { reason: 'part' | 'wall'; id: string } | { reason: 'bounds' };

/** A part resting on a ramp touches it; only an overlap deeper than this refuses the placement. */
export const TOUCH = 0.5;

/** Why a placement can't go ahead, or null when the candidate fits; walls win over parts in the message. */
export function refusal(candidate: Solid, others: Iterable<Solid>, space: Space): Refusal | null {
  const { min, max } = bounds(candidate);
  for (let i = 0; i < 3; i++) if (min[i] < space.min[i] || max[i] > space.max[i]) return { reason: 'bounds' };
  const box = orientedBox(candidate, TOUCH);
  let part: Refusal | null = null;
  for (const other of others) {
    if (other.id === candidate.id || !box.intersectsOBB(orientedBox(other))) continue;
    // The box is only the outline of a drawn chute, whose channel stays open.
    if ((candidate.mesh || other.mesh) && !solidsOverlap(overlapSolid(candidate), overlapSolid(other), TOUCH)) continue;
    // A nail goes into the part it holds.
    if (!other.wall && (candidate.nail || other.nail)) continue;
    if (other.wall) return { reason: 'wall', id: other.id };
    part ??= { reason: 'part', id: other.id };
  }
  return part;
}

/** Checks a moved group together: members don't block each other, everything else does. */
export function groupRefusal(group: readonly Solid[], others: readonly Solid[], space: Space) {
  const moving = new Set(group.map((solid) => solid.id));
  const still = others.filter((solid) => !moving.has(solid.id));
  for (const member of group) {
    const found = refusal(member, still, space);
    if (found) return { member: member.id, ...found };
  }
  return null;
}
