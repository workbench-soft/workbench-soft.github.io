import { isLevel } from './machine-levels.ts';
import { decodeMissionProgressIdentity, type MissionProgressIdentity } from './machine-mission-progress.ts';

// Numeric mission IDs are scoped to the current catalog version.
// Future catalog changes must migrate IDs or retain the old version.
export const CAMPAIGN_LIMIT = 2000;
export type CampaignLedger = {
  schemaVersion: 1;
  catalogVersion: 1;
  completed: number[];
  identities?: MissionProgressIdentity[];
};

export function emptyCampaign(): CampaignLedger {
  return { schemaVersion: 1, catalogVersion: 1, completed: [] };
}

export function isCampaignMission(level: unknown): level is number {
  return isLevel(level) && level !== -1;
}

export function decodeCampaign(value: unknown): CampaignLedger {
  if (value === undefined) return emptyCampaign();
  if (!value || typeof value !== 'object') throw new Error('Invalid room campaign ledger');
  const ledger = value as CampaignLedger;
  if (
    ledger.schemaVersion !== 1 ||
    ledger.catalogVersion !== 1 ||
    !Array.isArray(ledger.completed) ||
    ledger.completed.length > CAMPAIGN_LIMIT ||
    !ledger.completed.every(isCampaignMission) ||
    new Set(ledger.completed).size !== ledger.completed.length
  )
    throw new Error('Invalid room campaign ledger');
  const result: CampaignLedger = { schemaVersion: 1, catalogVersion: 1, completed: [...ledger.completed] };
  if (ledger.identities !== undefined) {
    if (!Array.isArray(ledger.identities) || ledger.identities.length > ledger.completed.length)
      throw new Error('Invalid room campaign identities');
    const identities: MissionProgressIdentity[] = [];
    const completed = new Set(ledger.completed);
    const seen = new Set<number>();
    for (const entry of ledger.identities) {
      const identity = decodeMissionProgressIdentity(entry);
      if (!identity || !completed.has(identity.missionId) || seen.has(identity.missionId))
        throw new Error('Invalid room campaign identities');
      seen.add(identity.missionId);
      identities.push(identity);
    }
    result.identities = identities;
  }
  return result;
}

export function completeMission(
  ledger: CampaignLedger,
  level: number,
  identity?: MissionProgressIdentity,
): CampaignLedger {
  if (!isCampaignMission(level) || ledger.completed.includes(level)) return ledger;
  // Preserve earlier earned completions rather than silently evicting them.
  if (ledger.completed.length >= CAMPAIGN_LIMIT) return ledger;
  const next = { ...ledger, completed: [...ledger.completed, level] };
  if (identity !== undefined) {
    const valid = decodeMissionProgressIdentity(identity);
    if (!valid || valid.missionId !== level) throw new Error('Invalid room campaign identities');
    next.identities = [...(ledger.identities ?? []), valid];
  }
  return next;
}
