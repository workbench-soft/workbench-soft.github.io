import type { Part } from './machine.ts';
import type { PartSpec } from './machine-materials.ts';
import { shapedSpec } from './machine-part-shape.ts';
import type { LightProfile } from './machine-light-profile.ts';

const lamps = new WeakMap<PartSpec, LightProfile>();

/** The light a part gives or bends: its G10 profile, or the cone of a G08 desk lamp's shade. */
export function lightOf(p: Pick<Part, 'kind' | 'size' | 'flip'>): LightProfile | undefined {
  const spec = shapedSpec(p);
  if (spec.light) return spec.light;
  if (spec.appliance?.mode !== 'lamp') return undefined;
  let lamp = lamps.get(spec);
  if (!lamp) lamps.set(spec, (lamp = { mode: 'lamp', cone: spec.appliance.cone }));
  return lamp;
}

/** Where a lamp's shade sits and where it points, in part space before the part's turn. */
export const LAMP_SHADE = { x: 0.25, y: -0.28, tilt: 0.3 };
