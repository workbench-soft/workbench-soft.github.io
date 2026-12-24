import { pivotDescription } from './pivot-description.ts';
import { latchSummary } from './part-name.ts';
import { PARTS, type Link, type Part } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { winchMovement } from './winch-inspector.ts';
import { mechanismContract } from '../shared/machine-catalog-contract.ts';
import { fieldDescription } from './field-description.ts';
import { locked } from '../shared/machine-levels.ts';
import { pneumaticDescription } from './pneumatic-inspector.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { partName } from './part-name.ts';
import { fill } from './i18n/define.ts';
import { partMotionCopy } from './part-motion-copy.ts';

export type SelectionOption = { id: string; label: string };
export type SelectionDetails = {
  name: string;
  locked: boolean;
  size: string;
  movement: string;
  friction: number;
  restitution: number;
};

export function selectionOptions(parts: Part[]): SelectionOption[] {
  return parts.map((part, i) => ({
    id: part.id,
    label:
      i +
      1 +
      '. ' +
      (locked(part.id) ? fill(partMotionCopy().locked, { name: partName(part.kind) }) : partName(part.kind)),
  }));
}

function movement(part: Part, links: readonly Link[]): string {
  const { kind } = part;
  const p: PartSpec = PARTS[kind];
  const t = partMotionCopy();
  const pneumatic = pneumaticDescription(part);
  if (pneumatic) return pneumatic;
  const field = fieldDescription(kind);
  if (field) return field;
  if (p.buoyancy) {
    return fill(t.buoyant, { lift: p.buoyancy.lift, drag: p.buoyancy.drag, max: p.buoyancy.maxForce });
  }
  if (p.spring) {
    const frequency = part.springFrequency ?? p.spring.frequency;
    const damping = part.springDamping ?? p.spring.damping;
    return fill(t.spring, { frequency, damping });
  }
  const winch = winchMovement(part, links);
  if (winch) return winch;
  if (p.weldMount) return p.slide ? fill(t.rigidLift, { travel: part.slideTravel ?? p.slide.travel }) : t.bracket;
  if (p.rack) return t.rack;
  if (p.slide) {
    const travel = part.slideTravel ?? p.slide.travel;
    const motion = p.reciprocating ? t.cycling : p.slide.speed ? t.powered : t.free;
    return fill(t.slide, { motion, travel });
  }
  if (p.releaseLatch) return latchSummary(part.kind);
  const pivot = pivotDescription(p);
  if (pivot) return pivot;
  if (p.clutchTorque !== undefined) return fill(t.frictionClutch, { torque: part.clutchTorque ?? p.clutchTorque });
  if (p.clutch) return t.clutch;
  if (p.transmission && p.drive !== undefined) {
    const speed = part.driveSpeed ?? p.drive;
    const torque = part.driveTorque ?? p.driveTorque ?? 120;
    return fill(t.drive, { speed, torque });
  }
  if (p.transmission || p.pivot) return t.pivoting;
  if (p.motor !== undefined) return t.motor;
  if (p.signal === 'sensor') return t.sensor;
  if (p.signal === 'button') return t.button;
  if (p.compliant) return fill(t.springPlate, { travel: p.compliant.travel, frequency: p.compliant.frequency });
  if (p.oneWay) return t.oneWay;
  if (p.massOffsetX !== undefined)
    return fill(p.massOffsetX < 0 ? t.massLeft : t.massRight, { offset: Math.abs(p.massOffsetX) });
  return p.fixed ? t.fixed : t.dynamic;
}

export function selectionDetails(part: Part | undefined, links: readonly Link[] = []): SelectionDetails | null {
  if (!part) return null;
  const p = shapedSpec(part);
  const contract = mechanismContract(part.kind);
  return {
    name: partName(part.kind),
    locked: locked(part.id),
    size: fill(partMotionCopy().size, { w: Math.round(p.w), h: Math.round(p.h) }),
    movement: movement(part, links),
    friction: contract.material.friction,
    restitution: contract.material.restitution,
  };
}
