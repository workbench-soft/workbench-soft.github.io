import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { spaceOf } from './machine-space.ts';
import { SPATIAL_ENGINE } from './spatial/rapier-load.ts';
import type { Level } from './machine-level-types.ts';

// A spatial credit must identify Rapier, not the unrelated planar solver.
export const missionSolverVersion = (level: Pick<Level, 'space'>): string =>
  spaceOf(level) === 'spatial' ? SPATIAL_ENGINE : REPLAY_ENGINE;
