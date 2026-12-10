import { LIMIT, PARTS, type Blueprint } from './machine.ts';
import { beltMotorIds } from './machine-transmission-rules.ts';
import type { PartSpec } from './machine-materials.ts';

export const RESOURCE_BUDGET_VERSION = 1;
// Preserve the existing 240-part/240-link envelope, including two
// auxiliary bodies/joints per part and at most one constraint per link.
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
  for (const part of design.parts) {
    const spec = PARTS[part.kind];
    auxiliary += auxiliaryBodyCount(spec);
    springJoints += Number(!!spec.compliant);
  }
  const connections = design.links.filter((link) => link.type !== 'wire' && link.type !== 'hose').length;
  return {
    schemaVersion: RESOURCE_BUDGET_VERSION,
    parts: design.parts.length,
    bodies: design.parts.length + auxiliary,
    constraints: auxiliary + springJoints + connections,
  };
}

export function physicsBudgetIssue(design: Blueprint): string | undefined {
  const usage = reservePhysicsResources(design);
  if (usage.bodies > MAX_PHYSICS_BODIES) return 'Too many physical bodies before running.';
  if (usage.constraints > MAX_PHYSICS_CONSTRAINTS) return 'Too many physical constraints before running.';
}
