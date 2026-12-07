import { recordCompletion } from './campaign-progress.ts';
import { browserStorage } from './library-preferences.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { isCampaignMission } from '../shared/machine-campaign-ledger.ts';
import type { VerifiedCredits } from '../shared/machine-verified-credit-ledger.ts';

export async function refreshDeviceProgress(level: number, won: boolean, actor?: string, credits?: VerifiedCredits) {
  const legacy = browserStorage();
  const raw = legacy?.getItem('kinetic-completed') ?? null;
  const db = await openPersonalProgress();
  try {
    await db.migrate(raw);
    if (credits) await db.importCredits(credits);
    else if (!actor && won && isCampaignMission(level)) await db.record(level);
    const count = await db.count();
    // Keep the old bounded mirror for rollback builds, not as the source of truth.
    if (credits?.completed.includes(level) || (!actor && won)) recordCompletion(legacy, level, true);
    return count;
  } finally {
    db.close();
  }
}

export async function readDeviceProgress() {
  const db = await openPersonalProgress();
  try {
    return await db.count();
  } finally {
    db.close();
  }
}
