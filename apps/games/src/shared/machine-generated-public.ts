import { AUTHORED_LEVELS } from './machine-authored-public.ts';
import { buildRemix } from './machine-remix-builder.ts';
import { buildPowerRemix } from './machine-power-remix-builder.ts';

// Legacy seed geometry is shared with reference verification, while public
// templates contain only the starting scene, goal rules and player hints.
const templates = AUTHORED_LEVELS.map((level) => ({ level, solution: [] }));
export const remixMission = (index: number) => buildRemix(index, templates).level;
export const powerMission = (index: number) => buildPowerRemix(index, templates).level;
