import { CAMPAIGN_LIMIT } from './machine-campaign-ledger.ts';
import type { MissionProgressIdentity } from './machine-mission-progress.ts';
import {
  creditVersions,
  creditVersionKey,
  decodeVerifiedCredits,
  CREDIT_VERSION_LIMIT,
  CREDIT_VERSIONS_PER_MISSION,
  type VerifiedCredits,
} from './machine-verified-credit-ledger.ts';

// Only authenticated server ledgers may enter the verified merge.
export function mergeVerifiedCredits(before: VerifiedCredits, incoming: VerifiedCredits): VerifiedCredits {
  const source = decodeVerifiedCredits(incoming);
  const completed = new Set(before.completed);
  const primary = new Map((before.identities ?? []).map((identity) => [identity.missionId, identity]));
  const additional = [...(before.versions ?? [])];
  const existing = creditVersions(before);
  const keys = new Set(existing.map(creditVersionKey));
  const counts = new Map<number, number>();
  for (const identity of existing) counts.set(identity.missionId, (counts.get(identity.missionId) ?? 0) + 1);
  let changed = false;
  for (const level of source.completed) {
    if (completed.has(level)) continue;
    if (completed.size >= CAMPAIGN_LIMIT) throw Error('Verified completion limit reached');
    completed.add(level);
    changed = true;
  }
  for (const identity of creditVersions(source)) {
    const key = creditVersionKey(identity);
    if (keys.has(key)) continue;
    const count = (counts.get(identity.missionId) ?? 0) + 1;
    if (keys.size >= CREDIT_VERSION_LIMIT || count > CREDIT_VERSIONS_PER_MISSION)
      throw Error('Verified mission version limit reached');
    if (!primary.has(identity.missionId)) primary.set(identity.missionId, identity);
    else additional.push(identity);
    keys.add(key);
    counts.set(identity.missionId, count);
    changed = true;
  }
  if (!changed) return before;
  return {
    schemaVersion: 1,
    catalogVersion: 1,
    completed: [...completed],
    ...(primary.size ? { identities: [...primary.values()] } : {}),
    ...(additional.length ? { versions: additional } : {}),
  };
}

export function grantVerifiedCredit(before: VerifiedCredits, level: number, identity?: MissionProgressIdentity) {
  return mergeVerifiedCredits(before, {
    schemaVersion: 1,
    catalogVersion: 1,
    completed: [level],
    ...(identity ? { identities: [identity] } : {}),
  });
}
