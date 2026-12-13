import { LIMIT, PARTS, type Blueprint } from './machine.ts';
import { isHoistType } from './machine-hoist-rules.ts';
import { beltMotorIds } from './machine-transmission-rules.ts';
import type { PartSpec } from './machine-materials.ts';
import RUN_ISSUE from '../kinetic/i18n/text/run-issue/en.ts';

export const RESOURCE_BUDGET_VERSION = 1;
// Keep the 240-part/240-link envelope and reserve auxiliary constraints
// explicitly for mechanisms that consume more than one per link.
export const MAX_PHYSICS_BODIES = LIMIT * 3;
export const MAX_PHYSICS_CONSTRAINTS = LIMIT * 3;

export function auxiliaryBodyCount(spec: PartSpec): number {
  if (spec.toy && spec.toy.mode !== 'jump') return 2;
  if (spec.transmission || spec.compliant) return 1;
  return Number(!!spec.slide) + Number(!!spec.pivot);
}

// A conservative reservation includes inactive clutches and both hoist
// links; electrical wires have no native constraint.
export function reservePhysicsResources(design: Blueprint) {
  let auxiliary = beltMotorIds(design.parts, design.links).size;
  let springJoints = 0;
  const cappedHoists = new Set<string>();
  for (const part of design.parts) {
    const spec = PARTS[part.kind];
    auxiliary += auxiliaryBodyCount(spec);
    springJoints += Number(!!spec.compliant);
    if ((spec.hoistRatio ?? 1) > 1) cappedHoists.add(part.id);
  }
  let connections = 0;
  const hoistSides = new Map<string, Set<string>>();
  for (const link of design.links) {
    if (link.type === 'wire' || link.type === 'hose') continue;
    connections++;
    if (!isHoistType(link.type) || !cappedHoists.has(link.from)) continue;
    const sides = hoistSides.get(link.from) ?? new Set<string>();
    sides.add(link.type);
    hoistSides.set(link.from, sides);
  }
  // An occupied pair uses one pulley and two caps. The two links above
  // already reserve two of the three constraints.
  for (const sides of hoistSides.values()) if (sides.size === 2) connections++;
  return {
    schemaVersion: RESOURCE_BUDGET_VERSION,
    parts: design.parts.length,
    bodies: design.parts.length + auxiliary,
    constraints: auxiliary + springJoints + connections,
  };
}

export function physicsBudgetIssue(design: Blueprint): string | undefined {
  const usage = reservePhysicsResources(design);
  if (usage.bodies > MAX_PHYSICS_BODIES) return RUN_ISSUE.tooManyBodies;
  if (usage.constraints > MAX_PHYSICS_CONSTRAINTS) return RUN_ISSUE.tooManyConstraints;
}
