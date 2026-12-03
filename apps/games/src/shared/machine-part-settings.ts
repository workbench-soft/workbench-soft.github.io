import type { Part } from './machine.ts';

export const MAX_DELAY_TICKS = 600;
export const DEFAULT_DELAY_TICKS = 60;

// Optional additive fields keep unconfigured legacy blueprints readable.
export function validPartSettings(part: Part): boolean {
  return (
    (part.delayTicks === undefined ||
      (part.kind === 'adjustableTimer' &&
        Number.isInteger(part.delayTicks) &&
        part.delayTicks >= 1 &&
        part.delayTicks <= MAX_DELAY_TICKS)) &&
    (part.switchOn === undefined || (part.kind === 'manualSwitch' && typeof part.switchOn === 'boolean'))
  );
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
