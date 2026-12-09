import { describe, expect, it } from 'vitest';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import {
  CREDIT_VERSION_LIMIT,
  CREDIT_VERSIONS_PER_MISSION,
  decodeVerifiedCredits,
  type VerifiedCredits,
} from '../src/shared/machine-verified-credit-ledger.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { CAMPAIGN_KEY } from './machine-room-campaign.ts';
import { roomWrites } from './machine-room-storage.ts';
import { creditKey, decodeCredit } from './machine-personal-credit.ts';
import { ACTOR, PROFILE, DeliveryStorage, earned } from './machine-profile-delivery-fixture.ts';
import { linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { ProfileProgress, PROFILE_CREDITS_KEY } from './machine-profile-progress.ts';
import { deliverProfileCredits } from './machine-profile-delivery.ts';
import { RoomQueue } from './machine-room-queue.ts';

const level = 3;

async function fullVersions(): Promise<VerifiedCredits> {
  const identity = await currentMissionProgressIdentity(level);
  if (!identity) throw Error('Expected current identity');
  const completed = Array.from({ length: CREDIT_VERSION_LIMIT / CREDIT_VERSIONS_PER_MISSION }, (_, i) => i + 10);
  const entries = completed.map((missionId) =>
    Array.from({ length: CREDIT_VERSIONS_PER_MISSION }, (_, i) => ({
      ...identity,
      missionId,
      missionRevision: (i + 1).toString(16).padStart(64, '0'),
    })),
  );
  return decodeVerifiedCredits({
    ...earned(completed),
    identities: entries.map((entry) => entry[0]),
    versions: entries.flatMap((entry) => entry.slice(1)),
  });
}

describe('PRG-S07 exhausted version capacity', () => {
  it('commits a new completion immediately, without evicting versions or inventing a solver identity', async () => {
    const initial = await fullVersions();
    const { catalogVersion: _catalog, ...personal } = initial;
    const storage = new DeliveryStorage();
    await storage.put({
      ...roomWrites({ schemaVersion: 1, design: levelBlueprint(level), level, rev: 5, won: false }),
      [CAMPAIGN_KEY]: initial,
      [creditKey(ACTOR)]: personal,
    });
    await linkProfile(storage, ACTOR, PROFILE);
    const session = new MachineRoomSession(storage);
    await session.load();

    const expected = { ...initial, completed: [...initial.completed, level] };
    const expectedPersonal = { ...personal, completed: expected.completed };
    storage.fail = true;
    await expect(session.victory(undefined, ACTOR)).rejects.toThrow('Storage unavailable');
    expect(session.campaign.count).toBe(initial.completed.length);
    storage.fail = false;
    await session.victory(undefined, ACTOR);
    expect(storage.last).toMatchObject({
      'room-v1': { rev: 6, won: true },
      [CAMPAIGN_KEY]: expected,
      [creditKey(ACTOR)]: expectedPersonal,
    });
    expect(session.campaign.count).toBe(expected.completed.length);
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 2, delivered: 0 });

    const writes = storage.writes;
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(storage.writes).toBe(writes);
    expect(recovered.campaign.count).toBe(expected.completed.length);
    expect(decodeVerifiedCredits(storage.values.get(CAMPAIGN_KEY))).toEqual(expected);
    expect(decodeCredit(storage.values.get(creditKey(ACTOR)))).toEqual(expectedPersonal);

    const remote = new DeliveryStorage();
    await remote.put({ [PROFILE_CREDITS_KEY]: initial });
    const profile = new ProfileProgress(remote);
    await deliverProfileCredits(storage, new RoomQueue(), async (id, credit) => {
      expect(id).toBe(PROFILE);
      await profile.mergeEarned(credit);
      return true;
    });
    expect(await profile.read()).toEqual(expected);
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 2, delivered: 2 });
  });
});
