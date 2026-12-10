import type { Body } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { terrainFailure } from './machine-hole-goal.ts';

export const HAZARD_NOTICE = 'terrain-hazard';
export const GATE_PREFIX = 'terrain-gate-order:';

// The notice code a stopped run sends: the hazard, or the gate number taken too early.
export function terrainFailureCode(level: Level | undefined, live: Body[]): string | undefined {
  if (!level?.zones?.length) return undefined;
  const failure = terrainFailure(level, live);
  if (!failure) return undefined;
  if (failure.code === 'hazard') return HAZARD_NOTICE;
  const gate = level.zones.find((zone) => zone.id === failure.zoneId);
  return GATE_PREFIX + (gate?.order ?? 0);
}
