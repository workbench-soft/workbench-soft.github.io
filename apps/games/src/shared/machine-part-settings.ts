import type { Part } from './machine.ts';
import { instanceParameters, validInstanceParameter } from './machine-instance-parameters.ts';
export { MAX_DELAY_TICKS, DEFAULT_DELAY_TICKS } from './machine-instance-parameters.ts';

// Append only: these positions are persisted in receipt and checkpoint hashes.
const keys = [
  'delayTicks',
  'switchOn',
  'driveSpeed',
  'driveTorque',
  'springFrequency',
  'springDamping',
  'slideSpeed',
  'slideForce',
  'slideTravel',
  'winchSpeed',
  'winchForce',
  'winchMinimum',
  'clutchTorque',
] as const;

export function validPartSettings(part: Part): boolean {
  const parameters = instanceParameters(part.kind);
  for (const key of keys) {
    const value = part[key];
    if (value === undefined) continue;
    const parameter = parameters.find((item) => item.key === key);
    if (!parameter || !validInstanceParameter(parameter, value)) return false;
  }
  return true;
}

export function copyPart(part: Part): Part {
  const { id, kind, x, y, a } = part;
  const result: Part = { id, kind, x, y, a };
  for (const key of keys) {
    if (part[key] !== undefined) Object.assign(result, { [key]: part[key] });
  }
  return result;
}

// Preserve the original pose-only signature and the historical two-slot
// electrical suffix. Later parameters occupy fixed, append-only slots.
export function partSignature(part: Part) {
  const pose = [part.id, part.kind, part.x, part.y, part.a];
  const settings = keys.map((key) => part[key] ?? null);
  while (settings.length && settings.at(-1) === null) settings.pop();
  if (settings.length === 1) settings.push(null);
  return [...pose, ...settings];
}

export function hasMechanicalSettings(part: Part): boolean {
  return keys.slice(2).some((key) => part[key] !== undefined);
}
