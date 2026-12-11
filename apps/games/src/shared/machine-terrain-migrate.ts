import type { Level } from './machine-level-types.ts';
import { TERRAIN_VERSION } from './machine-terrain-types.ts';
import { hasTerrain } from './machine-terrain-resolve.ts';

// Levels without W17 fields stay as they are, so old missions keep their
// revision. A level with terrain but no version predates versioning and is
// read as version 1; a newer version is left for the validator to reject.
export function migrateLevelTerrain<T extends Level>(level: T): T {
  if (!hasTerrain(level) && level.mustUseAll === undefined && level.adjustable === undefined) return level;
  if (level.terrainVersion !== undefined) return level;
  return { ...level, terrainVersion: TERRAIN_VERSION };
}
