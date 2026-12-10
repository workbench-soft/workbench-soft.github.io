import { copyPart } from './machine-part-settings.ts';
import { normalQuat, quatFromAngle } from './machine-space.ts';
import type { Blueprint, Part } from './machine.ts';

/** A planar part placed in the spatial world: depth 0, turned around Z by its old angle. */
export function spatialPart(part: Part): Part {
  return { ...copyPart(part), z: part.z ?? 0, q: part.q ? normalQuat(part.q) : quatFromAngle(part.a) };
}

/**
 * Moves a planar design into the spatial world. The planar original stays as it is;
 * a mission that moves to `spatial` gets a new revision ID, as section 14 says.
 */
export function toSpatial(design: Blueprint): Blueprint {
  if (design.space === 'spatial') return design;
  return { ...design, parts: design.parts.map(spatialPart), space: 'spatial' };
}
