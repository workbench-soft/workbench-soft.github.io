import { describe, expect, it } from 'vitest';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';
import { REMIX_START } from './machine-remix.ts';
import { POWER_START } from './machine-power-remix.ts';
import { V2_START } from './machine-v2-id.ts';
import { authoredId } from './machine-authored.ts';
import { authoredMissionContract } from './machine-mission-contract.ts';
import {
  currentMissionProgressIdentity,
  decodeMissionProgressIdentity,
  missionProgressCompatibility,
} from './machine-mission-progress.ts';

describe('W02 versioned campaign credit for every namespace', () => {
  it.each([0, FIRST_CAMPAIGN, REMIX_START, POWER_START, V2_START])('identifies published mission %s', async (id) => {
    const identity = await currentMissionProgressIdentity(id);
    expect(identity?.missionId).toBe(id);
    expect(decodeMissionProgressIdentity(identity)).toEqual(identity);
    expect(await missionProgressCompatibility(id, identity)).toBe('current');
    expect(await missionProgressCompatibility(id, undefined)).toBe('legacy');
    const historical = { ...identity, missionRevision: '0'.repeat(64) };
    expect(await missionProgressCompatibility(id, historical)).toBe('historical');
  });

  it('keeps the existing authored identity format and rejects sandbox credit', async () => {
    const id = authoredId(0);
    const contract = await authoredMissionContract(id);
    const identity = await currentMissionProgressIdentity(id);
    expect(identity).toMatchObject({
      missionId: id,
      missionRevision: contract?.missionRevision,
      solverVersion: contract?.solverVersion,
    });
    expect(await currentMissionProgressIdentity(-1)).toBeUndefined();
    expect(decodeMissionProgressIdentity({ ...identity, missionId: -1 })).toBeUndefined();
  });
});
