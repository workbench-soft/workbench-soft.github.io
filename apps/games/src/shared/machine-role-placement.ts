import type { Part } from './machine.ts';

export type RoleZone = Readonly<{
  x: number;
  y: number;
  radius: number;
}>;

const starts = new WeakMap<Part[], readonly Part[]>();

// Preserve initial placements independently of moving simulation bodies.
export function rememberRolePlacements(items: Part[], design: readonly Part[]) {
  const initial = design.map((part) => ({ ...part }));
  starts.set(items, initial);
}

export function rolePlacements(items: readonly Part[]): readonly Part[] | undefined {
  const initial = starts.get(items as Part[]);
  if (initial) return initial;
  return items.some((part) => 'vx' in part) ? undefined : items;
}

export function validRoleZone(zone: unknown, world: number): zone is RoleZone {
  if (!zone || typeof zone !== 'object') return false;
  const { x, y, radius } = zone as RoleZone;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius)) return false;
  if (radius <= 0 || radius > world) return false;
  return Math.abs(x) + radius <= world && Math.abs(y) + radius <= world;
}

export function zonesOverlap(a: RoleZone, b: RoleZone): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) <= a.radius + b.radius;
}

export function inRoleZone(part: Part, zone: RoleZone): boolean {
  return Math.hypot(part.x - zone.x, part.y - zone.y) <= zone.radius;
}
