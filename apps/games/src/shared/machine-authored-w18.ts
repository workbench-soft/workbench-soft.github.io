import type { Authored } from './machine-puzzle-builder.ts';
import { WORLD_CONDITION_MISSIONS } from './machine-world-conditions-missions.ts';
import { RUNNER_MISSIONS } from './machine-runner-missions.ts';
import { FIRE_MISSIONS } from './machine-fire-missions.ts';
import { LAUNCHER_MISSIONS } from './machine-launcher-missions.ts';
import { STRIKE_MISSIONS } from './machine-strike-missions.ts';

/** W18 genre-parity missions (#1637) that shipped before the W17 walled missions. */
export const W18_MISSIONS: Authored[] = [...WORLD_CONDITION_MISSIONS, ...RUNNER_MISSIONS, ...FIRE_MISSIONS];

/**
 * W18 families that shipped after the W17 walled missions. Authored IDs are
 * positions, so these follow WALLED_MISSIONS in the tail and never shift
 * them. Later families append here.
 */
export const W18_LATE_MISSIONS: Authored[] = [...LAUNCHER_MISSIONS, ...STRIKE_MISSIONS];
