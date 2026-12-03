import type { Part } from './machine.ts';
import { instanceParameters, validInstanceParameter } from './machine-instance-parameters.ts';
export { MAX_DELAY_TICKS, DEFAULT_DELAY_TICKS } from './machine-instance-parameters.ts';

export function validPartSettings(part: Part): boolean {
  const parameters = instanceParameters(part.kind);
  for (const key of ['delayTicks', 'switchOn', 'driveSpeed', 'driveTorque', 'springFrequency', 'springDamping'] as const) {
    const value = part[key];
    if (value === undefined) continue;
    const parameter = parameters.find((item) => item.key === key);
    if (!parameter || !validInstanceParameter(parameter, value)) return false;
  }
  return true;
}

export function copyPart(part: Part): Part {
  const { id, kind, x, y, a, delayTicks, switchOn, driveSpeed, driveTorque, springFrequency, springDamping } = part;
  return {
    id,
    kind,
    x,
    y,
    a,
    ...(delayTicks === undefined ? {} : { delayTicks }),
    ...(switchOn === undefined ? {} : { switchOn }),
    ...(driveSpeed === undefined ? {} : { driveSpeed }),
    ...(driveTorque === undefined ? {} : { driveTorque }),
    ...(springFrequency === undefined ? {} : { springFrequency }),
    ...(springDamping === undefined ? {} : { springDamping }),
  };
}

// Keep existing receipt fingerprints for all prior designs, including
// configurable electrical settings. New drive settings append one slot.
export function partSignature(part: Part) {
  const pose = [part.id, part.kind, part.x, part.y, part.a];
  if (part.springDamping !== undefined) {
    return [
      ...pose,
      part.delayTicks ?? null,
      part.switchOn ?? null,
      part.driveSpeed ?? null,
      part.driveTorque ?? null,
      part.springFrequency ?? null,
      part.springDamping,
    ];
  }
  if (part.springFrequency !== undefined) {
    return [
      ...pose,
      part.delayTicks ?? null,
      part.switchOn ?? null,
      part.driveSpeed ?? null,
      part.driveTorque ?? null,
      part.springFrequency,
    ];
  }
  if (part.driveTorque !== undefined) {
    return [...pose, part.delayTicks ?? null, part.switchOn ?? null, part.driveSpeed ?? null, part.driveTorque];
  }
  if (part.driveSpeed !== undefined) return [...pose, part.delayTicks ?? null, part.switchOn ?? null, part.driveSpeed];
  return part.delayTicks === undefined && part.switchOn === undefined
    ? pose
    : [...pose, part.delayTicks ?? null, part.switchOn ?? null];
}

export function hasMechanicalSettings(part: Part): boolean {
  return (
    part.driveSpeed !== undefined ||
    part.driveTorque !== undefined ||
    part.springFrequency !== undefined ||
    part.springDamping !== undefined
  );
}
