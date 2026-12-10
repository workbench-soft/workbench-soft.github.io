import type { Authored } from './machine-puzzle-builder.ts';
import { WORLD_CONDITION_MISSIONS } from './machine-world-conditions-missions.ts';
import { RUNNER_MISSIONS } from './machine-runner-missions.ts';
import { FIRE_MISSIONS } from './machine-fire-missions.ts';
import { APPLIANCE_MISSIONS } from './machine-appliance-missions.ts';
import { PROP_MISSIONS } from './machine-prop-missions.ts';

/** W18 genre-parity missions (#1637). Each family appends its lessons at the end. */
export const W18_MISSIONS: Authored[] = [
  ...WORLD_CONDITION_MISSIONS,
  ...RUNNER_MISSIONS,
  ...FIRE_MISSIONS,
  ...APPLIANCE_MISSIONS,
  ...PROP_MISSIONS,
];
