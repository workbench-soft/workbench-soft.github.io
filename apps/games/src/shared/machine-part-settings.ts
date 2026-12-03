import type { Part } from './machine.ts';
import { instanceParameters, validInstanceParameter } from './machine-instance-parameters.ts';
export { MAX_DELAY_TICKS, DEFAULT_DELAY_TICKS } from './machine-instance-parameters.ts';

export function validPartSettings(part: Part): boolean {
  const parameters = instanceParameters(part.kind);
  for (const key of ['delayTicks', 'switchOn', 'driveSpeed'] as const) {
    const value = part[key];
    if (value === undefined) continue;
    const parameter = parameters.find((item) => item.key === key);
    if (!parameter || !validInstanceParameter(parameter, value)) return false;
  }
  return true;
}

export function copyPart({ id, kind, x, y, a, delayTicks, switchOn, driveSpeed }: Part): Part {
  return {
    id,
    kind,
    x,
    y,
    a,
    ...(delayTicks === undefined ? {} : { delayTicks }),
    ...(switchOn === undefined ? {} : { switchOn }),
    ...(driveSpeed === undefined ? {} : { driveSpeed }),
  };
}

// Keep existing receipt fingerprints for all prior designs, including
// configurable electrical settings. New drive settings append one slot.
export function partSignature(part: Part) {
  const pose = [part.id, part.kind, part.x, part.y, part.a];
  if (part.driveSpeed !== undefined) return [...pose, part.delayTicks ?? null, part.switchOn ?? null, part.driveSpeed];
  return part.delayTicks === undefined && part.switchOn === undefined
    ? pose
    : [...pose, part.delayTicks ?? null, part.switchOn ?? null];
}
