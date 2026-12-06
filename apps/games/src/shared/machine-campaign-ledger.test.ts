import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { CAMPAIGN_KEY } from '../../worker/machine-room-campaign.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { completeMission, decodeCampaign, emptyCampaign, CAMPAIGN_LIMIT } from './machine-campaign-ledger.ts';

class MemoryStorage implements RoomStorage {
  readonly values = new Map<string, unknown>();
  fail = false;
  async get(keys: string[]) {
    return new Map(keys.filter((key) => this.values.has(key)).map((key) => [key, this.values.get(key)]));
  }
  async put(entries: Record<string, unknown>) {
    if (this.fail) throw new Error('Storage unavailable');
    for (const [key, value] of Object.entries(entries)) this.values.set(key, structuredClone(value));
  }
}

const hooks = {
  hasPeers: () => false,
  broadcast: () => undefined,
  changed: () => undefined,
  victory: () => undefined,
};

describe('Kinetic shared campaign ledger', () => {
  it('retains room victories after mission changes, duplicate completion and reconstruction', async () => {
    const storage = new MemoryStorage();
    const room = new MachineRoomSession(storage);
    await room.load();
    room.sim.won = true;
    await room.victory();
    const revision = room.record.rev;
    await room.victory();
    expect(room.record.rev).toBe(revision);
    expect(room.campaign.count).toBe(1);
    await room.transport({ t: 'level', level: 3 }, hooks);
    expect(room.record.won).toBe(false);
    room.sim.won = true;
    await room.victory();
    expect(room.campaign.count).toBe(2);
    await room.transport({ t: 'reset' }, hooks);
    const reopened = new MachineRoomSession(storage);
    await reopened.load();
    expect(reopened.campaign.count).toBe(2);
    expect(reopened.record.won).toBe(false);
    reopened.sim.won = true;
    await reopened.victory();
    expect(reopened.campaign.count).toBe(2);
  });

  it('does not credit a failed victory and migrates the legacy room victory once', async () => {
    const storage = new MemoryStorage();
    const room = new MachineRoomSession(storage);
    await room.load();
    storage.fail = true;
    room.sim.won = true;
    await expect(room.victory()).rejects.toThrow('Storage unavailable');
    expect(room.campaign.count).toBe(0);
    expect(room.record.won).toBe(false);
    expect(storage.values.has(CAMPAIGN_KEY)).toBe(false);
    storage.fail = false;
    room.sim.won = true;
    await room.victory();
    storage.values.delete(CAMPAIGN_KEY);
    const legacy = new MachineRoomSession(storage);
    await legacy.load();
    expect(legacy.campaign.count).toBe(1);
    expect(storage.values.get(CAMPAIGN_KEY)).toEqual({
      schemaVersion: 1,
      catalogVersion: 1,
      completed: [legacy.record.level],
    });
  });

  it('never counts sandbox runs or duplicates and refuses invalid stored data', () => {
    const empty = emptyCampaign();
    expect(completeMission(empty, -1)).toBe(empty);
    const completed = completeMission(empty, 3);
    expect(completeMission(completed, 3)).toBe(completed);
    expect(() => decodeCampaign({ ...completed, completed: [3, 3] })).toThrow('Invalid room campaign ledger');
    expect(() => decodeCampaign({ ...completed, catalogVersion: 2 })).toThrow('Invalid room campaign ledger');
    const full = { ...empty, completed: Array.from({ length: CAMPAIGN_LIMIT }, (_, i) => i + 3) };
    expect(completeMission(full, 3 + CAMPAIGN_LIMIT)).toBe(full);
  });
});
