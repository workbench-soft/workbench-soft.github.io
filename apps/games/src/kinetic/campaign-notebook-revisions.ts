import { campaignId, curatedMission } from '../shared/machine-curated-campaign.ts';
import type { CampaignRecord } from './campaign-notebook-record.ts';
import { betterCampaignScore } from './campaign-notebook-result.ts';

function combine(a: CampaignRecord, b: CampaignRecord): CampaignRecord {
  const { bestParts, bestResult } = betterCampaignScore(a, b);
  return {
    ...a,
    attempts: a.attempts + b.attempts,
    hintsUsed: Math.max(a.hintsUsed, b.hintsUsed),
    completed: a.completed || b.completed,
    bestParts,
    bestResult,
  };
}

/**
 * Notebook entries as the campaign shows them: the entry of a replaced mission
 * counts for its current revision. The stored entries stay as they were written.
 */
export function campaignRecords(records: readonly CampaignRecord[], level?: number): CampaignRecord[] {
  const shown = new Map<number, CampaignRecord>();
  for (const record of records) {
    const id = campaignId(record.level);
    if (level === undefined ? !curatedMission(id) : id !== campaignId(level)) continue;
    const target = level ?? id;
    const before = shown.get(target);
    shown.set(target, before ? combine(before, record) : { ...record, level: target });
  }
  return [...shown.values()];
}
