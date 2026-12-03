import { isLevel } from './machine-levels.ts';

// Numeric mission IDs are scoped to the current catalog version.
// Future catalog changes must migrate IDs or retain the old version.
export const CAMPAIGN_LIMIT = 2000;
export type CampaignLedger = { schemaVersion: 1; catalogVersion: 1; completed: number[] };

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
  return { ...ledger, completed: [...ledger.completed] };
}

export function completeMission(ledger: CampaignLedger, level: number): CampaignLedger {
  if (!isCampaignMission(level) || ledger.completed.includes(level)) return ledger;
  // Preserve earlier earned completions rather than silently evicting them.
  if (ledger.completed.length >= CAMPAIGN_LIMIT) return ledger;
  return { ...ledger, completed: [...ledger.completed, level] };
}
