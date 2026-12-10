import type { PartSpec } from './machine-materials.ts';
import { toyProfileError } from './machine-toy-profile.ts';
import { fireProfileError } from './machine-fire-profile.ts';
import { BREAK_IMPULSE } from './machine-blast-materials.ts';

/** Range checks of the optional W03 and W18 profiles; undefined when valid. */
export function extraSpecError(spec: PartSpec): string | undefined {
  if (spec.toy) {
    const error = toyProfileError(spec.toy);
    if (error) return error;
  }
  if (spec.fire) {
    const error = fireProfileError(spec.fire);
    if (error) return error;
    if (spec.fire.role === 'charge' && spec.fixed) return 'fire charge must move';
  }
  if (spec.breakable !== undefined && !Object.hasOwn(BREAK_IMPULSE, spec.breakable)) return 'breakable material';
  return undefined;
}
