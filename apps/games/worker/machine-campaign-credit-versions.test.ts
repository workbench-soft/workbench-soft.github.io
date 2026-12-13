import { describe, expect, it } from 'vitest';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { creditVersions, decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { RoomCampaign, CAMPAIGN_KEY } from './machine-room-campaign.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { ListStorage as DeliveryStorage, earned } from './machine-list-storage-fixture.ts';
import { roomWrites } from './machine-room-storage.ts';

const level = 3;
const record: RoomRecord = { schemaVersion: 1, design: levelBlueprint(level), level, rev: 5, won: false };
async function identity() {
  const value = await currentMissionProgressIdentity(level);
  if (!value) throw Error('Expected a versioned mission');
  return value;
}
async function setup(ledger: unknown) {
  const storage = new DeliveryStorage();
  await storage.put({ ...roomWrites(record), [CAMPAIGN_KEY]: ledger });
  const session = new MachineRoomSession(storage);
  await session.load();
  const read = () => decodeVerifiedCredits(storage.values.get(CAMPAIGN_KEY));
  return { storage, session, read };
}

describe('PRG-S07 versioned shared room progression', () => {
  it('does not assign the current solver to a legacy stored victory until a new victory', async () => {
    const storage = new DeliveryStorage();
    const campaign = new RoomCampaign();
    await campaign.load(storage, { ...record, won: true });
    expect(storage.values.get(CAMPAIGN_KEY)).toEqual(earned([level]));
    expect(campaign.count).toBe(1);
    const next = await campaign.next(level);
    expect(next).toEqual({ ...earned([level]), identities: [await identity()] });
    expect(storage.values.get(CAMPAIGN_KEY)).toEqual(earned([level]));
    expect(await campaign.next(-1)).toBeUndefined();
  });

  it('preserves earlier versions and atomically adds the current version without increasing the count', async () => {
    const current = await identity();
    const old = { ...current, missionRevision: 'a'.repeat(64) };
    const other = { ...current, missionRevision: 'b'.repeat(64) };
    const original = { ...earned([level]), identities: [old], versions: [other] };
    const { storage, session, read } = await setup(original);
    storage.fail = true;
    await expect(session.victory()).rejects.toThrow('Storage unavailable');
    expect(session.record.won).toBe(false);
    expect(read()).toEqual(original);
    storage.fail = false;
    await session.victory();
    const expected = { ...original, versions: [other, current] };
    expect(storage.last).toMatchObject({ [CAMPAIGN_KEY]: expected, 'room-v1': { won: true, rev: 6 } });
    expect(read()).toEqual(expected);
    expect(session.campaign.count).toBe(1);

    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.campaign.count).toBe(1);
    expect(await restored.campaign.next(level)).toBeUndefined();
    await restored.resetTo({ ...restored.record, rev: 7, won: false });
    await restored.victory();
    expect(storage.last).not.toHaveProperty(CAMPAIGN_KEY);
    expect(read()).toEqual(expected);
  });

  it('never rejects a victory or discards a prior version because the version bound is full', async () => {
    const current = await identity();
    const versions = Array.from({ length: 100 }, (_, index) => ({
      ...current,
      missionRevision: (index + 1).toString(16).padStart(64, '0'),
    }));
    const original = { ...earned([level]), identities: versions.slice(0, 1), versions: versions.slice(1) };
    const { storage, session, read } = await setup(original);
    await session.victory();
    expect(session.record.won).toBe(true);
    expect(session.campaign.count).toBe(1);
    expect(storage.last).not.toHaveProperty(CAMPAIGN_KEY);
    expect(creditVersions(read())).toEqual(versions);
  });
});
