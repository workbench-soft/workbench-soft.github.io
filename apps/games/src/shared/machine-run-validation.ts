import type { Blueprint, Link } from './machine.ts';
import { weldRunIssue } from './machine-weld-rules.ts';
import { physicsBudgetIssue } from './machine-resource-budget.ts';
import { rackOccupied } from './machine-rack-rules.ts';
import { circuitRunIssue } from './machine-circuit-validation.ts';
import { springRunIssue } from './machine-spring-rules.ts';
import { hoseBudget, ropeBudget, springBudget, transmissionBudget, weldBudget } from './machine-inventory.ts';
import { pneumaticRunIssue } from './machine-pneumatic-rules.ts';
import { terrainRunIssue } from './machine-terrain-run.ts';
import { hasInvalidHoist, isHoistType } from './machine-hoist-rules.ts';
import { ropeEndpoints, validRopePose } from './machine-rope-rules.ts';
import {
  closesTransmissionCycle,
  isTransmission,
  transmissionType,
  validSpacing,
} from './machine-transmission-rules.ts';

// Validate the authored/edited blueprint, not moving bodies. Invalid drafts stay editable.
export function mechanicalRunIssue(design: Blueprint, level: number): string | undefined {
  const resourceIssue = physicsBudgetIssue(design);
  if (resourceIssue) return resourceIssue;
  const terrainIssue = terrainRunIssue(design, level);
  if (terrainIssue) return terrainIssue;
  const pneumaticIssue = pneumaticRunIssue(design, hoseBudget(level));
  if (pneumaticIssue) return pneumaticIssue;
  if (level !== -1 && design.parts.some((part) => part.driveSpeed !== undefined))
    return 'Custom drive speeds are available only in the sandbox.';
  if (level !== -1 && design.parts.some((part) => part.driveTorque !== undefined))
    return 'Custom drive torque is available only in the sandbox.';
  if (level !== -1 && design.parts.some((part) => part.clutchTorque !== undefined))
    return 'Custom clutch torque is available only in the sandbox.';
  if (level !== -1 && design.parts.some((part) => part.springFrequency !== undefined))
    return 'Custom spring frequency is available only in the sandbox.';
  if (level !== -1 && design.parts.some((part) => part.springDamping !== undefined))
    return 'Custom spring damping is available only in the sandbox.';
  const customSlide = design.parts.some(
    (p) => p.slideSpeed !== undefined || p.slideForce !== undefined || p.slideTravel !== undefined,
  );
  if (level !== -1 && customSlide) return 'Custom linear settings are available only in the sandbox.';
  const customWinch = design.parts.some(
    (p) => p.winchSpeed !== undefined || p.winchForce !== undefined || p.winchMinimum !== undefined,
  );
  if (level !== -1 && customWinch) return 'Custom winch settings are available only in the sandbox.';
  const circuitIssue = circuitRunIssue(design, level);
  if (circuitIssue) return circuitIssue;
  const weldIssue = weldRunIssue(design, weldBudget(level));
  if (weldIssue) return weldIssue;
  const springIssue = springRunIssue(design, springBudget(level));
  if (springIssue) return springIssue;
  const parts = new Map(design.parts.map((p) => [p.id, p]));
  const drives: Link[] = [];
  const anchors = new Set<string>();
  const hoistLoads = new Set(design.links.filter((l) => isHoistType(l.type)).map((l) => l.to));
  let ropes = 0;
  for (const link of design.links) {
    if (isHoistType(link.type)) {
      ropes++;
      continue;
    }
    const a = parts.get(link.from);
    const b = parts.get(link.to);
    if (isTransmission(link)) {
      if (!a || !b || transmissionType(a, b) !== link.type || !validSpacing(a, b))
        return 'Repair the gear or belt spacing and compatible rotor types before running.';
      if (link.type === 'rack' && rackOccupied(a, b, drives)) return 'Use only one pinion per rack before running.';
      if (closesTransmissionCycle(link.from, link.to, drives))
        return 'Remove the redundant or cyclic gear/belt connection before running.';
      drives.push(link);
    } else if (link.type === 'rope') {
      ropes++;
      const endpoints = a && b && ropeEndpoints(a, b);
      if (!a || !b || !endpoints || !validRopePose(a, b, link.length))
        return 'Repair the stretched rope or incompatible rope endpoints before running.';
      if (anchors.has(endpoints[0].id)) return 'Use only one rope per anchor before running.';
      if (hoistLoads.has(endpoints[1].id)) return 'A hoist load cannot share a rope anchor connection.';
      anchors.add(endpoints[0].id);
    }
  }
  if (drives.length > transmissionBudget(level)) return 'Remove excess drive connections before running.';
  if (ropes > ropeBudget(level)) return 'Remove excess rope connections before running.';
  if (hasInvalidHoist(design.parts, design.links))
    return 'Complete both hoist ports with distinct loads at their connected lengths before running.';
}
