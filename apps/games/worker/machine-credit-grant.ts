import { CAMPAIGN_LIMIT, isCampaignMission } from '../src/shared/machine-campaign-ledger.ts';
import {
  creditVersions,
  creditVersionKey,
  CREDIT_VERSION_LIMIT,
  CREDIT_VERSIONS_PER_MISSION,
  type VerifiedCredits,
} from '../src/shared/machine-verified-credit-ledger.ts';
import { grantVerifiedCredit } from '../src/shared/machine-verified-credit-merge.ts';
import type { MissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';

// Reaching either ledger bound must not roll back a validated room victory.
export function boundedVerifiedGrant(
  before: VerifiedCredits,
  level: number,
  identity?: MissionProgressIdentity,
): VerifiedCredits {
  if (!isCampaignMission(level)) return before;
  if (!before.completed.includes(level) && before.completed.length >= CAMPAIGN_LIMIT) return before;
  const versions = creditVersions(before);
  if (
    identity &&
    !versions.some((entry) => creditVersionKey(entry) === creditVersionKey(identity)) &&
    (versions.length >= CREDIT_VERSION_LIMIT ||
      versions.filter((entry) => entry.missionId === level).length >= CREDIT_VERSIONS_PER_MISSION)
  ) {
    console.warn('KINETIC_CREDIT_VERSION_CAPACITY', { level });
    // Preserve the earned numeric completion even if its version cannot fit.
    // Otherwise loading a saved victory would add a completion that was absent
    // from the atomic commit. Never evict or relabel an existing identity.
    return grantVerifiedCredit(before, level);
  }
  return grantVerifiedCredit(before, level, identity);
}
