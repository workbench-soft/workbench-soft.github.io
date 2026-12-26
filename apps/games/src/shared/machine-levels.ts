import { LIMIT, type Blueprint, type Part } from './machine.ts';
import { LEVELS } from './machine-classics.ts';
import { campaignLevel, FIRST_CAMPAIGN, MAX_LEVEL } from './machine-campaign.ts';
import { AUTHORED_COUNT, authoredLevelAt } from './machine-authored-public.ts';
import { REMIX_START } from './machine-remix-builder.ts';
import { isPowerLevel } from './machine-power-remix-builder.ts';
import { remixMission, powerMission } from './machine-generated-public.ts';
import { isSeededLevel } from './machine-seeded-id.ts';
import { seededLevel } from './machine-seeded-level.ts';
import type { Level } from './machine-level-types.ts';
import { spaceFields } from './machine-space.ts';

export { LEVELS, FIRST_CAMPAIGN, MAX_LEVEL };
export { SOURCE, RECEIVER } from './machine-classics.ts';

let cachedIndex = -1;
let cached: Level | undefined;
export function getLevel(index: number): Level | undefined {
  if (index < -1 && !isPowerLevel(index) && !isSeededLevel(index)) return authoredLevelAt(index);
  if (index >= -1 && index < FIRST_CAMPAIGN) return LEVELS[index];
  if (!isLevel(index)) return undefined;
  if (cachedIndex !== index) {
    cached = isSeededLevel(index)
      ? seededLevel(index)
      : isPowerLevel(index)
        ? powerMission(index)
        : index >= REMIX_START
          ? remixMission(index)
          : campaignLevel(index).level;
    if (cached) cachedIndex = index;
  }
  return cached;
}

export function isLevel(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    (value >= -1 ? value <= MAX_LEVEL : isSeededLevel(value) || isPowerLevel(value) || -2 - value < AUTHORED_COUNT)
  );
}

export function levelBlueprint(index: number): Blueprint {
  const level = getLevel(index);
  if (!level) throw new Error('Invalid level');
  return { parts: level.parts.map((part) => ({ ...part })), links: [], ...spaceFields(level.space) };
}

export function locked(id: string): boolean {
  return id.startsWith('challenge-');
}

export function partBudget(index: number): number {
  return getLevel(index)?.budget ?? LIMIT;
}

export function usedParts(parts: Part[]): number {
  return parts.filter((part) => !locked(part.id)).length;
}

export { reached } from './machine-objectives.ts';
