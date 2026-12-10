import type { Authored } from './machine-puzzle-builder.ts';
import { WORLD_CONDITION_MISSIONS } from './machine-world-conditions-missions.ts';

/** W18 genre-parity missions (#1637). Each family appends its lessons at the end. */
export const W18_MISSIONS: Authored[] = [...WORLD_CONDITION_MISSIONS];
