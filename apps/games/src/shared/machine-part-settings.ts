import type { Part } from './machine.ts';

import { instanceParameters, validInstanceParameter } from './machine-instance-parameters.ts';
export { MAX_DELAY_TICKS, DEFAULT_DELAY_TICKS } from './machine-instance-parameters.ts';

// Optional additive fields keep unconfigured legacy blueprints readable.
export function validPartSettings(part: Part): boolean {
  const parameters = instanceParameters(part.kind);
  for (const key of ['delayTicks', 'switchOn'] as const) {
    const value = part[key];
    if (value === undefined) continue;
    const parameter = parameters.find((item) => item.key === key);
    if (!parameter || !validInstanceParameter(parameter, value)) return false;
  }
  return true;
}

export function copyPart({ id, kind, x, y, a, delayTicks, switchOn }: Part): Part {
  return {
    id,
    kind,
    x,
    y,
    a,
    ...(delayTicks === undefined ? {} : { delayTicks }),
    ...(switchOn === undefined ? {} : { switchOn }),
  };
}

// Preserve historic receipt fingerprints for designs without new fields.
export function partSignature(part: Part) {
  const pose = [part.id, part.kind, part.x, part.y, part.a];
  return part.delayTicks === undefined && part.switchOn === undefined
    ? pose
    : [...pose, part.delayTicks ?? null, part.switchOn ?? null];
}
