import { describe, expect, it } from 'vitest';
import { authoredId } from './machine-authored.ts';
import { CAMPAIGN_LIMIT, completeMission, decodeCampaign, emptyCampaign } from './machine-campaign-ledger.ts';
import { currentMissionProgressIdentity, missionProgressCompatibility } from './machine-mission-progress.ts';

describe('W02 durable authored completion identity', () => {
  it('records the revision on a new win and preserves it after decoding', async () => {
    const id = authoredId(0);
    const identity = (await currentMissionProgressIdentity(id))!;
    const ledger = completeMission(emptyCampaign(), id, identity);
    const restored = decodeCampaign(JSON.parse(JSON.stringify(ledger)));
    expect(restored.completed).toEqual([id]);
    expect(restored.identities).toEqual([identity]);
    expect(await missionProgressCompatibility(id, restored.identities?.[0])).toBe('current');
  });

  it('retains historical and legacy credit without silently upgrading it', async () => {
    const id = authoredId(0);
    const identity = (await currentMissionProgressIdentity(id))!;
    const legacy = completeMission(emptyCampaign(), id);
    expect(completeMission(decodeCampaign(legacy), id, identity)).toEqual(legacy);
    const old = { ...identity, missionRevision: '0'.repeat(64) };
    const historical = decodeCampaign(completeMission(emptyCampaign(), id, old));
    expect(completeMission(historical, id, identity)).toBe(historical);
    expect(await missionProgressCompatibility(id, historical.identities?.[0])).toBe('historical');
  });

  it('rejects orphaned, duplicate and mismatched identities', async () => {
    const id = authoredId(0);
    const identity = (await currentMissionProgressIdentity(id))!;
    const ledger = completeMission(emptyCampaign(), id, identity);
    const orphan = { ...emptyCampaign(), identities: [identity] };
    expect(() => decodeCampaign(orphan)).toThrow('Invalid room campaign identities');
    const duplicate = { ...ledger, identities: [identity, identity] };
    expect(() => decodeCampaign(duplicate)).toThrow('Invalid room campaign identities');
    expect(() => completeMission(emptyCampaign(), authoredId(1), identity)).toThrow('Invalid room campaign identities');
  });

  it('roundtrips the full capped versioned history without dropping any completion', async () => {
    const identity = (await currentMissionProgressIdentity(3))!;
    const completed = Array.from({ length: CAMPAIGN_LIMIT }, (_, index) => index + 3);
    const identities = completed.map((missionId) => ({ ...identity, missionId }));
    const ledger = { ...emptyCampaign(), completed, identities };
    expect(decodeCampaign(JSON.parse(JSON.stringify(ledger)))).toEqual(ledger);
    expect(completeMission(ledger, CAMPAIGN_LIMIT + 3)).toBe(ledger);
  });
});
