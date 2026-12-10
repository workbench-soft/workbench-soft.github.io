import type { Authored } from './machine-puzzle-builder.ts';
import { WORLD_CONDITION_MISSIONS } from './machine-world-conditions-missions.ts';
import { RUNNER_MISSIONS } from './machine-runner-missions.ts';
import { FIRE_MISSIONS } from './machine-fire-missions.ts';
import { APPLIANCE_MISSIONS } from './machine-appliance-missions.ts';
import { PROP_MISSIONS } from './machine-prop-missions.ts';
import { LAUNCHER_MISSIONS } from './machine-launcher-missions.ts';
import { STRIKE_MISSIONS } from './machine-strike-missions.ts';
import { NAIL_MISSIONS } from './machine-nail-missions.ts';
import { SURPRISE_MISSIONS } from './machine-surprise-missions.ts';

/** W18 genre-parity missions (#1637) published before the walled chapter. */
export const W18_MISSIONS: Authored[] = [...WORLD_CONDITION_MISSIONS, ...RUNNER_MISSIONS, ...FIRE_MISSIONS];

/** W18 families published after the walled chapter. New families append here. */
export const W18_LATE_MISSIONS: Authored[] = [
  ...APPLIANCE_MISSIONS,
  ...PROP_MISSIONS,
  ...LAUNCHER_MISSIONS,
  ...STRIKE_MISSIONS,
  ...NAIL_MISSIONS,
  ...SURPRISE_MISSIONS,
];
