import { pivotDescription } from './pivot-description.ts';
import { PARTS, type Link, type Part } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { winchMovement } from './winch-inspector.ts';
import { mechanismContract } from '../shared/machine-catalog-contract.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';
import { locked } from '../shared/machine-levels.ts';
import { pneumaticDescription } from './pneumatic-inspector.ts';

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
    label: i + 1 + '. ' + PARTS[part.kind].name + (locked(part.id) ? ' (locked)' : ''),
  }));
}

function movement(part: Part, links: readonly Link[]): string {
  const { kind } = part;
  const p: PartSpec = PARTS[kind];
  const pneumatic = pneumaticDescription(part);
  if (pneumatic) return pneumatic;
  const field = fieldProfile(kind);
  if (field) {
    const range = field.range * 40 + ' px range';
    const strength = field.strength + (field.legacy ? ' m/s² max acceleration' : ' N max force');
    const mode =
      field.kind === 'magnet'
        ? (field.polarity === 'repel' ? 'Repelling magnet · ' : 'Magnet · ') +
          field.materials?.map((material) => PARTS[material].name).join(', ')
        : 'Blower · ' + Math.round((Math.acos(field.cone) * 360) / Math.PI) + '° cone';
    return [mode, range, strength].join(' · ');
  }
  if (p.buoyancy) {
    return `Buoyant · ${p.buoyancy.lift} N lift · ${p.buoyancy.drag} N/(m/s) drag · ${p.buoyancy.maxForce} N force limit`;
  }
  if (p.spring) {
    const frequency = part.springFrequency ?? p.spring.frequency;
    const damping = part.springDamping ?? p.spring.damping;
    return `Spring (${frequency} Hz, damping ${damping})`;
  }
  const winch = winchMovement(part, links);
  if (winch) return winch;
  if (p.weldMount)
    return p.slide ? 'Rigid lift · ' + (part.slideTravel ?? p.slide.travel) + ' px travel' : 'Rigid mounting bracket';
  if (p.rack) return 'Rack · pinion-driven, 120 px travel';
  if (p.slide) {
    const travel = part.slideTravel ?? p.slide.travel;
    const motion = p.reciprocating ? 'Cycling slide' : p.slide.speed ? 'Powered slide' : 'Free slide';
    return motion + ` (${travel} px travel)`;
  }
  if (p.catapult) return `Spring catapult · ${p.catapult.torque} N m · held until HIGH release · rearm on Reset`;
  if (p.releaseLatch) return 'Gravity latch · held until HIGH release · rearm on Reset';
  const pivot = pivotDescription(p);
  if (pivot) return pivot;
  if (p.clutchTorque !== undefined)
    return (
      'Friction clutch · ' +
      (part.clutchTorque ?? p.clutchTorque) +
      ' N m per belt at clutch shaft · HIGH engages, LOW releases'
    );
  if (p.clutch) return 'Clutch · high engages, low releases';
  if (p.transmission && p.drive !== undefined) {
    const speed = part.driveSpeed ?? p.drive;
    const torque = part.driveTorque ?? p.driveTorque ?? 120;
    return `Drive (${speed} rad/s, ${torque} N m maximum)`;
  }
  if (p.transmission || p.pivot) return 'Pivoting';
  if (p.motor !== undefined) return 'Motor-driven';
  if (p.signal === 'sensor') return 'Sensor';
  if (p.signal === 'button') return 'Pulse button · 6 ticks (0.1 s) · automatic release';
  if (p.compliant) return 'Spring plate · ' + p.compliant.travel + ' px travel · ' + p.compliant.frequency + ' Hz';
  if (p.oneWay) return 'One-way support · cargo passes through the unmarked side';
  if (p.massOffsetX !== undefined)
    return 'Dynamic · centre of mass ' + Math.abs(p.massOffsetX) + ' px ' + (p.massOffsetX < 0 ? 'left' : 'right');
  return p.fixed ? 'Fixed' : 'Dynamic';
}

export function selectionDetails(part: Part | undefined, links: readonly Link[] = []): SelectionDetails | null {
  if (!part) return null;
  const p = PARTS[part.kind];
  const contract = mechanismContract(part.kind);
  return {
    name: contract.displayName,
    locked: locked(part.id),
    size: p.w + ' × ' + p.h + ' px',
    movement: movement(part, links),
    friction: contract.material.friction,
    restitution: contract.material.restitution,
  };
}
