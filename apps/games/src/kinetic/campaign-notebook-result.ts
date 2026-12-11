import { PARTS, LIMIT, type Kind } from '../shared/machine.ts';
import type { Inventory } from '../shared/machine-level-types.ts';
import { RUN_BUDGET_MS } from '../shared/machine-checkpoint.ts';
import { campaignNotebookCopy } from './campaign-notebook-copy.ts';

export type CampaignRunMetrics = { elapsedMs: number; inventory: Inventory };
export type CampaignResult = CampaignRunMetrics & { parts: number };
export type CampaignScore = { bestParts?: number; bestResult?: CampaignResult };

export function decodeCampaignResult(value: unknown): CampaignResult {
  const data = value as CampaignResult;
  if (
    !data ||
    Array.isArray(data) ||
    !Number.isSafeInteger(data.parts) ||
    data.parts < 0 ||
    data.parts > LIMIT ||
    !Number.isFinite(data.elapsedMs) ||
    data.elapsedMs < 0 ||
    data.elapsedMs > RUN_BUDGET_MS ||
    !data.inventory ||
    typeof data.inventory !== 'object' ||
    Array.isArray(data.inventory)
  )
    throw Error(campaignNotebookCopy().invalidResult);
  const inventory: Inventory = {};
  let parts = 0;
  for (const [kind, count] of Object.entries(data.inventory).toSorted(([a], [b]) => a.localeCompare(b))) {
    if (!Object.hasOwn(PARTS, kind) || !Number.isSafeInteger(count) || count < 1 || count > LIMIT)
      throw Error(campaignNotebookCopy().invalidInventory);
    inventory[kind as Kind] = count;
    parts += count;
  }
  if (parts !== data.parts) throw Error(campaignNotebookCopy().inventoryCount);
  return { parts, elapsedMs: data.elapsedMs, inventory };
}

export function betterCampaignScore(a: CampaignScore, b: CampaignScore): CampaignScore {
  const partDifference = (b.bestParts ?? Infinity) - (a.bestParts ?? Infinity);
  const timeDifference = (b.bestResult?.elapsedMs ?? Infinity) - (a.bestResult?.elapsedMs ?? Infinity);
  if (partDifference < 0 || (partDifference === 0 && timeDifference < 0)) return b;
  if (
    partDifference === 0 &&
    timeDifference === 0 &&
    b.bestResult &&
    a.bestResult &&
    JSON.stringify(b.bestResult.inventory) < JSON.stringify(a.bestResult.inventory)
  )
    return b;
  return a;
}
