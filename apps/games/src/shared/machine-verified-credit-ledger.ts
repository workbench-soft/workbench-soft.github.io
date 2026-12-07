import { decodeCampaign, type CampaignLedger } from './machine-campaign-ledger.ts';
import { decodeMissionProgressIdentity, type MissionProgressIdentity } from './machine-mission-progress.ts';

export const CREDIT_VERSION_LIMIT = 4000;
export const CREDIT_VERSIONS_PER_MISSION = 100;
export type VerifiedCredits = CampaignLedger & { versions?: MissionProgressIdentity[] };
export const creditVersionKey = (v: MissionProgressIdentity) =>
  [v.missionId, v.missionRevision, v.solverVersion].join(':');

// Keep the original identities for old clients. Additional versions never
// replace them or increase the number of distinct completed missions.
export function creditVersions(ledger: VerifiedCredits) {
  return [...(ledger.identities ?? []), ...(ledger.versions ?? [])];
}

export function decodeVerifiedCredits(value: unknown): VerifiedCredits {
  const base = decodeCampaign(value);
  const extra = (value as VerifiedCredits | undefined)?.versions;
  if (extra === undefined) return base;
  if (!Array.isArray(extra) || extra.length + (base.identities?.length ?? 0) > CREDIT_VERSION_LIMIT)
    throw Error('Invalid verified credit versions');
  const completed = new Set(base.completed);
  const seen = new Set((base.identities ?? []).map(creditVersionKey));
  const counts = new Map((base.identities ?? []).map((identity) => [identity.missionId, 1]));
  const versions: MissionProgressIdentity[] = [];
  for (const raw of extra) {
    const identity = decodeMissionProgressIdentity(raw);
    if (!identity || !completed.has(identity.missionId) || seen.has(creditVersionKey(identity)))
      throw Error('Invalid verified credit versions');
    const count = (counts.get(identity.missionId) ?? 0) + 1;
    if (count > CREDIT_VERSIONS_PER_MISSION) throw Error('Verified mission version limit reached');
    counts.set(identity.missionId, count);
    seen.add(creditVersionKey(identity));
    versions.push(identity);
  }
  return versions.length ? { ...base, versions } : base;
}
