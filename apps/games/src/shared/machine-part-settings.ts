import type { Part } from './machine.ts';
import { instanceParameters, validInstanceParameter } from './machine-instance-parameters.ts';
import { PARTS } from './machine-catalog.ts';
import { copyPath, validPath } from './machine-drawn-path.ts';
import type { PartSpec } from './machine-materials.ts';
import { normalQuat } from './machine-space.ts';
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
  'size',
  'flip',
  'launchSpeed',
  'launchAngle',
] as const;
// Shape keys are form, not mechanics, so missions accept them.
const mechanical = keys.slice(2, keys.indexOf('size'));

export function validPartSettings(part: Part): boolean {
  const { drawn }: PartSpec = PARTS[part.kind];
  if (!validPath(drawn, part.path)) return false;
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
  if (part.z !== undefined) result.z = part.z;
  if (part.q !== undefined) result.q = normalQuat(part.q);
  if (part.path !== undefined) result.path = copyPath(part.path);
  return result;
}

// Preserve the original pose-only signature and the historical two-slot
// electrical suffix. Later parameters occupy fixed, append-only slots.
export function partSignature(part: Part) {
  const pose = [part.id, part.kind, part.x, part.y, part.a];
  const settings = keys.map((key) => part[key] ?? null);
  while (settings.length && settings.at(-1) === null) settings.pop();
  if (settings.length === 1) settings.push(null);
  // Settings hold scalars only, so a trailing object marks the spatial pose without shifting a slot.
  const path = part.path && { path: part.path };
  const flat = part.z === undefined && part.q === undefined && !path;
  const spatial = flat ? [] : [{ z: part.z ?? 0, q: part.q ?? null, ...path }];
  return [...pose, ...settings, ...spatial];
}

export function hasMechanicalSettings(part: Part): boolean {
  return mechanical.some((key) => part[key] !== undefined);
}
