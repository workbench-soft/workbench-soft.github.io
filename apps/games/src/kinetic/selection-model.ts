import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { mechanismContract } from '../shared/machine-catalog-contract.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';
import { locked } from '../shared/machine-levels.ts';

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

function movement(part: Part): string {
  const { kind } = part;
  const p = PARTS[kind];
  const field = fieldProfile(kind);
  if (field) {
    const range = field.range * 40 + ' px range';
    const strength = field.strength + (field.legacy ? ' m/s² max acceleration' : ' N max force');
    const mode =
      field.kind === 'magnet'
        ? 'Magnet · ' + field.materials?.map((material) => PARTS[material].name).join(', ')
        : 'Blower · ' + Math.round((Math.acos(field.cone) * 360) / Math.PI) + '° cone';
    return [mode, range, strength].join(' · ');
  }
  if (p.spring) return 'Spring (' + (part.springFrequency ?? p.spring.frequency) + ' Hz, damping ' + (part.springDamping ?? p.spring.damping) + ')';
  if (p.winch) return 'Winch (' + (part.winchSpeed ?? p.winch.speed) + ' px/s, ' + (part.winchForce ?? p.winch.force) + ' N maximum)';
  if (p.rack) return 'Rack · pinion-driven, 120 px travel';
  if (p.slide) return (p.slide.speed ? 'Powered slide' : 'Free slide') + ' (' + p.slide.travel + ' px travel)';
  if (p.pivotOffset !== undefined)
    return 'Offset pivot (' + Math.round(((p.pivotLimit ?? 1.25) * 180) / Math.PI) + '° limit)';
  if (p.clutch) return 'Clutch · high engages, low releases';
  if (p.transmission && p.drive !== undefined)
    return 'Drive (' + (part.driveSpeed ?? p.drive) + ' rad/s, ' + (part.driveTorque ?? p.driveTorque ?? 120) + ' N m maximum)';
  if (p.transmission || p.pivot) return 'Pivoting';
  if (p.motor !== undefined) return 'Motor-driven';
  if (p.signal === 'sensor') return 'Sensor';
  return p.fixed ? 'Fixed' : 'Dynamic';
}

export function selectionDetails(part: Part | undefined): SelectionDetails | null {
  if (!part) return null;
  const p = PARTS[part.kind];
  const contract = mechanismContract(part.kind);
  return {
    name: contract.displayName,
    locked: locked(part.id),
    size: p.w + ' × ' + p.h + ' px',
    movement: movement(part),
    friction: contract.material.friction,
    restitution: contract.material.restitution,
  };
}
