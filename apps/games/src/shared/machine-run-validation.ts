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
import RUN_ISSUE from '../kinetic/i18n/text/run-issue/en.ts';

// Validate the authored/edited blueprint, not moving bodies. Invalid drafts stay editable.
export function mechanicalRunIssue(design: Blueprint, level: number): string | undefined {
  const resourceIssue = physicsBudgetIssue(design);
  if (resourceIssue) return resourceIssue;
  const terrainIssue = terrainRunIssue(design, level);
  if (terrainIssue) return terrainIssue;
  const pneumaticIssue = pneumaticRunIssue(design, hoseBudget(level));
  if (pneumaticIssue) return pneumaticIssue;
  if (level !== -1 && design.parts.some((part) => part.driveSpeed !== undefined)) return RUN_ISSUE.customDriveSpeed;
  if (level !== -1 && design.parts.some((part) => part.driveTorque !== undefined)) return RUN_ISSUE.customDriveTorque;
  if (level !== -1 && design.parts.some((part) => part.clutchTorque !== undefined)) return RUN_ISSUE.customClutchTorque;
  if (level !== -1 && design.parts.some((part) => part.springFrequency !== undefined))
    return RUN_ISSUE.customSpringFrequency;
  if (level !== -1 && design.parts.some((part) => part.springDamping !== undefined))
    return RUN_ISSUE.customSpringDamping;
  const customSlide = design.parts.some(
    (p) => p.slideSpeed !== undefined || p.slideForce !== undefined || p.slideTravel !== undefined,
  );
  if (level !== -1 && customSlide) return RUN_ISSUE.customLinear;
  const customWinch = design.parts.some(
    (p) => p.winchSpeed !== undefined || p.winchForce !== undefined || p.winchMinimum !== undefined,
  );
  if (level !== -1 && customWinch) return RUN_ISSUE.customWinch;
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
      if (!a || !b || transmissionType(a, b) !== link.type || !validSpacing(a, b, design.space))
        return RUN_ISSUE.repairTransmission;
      if (link.type === 'rack' && rackOccupied(a, b, drives)) return RUN_ISSUE.onePinion;
      if (closesTransmissionCycle(link.from, link.to, drives)) return RUN_ISSUE.cyclicTransmission;
      drives.push(link);
    } else if (link.type === 'rope') {
      ropes++;
      const endpoints = a && b && ropeEndpoints(a, b);
      if (!a || !b || !endpoints || !validRopePose(a, b, link.length)) return RUN_ISSUE.repairRope;
      if (anchors.has(endpoints[0].id)) return RUN_ISSUE.oneRopePerAnchor;
      if (hoistLoads.has(endpoints[1].id)) return RUN_ISSUE.hoistSharedAnchor;
      anchors.add(endpoints[0].id);
    }
  }
  if (drives.length > transmissionBudget(level)) return RUN_ISSUE.excessDrives;
  if (ropes > ropeBudget(level)) return RUN_ISSUE.excessRopes;
  if (hasInvalidHoist(design.parts, design.links)) return RUN_ISSUE.hoistPorts;
}
