import type { PartSpec } from './machine-materials.ts';
import { fireProfileError } from './machine-fire-profile.ts';
import { BREAK_IMPULSE } from './machine-blast-materials.ts';

/** Range checks of the G01 fire profile and the breakable material; undefined when valid. */
export function fireSpecError(spec: PartSpec): string | undefined {
  if (spec.fire) {
    const error = fireProfileError(spec.fire);
    if (error) return error;
    if (spec.fire.role === 'charge' && spec.fixed) return 'fire charge must move';
  }
  if (spec.breakable !== undefined && !Object.hasOwn(BREAK_IMPULSE, spec.breakable)) return 'breakable material';
  return undefined;
}
