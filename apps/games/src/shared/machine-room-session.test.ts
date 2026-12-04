import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';
import { transportRoom } from '../../worker/machine-room-transport.ts';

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
const part = { id: 'new-ball', kind: 'ball' as const, x: 100, y: 100, a: 0 };

describe('Kinetic durable room commits', () => {
  it('publishes an edit only after storage confirms it and reloads the result', async () => {
    const storage = new MemoryStorage();
    const session = new MachineRoomSession(storage);
    await session.load();
    await session.transport({ t: 'level', level: -1 }, hooks);
    const before = session.record;
    const gate = Promise.withResolvers<void>();
    storage.pending = gate.promise;
    const edit = session.edit({ t: 'put', part });
    expect(session.record).toBe(before);
    expect(session.sim.live.some((p) => p.id === part.id)).toBe(false);
    gate.resolve();
    expect(await edit).toBe(true);
    expect(session.record.rev).toBe(before.rev + 1);
    expect(session.sim.live.some((p) => p.id === part.id)).toBe(true);
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.record).toEqual(session.record);
  });

  it('commits an admitted generated level with its original seed after verification', async () => {
    const storage = new MemoryStorage();
    const session = new MachineRoomSession(storage);
    await session.load();
    const before = session.record.rev;
    expect(await session.transport({ t: 'level', level: FIRST_CAMPAIGN }, hooks)).toBe(true);
    expect(session.record.level).toBe(FIRST_CAMPAIGN);
    expect(session.record.rev).toBe(before + 1);
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.record).toEqual(session.record);
  });

  it('rejects an unverified generated transition without replacing the current room', async () => {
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
      { t: 'level', level: FIRST_CAMPAIGN },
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
  });

  it('keeps the last committed design and revision after a failed edit or level change', async () => {
    const storage = new MemoryStorage();
    const session = new MachineRoomSession(storage);
    await session.load();
    await session.transport({ t: 'level', level: -1 }, hooks);
    const before = session.record;
    storage.fail = true;
    await expect(session.edit({ t: 'put', part })).rejects.toThrow('Storage unavailable');
    await expect(session.transport({ t: 'level', level: 0 }, hooks)).rejects.toThrow('Storage unavailable');
    expect(session.record).toBe(before);
    expect(session.sim.live.some((p) => p.id === part.id)).toBe(false);
    storage.fail = false;
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.record).toEqual(before);
  });

  it('does not retain an uncommitted victory or clear a saved victory on a failed reset', async () => {
    const storage = new MemoryStorage();
    const session = new MachineRoomSession(storage);
    await session.load();
    session.sim.won = true;
    storage.fail = true;
    await expect(session.victory()).rejects.toThrow('Storage unavailable');
    expect(session.record.won).toBe(false);
    expect(session.sim.won).toBe(false);
    storage.fail = false;
    session.sim.won = true;
    await session.victory();
    storage.fail = true;
    await expect(session.transport({ t: 'reset' }, hooks)).rejects.toThrow('Storage unavailable');
    expect(session.record.won).toBe(true);
    expect(session.sim.won).toBe(true);
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.record.won).toBe(true);
  });
});
