import type { PartSpec } from './machine-materials.ts';
import { toyProfileError } from './machine-toy-profile.ts';
import { runnerProfileError } from './machine-runner-profile.ts';
import { fireSpecError } from './machine-fire-validation.ts';
import { applianceProfileError } from './machine-appliance-profile.ts';
import { launcherSpecError } from './machine-launcher-validation.ts';
import { lightProfileError } from './machine-light-profile.ts';
import { airProfileError } from './machine-air-profile.ts';
import { animalProfileError } from './machine-animal-profile.ts';

// Profile checks of the toy family and the W18 device families.
export function deviceProfileError(spec: PartSpec): string | undefined {
  if (spec.toy) return toyProfileError(spec.toy);
  if (spec.remoteSensor && spec.signal !== 'sensor') return 'remote sensor signal';
  if (spec.runner) {
    if (!spec.transmission) return 'runner belt axle';
    return runnerProfileError(spec.runner);
  }
  if (spec.appliance) return applianceProfileError(spec.appliance);
  if (spec.light) return lightProfileError(spec.light);
  if (spec.air) return airProfileError(spec.air);
  if (spec.animal) return animalProfileError(spec.animal);
  return fireSpecError(spec) ?? launcherSpecError(spec);
}
