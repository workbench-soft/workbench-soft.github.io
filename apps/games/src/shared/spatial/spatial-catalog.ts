import { hasHoistPorts } from '../machine-cable-ports.ts';
import { collisionProxy } from '../machine-body-contract.ts';
import type { PartSpec } from '../machine-materials.ts';
import { transmissionType, validSpacing } from '../machine-transmission-rules.ts';
import { PLANNED, type PlannedReason } from './spatial-planned.ts';
import { PARTS, type Blueprint, type Kind, type Link } from '../machine.ts';

/** Depth of a flat part in the W08 model; a sphere is as deep as it is wide. */
export const SLAB_DEPTH = 15;
export type SpatialShape = 'ball' | 'cylinder' | 'box' | 'compound';
export type SpatialSupport = { state: 'ready' } | { state: 'planned'; reason: PlannedReason };
export type SpatialIssue = { part: string; reason: PlannedReason } | { link: string; reason: 'link' };

/** Physical joints and the shared signal graph. */
const READY_LINKS = new Set<Link['type']>([undefined, 'weld', 'rope', 'wire', 'gear', 'belt']);

// Motors and mixers are plain rotors, and a treadmill only matters under a running toy.
const activeDevice = ({ runner, appliance }: PartSpec) =>
  runner?.mode === 'treadmill' || (!!appliance && appliance.mode !== 'motor' && appliance.mode !== 'mixer');

export function spatialSupport(kind: Kind): SpatialSupport {
  const spec = PARTS[kind];
  const planned = PLANNED.find(([key]) => spec[key] !== undefined && spec[key] !== false);
  if (planned) return { state: 'planned', reason: planned[1] };
  // Its loads hang on hoist links, which only the planar world has.
  if (hasHoistPorts(kind)) return { state: 'planned', reason: 'winch' };
  return activeDevice(spec) ? { state: 'planned', reason: 'device' } : { state: 'ready' };
}

export function spatialShape(spec: PartSpec): SpatialShape {
  if (spec.sphere) return 'ball';
  const proxy = collisionProxy(spec);
  if (proxy.shape === 'circle') return 'cylinder';
  return proxy.shape;
}

export const spatialDepth = (spec: PartSpec) => (spec.mesh ? 2 * spec.mesh.half[2] : spec.sphere ? spec.w : SLAB_DEPTH);

/** The first part or link of a design that the spatial world can't simulate yet, in ID order. */
export function spatialDesignIssue(design: Blueprint): SpatialIssue | undefined {
  for (const part of design.parts.toSorted((a, b) => (a.id < b.id ? -1 : 1))) {
    const support = spatialSupport(part.kind);
    if (support.state === 'planned') return { part: part.id, reason: support.reason };
  }
  const parts = new Map(design.parts.map((part) => [part.id, part]));
  const link = design.links.find((item) => {
    if (!READY_LINKS.has(item.type)) return true;
    if (item.type !== 'gear' && item.type !== 'belt') return false;
    const a = parts.get(item.from);
    const b = parts.get(item.to);
    return !a || !b || transmissionType(a, b) !== item.type || !validSpacing(a, b, 'spatial');
  });
  return link && { link: link.id, reason: 'link' };
}
