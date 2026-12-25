import { collisionProxy } from '../machine-body-contract.ts';
import type { PartSpec } from '../machine-materials.ts';
import { isTransmission, transmissionType, validSpacing } from '../machine-transmission-rules.ts';
import type { Blueprint } from '../machine.ts';

/** Depth of a flat part in the W08 model; a sphere is as deep as it is wide. */
export const SLAB_DEPTH = 15;
export type SpatialShape = 'ball' | 'cylinder' | 'box' | 'compound';
export type SpatialIssue = { link: string; reason: 'link' };

export function spatialShape(spec: PartSpec): SpatialShape {
  if (spec.sphere) return 'ball';
  const proxy = collisionProxy(spec);
  if (proxy.shape === 'circle') return 'cylinder';
  return proxy.shape;
}

export const spatialDepth = (spec: PartSpec) => (spec.mesh ? 2 * spec.mesh.half[2] : spec.sphere ? spec.w : SLAB_DEPTH);

/** The first drive of a design whose parts don't mesh in depth. Every part kind has spatial physics. */
export function spatialDesignIssue(design: Blueprint): SpatialIssue | undefined {
  const parts = new Map(design.parts.map((part) => [part.id, part]));
  const link = design.links.find((item) => {
    if (!isTransmission(item)) return false;
    const a = parts.get(item.from);
    const b = parts.get(item.to);
    return !a || !b || transmissionType(a, b) !== item.type || !validSpacing(a, b, 'spatial');
  });
  return link && { link: link.id, reason: 'link' };
}
