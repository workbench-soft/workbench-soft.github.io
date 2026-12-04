import type { PartSpec } from './machine-materials.ts';
import { validBuoyancy } from './machine-balloon-profile.ts';

export function fluidSpecError(spec: PartSpec): string | undefined {
  if (
    spec.buoyancy &&
    (!validBuoyancy(spec.buoyancy) ||
      spec.fixed ||
      spec.motor !== undefined ||
      spec.pivot ||
      spec.slide ||
      spec.transmission)
  )
    return 'buoyancy configuration';
  const air = spec.pneumatic;
  if (
    air?.role === 'source' &&
    (!spec.fixed || !Number.isFinite(air.pressure) || air.pressure <= 0 || air.pressure > 300)
  )
    return 'air pressure';
  if (air?.role === 'valve' && (!spec.fixed || spec.signal !== 'actuator')) return 'air valve';
  if (
    air?.role === 'cylinder' &&
    (spec.fixed ||
      !spec.slide ||
      !Number.isFinite(air.area) ||
      air.area <= 0 ||
      air.area > 0.01 ||
      !Number.isFinite(air.speed) ||
      air.speed <= 0 ||
      air.speed > 200 ||
      !Number.isFinite(air.returnForce) ||
      air.returnForce <= 0 ||
      air.returnForce > 100)
  )
    return 'air cylinder';
}
