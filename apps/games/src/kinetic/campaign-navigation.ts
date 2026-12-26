import { campaignSeriesFor, seriesNextMission } from '../shared/machine-campaign-series.ts';
import { FIRST_CAMPAIGN, MAX_LEVEL, isLevel } from '../shared/machine-levels.ts';
import { authoredLevelAt } from '../shared/machine-authored-public.ts';
import { POWER_START, isPowerLevel } from '../shared/machine-power-remix-builder.ts';
import { REMIX_START } from '../shared/machine-remix-builder.ts';
import { isV3Level, v3LevelId, v3Seed, V3_COUNT } from '../shared/machine-v3-id.ts';
import { isV2Level, v2LevelId, v2Seed, V2_COUNT } from '../shared/machine-v2-id.ts';

export type CampaignKind = 'training' | 'remix' | 'power' | 'v2' | 'v3';
export type CampaignAddress = { kind: CampaignKind; number: number };

export function campaignAddress(level: number): CampaignAddress | undefined {
  if (isV2Level(level)) return { kind: 'v2', number: v2Seed(level) };
  if (isV3Level(level)) return { kind: 'v3', number: v3Seed(level) };
  if (isPowerLevel(level)) return { kind: 'power', number: POWER_START - level + 1 };
  if (level >= REMIX_START) return { kind: 'remix', number: level - REMIX_START + 1 };
  if (level >= FIRST_CAMPAIGN) return { kind: 'training', number: level - FIRST_CAMPAIGN + 1 };
  return undefined;
}

export function campaignMax(kind: CampaignKind): number {
  if (kind === 'v2') return V2_COUNT;
  if (kind === 'v3') return V3_COUNT;
  if (kind === 'training') return REMIX_START - FIRST_CAMPAIGN;
  return MAX_LEVEL - REMIX_START + 1;
}

export function campaignLevelId(kind: CampaignKind, number: number): number | undefined {
  if (!Number.isSafeInteger(number) || number < 1 || number > campaignMax(kind)) return undefined;
  if (kind === 'v2') return v2LevelId(number);
  if (kind === 'v3') return v3LevelId(number);
  const level =
    kind === 'power' ? POWER_START - (number - 1) : (kind === 'remix' ? REMIX_START : FIRST_CAMPAIGN) + (number - 1);
  return isLevel(level) ? level : undefined;
}

export function nextMission(level: number): number {
  const address = campaignAddress(level);
  if (address) return campaignLevelId(address.kind, address.number + 1) ?? level;
  if (campaignSeriesFor(level)) return seriesNextMission(level) ?? level;
  if (level < -1) return authoredLevelAt(level - 1) ? level - 1 : POWER_START;
  return Math.min(MAX_LEVEL, level + 1);
}
