import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';
import { transportRoom } from '../../worker/machine-room-transport.ts';
import { V2_START } from './machine-v2-id.ts';

class MemoryStorage implements RoomStorage {
  private readonly values = new Map<string, unknown>();
  fail = false;
  pending?: Promise<void>;

  async get(keys: string[]) {
    return new Map(keys.filter((key) => this.values.has(key)).map((key) => [key, this.values.get(key)]));
  }

  async put(entries: Record<string, unknown>) {
    await this.pending;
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

describe('Kinetic generated room admission', () => {
  it.each([FIRST_CAMPAIGN, V2_START])('commits admitted seed %s and restores it after verification', async (level) => {
    const storage = new MemoryStorage();
    const session = new MachineRoomSession(storage);
    await session.load();
    const before = session.record.rev;
    expect(await session.transport({ t: 'level', level }, hooks)).toBe(true);
    expect(session.record.level).toBe(level);
    expect(session.record.rev).toBe(before + 1);
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.record).toEqual(session.record);
  });

  it.each([FIRST_CAMPAIGN, V2_START])(
    'rejects unverified seed %s without replacing the current room',
    async (level) => {
      const storage = new MemoryStorage();
      const session = new MachineRoomSession(storage);
      await session.load();
      const before = session.record;
      const live = session.sim.live;
      let resetCalled = false;
      const reset = async () => {
        resetCalled = true;
      };
      const result = await transportRoom(
        session,
        { t: 'level', level },
        hooks,
        reset,
        undefined,
        async () => 'Unverified seed',
      );
      expect(result).toBe(true);
      expect(resetCalled).toBe(false);
      expect(session.record).toBe(before);
      expect(session.sim.live).toBe(live);
      const restored = new MachineRoomSession(storage);
      await restored.load();
      expect(restored.record).toEqual(before);
    },
  );
});
