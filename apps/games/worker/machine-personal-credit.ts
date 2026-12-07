import { CAMPAIGN_LIMIT, isCampaignMission } from '../src/shared/machine-campaign-ledger.ts';
import {
  creditVersions,
  creditVersionKey,
  decodeVerifiedCredits,
  CREDIT_VERSION_LIMIT,
  CREDIT_VERSIONS_PER_MISSION,
} from '../src/shared/machine-verified-credit-ledger.ts';
import { grantVerifiedCredit } from '../src/shared/machine-verified-credit-merge.ts';
import {
  currentMissionProgressIdentity,
  type MissionProgressIdentity,
} from '../src/shared/machine-mission-progress.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const creditKey = (actor: string) => 'room-personal-credit-v1:' + actor;
type CreditLedger = {
  schemaVersion: 1;
  completed: number[];
  identities?: MissionProgressIdentity[];
  versions?: MissionProgressIdentity[];
};

export function decodeCredit(value: unknown): CreditLedger {
  if (value === undefined) return { schemaVersion: 1, completed: [] };
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid personal credit ledger');
  try {
    const { catalogVersion: _catalogVersion, ...ledger } = decodeVerifiedCredits({ ...value, catalogVersion: 1 });
    return ledger;
  } catch {
    throw Error('Invalid personal credit ledger');
  }
}

export async function creditWrites(storage: RoomStorage, level: number, actors: string[]) {
  const writes: Record<string, CreditLedger> = {};
  if (!isCampaignMission(level) || !actors.length) return writes;
  const keys = actors.map(creditKey);
  const stored = await storage.get(keys);
  const identity = await currentMissionProgressIdentity(level);
  for (const key of keys) {
    const previous = decodeCredit(stored.get(key));
    const campaign = { ...previous, catalogVersion: 1 as const };
    // Credit capacity must never roll back a valid room victory.
    const versions = creditVersions(campaign);
    if (!campaign.completed.includes(level) && campaign.completed.length >= CAMPAIGN_LIMIT) continue;
    if (
      identity &&
      !versions.some((entry) => creditVersionKey(entry) === creditVersionKey(identity)) &&
      (versions.length >= CREDIT_VERSION_LIMIT ||
        versions.filter((entry) => entry.missionId === level).length >= CREDIT_VERSIONS_PER_MISSION)
    ) {
      console.warn('KINETIC_CREDIT_VERSION_CAPACITY', { level });
      continue;
    }
    const next = grantVerifiedCredit(campaign, level, identity);
    if (next === campaign) continue;
    const { catalogVersion: _catalogVersion, ...ledger } = next;
    writes[key] = ledger;
  }
  return writes;
}
