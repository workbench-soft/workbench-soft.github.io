import type { Part } from './machine.ts';

/** `planar` is the Planck sheet every mission used before W16; `spatial` is the Rapier 3D room. */
export type Space = 'planar' | 'spatial';
/** Unit quaternion `[x, y, z, w]`. */
export type Quat = [number, number, number, number];

export const DEFAULT_SPACE: Space = 'planar';
/** Depth bound for `z`, in the same units as `x` and `y`. */
export const SPATIAL_DEPTH = 2048;
/** Socket query `space=<n>`. Raise it when a room client must read a newer spatial design. */
export const SPACE_PROTOCOL = 2;
/** Close code for a client that is too old to open a spatial room. */
export const SPACE_UPGRADE_CLOSE = 4426;

// Stored values may drift from unit length; copies normalize them.
const MIN_NORM = 0.5;
const MAX_NORM = 2;

export function isSpace(value: unknown): value is Space {
  return value === 'planar' || value === 'spatial';
}

export function spaceOf(holder: { space?: Space } | undefined): Space {
  return holder?.space ?? DEFAULT_SPACE;
}

/** Planar stays implicit, so planar records, hashes and replays keep their exact bytes. */
export function spaceFields(space: Space | undefined): { space?: 'spatial' } {
  return space === 'spatial' ? { space } : {};
}

export function isQuat(value: unknown): value is Quat {
  if (!Array.isArray(value) || value.length !== 4 || !value.every((n) => Number.isFinite(n))) return false;
  const norm = Math.hypot(...(value as number[]));
  return norm >= MIN_NORM && norm <= MAX_NORM;
}

export function normalQuat(q: Quat): Quat {
  const norm = Math.hypot(...q);
  return [q[0] / norm, q[1] / norm, q[2] / norm, q[3] / norm];
}

/** The planar angle `a` as a turn around the Z axis. */
export function quatFromAngle(a: number): Quat {
  return [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
}

/** Shape check for one part. `partsFitSpace` checks that the fields match the world. */
export function validSpatialPose(part: Part): boolean {
  return (
    (part.z === undefined || (Number.isFinite(part.z) && Math.abs(part.z) <= SPATIAL_DEPTH)) &&
    (part.q === undefined || isQuat(part.q))
  );
}

export function partsFitSpace(parts: readonly Part[], space: Space): boolean {
  return (
    space === 'spatial' ||
    parts.every((part) => part.z === undefined && part.q === undefined && part.path === undefined)
  );
}

/** True when a room client sent a `space` protocol that reads this world. */
export function readsSpace(query: string | null, space: Space): boolean {
  return space === 'planar' || Number(query ?? 0) >= SPACE_PROTOCOL;
}

/** Distance between two part centres in px, through the depth of a spatial world. */
export const partDistance = (a: Part, b: Part) => Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));
